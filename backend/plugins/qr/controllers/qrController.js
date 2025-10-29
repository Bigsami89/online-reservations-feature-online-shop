import QRCode from "qrcode";
import crypto from "crypto";

/**
 * Genera un código QR para una orden
 * @param {Object} request - Request de Fastify
 * @param {Object} reply - Reply de Fastify
 */
export async function generateQRForOrder(request, reply) {
  const fastify = request.server;
  
  try {
    const { orderId } = request.body;
    
    if (!orderId) {
      return reply.status(400).send({ 
        error: "El orderId es requerido" 
      });
    }
    
    const { OrderHistory, QRCode: QRCodeModel, User, Branch } = fastify.mongoose.models;
    
    // Verificar que la orden existe
    const order = await OrderHistory.findById(orderId)
      .populate("user", "fullname email")
      .populate("branch", "name address");
    
    if (!order) {
      return reply.status(404).send({ 
        error: "Orden no encontrada" 
      });
    }
    
    // Verificar si ya existe un QR para esta orden
    let existingQR = await QRCodeModel.findOne({ order: orderId });
    
    if (existingQR && existingQR.status === "active") {
      return reply.send({
        qrCode: existingQR.qrImage,
        qrData: existingQR.qrData,
        status: existingQR.status,
        _id: existingQR._id,
      });
    }
    
    // Crear datos únicos para el QR
    const qrData = JSON.stringify({
      orderId: order._id.toString(),
      userId: order.user._id.toString(),
      userName: order.user.fullname,
      branchId: order.branch._id.toString(),
      branchName: order.branch.name,
      createdAt: order.createdAt,
      total: order.total,
      // Agregar un hash para seguridad
      signature: crypto
        .createHash("sha256")
        .update(`${order._id}${order.user._id}${order.branch._id}${order.createdAt}`)
        .digest("hex")
        .substring(0, 16),
    });
    
    // Generar imagen del QR en Base64
    const qrImage = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: "H",
      type: "image/png",
      quality: 1,
      margin: 1,
      width: 300,
    });
    
    // Guardar o actualizar el QR en la base de datos
    let qrRecord;
    if (existingQR) {
      existingQR.qrData = qrData;
      existingQR.qrImage = qrImage;
      existingQR.status = "active";
      qrRecord = await existingQR.save();
    } else {
      qrRecord = await QRCodeModel.create({
        order: order._id,
        user: order.user._id,
        branch: order.branch._id,
        qrData,
        qrImage,
        status: "active",
      });
    }
    
    // Actualizar la orden con el código QR (si el modelo OrderHistory lo permite)
    order.qrCode = qrData;
    await order.save();
    
    return reply.send({
      qrCode: qrImage,
      qrData: qrData,
      status: qrRecord.status,
      _id: qrRecord._id,
    });
    
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ 
      error: "Error al generar el código QR",
      details: error.message 
    });
  }
}

/**
 * Valida un código QR
 * @param {Object} request - Request de Fastify
 * @param {Object} reply - Reply de Fastify
 */
export async function validateQRCode(request, reply) {
  const fastify = request.server;
  
  try {
    const { qrData } = request.body;
    
    if (!qrData) {
      return reply.status(400).send({ 
        error: "Los datos del QR son requeridos" 
      });
    }
    
    // Parsear los datos del QR
    let parsedData;
    try {
      parsedData = JSON.parse(qrData);
    } catch (e) {
      return reply.status(400).send({ 
        error: "Formato de QR inválido" 
      });
    }
    
    const { orderId, userId, branchId, signature } = parsedData;
    
    const { QRCode: QRCodeModel, OrderHistory } = fastify.mongoose.models;
    
    // Buscar el registro del QR
    const qrRecord = await QRCodeModel.findOne({ 
      order: orderId,
      user: userId,
      branch: branchId,
    }).populate("order user branch");
    
    if (!qrRecord) {
      return reply.status(404).send({ 
        error: "Código QR no encontrado",
        valid: false 
      });
    }
    
    // Verificar la firma de seguridad
    const expectedSignature = crypto
      .createHash("sha256")
      .update(`${orderId}${userId}${branchId}${qrRecord.createdAt}`)
      .digest("hex")
      .substring(0, 16);
    
    if (signature !== expectedSignature) {
      return reply.status(400).send({ 
        error: "Código QR inválido o adulterado",
        valid: false 
      });
    }
    
    // Verificar el estado
    if (qrRecord.status === "redeemed") {
      return reply.send({ 
        valid: false,
        error: "Este código QR ya fue canjeado",
        redeemedAt: qrRecord.redeemedAt,
        status: qrRecord.status,
      });
    }
    
    if (qrRecord.status === "expired") {
      return reply.send({ 
        valid: false,
        error: "Este código QR ha expirado",
        status: qrRecord.status,
      });
    }
    
    if (qrRecord.status === "cancelled") {
      return reply.send({ 
        valid: false,
        error: "Este código QR ha sido cancelado",
        status: qrRecord.status,
      });
    }
    
    // Verificar expiración si existe
    if (qrRecord.expiresAt && qrRecord.expiresAt < new Date()) {
      qrRecord.status = "expired";
      await qrRecord.save();
      
      return reply.send({ 
        valid: false,
        error: "Este código QR ha expirado",
        status: "expired",
      });
    }
    
    // QR válido
    return reply.send({
      valid: true,
      qrRecord: {
        _id: qrRecord._id,
        order: qrRecord.order,
        user: {
          _id: qrRecord.user._id,
          fullname: qrRecord.user.fullname,
          email: qrRecord.user.email,
        },
        branch: {
          _id: qrRecord.branch._id,
          name: qrRecord.branch.name,
          address: qrRecord.branch.address,
        },
        status: qrRecord.status,
        createdAt: qrRecord.createdAt,
      },
    });
    
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ 
      error: "Error al validar el código QR",
      details: error.message 
    });
  }
}

/**
 * Canjea/redime un código QR
 * @param {Object} request - Request de Fastify
 * @param {Object} reply - Reply de Fastify
 */
export async function redeemQRCode(request, reply) {
  const fastify = request.server;
  
  try {
    const { qrData } = request.body;
    const adminUser = request.user; // Asumiendo que hay un middleware de autenticación
    
    if (!qrData) {
      return reply.status(400).send({ 
        error: "Los datos del QR son requeridos" 
      });
    }
    
    // Parsear los datos del QR
    let parsedData;
    try {
      parsedData = JSON.parse(qrData);
    } catch (e) {
      return reply.status(400).send({ 
        error: "Formato de QR inválido" 
      });
    }
    
    const { orderId, userId, branchId } = parsedData;
    
    const { QRCode: QRCodeModel } = fastify.mongoose.models;
    
    // Buscar el registro del QR
    const qrRecord = await QRCodeModel.findOne({ 
      order: orderId,
      user: userId,
      branch: branchId,
    });
    
    if (!qrRecord) {
      return reply.status(404).send({ 
        error: "Código QR no encontrado",
        success: false 
      });
    }
    
    // Verificar que esté activo
    if (qrRecord.status !== "active") {
      return reply.status(400).send({ 
        error: `No se puede canjear. Estado actual: ${qrRecord.status}`,
        success: false,
        currentStatus: qrRecord.status,
      });
    }
    
    // Marcar como canjeado
    qrRecord.status = "redeemed";
    qrRecord.redeemedAt = new Date();
    
    // Si hay información del admin, guardarla
    if (adminUser && adminUser._id) {
      qrRecord.redeemedBy = adminUser._id;
    }
    
    await qrRecord.save();
    
    return reply.send({
      success: true,
      message: "Código QR canjeado exitosamente",
      redeemedAt: qrRecord.redeemedAt,
      qrRecord: {
        _id: qrRecord._id,
        status: qrRecord.status,
        redeemedAt: qrRecord.redeemedAt,
      },
    });
    
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ 
      error: "Error al canjear el código QR",
      details: error.message 
    });
  }
}

/**
 * Obtiene la información de un QR por ID de orden
 * @param {Object} request - Request de Fastify
 * @param {Object} reply - Reply de Fastify
 */
export async function getQRByOrder(request, reply) {
  const fastify = request.server;
  
  try {
    const { orderId } = request.params;
    
    const { QRCode: QRCodeModel } = fastify.mongoose.models;
    
    const qrRecord = await QRCodeModel.findOne({ order: orderId })
      .populate("user", "fullname email")
      .populate("branch", "name address")
      .populate("order");
    
    if (!qrRecord) {
      return reply.status(404).send({ 
        error: "No se encontró un código QR para esta orden" 
      });
    }
    
    return reply.send({
      qrCode: qrRecord.qrImage,
      qrData: qrRecord.qrData,
      status: qrRecord.status,
      createdAt: qrRecord.createdAt,
      redeemedAt: qrRecord.redeemedAt,
      order: qrRecord.order,
      user: qrRecord.user,
      branch: qrRecord.branch,
    });
    
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ 
      error: "Error al obtener el código QR",
      details: error.message 
    });
  }
}

/**
 * Obtiene el historial de QRs de un usuario
 * @param {Object} request - Request de Fastify
 * @param {Object} reply - Reply de Fastify
 */
export async function getUserQRHistory(request, reply) {
  const fastify = request.server;
  
  try {
    const { userId } = request.params;
    const { status } = request.query; // Filtro opcional por estado
    
    const { QRCode: QRCodeModel } = fastify.mongoose.models;
    
    let query = { user: userId };
    if (status) {
      query.status = status;
    }
    
    const qrRecords = await QRCodeModel.find(query)
      .populate("order")
      .populate("branch", "name address")
      .sort({ createdAt: -1 });
    
    return reply.send({
      count: qrRecords.length,
      qrCodes: qrRecords,
    });
    
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ 
      error: "Error al obtener el historial de códigos QR",
      details: error.message 
    });
  }
}

/**
 * Cancela un código QR
 * @param {Object} request - Request de Fastify
 * @param {Object} reply - Reply de Fastify
 */
export async function cancelQRCode(request, reply) {
  const fastify = request.server;
  
  try {
    const { qrId } = request.params;
    
    const { QRCode: QRCodeModel } = fastify.mongoose.models;
    
    const qrRecord = await QRCodeModel.findById(qrId);
    
    if (!qrRecord) {
      return reply.status(404).send({ 
        error: "Código QR no encontrado" 
      });
    }
    
    if (qrRecord.status === "redeemed") {
      return reply.status(400).send({ 
        error: "No se puede cancelar un código QR ya canjeado" 
      });
    }
    
    qrRecord.status = "cancelled";
    await qrRecord.save();
    
    return reply.send({
      success: true,
      message: "Código QR cancelado exitosamente",
      qrRecord: {
        _id: qrRecord._id,
        status: qrRecord.status,
      },
    });
    
  } catch (error) {
    fastify.log.error(error);
    return reply.status(500).send({ 
      error: "Error al cancelar el código QR",
      details: error.message 
    });
  }
}
import fp from "fastify-plugin";
import QRCodeSchema from "./models/QRCode.js";
import qrRoutes from "./routes.js";

/**
 * Plugin de códigos QR para el sistema de online-shop
 * 
 * Este plugin maneja la generación, validación y canje de códigos QR
 * asociados a órdenes del sistema de tienda en línea.
 * 
 * Funcionalidades:
 * - Generación de códigos QR para órdenes
 * - Validación de códigos QR
 * - Canje/redención de códigos QR
 * - Historial de códigos QR por usuario
 * - Cancelación de códigos QR
 */
export default fp((fastify, opts, done) => {
  // Inicializar el modelo de QRCode
  const mongoose = fastify.mongoose;
  mongoose.model("QRCode", QRCodeSchema);
  
  // Registrar las rutas del plugin
  fastify.register(qrRoutes);
  
  // Decoradores útiles para uso en otros plugins
  
  /**
   * Genera un código QR para una orden específica
   * @param {String} orderId - ID de la orden
   * @returns {Promise<Object>} Objeto con el código QR generado
   */
  fastify.decorate("generateOrderQR", async (orderId) => {
    const { OrderHistory, QRCode: QRCodeModel } = fastify.mongoose.models;
    const QRCode = await import("qrcode");
    const crypto = await import("crypto");
    
    // Verificar que la orden existe
    const order = await OrderHistory.findById(orderId)
      .populate("user", "fullname email")
      .populate("branch", "name address");
    
    if (!order) {
      throw new Error("Orden no encontrada");
    }
    
    // Verificar si ya existe un QR activo para esta orden
    let existingQR = await QRCodeModel.findOne({ 
      order: orderId,
      status: "active" 
    });
    
    if (existingQR) {
      return {
        qrCode: existingQR.qrImage,
        qrData: existingQR.qrData,
        status: existingQR.status,
        _id: existingQR._id,
      };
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
      signature: crypto.default
        .createHash("sha256")
        .update(`${order._id}${order.user._id}${order.branch._id}${order.createdAt}`)
        .digest("hex")
        .substring(0, 16),
    });
    
    // Generar imagen del QR
    const qrImage = await QRCode.default.toDataURL(qrData, {
      errorCorrectionLevel: "H",
      type: "image/png",
      quality: 1,
      margin: 1,
      width: 300,
    });
    
    // Guardar en la base de datos
    const qrRecord = await QRCodeModel.create({
      order: order._id,
      user: order.user._id,
      branch: order.branch._id,
      qrData,
      qrImage,
      status: "active",
    });
    
    // Actualizar la orden con el código QR
    order.qrCode = qrData;
    await order.save();
    
    return {
      qrCode: qrImage,
      qrData: qrData,
      status: qrRecord.status,
      _id: qrRecord._id,
    };
  });
  
  /**
   * Valida un código QR sin canjearlo
   * @param {String} qrData - Datos del código QR a validar
   * @returns {Promise<Object>} Resultado de la validación
   */
  fastify.decorate("validateQR", async (qrData) => {
    const { QRCode: QRCodeModel } = fastify.mongoose.models;
    const crypto = await import("crypto");
    
    let parsedData;
    try {
      parsedData = JSON.parse(qrData);
    } catch (e) {
      return {
        valid: false,
        error: "Formato de QR inválido"
      };
    }
    
    const { orderId, userId, branchId, signature } = parsedData;
    
    const qrRecord = await QRCodeModel.findOne({ 
      order: orderId,
      user: userId,
      branch: branchId,
    }).populate("order user branch");
    
    if (!qrRecord) {
      return {
        valid: false,
        error: "Código QR no encontrado"
      };
    }
    
    // Verificar firma
    const expectedSignature = crypto.default
      .createHash("sha256")
      .update(`${orderId}${userId}${branchId}${qrRecord.createdAt}`)
      .digest("hex")
      .substring(0, 16);
    
    if (signature !== expectedSignature) {
      return {
        valid: false,
        error: "Código QR inválido o adulterado"
      };
    }
    
    // Verificar estado
    if (qrRecord.status !== "active") {
      return {
        valid: false,
        error: `Código QR ${qrRecord.status}`,
        status: qrRecord.status
      };
    }
    
    // Verificar expiración
    if (qrRecord.expiresAt && qrRecord.expiresAt < new Date()) {
      qrRecord.status = "expired";
      await qrRecord.save();
      
      return {
        valid: false,
        error: "Código QR expirado",
        status: "expired"
      };
    }
    
    return {
      valid: true,
      qrRecord: {
        _id: qrRecord._id,
        order: qrRecord.order,
        user: qrRecord.user,
        branch: qrRecord.branch,
        status: qrRecord.status,
        createdAt: qrRecord.createdAt,
      }
    };
  });
  
  done();
});
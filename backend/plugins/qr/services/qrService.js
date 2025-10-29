import { v4 as uuidv4 } from 'uuid';
import QRCode from 'qrcode';
import OrderQRToken from '../models/OrderQRToken.js';

// ⭐ IMPORTANTE: Ajusta esta ruta según tu estructura de proyecto
// Si tu Order está en src/models/Order.js, la ruta sería:
// import Order from '../../../models/Order.js';
// 
// Para probar rápidamente sin el modelo Order, descomenta esta línea:
// const Order = null;

/**
 * Servicio para gestión de códigos QR de órdenes
 * Versión ES Modules
 */
class QRService {
  
  /**
   * Genera un token QR único para una orden
   */
  async generateQRToken(orderId, userId, orderMetadata = {}) {
    try {
      // Paso 1: Validar que la orden existe
      const orderExists = await this.validateOrderExists(orderId);
      
      if (!orderExists) {
        throw {
          statusCode: 404,
          message: 'Orden no encontrada',
          details: `No existe una orden con el ID: ${orderId}`
        };
      }
      
      // Paso 2: Verificar si ya existe un token QR pendiente
      const existingToken = await OrderQRToken.findOne({
        orderId: orderId,
        status: 'pendiente'
      });
      
      if (existingToken && existingToken.isAvailable()) {
        return {
          qrToken: existingToken.qrToken,
          qrCode: existingToken.qrCodeImage,
          orderId: existingToken.orderId,
          status: existingToken.status,
          createdAt: existingToken.createdAt,
          expiresAt: existingToken.expiresAt,
          message: 'Token QR existente recuperado'
        };
      }
      
      // Paso 3: Generar token UUID v4
      const qrToken = uuidv4();
      
      // Paso 4: Generar imagen QR en base64
      const qrCodeImage = await this.generateQRCodeImage(qrToken);
      
      // Paso 5: Guardar en BD
      const newToken = new OrderQRToken({
        qrToken,
        orderId,
        userId,
        qrCodeImage,
        status: 'pendiente',
        orderMetadata: {
          branchId: orderMetadata.branchId || null,
          totalAmount: orderMetadata.totalAmount || null,
          productCount: orderMetadata.productCount || null
        }
      });
      
      await newToken.save();
      
      return {
        qrToken: newToken.qrToken,
        qrCode: newToken.qrCodeImage,
        orderId: newToken.orderId,
        status: newToken.status,
        createdAt: newToken.createdAt,
        expiresAt: newToken.expiresAt,
        message: 'Token QR generado exitosamente'
      };
      
    } catch (error) {
      if (error.statusCode) throw error;
      
      console.error('Error en generateQRToken:', error);
      throw {
        statusCode: 500,
        message: 'Error interno al generar el código QR',
        details: error.message
      };
    }
  }
  
  /**
   * Valida un token QR escaneado
   */
  async validateQRToken(qrToken) {
    try {
      const tokenRecord = await OrderQRToken.findOne({ qrToken });
      
      if (!tokenRecord) {
        throw {
          statusCode: 404,
          message: 'QR inválido',
          details: 'El código QR escaneado no existe en el sistema'
        };
      }
      
      if (tokenRecord.status === 'usado') {
        throw {
          statusCode: 409,
          message: 'QR ya utilizado',
          details: `Este código QR ya fue validado el ${tokenRecord.usedAt.toLocaleString('es-MX')}`,
          usedAt: tokenRecord.usedAt
        };
      }
      
      if (tokenRecord.status === 'expirado' || tokenRecord.expiresAt < new Date()) {
        throw {
          statusCode: 410,
          message: 'QR expirado',
          details: 'Este código QR ha expirado y ya no es válido',
          expiresAt: tokenRecord.expiresAt
        };
      }
      
      // Marcar como usado
      await tokenRecord.markAsUsed();
      
      // Obtener detalles de la orden
      const orderDetails = await this.getOrderDetails(tokenRecord.orderId);
      
      return {
        message: 'QR validado correctamente',
        tokenStatus: 'usado',
        validatedAt: tokenRecord.usedAt,
        order: orderDetails,
        metadata: {
          orderId: tokenRecord.orderId,
          userId: tokenRecord.userId,
          branchId: tokenRecord.orderMetadata?.branchId,
          totalAmount: tokenRecord.orderMetadata?.totalAmount,
          productCount: tokenRecord.orderMetadata?.productCount
        }
      };
      
    } catch (error) {
      if (error.statusCode) throw error;
      
      console.error('Error en validateQRToken:', error);
      throw {
        statusCode: 500,
        message: 'Error interno al validar el código QR',
        details: error.message
      };
    }
  }
  
  /**
   * Genera la imagen del código QR en formato base64
   */
  async generateQRCodeImage(data) {
    try {
      const qrOptions = {
        errorCorrectionLevel: 'H',
        type: 'image/png',
        quality: 0.95,
        margin: 1,
        width: 300,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      };
      
      return await QRCode.toDataURL(data, qrOptions);
    } catch (error) {
      console.error('Error generando imagen QR:', error);
      throw new Error('No se pudo generar la imagen del código QR');
    }
  }
  
  /**
   * ⭐ ACTUALIZA ESTA FUNCIÓN: Valida que una orden existe
   * 
   * OPCIÓN 1: Si tienes el modelo Order, importalo arriba y úsalo:
   * import Order from '../../../models/Order.js';
   * const order = await Order.findById(orderId);
   * return !!order;
   * 
   * OPCIÓN 2: Para pruebas rápidas, retorna true temporalmente:
   * return true;
   */
  async validateOrderExists(orderId) {
    try {
      // TODO: Implementar con tu modelo Order
      // const order = await Order.findById(orderId);
      // return !!order;
      
      // Temporal para pruebas: siempre retorna true
      console.warn('⚠️  validateOrderExists: usando validación temporal (siempre true)');
      return true;
    } catch (error) {
      console.error('Error validando existencia de orden:', error);
      return false;
    }
  }
  
  /**
   * ⭐ ACTUALIZA ESTA FUNCIÓN: Obtiene detalles de una orden
   * 
   * OPCIÓN 1: Si tienes el modelo Order:
   * const order = await Order.findById(orderId).populate('products').lean();
   * return order;
   * 
   * OPCIÓN 2: Para pruebas, retorna estructura básica:
   */
  async getOrderDetails(orderId) {
    try {
      // TODO: Implementar con tu modelo Order
      // const order = await Order.findById(orderId)
      //   .populate('products')
      //   .lean();
      // return order;
      
      // Temporal para pruebas: estructura básica
      console.warn('⚠️  getOrderDetails: usando datos de prueba');
      return {
        id: orderId,
        message: 'Detalles completos no disponibles (implementar con modelo Order)',
        _note: 'Actualiza esta función en qrService.js'
      };
    } catch (error) {
      console.error('Error obteniendo detalles de orden:', error);
      return {
        id: orderId,
        error: 'No se pudieron obtener los detalles'
      };
    }
  }
  
  /**
   * Invalida (expira) un token QR específico
   */
  async invalidateQRToken(orderId) {
    try {
      const result = await OrderQRToken.updateMany(
        { orderId, status: 'pendiente' },
        { $set: { status: 'expirado' } }
      );
      
      return result.modifiedCount > 0;
    } catch (error) {
      console.error('Error invalidando token QR:', error);
      throw {
        statusCode: 500,
        message: 'Error al invalidar el código QR',
        details: error.message
      };
    }
  }
  
  /**
   * Obtiene el historial de tokens QR de una orden
   */
  async getQRHistory(orderId) {
    try {
      const tokens = await OrderQRToken.find({ orderId })
        .sort({ createdAt: -1 })
        .lean();
      
      return tokens;
    } catch (error) {
      console.error('Error obteniendo historial de QR:', error);
      throw {
        statusCode: 500,
        message: 'Error al obtener historial de códigos QR',
        details: error.message
      };
    }
  }
}

// Exportar instancia única
export default new QRService();
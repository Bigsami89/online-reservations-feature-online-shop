import qrController from '../controllers/qrController.js';
import {
  generateQRSchema,
  validateQRSchema,
  invalidateQRSchema,
  getQRHistorySchema
} from '../schemas/qrSchemas.js';

/**
 * Plugin de rutas para gestión de códigos QR
 * Versión ES Modules
 * 
 * @param {FastifyInstance} fastify - Instancia de Fastify
 * @param {Object} options - Opciones del plugin
 */
async function qrRoutes(fastify, options) {
  
  /**
   * Endpoint 1: Generar código QR para una orden
   * POST /orders/:orderId/qr
   */
  fastify.post(
    '/orders/:orderId/qr',
    {
      schema: generateQRSchema
    },
    qrController.generateQR
  );
  
  /**
   * Endpoint 2: Validar código QR escaneado
   * POST /qr/validate
   */
  fastify.post(
    '/qr/validate',
    {
      schema: validateQRSchema
    },
    qrController.validateQR
  );
  
  /**
   * Endpoint 3: Invalidar código QR de una orden
   * DELETE /orders/:orderId/qr
   */
  fastify.delete(
    '/orders/:orderId/qr',
    {
      schema: invalidateQRSchema
    },
    qrController.invalidateQR
  );
  
  /**
   * Endpoint 4: Obtener historial de QR de una orden
   * GET /orders/:orderId/qr/history
   */
  fastify.get(
    '/orders/:orderId/qr/history',
    {
      schema: getQRHistorySchema
    },
    qrController.getQRHistory
  );
  
  /**
   * Health check del módulo QR
   * GET /qr/health
   */
  fastify.get('/qr/health', async (request, reply) => {
    return {
      status: 'OK',
      module: 'QR Service',
      timestamp: new Date().toISOString()
    };
  });
}

export default qrRoutes;
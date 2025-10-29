/**
 * Schemas de validación para endpoints de QR
 * Versión ES Modules
 */

// Schema para generar QR
export const generateQRSchema = {
  description: 'Genera un código QR único para una orden de compra',
  tags: ['QR Codes'],
  params: {
    type: 'object',
    required: ['orderId'],
    properties: {
      orderId: {
        type: 'string',
        description: 'ID de la orden para la cual generar el QR'
      }
    }
  },
  body: {
    type: 'object',
    required: ['userId'],
    properties: {
      userId: {
        type: 'string',
        description: 'ID del usuario que realiza la compra'
      },
      metadata: {
        type: 'object',
        description: 'Metadata adicional de la orden (opcional)',
        properties: {
          branchId: { type: 'string' },
          totalAmount: { type: 'number' },
          productCount: { type: 'integer' }
        }
      }
    }
  },
  response: {
    200: {
      description: 'QR generado exitosamente',
      type: 'object',
      properties: {
        qrToken: { type: 'string' },
        qrCode: { type: 'string' },
        orderId: { type: 'string' },
        status: { type: 'string', enum: ['pendiente'] },
        createdAt: { type: 'string', format: 'date-time' },
        expiresAt: { type: 'string', format: 'date-time' },
        message: { type: 'string' }
      }
    },
    404: {
      description: 'Orden no encontrada',
      type: 'object',
      properties: {
        statusCode: { type: 'integer' },
        message: { type: 'string' },
        details: { type: 'string' }
      }
    }
  }
};

// Schema para validar QR
export const validateQRSchema = {
  description: 'Valida un código QR escaneado',
  tags: ['QR Codes'],
  body: {
    type: 'object',
    required: ['qrToken'],
    properties: {
      qrToken: {
        type: 'string',
        description: 'Token único del QR escaneado',
        pattern: '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
      }
    }
  },
  response: {
    200: {
      description: 'QR validado correctamente',
      type: 'object',
      properties: {
        message: { type: 'string' },
        tokenStatus: { type: 'string', enum: ['usado'] },
        validatedAt: { type: 'string', format: 'date-time' },
        order: { type: 'object' },
        metadata: { type: 'object' }
      }
    },
    404: {
      description: 'QR inválido',
      type: 'object',
      properties: {
        statusCode: { type: 'integer' },
        message: { type: 'string' },
        details: { type: 'string' }
      }
    },
    409: {
      description: 'QR ya utilizado',
      type: 'object',
      properties: {
        statusCode: { type: 'integer' },
        message: { type: 'string' },
        details: { type: 'string' },
        usedAt: { type: 'string', format: 'date-time' }
      }
    }
  }
};

// Schema para invalidar QR
export const invalidateQRSchema = {
  description: 'Invalida el código QR de una orden',
  tags: ['QR Codes'],
  params: {
    type: 'object',
    required: ['orderId'],
    properties: {
      orderId: { type: 'string' }
    }
  },
  response: {
    200: {
      description: 'QR invalidado exitosamente',
      type: 'object',
      properties: {
        message: { type: 'string' },
        orderId: { type: 'string' },
        invalidated: { type: 'boolean' }
      }
    }
  }
};

// Schema para historial
export const getQRHistorySchema = {
  description: 'Obtiene el historial de códigos QR de una orden',
  tags: ['QR Codes'],
  params: {
    type: 'object',
    required: ['orderId'],
    properties: {
      orderId: { type: 'string' }
    }
  },
  response: {
    200: {
      description: 'Historial obtenido exitosamente',
      type: 'object',
      properties: {
        orderId: { type: 'string' },
        count: { type: 'integer' },
        tokens: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              qrToken: { type: 'string' },
              status: { type: 'string' },
              createdAt: { type: 'string' },
              usedAt: { type: 'string' },
              expiresAt: { type: 'string' }
            }
          }
        }
      }
    }
  }
};
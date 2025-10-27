// models/Payment.js
import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Modelo para registrar pagos hechos por los usuarios
 */
const PaymentSchema = new Schema(
  {
    order: { // Referencia al pedido pagado
      type: Schema.Types.ObjectId, // ID del pedido
      ref: "OrderHistory", // Relación directa con el pedido
      required: true,
    },

    user: { // Referencia al usuario
      type: Schema.Types.ObjectId,
      ref: "User", // Cliente que hizo el pago
      required: true,
    },

    amount: { // Monto total pagado
      type: Number,
      required: true, 
    },

    transactionId: { // ID de la transacción externa
      type: String,
      required: true, 
    },

    rawResponse: { // Respuesta completa del proveedor de pagos
      type: Object,
      default: {},
    },

    createdAt: { // Fecha del pago
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // Maneja createdAt y updatedAt
  }
);

export default mongoose.model("Payment", PaymentSchema);

// models/OrderHistory.js
import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Modelo del historial de pagos
 */
const OrderHistorySchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId, // Referencia al usuario
      ref: "User", // Referencia al modelo de usuario
      required: true, 
    },

    branch: {
      type: Schema.Types.ObjectId, // Referencia a la sucursal
      ref: "Branch", // Sucursal donde recogerá el pedido
      required: true,
    },

    items: [ // Lista de productos comprados
      {
        product: { //Producto del catálogo 
          type: Schema.Types.ObjectId,
          ref: "Product", 
          required: true,
        },
        name: { // Nombre del producto
          type: String,
          required: true, 
        },
        price: { // Precio al momento de la compra
          type: Number,
          required: true, 
        },
        quantity: { // Cantidad comprada
          type: Number,
          required: true,
          min: 1,
        },
        subtotal: { // price * quantity
          type: Number,
          required: true, 
        },
      },
    ],

    total: { // Total final de la compra
      type: Number,
      required: true,
    },

    payment: { // Detalles del pago
      status: { // Estado del pago
        type: String,
        enum: ["pending", "approved", "rejected", "refunded"],
        default: "pending",
      },
      transactionId: { // ID de la transacción externa
        type: String, //
        default: null,
      },
    },

    qrCode: { // Datos para recoger el pedido
      type: String,
      required: true,
    },
  },
  {
    timestamps: true, // createdAt y updatedAt automáticos
  }
);

export default mongoose.model("OrderHistory", OrderHistorySchema);

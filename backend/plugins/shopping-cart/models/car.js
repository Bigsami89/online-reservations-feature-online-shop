import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Modelo del carrito de compras
 */
const CartSchema = new Schema(
  {
    user: { // Cliente dueño del carrito
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true, 
    },
    items: [ // Lista de productos en el carrito
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: "Product",
          required: true, // Producto del catálogo
        },
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        price: {
          type: Number,
          required: true, // Precio al momento de agregar al carrito
        },
        subtotal: {
          type: Number,
          required: true, // price * quantity
        },
      },
    ],
    total: {
      type: Number,
      required: true, // Suma de subtotales
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Cart", CartSchema);

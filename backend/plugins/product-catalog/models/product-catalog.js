// models/MenuItem.js
import mongoose from "mongoose";

const { Schema } = mongoose;

const MenuItemSchema = new Schema(
  {
    branch: { 
      type: Schema.Types.ObjectId, 
      ref: "Branch", 
      required: true 
    }, // sucursal a la que pertenece el producto

    name: { type: String, required: true, trim: true }, //Nombre del producto
    description: { type: String, default: "" }, // Descripción del producto
    price: { type: Number, required: true, min: 0 }, // Precio del producto
    category: { type: String, required: true }, // Ej: bebidas, postres, hamburguesas
    image: { type: String, default: "" }, // URL de la imagen del producto
    available: { type: Boolean, default: true }, // Disponibilidad del producto
    deleted: { type: Boolean, default: false, required: true }, // Borrado lógico
    deletedAt: { type: Date, default: null }, // Fecha de baja
  },
  { timestamps: true } // Guarda createdAt y updatedAt automáticamente
);

export default mongoose.model("MenuItem", MenuItemSchema); // Exporta el modelo para usarlo en otras partes de la app



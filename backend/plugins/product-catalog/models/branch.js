// models/Branch.js
import mongoose from "mongoose";

const { Schema } = mongoose;

const BranchSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },      // Nombre de la sucursal
    address: { type: String, required: true, trim: true },   // Dirección física
    phone: { type: String, default: "" },                    // Teléfono de contacto
    openingHours: { type: String, default: "" },             // Ej: "Lun-Dom 9:00 - 22:00"
    isActive: { type: Boolean, default: true, required: true }, // Activa/inactiva
    deleted: { type: Boolean, default: false, required: true }, // Borrado lógico
    deletedAt: { type: Date, default: null },                   // Fecha de baja
  },
  { timestamps: true } // Guarda createdAt y updatedAt automáticamente
);

export default BranchSchema;

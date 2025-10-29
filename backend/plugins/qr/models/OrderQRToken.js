import mongoose from "mongoose";

const { Schema } = mongoose;

/**
 * Modelo para almacenar información de códigos QR generados
 * Asociado a órdenes del sistema de online-shop
 */
const QRCodeSchema = new Schema(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "OrderHistory", // Referencia al modelo de OrderHistory
      required: true,
    },
    
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    
    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
    
    qrData: {
      type: String,
      required: true,
      unique: true, // El contenido del QR debe ser único
    },
    
    qrImage: {
      type: String, // Base64 string o URL de la imagen del QR
      required: true,
    },
    
    status: {
      type: String,
      enum: ["active", "redeemed", "expired", "cancelled"],
      default: "active",
    },
    
    redeemedAt: {
      type: Date,
      default: null,
    },
    
    redeemedBy: {
      type: Schema.Types.ObjectId,
      ref: "Admin", // Admin que escaneó el QR
      default: null,
    },
    
    expiresAt: {
      type: Date,
      default: null, // Opcionalmente puede tener fecha de expiración
    },
  },
  {
    timestamps: true, // Añade createdAt y updatedAt automáticamente
  }
);

// Índice para búsquedas rápidas por orden
QRCodeSchema.index({ order: 1 });
QRCodeSchema.index({ user: 1 });
QRCodeSchema.index({ status: 1 });

export default mongoose.model("QRCode", QRCodeSchema);
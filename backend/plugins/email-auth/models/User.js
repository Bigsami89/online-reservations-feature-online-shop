// models/User.js
import mongoose from "mongoose";

const { Schema } = mongoose;

const UserSchema = new Schema(
  {
    fullname: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      lowercase: true,
      trim: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    // Reference to Openpay customer ID
    openpayCustomerId: {
      type: String,
      unique: true,
      sparse: true, // Allows for null/undefined for users who haven't paid yet
      index: true,
    },
    // Código temporal para verificación de correo
    verificationToken: {
      code: { type: String },
      expiresAt: { type: Date },
    },
  },
  {
    timestamps: true,
  }
);

// Opcional: TTL para auto-eliminar el código tras expirar
UserSchema.index(
  { "verificationToken.expiresAt": 1 },
  { expireAfterSeconds: 0 }
);

export default UserSchema;

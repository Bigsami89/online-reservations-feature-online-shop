
import mongoose from "mongoose";
const { Schema } = mongoose;

const TransactionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },

    // Which payment engine/provider
    engine: {
      type: String,
      required: true,
      enum: ["openpay", "stripe", "paypal"], // Extend as needed
      index: true,
    },

    // The unique ID given by the provider (e.g., charge id, payment id)
    providerTransactionId: { type: String, required: true },

    // The provider's customer id (if you use it)
    engineCustomerId: { type: String },

    // Amount and currency
    amount: { type: Number, required: true },
    currency: { type: String, required: true, default: "MXN" }, // Default can be "MXN"

    // Payment status (generalized)
    status: {
      type: String,
      required: true,
      enum: [
        "pending",
        "succeeded",
        "failed",
        "refunded",
        "cancelled",
        // Add more as needed
      ],
      index: true,
    },

    // Payment method info (card, oxxo, paypal, etc)
    paymentMethod: { type: Schema.Types.Mixed },

    // Full provider payload for trace/debug/audit
    raw: { type: Schema.Types.Mixed },

    // Extra metadata, if needed
    meta: { type: Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

// Unique index for provider+transactionId (prevents duplicates per engine)
TransactionSchema.index(
  { engine: 1, providerTransactionId: 1 },
  { unique: true }
);

export default TransactionSchema;
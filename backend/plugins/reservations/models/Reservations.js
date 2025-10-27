// models/Reservation.js
import mongoose from "mongoose";
const { Schema } = mongoose;

const ReservationSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      default: null,
    },
    fullname: {
      type: String,
      required: true,
      default: null,
    },
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    code: {
      type: String,
    },
    timeslots: [
      {
        type: Schema.Types.Mixed,
        required: true,
      },
    ],
    totalAmount: {
      type: Number,
      min: 0,
      required: true,
    },
    quantity: {
      type: Number,
      min: 1,
      required: true,
      default: 1,
    },
    payment: {
      type: Schema.Types.Mixed,
    },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded", "redeemed"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

export default ReservationSchema;

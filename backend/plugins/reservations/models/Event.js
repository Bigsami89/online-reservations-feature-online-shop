// models/Event.js
import mongoose from "mongoose";

const { Schema } = mongoose;

const TimeSlotSchema = new Schema(
  {
    time: {
      type: Date,
      required: true,
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
    // Cupos restantes; lo manej as restando al crear una reserva
    remaining: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    // Price per person and could be different in slots
    price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: true }
);

const EventSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
      required: true,
    },
    location: { type: String },
    images: [{ type: String }],
    // Cada evento puede tener múltiples franjas horarias
    timeSlots: [TimeSlotSchema],
    deleted: { type: Boolean, default: false, required: true },
    deletedAt: { type: Date, default: null },
    active: { type: Boolean, default: true, required: true },
  },
  {
    timestamps: true,
  }
);

EventSchema.pre("save", function (next) {
  if (this.timeSlots && this.timeSlots.length > 0) {
    this.timeSlots.forEach((slot) => {
      slot.remaining = slot.capacity;
    });
  }
  next();
});

export default EventSchema;

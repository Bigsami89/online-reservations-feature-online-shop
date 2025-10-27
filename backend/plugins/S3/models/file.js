import mongoose from "mongoose";

const { Schema } = mongoose;

const FILE_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
];

export const FileSchema = Schema(
  {
    key: {
      type: String,
      required: true, // S3 object key
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true, // Original filename
    },
    type: {
      type: String,
      required: true, // MIME type, e.g., 'image/png'
      enum: FILE_TYPES,
    },
    size: {
      type: Number,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

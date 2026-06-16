import mongoose from "mongoose";

const providerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    businessName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    siret: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 30,
    },
    providerType: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      maxlength: 255,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
    },
    photo: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 3000,
    },
    status: {
      type: String,
      enum: ["DRAFT", "ACTIVE", "SUSPENDED"],
      default: "DRAFT",
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, returnedObject) {
        delete returnedObject.__v;
        return returnedObject;
      },
    },
  },
);

providerSchema.index({
  businessName: "text",
  providerType: "text",
  city: "text",
  description: "text",
});

export const Provider = mongoose.model("Provider", providerSchema);


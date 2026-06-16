import mongoose from "mongoose";

export const PACK_STATUSES = Object.freeze({
  DRAFT: "DRAFT",
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
});

const packSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    durationLabel: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    activities: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Activity",
        },
      ],
      default: [],
    },
    features: {
      type: [String],
      default: [],
    },
    idealFor: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    gallery: {
      type: [String],
      default: [],
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: Object.values(PACK_STATUSES),
      default: PACK_STATUSES.DRAFT,
      index: true,
    },
    rating: {
      average: { type: Number, min: 0, max: 5, default: 0 },
      count: { type: Number, min: 0, default: 0 },
    },
    views: {
      type: Number,
      min: 0,
      default: 0,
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

packSchema.index({
  name: "text",
  shortDescription: "text",
  description: "text",
  tags: "text",
});

export const Pack = mongoose.model("Pack", packSchema);


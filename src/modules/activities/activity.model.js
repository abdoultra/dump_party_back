import mongoose from "mongoose";

export const ACTIVITY_STATUSES = Object.freeze({
  DRAFT: "DRAFT",
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
});

const ratingSchema = new mongoose.Schema(
  {
    average: { type: Number, min: 0, max: 5, default: 0 },
    count: { type: Number, min: 0, default: 0 },
  },
  { _id: false },
);

const activitySchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
      index: true,
    },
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
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    gallery: {
      type: [String],
      default: [],
      validate: {
        validator: (gallery) => gallery.length <= 10,
        message: "An activity can contain at most 10 images",
      },
    },
    durationLabel: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    minParticipants: {
      type: Number,
      min: 1,
      default: 1,
    },
    maxParticipants: {
      type: Number,
      min: 1,
    },
    included: {
      type: [String],
      default: [],
    },
    accessibility: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: Object.values(ACTIVITY_STATUSES),
      default: ACTIVITY_STATUSES.DRAFT,
      index: true,
    },
    rating: {
      type: ratingSchema,
      default: () => ({ average: 0, count: 0 }),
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

activitySchema.index({
  name: "text",
  shortDescription: "text",
  description: "text",
  category: "text",
  city: "text",
});

activitySchema.pre("validate", function validateParticipants() {
  if (
    this.maxParticipants !== undefined &&
    this.maxParticipants < this.minParticipants
  ) {
    this.invalidate(
      "maxParticipants",
      "Maximum participants must be greater than or equal to minimum participants",
    );
  }
});

export const Activity = mongoose.model("Activity", activitySchema);


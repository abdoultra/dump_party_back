import mongoose from "mongoose";

export const REPORT_TARGET_TYPES = Object.freeze({
  ACTIVITY: "ACTIVITY",
  PROVIDER: "PROVIDER",
  USER: "USER",
  REVIEW: "REVIEW",
  INVOICE: "INVOICE",
});

export const REPORT_STATUSES = Object.freeze({
  OPEN: "OPEN",
  IN_REVIEW: "IN_REVIEW",
  RESOLVED: "RESOLVED",
  DISMISSED: "DISMISSED",
});

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    targetType: {
      type: String,
      enum: Object.values(REPORT_TARGET_TYPES),
      required: true,
      index: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    details: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000,
    },
    status: {
      type: String,
      enum: Object.values(REPORT_STATUSES),
      default: REPORT_STATUSES.OPEN,
      index: true,
    },
    resolutionNote: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    handledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    handledAt: Date,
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

reportSchema.index(
  { reporter: 1, targetType: 1, targetId: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ["OPEN", "IN_REVIEW"] },
    },
  },
);

export const Report = mongoose.model("Report", reportSchema);


import mongoose from "mongoose";

export const CONTACT_STATUSES = Object.freeze({
  NEW: "NEW",
  IN_PROGRESS: "IN_PROGRESS",
  RESOLVED: "RESOLVED",
  SPAM: "SPAM",
});

const contactMessageSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    lastName: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 255,
      index: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    status: {
      type: String,
      enum: Object.values(CONTACT_STATUSES),
      default: CONTACT_STATUSES.NEW,
      index: true,
    },
    source: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "LANDING_PAGE",
    },
    locale: {
      type: String,
      trim: true,
      maxlength: 10,
      default: "fr",
    },
    ipAddress: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    userAgent: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    handledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    handledAt: Date,
    resolutionNote: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, returnedObject) {
        delete returnedObject.ipAddress;
        delete returnedObject.userAgent;
        delete returnedObject.__v;
        return returnedObject;
      },
    },
  },
);

contactMessageSchema.index({ status: 1, createdAt: -1 });

export const ContactMessage = mongoose.model(
  "ContactMessage",
  contactMessageSchema,
);

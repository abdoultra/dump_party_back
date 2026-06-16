import mongoose from "mongoose";

export const EMAIL_TYPES = Object.freeze({
  PASSWORD_RESET: "PASSWORD_RESET",
  EMAIL_VERIFICATION: "EMAIL_VERIFICATION",
  CONTACT_RECEIVED: "CONTACT_RECEIVED",
  NEWSLETTER_WELCOME: "NEWSLETTER_WELCOME",
});

export const EMAIL_STATUSES = Object.freeze({
  PENDING: "PENDING",
  LOGGED: "LOGGED",
  SENT: "SENT",
  FAILED: "FAILED",
});

const emailDeliverySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(EMAIL_TYPES),
      required: true,
      index: true,
    },
    recipient: {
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
      maxlength: 300,
    },
    status: {
      type: String,
      enum: Object.values(EMAIL_STATUSES),
      default: EMAIL_STATUSES.PENDING,
      index: true,
    },
    transport: {
      type: String,
      enum: ["LOG", "SMTP"],
      required: true,
    },
    resourceType: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    resourceId: mongoose.Schema.Types.ObjectId,
    providerMessageId: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    errorMessage: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    sentAt: Date,
    failedAt: Date,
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

emailDeliverySchema.index({ status: 1, createdAt: -1 });

export const EmailDelivery = mongoose.model(
  "EmailDelivery",
  emailDeliverySchema,
);

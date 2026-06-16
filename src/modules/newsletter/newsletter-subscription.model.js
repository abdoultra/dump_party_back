import mongoose from "mongoose";

export const NEWSLETTER_STATUSES = Object.freeze({
  ACTIVE: "ACTIVE",
  UNSUBSCRIBED: "UNSUBSCRIBED",
});

const newsletterSubscriptionSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 255,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(NEWSLETTER_STATUSES),
      default: NEWSLETTER_STATUSES.ACTIVE,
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
    consentAt: {
      type: Date,
      required: true,
    },
    unsubscribedAt: Date,
    unsubscribeTokenHash: {
      type: String,
      required: true,
      select: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, returnedObject) {
        delete returnedObject.unsubscribeTokenHash;
        delete returnedObject.__v;
        return returnedObject;
      },
    },
  },
);

export const NewsletterSubscription = mongoose.model(
  "NewsletterSubscription",
  newsletterSubscriptionSchema,
);

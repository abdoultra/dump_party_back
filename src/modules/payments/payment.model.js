import mongoose from "mongoose";

export const PAYMENT_METHODS = Object.freeze({
  CARD: "CARD",
  APPLE_PAY: "APPLE_PAY",
  GOOGLE_PAY: "GOOGLE_PAY",
  PAYPAL: "PAYPAL",
});

export const PAYMENT_STATUSES = Object.freeze({
  PENDING: "PENDING",
  SUCCEEDED: "SUCCEEDED",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
});

const billingAddressSchema = new mongoose.Schema(
  {
    street: { type: String, required: true, trim: true, maxlength: 255 },
    city: { type: String, required: true, trim: true, maxlength: 100 },
    postalCode: { type: String, required: true, trim: true, maxlength: 20 },
    country: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      default: "France",
    },
  },
  { _id: false },
);

const paymentSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      unique: true,
      index: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    bookingIds: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Booking",
        },
      ],
      required: true,
    },
    subtotal: { type: Number, required: true, min: 0 },
    taxAmount: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, required: true, min: 0, max: 100 },
    discountAmount: { type: Number, required: true, min: 0 },
    amount: { type: Number, required: true, min: 0 },
    currency: {
      type: String,
      required: true,
      enum: ["EUR"],
      default: "EUR",
    },
    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHODS),
      required: true,
    },
    paymentMethodLabel: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUSES),
      default: PAYMENT_STATUSES.PENDING,
      index: true,
    },
    billingAddress: {
      type: billingAddressSchema,
      required: true,
    },
    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 100,
    },
    termsAcceptedAt: {
      type: Date,
      required: true,
    },
    paidAt: Date,
    refundedAt: Date,
    failureReason: {
      type: String,
      trim: true,
      maxlength: 1000,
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

export const Payment = mongoose.model("Payment", paymentSchema);

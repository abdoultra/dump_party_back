import mongoose from "mongoose";

export const EVENT_STATUSES = Object.freeze({
  DRAFT: "DRAFT",
  PLANNING: "PLANNING",
  CONFIRMED: "CONFIRMED",
  CANCELLED: "CANCELLED",
  COMPLETED: "COMPLETED",
});

export const EVENT_FINANCIAL_STATUSES = Object.freeze({
  UNPAID: "UNPAID",
  PAID: "PAID",
  REFUND_PENDING: "REFUND_PENDING",
  REFUNDED: "REFUNDED",
});

const eventSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    pack: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pack",
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 3000,
    },
    type: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    guestCount: {
      type: Number,
      required: true,
      min: 1,
    },
    budget: {
      type: Number,
      min: 0,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(EVENT_STATUSES),
      default: EVENT_STATUSES.DRAFT,
      index: true,
    },
    financialStatus: {
      type: String,
      enum: Object.values(EVENT_FINANCIAL_STATUSES),
      default: EVENT_FINANCIAL_STATUSES.UNPAID,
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

eventSchema.pre("validate", function validateDates() {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate("endDate", "End date must be after start date");
  }
});

export const Event = mongoose.model("Event", eventSchema);

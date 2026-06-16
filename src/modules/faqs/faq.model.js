import mongoose from "mongoose";

export const FAQ_STATUSES = Object.freeze({
  DRAFT: "DRAFT",
  PUBLISHED: "PUBLISHED",
  ARCHIVED: "ARCHIVED",
});

const faqSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    answer: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      index: true,
    },
    order: {
      type: Number,
      min: 0,
      default: 0,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(FAQ_STATUSES),
      default: FAQ_STATUSES.DRAFT,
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

faqSchema.index({
  question: "text",
  answer: "text",
  category: "text",
});

export const Faq = mongoose.model("Faq", faqSchema);

import { ApiError } from "../../common/utils/api-error.js";
import { Faq, FAQ_STATUSES } from "./faq.model.js";

export async function listPublicFaqs(input) {
  const filter = { status: FAQ_STATUSES.PUBLISHED };
  applyFaqFilters(filter, input);

  const items = await Faq.find(filter).sort({
    category: 1,
    order: 1,
    createdAt: 1,
  });

  return { items, total: items.length };
}

export async function listAdminFaqs(input) {
  const { status, page, limit } = input;
  const filter = {};
  if (status) filter.status = status;
  applyFaqFilters(filter, input);

  const [items, total] = await Promise.all([
    Faq.find(filter)
      .sort({ category: 1, order: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Faq.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function createFaq(input) {
  return Faq.create(input);
}

export async function updateFaq(faqId, input) {
  const faq = await Faq.findByIdAndUpdate(
    faqId,
    { $set: input },
    { returnDocument: "after", runValidators: true },
  );
  if (!faq) throw new ApiError(404, "FAQ not found");
  return faq;
}

export async function archiveFaq(faqId) {
  const faq = await Faq.findByIdAndUpdate(
    faqId,
    { $set: { status: FAQ_STATUSES.ARCHIVED } },
    { returnDocument: "after" },
  );
  if (!faq) throw new ApiError(404, "FAQ not found");
  return faq;
}

function applyFaqFilters(filter, input) {
  if (input.category) filter.category = input.category;
  if (input.search) {
    const regex = new RegExp(escapeRegExp(input.search), "i");
    filter.$or = [
      { question: regex },
      { answer: regex },
      { category: regex },
    ];
  }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

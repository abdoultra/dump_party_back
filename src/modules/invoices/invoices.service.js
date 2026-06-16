import { ApiError } from "../../common/utils/api-error.js";
import { Invoice } from "./invoice.model.js";

const invoicePopulate = [
  { path: "event", select: "title location startDate endDate" },
  {
    path: "client",
    select: "firstName lastName email",
  },
  {
    path: "payment",
    select: "paymentMethod paymentMethodLabel status paidAt",
  },
];

export async function listOwnInvoices(userId, input) {
  const { page, limit } = input;
  const [items, total] = await Promise.all([
    Invoice.find({ client: userId })
      .populate(invoicePopulate)
      .sort({ issuedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Invoice.countDocuments({ client: userId }),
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

export async function getOwnInvoice(userId, invoiceId) {
  const invoice = await Invoice.findOne({
    _id: invoiceId,
    client: userId,
  }).populate(invoicePopulate);
  if (!invoice) throw new ApiError(404, "Invoice not found");
  return invoice;
}


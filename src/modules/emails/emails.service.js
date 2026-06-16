import { env } from "../../config/env.js";
import {
  EmailDelivery,
  EMAIL_STATUSES,
} from "./email-delivery.model.js";
import { deliverEmail } from "./email.transport.js";

export async function sendEmailSafely({
  recipient,
  template,
  resourceType,
  resourceId,
}) {
  let delivery;

  try {
    delivery = await EmailDelivery.create({
      type: template.type,
      recipient,
      subject: template.subject,
      transport: env.EMAIL_TRANSPORT,
      resourceType,
      resourceId,
    });

    const result = await deliverEmail({
      ...template,
      to: recipient,
    });

    delivery.status =
      env.EMAIL_TRANSPORT === "LOG"
        ? EMAIL_STATUSES.LOGGED
        : EMAIL_STATUSES.SENT;
    delivery.providerMessageId = result.messageId;
    delivery.sentAt = new Date();
    await delivery.save();
    return delivery;
  } catch (error) {
    console.error("Transactional email delivery failed:", error.message);

    if (delivery) {
      delivery.status = EMAIL_STATUSES.FAILED;
      delivery.errorMessage = error.message;
      delivery.failedAt = new Date();
      await delivery.save().catch(() => {});
    }

    return null;
  }
}

export async function listEmailDeliveries(input) {
  const { search, status, type, page, limit } = input;
  const filter = {};
  if (status) filter.status = status;
  if (type) filter.type = type;
  if (search) {
    const regex = new RegExp(escapeRegExp(search), "i");
    filter.$or = [{ recipient: regex }, { subject: regex }];
  }

  const [items, total] = await Promise.all([
    EmailDelivery.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    EmailDelivery.countDocuments(filter),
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

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

import { createHash, randomBytes } from "node:crypto";
import { ApiError } from "../../common/utils/api-error.js";
import { buildNewsletterWelcomeEmail } from "../emails/email.templates.js";
import { sendEmailSafely } from "../emails/emails.service.js";
import {
  NewsletterSubscription,
  NEWSLETTER_STATUSES,
} from "./newsletter-subscription.model.js";

export async function subscribeToNewsletter(input) {
  const token = randomBytes(32).toString("hex");
  const now = new Date();

  const subscription = await NewsletterSubscription.findOneAndUpdate(
    { email: input.email },
    {
      $set: {
        status: NEWSLETTER_STATUSES.ACTIVE,
        source: input.source,
        locale: input.locale,
        consentAt: now,
        unsubscribedAt: null,
        unsubscribeTokenHash: hashToken(token),
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
    },
  );

  await sendEmailSafely({
    recipient: subscription.email,
    template: buildNewsletterWelcomeEmail({
      unsubscribeToken: token,
    }),
    resourceType: "NEWSLETTER_SUBSCRIPTION",
    resourceId: subscription._id,
  });

  return { subscription, unsubscribeToken: token };
}

export async function unsubscribeFromNewsletter(token) {
  const subscription = await NewsletterSubscription.findOneAndUpdate(
    {
      unsubscribeTokenHash: hashToken(token),
      status: NEWSLETTER_STATUSES.ACTIVE,
    },
    {
      $set: {
        status: NEWSLETTER_STATUSES.UNSUBSCRIBED,
        unsubscribedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );

  if (!subscription) {
    throw new ApiError(404, "Newsletter subscription not found");
  }
  return subscription;
}

export async function listNewsletterSubscriptions(input) {
  const { search, status, page, limit } = input;
  const filter = {};
  if (status) filter.status = status;
  if (search) filter.email = new RegExp(escapeRegExp(search), "i");

  const [items, total] = await Promise.all([
    NewsletterSubscription.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    NewsletterSubscription.countDocuments(filter),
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

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

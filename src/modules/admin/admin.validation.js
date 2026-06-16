import { z } from "zod";
import { CONTACT_STATUSES } from "../contact/contact-message.model.js";
import {
  EMAIL_STATUSES,
  EMAIL_TYPES,
} from "../emails/email-delivery.model.js";
import { NEWSLETTER_STATUSES } from "../newsletter/newsletter-subscription.model.js";
import { PACK_STATUSES } from "../packs/pack.model.js";
import { REPORT_STATUSES } from "../reports/report.model.js";
import { REFUND_STATUSES } from "../refunds/refund.model.js";
import { REVIEW_STATUSES } from "../reviews/review.model.js";
import { USER_ROLES } from "../users/user.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

const paginationQuery = {
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(25),
};

export const adminOverviewSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({}),
});

export const adminListUsersSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    ...paginationQuery,
    search: z.string().trim().min(1).max(100).optional(),
    role: z.enum(Object.values(USER_ROLES)).optional(),
    isActive: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
  }),
});

export const adminUserStatusSchema = z.object({
  body: z.object({ isActive: z.boolean() }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const adminListProvidersSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    ...paginationQuery,
    search: z.string().trim().min(1).max(100).optional(),
    status: z.enum(["DRAFT", "ACTIVE", "SUSPENDED"]).optional(),
  }),
});

export const adminProviderStatusSchema = z.object({
  body: z.object({
    status: z.enum(["DRAFT", "ACTIVE", "SUSPENDED"]),
  }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const adminListPacksSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    ...paginationQuery,
    status: z.enum(Object.values(PACK_STATUSES)).optional(),
  }),
});

export const adminListReviewsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    ...paginationQuery,
    status: z.enum(Object.values(REVIEW_STATUSES)).optional(),
  }),
});

export const adminModerateReviewSchema = z.object({
  body: z.object({
    status: z.enum(Object.values(REVIEW_STATUSES)),
    reason: z.string().trim().min(3).max(1000),
  }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const adminListReportsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    ...paginationQuery,
    status: z.enum(Object.values(REPORT_STATUSES)).optional(),
  }),
});

export const adminHandleReportSchema = z.object({
  body: z.object({
    status: z.enum([
      REPORT_STATUSES.IN_REVIEW,
      REPORT_STATUSES.RESOLVED,
      REPORT_STATUSES.DISMISSED,
    ]),
    resolutionNote: z.string().trim().min(3).max(2000),
  }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const adminListNewsletterSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    ...paginationQuery,
    search: z.string().trim().min(1).max(100).optional(),
    status: z.enum(Object.values(NEWSLETTER_STATUSES)).optional(),
  }),
});

export const adminListContactMessagesSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    ...paginationQuery,
    search: z.string().trim().min(1).max(100).optional(),
    status: z.enum(Object.values(CONTACT_STATUSES)).optional(),
  }),
});

export const adminListEmailsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    ...paginationQuery,
    search: z.string().trim().min(1).max(100).optional(),
    status: z.enum(Object.values(EMAIL_STATUSES)).optional(),
    type: z.enum(Object.values(EMAIL_TYPES)).optional(),
  }),
});

export const adminHandleContactMessageSchema = z.object({
  body: z.object({
    status: z.enum([
      CONTACT_STATUSES.IN_PROGRESS,
      CONTACT_STATUSES.RESOLVED,
      CONTACT_STATUSES.SPAM,
    ]),
    resolutionNote: z.string().trim().min(3).max(2000).optional(),
  }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const adminListRefundsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    ...paginationQuery,
    status: z.enum(Object.values(REFUND_STATUSES)).optional(),
  }),
});

export const adminDecideRefundSchema = z.object({
  body: z.object({
    decision: z.enum(["APPROVE", "REJECT"]),
    note: z.string().trim().min(3).max(2000),
  }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

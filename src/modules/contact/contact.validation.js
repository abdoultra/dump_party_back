import { z } from "zod";
import { CONTACT_STATUSES } from "./contact-message.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

export const createContactMessageSchema = z.object({
  body: z.object({
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().max(100).optional(),
    email: z.email().max(255).transform((email) => email.toLowerCase()),
    subject: z.string().trim().min(3).max(150),
    message: z.string().trim().min(10).max(5000),
    privacyAccepted: z.literal(true, {
      error: "Privacy consent is required",
    }),
    locale: z.enum(["fr", "en"]).default("fr"),
    source: z.string().trim().min(1).max(100).default("LANDING_PAGE"),
    website: z.string().trim().max(200).optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const adminListContactMessagesSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().trim().min(1).max(100).optional(),
    status: z.enum(Object.values(CONTACT_STATUSES)).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(25),
  }),
});

export const adminUpdateContactMessageSchema = z.object({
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

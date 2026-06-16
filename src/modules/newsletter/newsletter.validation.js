import { z } from "zod";
import { NEWSLETTER_STATUSES } from "./newsletter-subscription.model.js";

export const subscribeNewsletterSchema = z.object({
  body: z.object({
    email: z.email().max(255).transform((email) => email.toLowerCase()),
    consent: z.literal(true, {
      error: "Newsletter consent is required",
    }),
    locale: z.enum(["fr", "en"]).default("fr"),
    source: z.string().trim().min(1).max(100).default("LANDING_PAGE"),
    website: z.string().trim().max(200).optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const unsubscribeNewsletterSchema = z.object({
  body: z.object({}),
  params: z.object({
    token: z.string().regex(/^[a-f\d]{64}$/i, "Invalid unsubscribe token"),
  }),
  query: z.object({}),
});

export const adminListNewsletterSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().trim().min(1).max(100).optional(),
    status: z.enum(Object.values(NEWSLETTER_STATUSES)).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(25),
  }),
});

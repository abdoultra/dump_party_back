import { z } from "zod";
import { FAQ_STATUSES } from "./faq.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

const faqFields = {
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(10).max(5000),
  category: z.string().trim().min(2).max(100),
  order: z.coerce.number().int().nonnegative().max(10000).optional(),
  status: z.enum(Object.values(FAQ_STATUSES)).optional(),
};

export const listPublicFaqsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    category: z.string().trim().min(2).max(100).optional(),
    search: z.string().trim().min(2).max(100).optional(),
  }),
});

export const listAdminFaqsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    category: z.string().trim().min(2).max(100).optional(),
    status: z.enum(Object.values(FAQ_STATUSES)).optional(),
    search: z.string().trim().min(2).max(100).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(25),
  }),
});

export const createFaqSchema = z.object({
  body: z.object(faqFields),
  params: z.object({}),
  query: z.object({}),
});

export const updateFaqSchema = z.object({
  body: z
    .object(
      Object.fromEntries(
        Object.entries(faqFields).map(([key, schema]) => [
          key,
          schema.optional(),
        ]),
      ),
    )
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field must be provided",
    }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const faqIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

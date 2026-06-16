import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

export const createReviewSchema = z.object({
  body: z.object({
    booking: objectIdSchema,
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().min(3).max(2000),
    anonymous: z.boolean().default(false),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const listActivityReviewsSchema = z.object({
  body: z.object({}),
  params: z.object({ activityId: objectIdSchema }),
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});

export const reviewIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});


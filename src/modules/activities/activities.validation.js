import { z } from "zod";
import { ACTIVITY_STATUSES } from "./activity.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

const stringListSchema = z.array(z.string().trim().min(1).max(200)).max(20);

const activityFields = {
  name: z.string().trim().min(1).max(150),
  shortDescription: z.string().trim().max(300).optional(),
  description: z.string().trim().min(1).max(5000),
  price: z.coerce.number().nonnegative().max(1000000),
  category: z.string().trim().min(1).max(100),
  city: z.string().trim().min(1).max(100),
  gallery: z.array(z.url().max(2000)).max(10).optional(),
  durationLabel: z.string().trim().min(1).max(100).optional(),
  minParticipants: z.coerce.number().int().positive().optional(),
  maxParticipants: z.coerce.number().int().positive().optional(),
  included: stringListSchema.optional(),
  accessibility: stringListSchema.optional(),
  status: z.enum(Object.values(ACTIVITY_STATUSES)).optional(),
};

function validateParticipants(body, context) {
  if (
    body.minParticipants !== undefined &&
    body.maxParticipants !== undefined &&
    body.maxParticipants < body.minParticipants
  ) {
    context.addIssue({
      code: "custom",
      path: ["maxParticipants"],
      message:
        "Maximum participants must be greater than or equal to minimum participants",
    });
  }
}

export const createActivitySchema = z.object({
  body: z.object(activityFields).superRefine(validateParticipants),
  params: z.object({}),
  query: z.object({}),
});

export const updateActivitySchema = z.object({
  body: z
    .object(
      Object.fromEntries(
        Object.entries(activityFields).map(([key, schema]) => [
          key,
          schema.optional(),
        ]),
      ),
    )
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field must be provided",
    })
    .superRefine(validateParticipants),
  params: z.object({
    id: objectIdSchema,
  }),
  query: z.object({}),
});

export const activityIdSchema = z.object({
  body: z.object({}),
  params: z.object({
    id: objectIdSchema,
  }),
  query: z.object({}),
});

export const listActivitiesSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().trim().min(1).max(100).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    city: z.string().trim().min(1).max(100).optional(),
    provider: objectIdSchema.optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    sort: z
      .enum(["newest", "price_asc", "price_desc", "rating"])
      .default("newest"),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});

export const listOwnActivitiesSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    status: z.enum(Object.values(ACTIVITY_STATUSES)).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});


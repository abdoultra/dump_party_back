import { z } from "zod";
import { PACK_STATUSES } from "./pack.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

const shortStringList = z.array(z.string().trim().min(1).max(200)).max(20);

const packFields = {
  name: z.string().trim().min(1).max(150),
  shortDescription: z.string().trim().max(300).optional(),
  description: z.string().trim().min(1).max(5000),
  price: z.coerce.number().nonnegative().max(1000000),
  durationLabel: z.string().trim().min(1).max(100),
  activities: z.array(objectIdSchema).max(20).optional(),
  features: shortStringList.optional(),
  idealFor: shortStringList.optional(),
  tags: shortStringList.optional(),
  gallery: z.array(z.url().max(2000)).max(10).optional(),
  isPopular: z.boolean().optional(),
  status: z.enum(Object.values(PACK_STATUSES)).optional(),
};

export const createPackSchema = z.object({
  body: z.object(packFields),
  params: z.object({}),
  query: z.object({}),
});

export const updatePackSchema = z.object({
  body: z
    .object(
      Object.fromEntries(
        Object.entries(packFields).map(([key, schema]) => [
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

export const packIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const listPacksSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().trim().min(1).max(100).optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
    popular: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});


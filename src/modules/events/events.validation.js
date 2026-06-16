import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

const eventFields = {
  pack: objectIdSchema.optional(),
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().max(3000).optional(),
  type: z.string().trim().min(1).max(100).optional(),
  location: z.string().trim().min(1).max(255),
  guestCount: z.coerce.number().int().positive().max(10000),
  budget: z.coerce.number().nonnegative().max(10000000).optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
};

function validateDates(body, context) {
  if (body.startDate && body.endDate && body.endDate < body.startDate) {
    context.addIssue({
      code: "custom",
      path: ["endDate"],
      message: "End date must be after start date",
    });
  }
}

export const createEventSchema = z.object({
  body: z.object(eventFields).superRefine(validateDates),
  params: z.object({}),
  query: z.object({}),
});

export const updateEventSchema = z.object({
  body: z
    .object(
      Object.fromEntries(
        Object.entries(eventFields).map(([key, schema]) => [
          key,
          schema.optional(),
        ]),
      ),
    )
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field must be provided",
    })
    .superRefine(validateDates),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const eventIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const listEventsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    status: z
      .enum(["DRAFT", "PLANNING", "CONFIRMED", "CANCELLED", "COMPLETED"])
      .optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});


import { z } from "zod";
import { BOOKING_STATUSES } from "./booking.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

export const createBookingSchema = z.object({
  body: z.object({
    event: objectIdSchema,
    activity: objectIdSchema,
    scheduledAt: z.coerce.date(),
    participants: z.coerce.number().int().positive().max(10000),
    quantity: z.coerce.number().int().positive().max(100).default(1),
    notes: z.string().trim().max(2000).optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const bookingIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const listBookingsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    status: z.enum(Object.values(BOOKING_STATUSES)).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});

export const decideBookingSchema = z.object({
  body: z.object({
    decision: z.enum(["ACCEPT", "REFUSE"]),
    reason: z.string().trim().min(1).max(1000).optional(),
  }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const cancelBookingSchema = z.object({
  body: z.object({
    reason: z.string().trim().min(1).max(1000).optional(),
  }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const completeBookingSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

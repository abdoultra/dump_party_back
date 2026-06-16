import { z } from "zod";
import { PAYMENT_METHODS } from "./payment.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

export const createPaymentSchema = z.object({
  body: z.object({
    event: objectIdSchema,
    paymentMethod: z.enum(Object.values(PAYMENT_METHODS)),
    paymentMethodLabel: z.string().trim().min(1).max(100).optional(),
    idempotencyKey: z.string().trim().min(8).max(100),
    acceptedTerms: z.literal(true),
    billingAddress: z.object({
      street: z.string().trim().min(1).max(255),
      city: z.string().trim().min(1).max(100),
      postalCode: z.string().trim().min(1).max(20),
      country: z.string().trim().min(1).max(100).default("France"),
    }),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const paymentIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const listPaymentsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});


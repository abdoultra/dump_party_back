import { z } from "zod";
import { REFUND_STATUSES } from "./refund.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

export const createRefundSchema = z.object({
  body: z.object({
    payment: objectIdSchema,
    reason: z.string().trim().min(10).max(2000),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const refundIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const listRefundsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    status: z.enum(Object.values(REFUND_STATUSES)).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});

export const adminListRefundsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    status: z.enum(Object.values(REFUND_STATUSES)).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(25),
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

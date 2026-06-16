import { z } from "zod";
import { REPORT_TARGET_TYPES } from "./report.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

export const createReportSchema = z.object({
  body: z.object({
    targetType: z.enum(Object.values(REPORT_TARGET_TYPES)),
    targetId: objectIdSchema,
    reason: z.string().trim().min(3).max(100),
    details: z.string().trim().min(10).max(3000),
  }),
  params: z.object({}),
  query: z.object({}),
});


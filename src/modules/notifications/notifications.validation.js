import { z } from "zod";
import { NOTIFICATION_TYPES } from "./notification.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

export const listNotificationsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    unreadOnly: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),
    type: z.enum(Object.values(NOTIFICATION_TYPES)).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});

export const notificationIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const emptyNotificationSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({}),
});

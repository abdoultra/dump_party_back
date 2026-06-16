import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { validate } from "../../common/middleware/validate.js";
import {
  listMine,
  readAll,
  readOne,
  removeOne,
  unreadCount,
} from "./notifications.controller.js";
import {
  emptyNotificationSchema,
  listNotificationsSchema,
  notificationIdSchema,
} from "./notifications.validation.js";

export const notificationsRouter = Router();

notificationsRouter.use(authenticate);
notificationsRouter.get("/", validate(listNotificationsSchema), listMine);
notificationsRouter.get(
  "/unread-count",
  validate(emptyNotificationSchema),
  unreadCount,
);
notificationsRouter.patch(
  "/read-all",
  validate(emptyNotificationSchema),
  readAll,
);
notificationsRouter.patch(
  "/:id/read",
  validate(notificationIdSchema),
  readOne,
);
notificationsRouter.delete(
  "/:id",
  validate(notificationIdSchema),
  removeOne,
);

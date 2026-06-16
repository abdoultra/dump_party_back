import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  deleteOwnNotification,
  getUnreadNotificationCount,
  listOwnNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "./notifications.service.js";

export const listMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listOwnNotifications(
      request.auth.userId,
      request.validated.query,
    ),
  });
});

export const unreadCount = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await getUnreadNotificationCount(request.auth.userId),
  });
});

export const readOne = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      notification: await markNotificationAsRead(
        request.auth.userId,
        request.validated.params.id,
      ),
    },
  });
});

export const readAll = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await markAllNotificationsAsRead(request.auth.userId),
  });
});

export const removeOne = asyncHandler(async (request, response) => {
  await deleteOwnNotification(
    request.auth.userId,
    request.validated.params.id,
  );
  response.status(204).send();
});

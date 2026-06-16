import { ApiError } from "../../common/utils/api-error.js";
import { Notification } from "./notification.model.js";

export async function createNotification(input) {
  return Notification.create(input);
}

export async function createNotifications(inputs) {
  if (inputs.length === 0) return [];
  return Notification.insertMany(inputs);
}

export async function createNotificationSafely(input) {
  try {
    return await createNotification(input);
  } catch (error) {
    console.error("Unable to create notification:", error.message);
    return null;
  }
}

export async function createNotificationsSafely(inputs) {
  try {
    return await createNotifications(inputs);
  } catch (error) {
    console.error("Unable to create notifications:", error.message);
    return [];
  }
}

export async function listOwnNotifications(userId, input) {
  const { unreadOnly, type, page, limit } = input;
  const filter = { recipient: userId };
  if (unreadOnly) filter.readAt = null;
  if (type) filter.type = type;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .populate("actor", "firstName lastName role photo")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: userId, readAt: null }),
  ]);

  return {
    items,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function getUnreadNotificationCount(userId) {
  return {
    unreadCount: await Notification.countDocuments({
      recipient: userId,
      readAt: null,
    }),
  };
}

export async function markNotificationAsRead(userId, notificationId) {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { $set: { readAt: new Date() } },
    { returnDocument: "after" },
  ).populate("actor", "firstName lastName role photo");

  if (!notification) throw new ApiError(404, "Notification not found");
  return notification;
}

export async function markAllNotificationsAsRead(userId) {
  const result = await Notification.updateMany(
    { recipient: userId, readAt: null },
    { $set: { readAt: new Date() } },
  );

  return {
    updatedCount: result.modifiedCount,
    unreadCount: 0,
  };
}

export async function deleteOwnNotification(userId, notificationId) {
  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    recipient: userId,
  });
  if (!notification) throw new ApiError(404, "Notification not found");
}

import { ApiError } from "../../common/utils/api-error.js";
import {
  Activity,
  ACTIVITY_STATUSES,
} from "../activities/activity.model.js";
import {
  Event,
  EVENT_FINANCIAL_STATUSES,
  EVENT_STATUSES,
} from "../events/event.model.js";
import {
  NOTIFICATION_TYPES,
} from "../notifications/notification.model.js";
import {
  createNotificationSafely,
} from "../notifications/notifications.service.js";
import { Provider } from "../providers/provider.model.js";
import { Booking, BOOKING_STATUSES } from "./booking.model.js";

const populateBooking = [
  { path: "event", select: "title location startDate endDate status" },
  {
    path: "client",
    select: "firstName lastName email photo city",
  },
  {
    path: "activity",
    select: "name price category city durationLabel gallery",
  },
  {
    path: "provider",
    select: "businessName phone email city status",
  },
];

export async function createBooking(userId, input) {
  const event = await Event.findOne({ _id: input.event, user: userId });
  if (!event) throw new ApiError(404, "Event not found");
  if (
    [EVENT_STATUSES.CANCELLED, EVENT_STATUSES.COMPLETED].includes(event.status)
  ) {
    throw new ApiError(409, "This event cannot receive new bookings");
  }

  if (
    input.scheduledAt < event.startDate ||
    input.scheduledAt > event.endDate
  ) {
    throw new ApiError(400, "Booking date must be within the event dates");
  }

  const activity = await Activity.findOne({
    _id: input.activity,
    status: ACTIVITY_STATUSES.ACTIVE,
  });
  if (!activity) throw new ApiError(404, "Activity not found");

  const provider = await Provider.findOne({
    _id: activity.provider,
    status: "ACTIVE",
  });
  if (!provider) throw new ApiError(409, "Provider is not available");

  if (
    input.participants < activity.minParticipants ||
    (activity.maxParticipants &&
      input.participants > activity.maxParticipants)
  ) {
    throw new ApiError(
      400,
      "Participant count is outside the activity capacity",
    );
  }

  const booking = await Booking.create({
    ...input,
    client: userId,
    provider: provider._id,
    unitPrice: activity.price,
    totalAmount: activity.price * input.quantity,
  });

  if (event.status === EVENT_STATUSES.DRAFT) {
    event.status = EVENT_STATUSES.PLANNING;
    await event.save();
  }

  await createNotificationSafely({
    recipient: provider.user,
    actor: userId,
    type: NOTIFICATION_TYPES.BOOKING_CREATED,
    title: "Nouvelle demande de prestation",
    message: `Une nouvelle demande concerne l'activite ${activity.name}.`,
    resourceType: "BOOKING",
    resourceId: booking._id,
    metadata: {
      eventId: event._id,
      activityId: activity._id,
      scheduledAt: booking.scheduledAt,
      participants: booking.participants,
    },
  });

  return Booking.findById(booking._id).populate(populateBooking);
}

export async function listClientBookings(userId, input) {
  return listBookings({ client: userId }, input);
}

export async function listProviderBookings(userId, input) {
  const provider = await Provider.findOne({ user: userId });
  if (!provider) throw new ApiError(404, "Provider profile not found");
  return listBookings({ provider: provider._id }, input);
}

export async function getClientBooking(userId, bookingId) {
  return getBooking({ _id: bookingId, client: userId });
}

export async function getProviderBooking(userId, bookingId) {
  const provider = await Provider.findOne({ user: userId });
  if (!provider) throw new ApiError(404, "Provider profile not found");
  return getBooking({ _id: bookingId, provider: provider._id });
}

export async function decideBooking(userId, bookingId, input) {
  const provider = await Provider.findOne({ user: userId });
  if (!provider) throw new ApiError(404, "Provider profile not found");

  const booking = await Booking.findOne({
    _id: bookingId,
    provider: provider._id,
  });
  if (!booking) throw new ApiError(404, "Booking not found");
  if (booking.status !== BOOKING_STATUSES.PENDING) {
    throw new ApiError(409, "This booking has already been processed");
  }

  if (input.decision === "REFUSE" && !input.reason) {
    throw new ApiError(400, "A refusal reason is required");
  }

  booking.status =
    input.decision === "ACCEPT"
      ? BOOKING_STATUSES.ACCEPTED
      : BOOKING_STATUSES.REFUSED;
  booking.refusalReason =
    input.decision === "REFUSE" ? input.reason : undefined;
  booking.decidedAt = new Date();
  await booking.save();

  await createNotificationSafely({
    recipient: booking.client,
    actor: userId,
    type:
      booking.status === BOOKING_STATUSES.ACCEPTED
        ? NOTIFICATION_TYPES.BOOKING_ACCEPTED
        : NOTIFICATION_TYPES.BOOKING_REFUSED,
    title:
      booking.status === BOOKING_STATUSES.ACCEPTED
        ? "Demande acceptee"
        : "Demande refusee",
    message:
      booking.status === BOOKING_STATUSES.ACCEPTED
        ? "Le prestataire a accepte votre demande de prestation."
        : `Le prestataire a refuse votre demande${
            input.reason ? ` : ${input.reason}` : "."
          }`,
    resourceType: "BOOKING",
    resourceId: booking._id,
    metadata: {
      status: booking.status,
      reason: booking.refusalReason,
    },
  });

  return booking.populate(populateBooking);
}

export async function cancelClientBooking(userId, bookingId, input) {
  const booking = await Booking.findOne({ _id: bookingId, client: userId });
  if (!booking) throw new ApiError(404, "Booking not found");
  const provider = await Provider.findById(booking.provider);
  if (!provider) throw new ApiError(404, "Provider profile not found");

  return cancelBooking(
    booking,
    BOOKING_STATUSES.CANCELLED_BY_CLIENT,
    input.reason,
    {
      recipient: provider.user,
      actor: userId,
      message: "Le client a annule sa demande de prestation.",
    },
  );
}

export async function cancelProviderBooking(userId, bookingId, input) {
  const provider = await Provider.findOne({ user: userId });
  if (!provider) throw new ApiError(404, "Provider profile not found");
  const booking = await Booking.findOne({
    _id: bookingId,
    provider: provider._id,
  });
  if (!booking) throw new ApiError(404, "Booking not found");

  return cancelBooking(
    booking,
    BOOKING_STATUSES.CANCELLED_BY_PROVIDER,
    input.reason,
    {
      recipient: booking.client,
      actor: userId,
      message: "Le prestataire a annule la prestation.",
    },
  );
}

export async function completeProviderBooking(userId, bookingId) {
  const provider = await Provider.findOne({ user: userId });
  if (!provider) throw new ApiError(404, "Provider profile not found");

  const booking = await Booking.findOne({
    _id: bookingId,
    provider: provider._id,
  });
  if (!booking) throw new ApiError(404, "Booking not found");
  if (booking.status !== BOOKING_STATUSES.ACCEPTED) {
    throw new ApiError(409, "Only an accepted booking can be completed");
  }
  if (booking.scheduledAt > new Date()) {
    throw new ApiError(409, "A future booking cannot be completed");
  }

  const event = await Event.findById(booking.event);
  if (event?.financialStatus !== EVENT_FINANCIAL_STATUSES.PAID) {
    throw new ApiError(409, "The booking must be paid before completion");
  }

  booking.status = BOOKING_STATUSES.COMPLETED;
  await booking.save();

  await createNotificationSafely({
    recipient: booking.client,
    actor: userId,
    type: NOTIFICATION_TYPES.BOOKING_COMPLETED,
    title: "Prestation terminee",
    message:
      "Votre prestation est terminee. Vous pouvez maintenant laisser un avis.",
    resourceType: "BOOKING",
    resourceId: booking._id,
    metadata: {
      activityId: booking.activity,
      reviewAvailable: true,
    },
  });

  return booking.populate(populateBooking);
}

async function listBookings(ownerFilter, input) {
  const { status, page, limit } = input;
  const filter = { ...ownerFilter };
  if (status) filter.status = status;

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate(populateBooking)
      .sort({ scheduledAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

async function getBooking(filter) {
  const booking = await Booking.findOne(filter).populate(populateBooking);
  if (!booking) throw new ApiError(404, "Booking not found");
  return booking;
}

async function cancelBooking(booking, status, reason, notification) {
  const event = await Event.findById(booking.event);
  if (event?.financialStatus === EVENT_FINANCIAL_STATUSES.PAID) {
    throw new ApiError(
      409,
      "A paid booking must use the event refund flow",
    );
  }

  if (
    [
      BOOKING_STATUSES.REFUSED,
      BOOKING_STATUSES.CANCELLED_BY_CLIENT,
      BOOKING_STATUSES.CANCELLED_BY_PROVIDER,
      BOOKING_STATUSES.COMPLETED,
    ].includes(booking.status)
  ) {
    throw new ApiError(409, "This booking can no longer be cancelled");
  }

  booking.status = status;
  booking.cancellationReason = reason;
  booking.cancelledAt = new Date();
  await booking.save();

  await createNotificationSafely({
    recipient: notification.recipient,
    actor: notification.actor,
    type: NOTIFICATION_TYPES.BOOKING_CANCELLED,
    title: "Prestation annulee",
    message: `${notification.message}${reason ? ` Motif : ${reason}` : ""}`,
    resourceType: "BOOKING",
    resourceId: booking._id,
    metadata: {
      status,
      reason,
    },
  });

  return booking.populate(populateBooking);
}

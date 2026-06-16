import { ApiError } from "../../common/utils/api-error.js";
import {
  Booking,
  BOOKING_STATUSES,
} from "../bookings/booking.model.js";
import { Pack, PACK_STATUSES } from "../packs/pack.model.js";
import {
  Event,
  EVENT_FINANCIAL_STATUSES,
  EVENT_STATUSES,
} from "./event.model.js";

export async function listOwnEvents(userId, input) {
  const { status, page, limit } = input;
  const filter = { user: userId };
  if (status) filter.status = status;

  const [items, total] = await Promise.all([
    Event.find(filter)
      .populate("pack", "name price durationLabel status")
      .sort({ startDate: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Event.countDocuments(filter),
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

export async function getOwnEvent(userId, eventId) {
  const event = await Event.findOne({ _id: eventId, user: userId }).populate(
    "pack",
    "name price durationLabel status",
  );
  if (!event) throw new ApiError(404, "Event not found");
  return event;
}

export async function createEvent(userId, input) {
  await validatePack(input.pack);
  return Event.create({ ...input, user: userId });
}

export async function updateEvent(userId, eventId, input) {
  const event = await Event.findOne({ _id: eventId, user: userId });
  if (!event) throw new ApiError(404, "Event not found");

  if (
    [EVENT_STATUSES.CANCELLED, EVENT_STATUSES.COMPLETED].includes(event.status)
  ) {
    throw new ApiError(409, "This event can no longer be modified");
  }

  await validatePack(input.pack);
  Object.assign(event, input);
  await event.save();
  return event;
}

export async function cancelEvent(userId, eventId) {
  const event = await Event.findOne({ _id: eventId, user: userId });
  if (!event) throw new ApiError(404, "Event not found");
  if (event.status === EVENT_STATUSES.COMPLETED) {
    throw new ApiError(409, "A completed event cannot be cancelled");
  }
  if (event.financialStatus === EVENT_FINANCIAL_STATUSES.PAID) {
    throw new ApiError(
      409,
      "A paid event must use POST /api/refunds",
    );
  }

  event.status = EVENT_STATUSES.CANCELLED;
  await event.save();

  await Booking.updateMany(
    {
      event: event._id,
      status: {
        $in: [BOOKING_STATUSES.PENDING, BOOKING_STATUSES.ACCEPTED],
      },
    },
    {
      $set: {
        status: BOOKING_STATUSES.CANCELLED_BY_CLIENT,
        cancellationReason: "Event cancelled by client",
        cancelledAt: new Date(),
      },
    },
  );

  return event;
}

async function validatePack(packId) {
  if (!packId) return;
  const exists = await Pack.exists({
    _id: packId,
    status: PACK_STATUSES.ACTIVE,
  });
  if (!exists) throw new ApiError(400, "Selected pack is not available");
}

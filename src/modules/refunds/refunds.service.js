import { ApiError } from "../../common/utils/api-error.js";
import { Booking, BOOKING_STATUSES } from "../bookings/booking.model.js";
import {
  Event,
  EVENT_FINANCIAL_STATUSES,
  EVENT_STATUSES,
} from "../events/event.model.js";
import {
  NOTIFICATION_TYPES,
} from "../notifications/notification.model.js";
import {
  createNotificationsSafely,
} from "../notifications/notifications.service.js";
import { Payment, PAYMENT_STATUSES } from "../payments/payment.model.js";
import { Provider } from "../providers/provider.model.js";
import { Refund, REFUND_STATUSES } from "./refund.model.js";

const refundPopulate = [
  {
    path: "payment",
    select: "amount currency paymentMethod status paidAt",
  },
  {
    path: "event",
    select: "title location startDate endDate status financialStatus",
  },
  {
    path: "client",
    select: "firstName lastName email",
  },
  {
    path: "handledBy",
    select: "firstName lastName email",
  },
];

export async function requestRefund(userId, input) {
  const payment = await Payment.findOne({
    _id: input.payment,
    client: userId,
    status: PAYMENT_STATUSES.SUCCEEDED,
  });
  if (!payment) throw new ApiError(404, "Refundable payment not found");

  const existing = await Refund.findOne({ payment: payment._id });
  if (existing) {
    if (existing.status === REFUND_STATUSES.REQUESTED) {
      return existing.populate(refundPopulate);
    }
    throw new ApiError(409, "This payment already has a refund decision");
  }

  const event = await Event.findOne({
    _id: payment.event,
    user: userId,
    financialStatus: EVENT_FINANCIAL_STATUSES.PAID,
  });
  if (!event) throw new ApiError(409, "This event cannot be refunded");
  if (event.status === EVENT_STATUSES.COMPLETED) {
    throw new ApiError(409, "A completed event cannot be refunded");
  }

  const completedBooking = await Booking.exists({
    event: event._id,
    status: BOOKING_STATUSES.COMPLETED,
  });
  if (completedBooking) {
    throw new ApiError(
      409,
      "An event with a completed booking cannot be refunded",
    );
  }

  const refund = await Refund.create({
    payment: payment._id,
    event: event._id,
    client: userId,
    amount: payment.amount,
    currency: payment.currency,
    reason: input.reason,
  });

  event.financialStatus = EVENT_FINANCIAL_STATUSES.REFUND_PENDING;
  await event.save();

  await createNotificationsSafely([
    {
      recipient: userId,
      type: NOTIFICATION_TYPES.REFUND_REQUESTED,
      title: "Demande de remboursement recue",
      message:
        "Votre demande de remboursement est en cours d'examen.",
      resourceType: "REFUND",
      resourceId: refund._id,
      metadata: {
        paymentId: payment._id,
        eventId: event._id,
        amount: payment.amount,
        currency: payment.currency,
      },
    },
  ]);

  return Refund.findById(refund._id).populate(refundPopulate);
}

export async function listOwnRefunds(userId, input) {
  return listRefunds({ client: userId }, input, 50);
}

export async function getOwnRefund(userId, refundId) {
  const refund = await Refund.findOne({
    _id: refundId,
    client: userId,
  }).populate(refundPopulate);
  if (!refund) throw new ApiError(404, "Refund not found");
  return refund;
}

export async function listAdminRefunds(input) {
  return listRefunds({}, input, 100);
}

export async function decideRefund(adminId, refundId, input) {
  const refund = await Refund.findById(refundId);
  if (!refund) throw new ApiError(404, "Refund not found");
  if (refund.status !== REFUND_STATUSES.REQUESTED) {
    throw new ApiError(409, "This refund has already been processed");
  }

  const [payment, event] = await Promise.all([
    Payment.findById(refund.payment),
    Event.findById(refund.event),
  ]);
  if (!payment || !event) {
    throw new ApiError(409, "Refund resources are incomplete");
  }

  const now = new Date();
  refund.handledBy = adminId;
  refund.handledAt = now;
  refund.decisionNote = input.note;

  if (input.decision === "APPROVE") {
    refund.status = REFUND_STATUSES.APPROVED;
    refund.refundedAt = now;
    payment.status = PAYMENT_STATUSES.REFUNDED;
    payment.refundedAt = now;
    event.status = EVENT_STATUSES.CANCELLED;
    event.financialStatus = EVENT_FINANCIAL_STATUSES.REFUNDED;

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
          cancellationReason: "Event refunded",
          cancelledAt: now,
        },
      },
    );
  } else {
    refund.status = REFUND_STATUSES.REJECTED;
    event.financialStatus = EVENT_FINANCIAL_STATUSES.PAID;
  }

  await Promise.all([refund.save(), payment.save(), event.save()]);

  const bookings = await Booking.find({ event: event._id }).select("provider");
  const providers = await Provider.find({
    _id: { $in: bookings.map((booking) => booking.provider) },
  }).select("user");

  const approved = refund.status === REFUND_STATUSES.APPROVED;
  await createNotificationsSafely([
    {
      recipient: refund.client,
      actor: adminId,
      type: approved
        ? NOTIFICATION_TYPES.REFUND_APPROVED
        : NOTIFICATION_TYPES.REFUND_REJECTED,
      title: approved
        ? "Remboursement approuve"
        : "Remboursement refuse",
      message: approved
        ? `Votre remboursement de ${refund.amount.toFixed(2)} EUR a ete approuve.`
        : `Votre demande de remboursement a ete refusee : ${input.note}`,
      resourceType: "REFUND",
      resourceId: refund._id,
      metadata: {
        status: refund.status,
        amount: refund.amount,
        currency: refund.currency,
      },
    },
    ...(approved
      ? providers.map((provider) => ({
          recipient: provider.user,
          actor: adminId,
          type: NOTIFICATION_TYPES.REFUND_APPROVED,
          title: "Evenement rembourse",
          message:
            "Un evenement paye a ete rembourse et les prestations ont ete annulees.",
          resourceType: "EVENT",
          resourceId: event._id,
          metadata: { refundId: refund._id },
        }))
      : []),
  ]);

  return Refund.findById(refund._id).populate(refundPopulate);
}

async function listRefunds(ownerFilter, input, maxLimit) {
  const { status, page } = input;
  const limit = Math.min(input.limit, maxLimit);
  const filter = { ...ownerFilter };
  if (status) filter.status = status;

  const [items, total] = await Promise.all([
    Refund.find(filter)
      .populate(refundPopulate)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Refund.countDocuments(filter),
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

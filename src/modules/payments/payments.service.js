import { ApiError } from "../../common/utils/api-error.js";
import { Booking, BOOKING_STATUSES } from "../bookings/booking.model.js";
import {
  Event,
  EVENT_FINANCIAL_STATUSES,
  EVENT_STATUSES,
} from "../events/event.model.js";
import { Invoice } from "../invoices/invoice.model.js";
import { createInvoiceNumber } from "../invoices/invoice-number.js";
import {
  NOTIFICATION_TYPES,
} from "../notifications/notification.model.js";
import {
  createNotificationsSafely,
} from "../notifications/notifications.service.js";
import { Provider } from "../providers/provider.model.js";
import { Payment, PAYMENT_STATUSES } from "./payment.model.js";

const TAX_AMOUNT = 20;
const DISCOUNT_PERCENT = 10;

const paymentPopulate = [
  { path: "event", select: "title location startDate endDate status financialStatus" },
  { path: "bookingIds", select: "activity provider scheduledAt quantity unitPrice totalAmount status" },
];

export async function createSimulatedPayment(userId, input) {
  const existingByKey = await Payment.findOne({
    idempotencyKey: input.idempotencyKey,
  }).populate(paymentPopulate);

  if (existingByKey) {
    if (existingByKey.client.toString() !== userId) {
      throw new ApiError(409, "Idempotency key is already in use");
    }
    if (existingByKey.event._id.toString() !== input.event) {
      throw new ApiError(
        409,
        "Idempotency key belongs to a different event",
      );
    }

    const invoice = await Invoice.findOne({ payment: existingByKey._id });
    return { payment: existingByKey, invoice, reused: true };
  }

  const event = await Event.findOne({ _id: input.event, user: userId });
  if (!event) throw new ApiError(404, "Event not found");
  if (event.status === EVENT_STATUSES.CANCELLED) {
    throw new ApiError(409, "A cancelled event cannot be paid");
  }
  if (event.financialStatus === EVENT_FINANCIAL_STATUSES.PAID) {
    const payment = await Payment.findOne({ event: event._id }).populate(
      paymentPopulate,
    );
    const invoice = payment
      ? await Invoice.findOne({ payment: payment._id })
      : null;
    return { payment, invoice, reused: true };
  }

  const bookings = await Booking.find({
    event: event._id,
    client: userId,
    status: {
      $nin: [
        BOOKING_STATUSES.REFUSED,
        BOOKING_STATUSES.CANCELLED_BY_CLIENT,
        BOOKING_STATUSES.CANCELLED_BY_PROVIDER,
      ],
    },
  })
    .populate("activity", "name")
    .populate("provider", "businessName");

  if (bookings.length === 0) {
    throw new ApiError(409, "The event has no payable bookings");
  }

  const unaccepted = bookings.filter(
    (booking) => booking.status !== BOOKING_STATUSES.ACCEPTED,
  );
  if (unaccepted.length > 0) {
    throw new ApiError(
      409,
      "Every active booking must be accepted before payment",
    );
  }

  const subtotal = roundMoney(
    bookings.reduce((sum, booking) => sum + booking.totalAmount, 0),
  );
  const discountAmount = roundMoney(
    subtotal * (DISCOUNT_PERCENT / 100),
  );
  const amount = roundMoney(subtotal + TAX_AMOUNT - discountAmount);
  const now = new Date();

  let payment;
  let invoice;
  try {
    payment = await Payment.create({
      event: event._id,
      client: userId,
      bookingIds: bookings.map((booking) => booking._id),
      subtotal,
      taxAmount: TAX_AMOUNT,
      discountPercent: DISCOUNT_PERCENT,
      discountAmount,
      amount,
      currency: "EUR",
      paymentMethod: input.paymentMethod,
      paymentMethodLabel: input.paymentMethodLabel,
      billingAddress: input.billingAddress,
      idempotencyKey: input.idempotencyKey,
      termsAcceptedAt: now,
      status: PAYMENT_STATUSES.SUCCEEDED,
      paidAt: now,
    });

    invoice = await Invoice.create({
      payment: payment._id,
      event: event._id,
      client: userId,
      invoiceNumber: createInvoiceNumber(now),
      issuedAt: now,
      currency: "EUR",
      lines: bookings.map((booking) => ({
        booking: booking._id,
        activityName: booking.activity.name,
        providerName: booking.provider.businessName,
        scheduledAt: booking.scheduledAt,
        quantity: booking.quantity,
        unitPrice: booking.unitPrice,
        totalAmount: booking.totalAmount,
      })),
      subtotal,
      taxAmount: TAX_AMOUNT,
      discountPercent: DISCOUNT_PERCENT,
      discountAmount,
      totalAmount: amount,
      billingAddress: input.billingAddress,
    });

    event.status = EVENT_STATUSES.CONFIRMED;
    event.financialStatus = EVENT_FINANCIAL_STATUSES.PAID;
    await event.save();

    const providers = await Provider.find({
      _id: { $in: bookings.map((booking) => booking.provider._id) },
    }).select("user businessName");

    await createNotificationsSafely([
      {
        recipient: userId,
        type: NOTIFICATION_TYPES.PAYMENT_SUCCEEDED,
        title: "Paiement confirme",
        message: `Votre paiement de ${amount.toFixed(2)} EUR a ete confirme.`,
        resourceType: "PAYMENT",
        resourceId: payment._id,
        metadata: {
          eventId: event._id,
          invoiceId: invoice._id,
          amount,
          currency: "EUR",
        },
      },
      ...providers.map((provider) => ({
        recipient: provider.user,
        actor: userId,
        type: NOTIFICATION_TYPES.PAYMENT_SUCCEEDED,
        title: "Reservation payee",
        message:
          "Le client a confirme le paiement d'une prestation acceptee.",
        resourceType: "EVENT",
        resourceId: event._id,
        metadata: {
          paymentId: payment._id,
        },
      })),
    ]);

    return {
      payment: await Payment.findById(payment._id).populate(paymentPopulate),
      invoice,
      reused: false,
    };
  } catch (error) {
    if (invoice) await Invoice.deleteOne({ _id: invoice._id });
    if (payment) await Payment.deleteOne({ _id: payment._id });
    throw error;
  }
}

export async function listOwnPayments(userId, input) {
  const { page, limit } = input;
  const [items, total] = await Promise.all([
    Payment.find({ client: userId })
      .populate("event", "title startDate status financialStatus")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Payment.countDocuments({ client: userId }),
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

export async function getOwnPayment(userId, paymentId) {
  const payment = await Payment.findOne({
    _id: paymentId,
    client: userId,
  }).populate(paymentPopulate);
  if (!payment) throw new ApiError(404, "Payment not found");
  return payment;
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

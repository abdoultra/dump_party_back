import { ApiError } from "../../common/utils/api-error.js";
import { Activity, ACTIVITY_STATUSES } from "../activities/activity.model.js";
import { Booking, BOOKING_STATUSES } from "../bookings/booking.model.js";
import { Payment, PAYMENT_STATUSES } from "../payments/payment.model.js";
import { Provider } from "../providers/provider.model.js";
import { Review, REVIEW_STATUSES } from "../reviews/review.model.js";

export async function getProviderDashboard(userId, period) {
  const provider = await Provider.findOne({ user: userId });
  if (!provider) throw new ApiError(404, "Provider profile not found");

  const since = getPeriodStart(period);
  const dateFilter = since ? { createdAt: { $gte: since } } : {};
  const providerFilter = { provider: provider._id, ...dateFilter };

  const [
    activities,
    bookingStatusCounts,
    nextBooking,
    reviewsSummary,
    recentBookings,
  ] = await Promise.all([
    Activity.find({ provider: provider._id }).select(
      "status views rating createdAt",
    ),
    Booking.aggregate([
      { $match: providerFilter },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Booking.findOne({
      provider: provider._id,
      status: BOOKING_STATUSES.ACCEPTED,
      scheduledAt: { $gte: new Date() },
    })
      .populate("activity", "name")
      .populate("client", "firstName lastName")
      .sort({ scheduledAt: 1 }),
    Review.aggregate([
      {
        $match: {
          provider: provider._id,
          status: REVIEW_STATUSES.PUBLISHED,
          ...dateFilter,
        },
      },
      {
        $group: {
          _id: null,
          average: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]),
    Booking.find(providerFilter)
      .select("_id totalAmount status scheduledAt")
      .sort({ createdAt: -1 })
      .limit(1000),
  ]);

  const bookingIds = recentBookings.map((booking) => booking._id);
  const payments = bookingIds.length
    ? await Payment.find({
        status: PAYMENT_STATUSES.SUCCEEDED,
        bookingIds: { $in: bookingIds },
      }).select("bookingIds")
    : [];
  const paidBookingIds = new Set(
    payments.flatMap((payment) =>
      payment.bookingIds.map((bookingId) => bookingId.toString()),
    ),
  );
  const revenue = roundMoney(
    recentBookings
      .filter((booking) => paidBookingIds.has(booking.id))
      .reduce((sum, booking) => sum + booking.totalAmount, 0),
  );

  const statusCounts = Object.fromEntries(
    Object.values(BOOKING_STATUSES).map((status) => [status, 0]),
  );
  for (const item of bookingStatusCounts) {
    statusCounts[item._id] = item.count;
  }

  const reviewSummary = reviewsSummary[0];
  return {
    period,
    provider: {
      id: provider.id,
      businessName: provider.businessName,
      status: provider.status,
    },
    metrics: {
      pendingRequests: statusCounts.PENDING,
      acceptedBookings: statusCounts.ACCEPTED,
      completedBookings: statusCounts.COMPLETED,
      refusedBookings: statusCounts.REFUSED,
      publishedActivities: activities.filter(
        (activity) => activity.status === ACTIVITY_STATUSES.ACTIVE,
      ).length,
      draftActivities: activities.filter(
        (activity) => activity.status === ACTIVITY_STATUSES.DRAFT,
      ).length,
      totalViews: activities.reduce(
        (sum, activity) => sum + activity.views,
        0,
      ),
      reviewAverage: reviewSummary
        ? Math.round(reviewSummary.average * 10) / 10
        : 0,
      reviewCount: reviewSummary?.count ?? 0,
      revenue,
      currency: "EUR",
    },
    bookingStatusCounts: statusCounts,
    nextBooking,
  };
}

function getPeriodStart(period) {
  if (period === "all") return null;
  const days = Number.parseInt(period, 10);
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}


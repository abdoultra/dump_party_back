import { ApiError } from "../../common/utils/api-error.js";
import { Activity } from "../activities/activity.model.js";
import { Booking, BOOKING_STATUSES } from "../bookings/booking.model.js";
import { Review, REVIEW_STATUSES } from "./review.model.js";

export async function createReview(userId, input) {
  const booking = await Booking.findOne({
    _id: input.booking,
    client: userId,
    status: BOOKING_STATUSES.COMPLETED,
  });
  if (!booking) {
    throw new ApiError(409, "Only a completed booking can be reviewed");
  }

  const review = await Review.create({
    ...input,
    client: userId,
    activity: booking.activity,
    provider: booking.provider,
  });

  await refreshActivityRating(booking.activity);
  return review;
}

export async function listActivityReviews(activityId, input) {
  const { page, limit } = input;
  const filter = {
    activity: activityId,
    status: REVIEW_STATUSES.PUBLISHED,
  };

  const [items, total] = await Promise.all([
    Review.find(filter)
      .populate("client", "firstName lastName photo")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Review.countDocuments(filter),
  ]);

  const serializedItems = items.map((review) => {
    const item = review.toJSON();
    if (item.anonymous) {
      item.client = {
        firstName: "Anonyme",
        lastName: "",
        photo: null,
      };
    }
    return item;
  });

  return {
    items: serializedItems,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

export async function refreshActivityRating(activityId) {
  const [summary] = await Review.aggregate([
    {
      $match: {
        activity: activityId,
        status: REVIEW_STATUSES.PUBLISHED,
      },
    },
    {
      $group: {
        _id: "$activity",
        average: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  await Activity.updateOne(
    { _id: activityId },
    {
      $set: {
        rating: {
          average: summary ? Math.round(summary.average * 10) / 10 : 0,
          count: summary?.count ?? 0,
        },
      },
    },
  );
}


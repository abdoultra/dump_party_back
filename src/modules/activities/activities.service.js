import { ApiError } from "../../common/utils/api-error.js";
import { Provider } from "../providers/provider.model.js";
import { Activity, ACTIVITY_STATUSES } from "./activity.model.js";

const publicProviderFields =
  "businessName providerType photo city description status";

export async function listActivities(input) {
  const {
    search,
    category,
    city,
    provider,
    minPrice,
    maxPrice,
    sort,
    page,
    limit,
  } = input;

  const activeProviderIds = await Provider.distinct("_id", {
    status: "ACTIVE",
  });
  const filter = {
    status: ACTIVITY_STATUSES.ACTIVE,
    provider: { $in: activeProviderIds },
  };

  if (search) {
    filter.$text = { $search: search };
  }

  if (category) {
    filter.category = new RegExp(`^${escapeRegExp(category)}$`, "i");
  }

  if (city) {
    filter.city = new RegExp(city, "i");
  }

  if (provider) {
    if (!activeProviderIds.some((id) => id.toString() === provider)) {
      return paginatedResult([], 0, page, limit);
    }
    filter.provider = provider;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { "rating.average": -1, "rating.count": -1 },
  };

  const [items, total] = await Promise.all([
    Activity.find(filter)
      .populate("provider", publicProviderFields)
      .sort(sortOptions[sort])
      .skip((page - 1) * limit)
      .limit(limit),
    Activity.countDocuments(filter),
  ]);

  return paginatedResult(items, total, page, limit);
}

export async function getPublicActivity(activityId) {
  const activity = await Activity.findOne({
    _id: activityId,
    status: ACTIVITY_STATUSES.ACTIVE,
  }).populate("provider", publicProviderFields);

  if (!activity || activity.provider?.status !== "ACTIVE") {
    throw new ApiError(404, "Activity not found");
  }

  Activity.updateOne({ _id: activityId }, { $inc: { views: 1 } }).catch(() => {});
  return activity;
}

export async function listOwnActivities(userId, input) {
  const provider = await getProviderForUser(userId);
  const { status, page, limit } = input;
  const filter = { provider: provider._id };

  if (status) {
    filter.status = status;
  }

  const [items, total] = await Promise.all([
    Activity.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Activity.countDocuments(filter),
  ]);

  return paginatedResult(items, total, page, limit);
}

export async function createActivity(userId, input) {
  const provider = await getProviderForUser(userId);

  if (provider.status === "SUSPENDED") {
    throw new ApiError(403, "Suspended providers cannot manage activities");
  }

  if (
    input.status === ACTIVITY_STATUSES.ACTIVE &&
    provider.status !== "ACTIVE"
  ) {
    throw new ApiError(
      409,
      "Activate the provider profile before publishing an activity",
    );
  }

  return Activity.create({
    ...input,
    provider: provider._id,
  });
}

export async function updateActivity(userId, activityId, input) {
  const provider = await getProviderForUser(userId);
  if (provider.status === "SUSPENDED") {
    throw new ApiError(403, "Suspended providers cannot manage activities");
  }
  const activity = await Activity.findOne({
    _id: activityId,
    provider: provider._id,
  });

  if (!activity) {
    throw new ApiError(404, "Activity not found");
  }

  if (
    input.status === ACTIVITY_STATUSES.ACTIVE &&
    provider.status !== "ACTIVE"
  ) {
    throw new ApiError(
      409,
      "Activate the provider profile before publishing an activity",
    );
  }

  Object.assign(activity, input);
  await activity.save();
  return activity;
}

export async function deactivateActivity(userId, activityId) {
  const provider = await getProviderForUser(userId);
  if (provider.status === "SUSPENDED") {
    throw new ApiError(403, "Suspended providers cannot manage activities");
  }
  const activity = await Activity.findOneAndUpdate(
    {
      _id: activityId,
      provider: provider._id,
    },
    {
      $set: {
        status: ACTIVITY_STATUSES.INACTIVE,
      },
    },
    { returnDocument: "after" },
  );

  if (!activity) {
    throw new ApiError(404, "Activity not found");
  }

  return activity;
}

async function getProviderForUser(userId) {
  const provider = await Provider.findOne({ user: userId });

  if (!provider) {
    throw new ApiError(404, "Provider profile not found");
  }

  return provider;
}

function paginatedResult(items, total, page, limit) {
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

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

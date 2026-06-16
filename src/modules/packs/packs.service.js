import { ApiError } from "../../common/utils/api-error.js";
import {
  Activity,
  ACTIVITY_STATUSES,
} from "../activities/activity.model.js";
import { Pack, PACK_STATUSES } from "./pack.model.js";

const activityFields =
  "name shortDescription price category city gallery durationLabel status";

export async function listPacks(input) {
  const { search, minPrice, maxPrice, popular, page, limit } = input;
  const filter = { status: PACK_STATUSES.ACTIVE };

  if (search) filter.$text = { $search: search };
  if (popular !== undefined) filter.isPopular = popular;

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const [items, total] = await Promise.all([
    Pack.find(filter)
      .populate({
        path: "activities",
        match: { status: ACTIVITY_STATUSES.ACTIVE },
        select: activityFields,
      })
      .sort({ isPopular: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Pack.countDocuments(filter),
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

export async function getPublicPack(packId) {
  const pack = await Pack.findOne({
    _id: packId,
    status: PACK_STATUSES.ACTIVE,
  }).populate({
    path: "activities",
    match: { status: ACTIVITY_STATUSES.ACTIVE },
    select: activityFields,
  });

  if (!pack) throw new ApiError(404, "Pack not found");

  Pack.updateOne({ _id: packId }, { $inc: { views: 1 } }).catch(() => {});
  return pack;
}

export async function createPack(input) {
  await validateActivities(input.activities);
  return Pack.create(input);
}

export async function updatePack(packId, input) {
  await validateActivities(input.activities);

  const pack = await Pack.findByIdAndUpdate(
    packId,
    { $set: input },
    { returnDocument: "after", runValidators: true },
  );

  if (!pack) throw new ApiError(404, "Pack not found");
  return pack;
}

export async function deactivatePack(packId) {
  const pack = await Pack.findByIdAndUpdate(
    packId,
    { $set: { status: PACK_STATUSES.INACTIVE } },
    { returnDocument: "after" },
  );

  if (!pack) throw new ApiError(404, "Pack not found");
  return pack;
}

async function validateActivities(activityIds) {
  if (!activityIds) return;

  const count = await Activity.countDocuments({
    _id: { $in: activityIds },
    status: ACTIVITY_STATUSES.ACTIVE,
  });

  if (count !== new Set(activityIds).size) {
    throw new ApiError(400, "Every pack activity must exist and be active");
  }
}

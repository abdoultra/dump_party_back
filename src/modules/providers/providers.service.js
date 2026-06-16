import { ApiError } from "../../common/utils/api-error.js";
import { Provider } from "./provider.model.js";

const publicUserFields = "firstName lastName photo city";

export async function listProviders(input) {
  const { search, city, type, page, limit } = input;
  const filter = { status: "ACTIVE" };

  if (search) {
    filter.$text = { $search: search };
  }

  if (city) {
    filter.city = new RegExp(city, "i");
  }

  if (type) {
    filter.providerType = new RegExp(`^${escapeRegExp(type)}$`, "i");
  }

  const [items, total] = await Promise.all([
    Provider.find(filter)
      .populate("user", publicUserFields)
      .sort(search ? { score: { $meta: "textScore" } } : { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Provider.countDocuments(filter),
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

export async function getPublicProvider(providerId) {
  const provider = await Provider.findOne({
    _id: providerId,
    status: "ACTIVE",
  }).populate("user", publicUserFields);

  if (!provider) {
    throw new ApiError(404, "Provider not found");
  }

  return provider;
}

export async function getProviderByUser(userId) {
  const provider = await Provider.findOne({ user: userId }).populate(
    "user",
    publicUserFields,
  );

  if (!provider) {
    throw new ApiError(404, "Provider profile not found");
  }

  return provider;
}

export async function updateProviderByUser(userId, input) {
  const provider = await Provider.findOneAndUpdate(
    { user: userId },
    { $set: input },
    { returnDocument: "after", runValidators: true },
  ).populate("user", publicUserFields);

  if (!provider) {
    throw new ApiError(404, "Provider profile not found");
  }

  return provider;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

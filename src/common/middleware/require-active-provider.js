import { Provider } from "../../modules/providers/provider.model.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

export const requireActiveProvider = asyncHandler(
  async (request, _response, next) => {
    const provider = await Provider.findOne({ user: request.auth.userId });

    if (!provider || provider.status !== "ACTIVE") {
      throw new ApiError(403, "An active provider profile is required");
    }

    request.auth.provider = provider;
    next();
  },
);


import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { User } from "../../modules/users/user.model.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";

export const authenticate = asyncHandler(async (request, _response, next) => {
  const authorization = request.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication required");
  }

  const token = authorization.slice("Bearer ".length).trim();

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(payload.sub).select("+tokenVersion");

    if (
      !user ||
      !user.isActive ||
      payload.tokenVersion !== user.tokenVersion
    ) {
      throw new ApiError(401, "Invalid or expired token");
    }

    request.auth = {
      user,
      userId: user.id,
      role: user.role,
    };

    next();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(401, "Invalid or expired token");
  }
});

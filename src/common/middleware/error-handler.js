import { env } from "../../config/env.js";
import { ApiError } from "../utils/api-error.js";

export function errorHandler(error, _request, response, _next) {
  let normalizedError = error;

  if (error?.name === "CastError") {
    normalizedError = new ApiError(400, "Invalid resource identifier");
  }

  if (error?.code === 11000) {
    normalizedError = new ApiError(409, "A resource with this value already exists");
  }

  const statusCode =
    normalizedError instanceof ApiError ? normalizedError.statusCode : 500;
  const message =
    statusCode === 500 && env.NODE_ENV === "production"
      ? "Internal server error"
      : normalizedError.message;

  const payload = {
    success: false,
    error: {
      message,
    },
  };

  if (
    normalizedError instanceof ApiError &&
    normalizedError.details !== undefined
  ) {
    payload.error.details = normalizedError.details;
  }

  if (env.NODE_ENV !== "production" && normalizedError.stack) {
    payload.error.stack = normalizedError.stack;
  }

  response.status(statusCode).json(payload);
}

import { ApiError } from "../utils/api-error.js";

export function authorize(...allowedRoles) {
  return function authorizationMiddleware(request, _response, next) {
    if (!request.auth || !allowedRoles.includes(request.auth.role)) {
      next(new ApiError(403, "You are not allowed to perform this action"));
      return;
    }

    next();
  };
}


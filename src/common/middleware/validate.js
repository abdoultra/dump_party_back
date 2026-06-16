import { ApiError } from "../utils/api-error.js";

export function validate(schema) {
  return function validationMiddleware(request, _response, next) {
    const result = schema.safeParse({
      body: request.body ?? {},
      params: request.params ?? {},
      query: request.query ?? {},
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));

      next(new ApiError(400, "Validation failed", details));
      return;
    }

    request.validated = result.data;
    next();
  };
}

import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  createReview,
  listActivityReviews,
} from "./reviews.service.js";

export const create = asyncHandler(async (request, response) => {
  response.status(201).json({
    success: true,
    data: {
      review: await createReview(
        request.auth.userId,
        request.validated.body,
      ),
    },
  });
});

export const listForActivity = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listActivityReviews(
      request.validated.params.activityId,
      request.validated.query,
    ),
  });
});


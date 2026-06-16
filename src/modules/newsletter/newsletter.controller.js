import { asyncHandler } from "../../common/utils/async-handler.js";
import { env } from "../../config/env.js";
import {
  subscribeToNewsletter,
  unsubscribeFromNewsletter,
} from "./newsletter.service.js";

export const subscribe = asyncHandler(async (request, response) => {
  if (request.validated.body.website) {
    response.status(201).json({
      success: true,
      data: { message: "Newsletter subscription registered" },
    });
    return;
  }

  const result = await subscribeToNewsletter(request.validated.body);
  const data = {
    message: "Newsletter subscription registered",
    subscription: result.subscription,
  };

  if (env.NODE_ENV !== "production") {
    data.unsubscribeToken = result.unsubscribeToken;
  }

  response.status(201).json({ success: true, data });
});

export const unsubscribe = asyncHandler(async (request, response) => {
  const subscription = await unsubscribeFromNewsletter(
    request.validated.params.token,
  );

  response.status(200).json({
    success: true,
    data: {
      message: "Newsletter subscription cancelled",
      subscription,
    },
  });
});

import { asyncHandler } from "../../common/utils/async-handler.js";
import { getCurrentIdentity } from "../auth/auth.service.js";
import { updateCurrentUser } from "./users.service.js";

export const getMe = asyncHandler(async (request, response) => {
  const identity = await getCurrentIdentity(request.auth.user);

  response.status(200).json({
    success: true,
    data: identity,
  });
});

export const updateMe = asyncHandler(async (request, response) => {
  const user = await updateCurrentUser(
    request.auth.userId,
    request.validated.body,
  );

  response.status(200).json({
    success: true,
    data: {
      user: user.toJSON(),
    },
  });
});


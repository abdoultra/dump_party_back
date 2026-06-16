import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  changePassword,
  getCurrentIdentity,
  loginUser,
  resendEmailVerification,
  requestPasswordReset,
  registerUser,
  resetPassword,
  verifyEmail,
} from "./auth.service.js";
import { env } from "../../config/env.js";

export const register = asyncHandler(async (request, response) => {
  const result = await registerUser(request.validated.body);
  if (env.NODE_ENV === "production") {
    delete result.verificationToken;
  }

  response.status(201).json({
    success: true,
    data: result,
  });
});

export const resendVerification = asyncHandler(
  async (request, response) => {
    const token = await resendEmailVerification(
      request.validated.body.email,
    );
    const data = {
      message:
        "If an unverified account matches this email, a verification link has been generated",
    };
    if (token && env.NODE_ENV !== "production") {
      data.verificationToken = token;
    }
    response.status(200).json({ success: true, data });
  },
);

export const confirmEmail = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await verifyEmail(request.validated.body.token),
  });
});

export const login = asyncHandler(async (request, response) => {
  const result = await loginUser(request.validated.body);

  response.status(200).json({
    success: true,
    data: result,
  });
});

export const me = asyncHandler(async (request, response) => {
  const identity = await getCurrentIdentity(request.auth.user);

  response.status(200).json({
    success: true,
    data: identity,
  });
});

export const updatePassword = asyncHandler(async (request, response) => {
  const result = await changePassword(
    request.auth.userId,
    request.validated.body,
  );

  response.status(200).json({
    success: true,
    data: result,
  });
});

export const forgotPassword = asyncHandler(async (request, response) => {
  const token = await requestPasswordReset(request.validated.body.email);
  const data = {
    message:
      "If an active account matches this email, a reset link has been generated",
  };

  if (token && env.NODE_ENV !== "production") {
    data.resetToken = token;
  }

  response.status(200).json({
    success: true,
    data,
  });
});

export const applyPasswordReset = asyncHandler(async (request, response) => {
  const result = await resetPassword(request.validated.body);

  response.status(200).json({
    success: true,
    data: result,
  });
});

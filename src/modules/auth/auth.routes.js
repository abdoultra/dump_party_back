import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import {
  accountRecoveryRateLimiter,
  loginRateLimiter,
} from "../../common/middleware/rate-limiters.js";
import { validate } from "../../common/middleware/validate.js";
import {
  applyPasswordReset,
  confirmEmail,
  forgotPassword,
  login,
  me,
  register,
  resendVerification,
  updatePassword,
} from "./auth.controller.js";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendEmailVerificationSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "./auth.validation.js";

export const authRouter = Router();

authRouter.post("/register", validate(registerSchema), register);
authRouter.post(
  "/verify-email",
  validate(verifyEmailSchema),
  confirmEmail,
);
authRouter.post(
  "/resend-verification",
  accountRecoveryRateLimiter,
  validate(resendEmailVerificationSchema),
  resendVerification,
);
authRouter.post(
  "/login",
  loginRateLimiter,
  validate(loginSchema),
  login,
);
authRouter.post(
  "/forgot-password",
  accountRecoveryRateLimiter,
  validate(forgotPasswordSchema),
  forgotPassword,
);
authRouter.post(
  "/reset-password",
  validate(resetPasswordSchema),
  applyPasswordReset,
);
authRouter.get("/me", authenticate, me);
authRouter.patch(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  updatePassword,
);

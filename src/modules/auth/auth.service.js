import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { ApiError } from "../../common/utils/api-error.js";
import { env } from "../../config/env.js";
import {
  buildEmailVerificationEmail,
  buildPasswordResetEmail,
} from "../emails/email.templates.js";
import { sendEmailSafely } from "../emails/emails.service.js";
import { Provider } from "../providers/provider.model.js";
import { User, USER_ROLES } from "../users/user.model.js";

function createAccessToken(user) {
  return jwt.sign(
    {
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    },
    env.JWT_SECRET,
    {
      subject: user.id,
      expiresIn: env.JWT_EXPIRES_IN,
    },
  );
}

async function getAuthUser(user) {
  const provider =
    user.role === USER_ROLES.PROVIDER
      ? await Provider.findOne({ user: user._id })
      : null;

  return {
    user: user.toJSON(),
    provider: provider?.toJSON() ?? null,
    accessToken: createAccessToken(user),
  };
}

export async function registerUser(input) {
  const existingUser = await User.exists({ email: input.email });

  if (existingUser) {
    throw new ApiError(409, "An account already exists with this email");
  }

  if (
    input.role === USER_ROLES.PROVIDER &&
    (await Provider.exists({ siret: input.providerProfile.siret }))
  ) {
    throw new ApiError(409, "A provider already exists with this SIRET");
  }

  const { providerProfile, ...userInput } = input;
  const user = await User.create(userInput);
  let provider;

  try {
    if (user.role === USER_ROLES.PROVIDER) {
      provider = await Provider.create({
        ...providerProfile,
        user: user._id,
        email: user.email,
        city: user.city,
      });
    }
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }

  const verificationToken = await issueEmailVerification(user);
  return {
    user: user.toJSON(),
    provider: provider?.toJSON() ?? null,
    requiresEmailVerification: true,
    verificationToken,
  };
}

export async function loginUser(input) {
  const user = await User.findOne({ email: input.email }).select(
    "+password +tokenVersion",
  );

  if (!user || !user.isActive || !(await user.comparePassword(input.password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (user.emailVerificationPending) {
    throw new ApiError(403, "Email verification required");
  }

  return getAuthUser(user);
}

export async function getCurrentIdentity(user) {
  const provider =
    user.role === USER_ROLES.PROVIDER
      ? await Provider.findOne({ user: user._id })
      : null;

  return {
    user: user.toJSON(),
    provider: provider?.toJSON() ?? null,
  };
}

export async function changePassword(userId, input) {
  const user = await User.findById(userId).select("+password +tokenVersion");

  if (!user || !(await user.comparePassword(input.currentPassword))) {
    throw new ApiError(401, "Current password is incorrect");
  }

  user.password = input.newPassword;
  user.passwordChangedAt = new Date();
  user.tokenVersion += 1;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();

  return getAuthUser(user);
}

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email }).select(
    "+passwordResetTokenHash +passwordResetExpiresAt",
  );

  if (!user || !user.isActive) {
    return null;
  }

  const token = randomBytes(32).toString("hex");
  user.passwordResetTokenHash = hashResetToken(token);
  user.passwordResetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  await sendEmailSafely({
    recipient: user.email,
    template: buildPasswordResetEmail({
      firstName: user.firstName,
      token,
    }),
    resourceType: "USER",
    resourceId: user._id,
  });

  return token;
}

export async function resendEmailVerification(email) {
  const user = await User.findOne({
    email,
    isActive: true,
    emailVerificationPending: true,
  }).select(
    "+emailVerificationTokenHash +emailVerificationExpiresAt",
  );

  if (!user) return null;
  return issueEmailVerification(user);
}

export async function verifyEmail(token) {
  const user = await User.findOne({
    emailVerificationTokenHash: hashResetToken(token),
    emailVerificationExpiresAt: { $gt: new Date() },
    emailVerificationPending: true,
    isActive: true,
  }).select(
    "+emailVerificationTokenHash +emailVerificationExpiresAt +tokenVersion",
  );

  if (!user) {
    throw new ApiError(400, "Email verification token is invalid or expired");
  }

  user.emailVerificationPending = false;
  user.emailVerifiedAt = new Date();
  user.emailVerificationTokenHash = undefined;
  user.emailVerificationExpiresAt = undefined;
  await user.save({ validateBeforeSave: false });
  return getAuthUser(user);
}

export async function resetPassword(input) {
  const user = await User.findOne({
    passwordResetTokenHash: hashResetToken(input.token),
    passwordResetExpiresAt: { $gt: new Date() },
    isActive: true,
  }).select(
    "+passwordResetTokenHash +passwordResetExpiresAt +tokenVersion",
  );

  if (!user) {
    throw new ApiError(400, "Password reset token is invalid or expired");
  }

  user.password = input.newPassword;
  user.passwordChangedAt = new Date();
  user.tokenVersion += 1;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpiresAt = undefined;
  await user.save();

  return getAuthUser(user);
}

function hashResetToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

async function issueEmailVerification(user) {
  const token = randomBytes(32).toString("hex");
  user.emailVerificationPending = true;
  user.emailVerificationTokenHash = hashResetToken(token);
  user.emailVerificationExpiresAt = new Date(
    Date.now() + 24 * 60 * 60 * 1000,
  );
  await user.save({ validateBeforeSave: false });

  await sendEmailSafely({
    recipient: user.email,
    template: buildEmailVerificationEmail({
      firstName: user.firstName,
      token,
    }),
    resourceType: "USER",
    resourceId: user._id,
  });

  return token;
}

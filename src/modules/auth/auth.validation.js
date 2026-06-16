import { z } from "zod";
import { USER_ROLES } from "../users/user.model.js";

const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters")
  .max(128)
  .regex(/[A-Z]/, "Password must contain an uppercase letter")
  .regex(/[0-9]/, "Password must contain a number");

const providerProfileSchema = z.object({
  businessName: z.string().trim().min(1).max(150),
  siret: z.string().trim().min(1).max(30),
  providerType: z.string().trim().min(1).max(100).optional(),
  phone: z.string().trim().min(1).max(30).optional(),
  description: z.string().trim().max(3000).optional(),
});

const registrationBodySchema = z
  .object({
    firstName: z.string().trim().min(1).max(100),
    lastName: z.string().trim().min(1).max(100),
    email: z.email().max(255).transform((email) => email.toLowerCase()),
    password: passwordSchema,
    role: z
      .enum([USER_ROLES.CLIENT, USER_ROLES.PROVIDER])
      .default(USER_ROLES.CLIENT),
    dateOfBirth: z.coerce.date().max(new Date()).optional(),
    gender: z
      .enum(["FEMALE", "MALE", "NON_BINARY", "OTHER", "NOT_SPECIFIED"])
      .optional(),
    city: z.string().trim().min(1).max(100).optional(),
    address: z
      .object({
        street: z.string().trim().min(1).optional(),
        postalCode: z.string().trim().min(1).max(20).optional(),
        city: z.string().trim().min(1).max(100).optional(),
        country: z.string().trim().min(1).max(100).optional(),
      })
      .optional(),
    providerProfile: providerProfileSchema.optional(),
  })
  .superRefine((body, context) => {
    if (body.role === USER_ROLES.PROVIDER && !body.providerProfile) {
      context.addIssue({
        code: "custom",
        path: ["providerProfile"],
        message: "Provider profile is required for a provider account",
      });
    }
  });

export const registerSchema = z.object({
  body: registrationBodySchema,
  params: z.object({}),
  query: z.object({}),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.email().max(255).transform((email) => email.toLowerCase()),
    password: z.string().min(1).max(128),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const changePasswordSchema = z.object({
  body: z
    .object({
      currentPassword: z.string().min(1).max(128),
      newPassword: passwordSchema,
      confirmPassword: z.string().min(1).max(128),
    })
    .refine((body) => body.newPassword === body.confirmPassword, {
      path: ["confirmPassword"],
      message: "Password confirmation does not match",
    }),
  params: z.object({}),
  query: z.object({}),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.email().max(255).transform((email) => email.toLowerCase()),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const resendEmailVerificationSchema = z.object({
  body: z.object({
    email: z.email().max(255).transform((email) => email.toLowerCase()),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(32).max(200),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const resetPasswordSchema = z.object({
  body: z
    .object({
      token: z.string().min(32).max(200),
      newPassword: passwordSchema,
      confirmPassword: z.string().min(1).max(128),
    })
    .refine((body) => body.newPassword === body.confirmPassword, {
      path: ["confirmPassword"],
      message: "Password confirmation does not match",
    }),
  params: z.object({}),
  query: z.object({}),
});

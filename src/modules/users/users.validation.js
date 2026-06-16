import { z } from "zod";

export const updateCurrentUserSchema = z.object({
  body: z
    .object({
      firstName: z.string().trim().min(1).max(100).optional(),
      lastName: z.string().trim().min(1).max(100).optional(),
      dateOfBirth: z.coerce.date().max(new Date()).optional(),
      gender: z
        .enum(["FEMALE", "MALE", "NON_BINARY", "OTHER", "NOT_SPECIFIED"])
        .optional(),
      photo: z.url().max(2000).optional().or(z.literal("")),
      city: z.string().trim().min(1).max(100).optional(),
      address: z
        .object({
          street: z.string().trim().min(1).optional(),
          postalCode: z.string().trim().min(1).max(20).optional(),
          city: z.string().trim().min(1).max(100).optional(),
          country: z.string().trim().min(1).max(100).optional(),
        })
        .optional(),
      notificationsEnabled: z.boolean().optional(),
    })
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field must be provided",
    }),
  params: z.object({}),
  query: z.object({}),
});


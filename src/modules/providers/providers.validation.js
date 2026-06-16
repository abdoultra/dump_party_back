import { z } from "zod";

export const listProvidersSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().trim().min(1).max(100).optional(),
    city: z.string().trim().min(1).max(100).optional(),
    type: z.string().trim().min(1).max(100).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});

export const providerIdSchema = z.object({
  body: z.object({}),
  params: z.object({
    id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid provider identifier"),
  }),
  query: z.object({}),
});

export const updateCurrentProviderSchema = z.object({
  body: z
    .object({
      businessName: z.string().trim().min(1).max(150).optional(),
      providerType: z.string().trim().min(1).max(100).optional(),
      phone: z.string().trim().min(1).max(30).optional(),
      photo: z.url().max(2000).optional().or(z.literal("")),
      city: z.string().trim().min(1).max(100).optional(),
      description: z.string().trim().max(3000).optional(),
    })
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field must be provided",
    }),
  params: z.object({}),
  query: z.object({}),
});

import { z } from "zod";
import { BLOG_POST_STATUSES } from "./blog-post.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid resource identifier");

const tagsSchema = z.array(z.string().trim().min(1).max(50)).max(15);

const blogFields = {
  title: z.string().trim().min(5).max(180),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug")
    .max(200)
    .optional(),
  excerpt: z.string().trim().min(20).max(500),
  content: z.string().trim().min(100).max(30000),
  coverImage: z.url().max(2000).optional(),
  tags: tagsSchema.optional(),
  status: z.enum(Object.values(BLOG_POST_STATUSES)).optional(),
  seoTitle: z.string().trim().min(5).max(70).optional(),
  seoDescription: z.string().trim().min(20).max(170).optional(),
};

export const listPublicBlogPostsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().trim().min(2).max(100).optional(),
    tag: z.string().trim().min(1).max(50).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(12),
  }),
});

export const blogPostSlugSchema = z.object({
  body: z.object({}),
  params: z.object({
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug")
      .max(200),
  }),
  query: z.object({}),
});

export const listAdminBlogPostsSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    search: z.string().trim().min(2).max(100).optional(),
    status: z.enum(Object.values(BLOG_POST_STATUSES)).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(25),
  }),
});

export const createBlogPostSchema = z.object({
  body: z.object(blogFields),
  params: z.object({}),
  query: z.object({}),
});

export const updateBlogPostSchema = z.object({
  body: z
    .object(
      Object.fromEntries(
        Object.entries(blogFields).map(([key, schema]) => [
          key,
          schema.optional(),
        ]),
      ),
    )
    .refine((body) => Object.keys(body).length > 0, {
      message: "At least one field must be provided",
    }),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

export const blogPostIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

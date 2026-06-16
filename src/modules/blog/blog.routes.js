import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import {
  create,
  getPublic,
  listAdmin,
  listPublic,
  remove,
  update,
} from "./blog.controller.js";
import {
  blogPostIdSchema,
  blogPostSlugSchema,
  createBlogPostSchema,
  listAdminBlogPostsSchema,
  listPublicBlogPostsSchema,
  updateBlogPostSchema,
} from "./blog.validation.js";

export const blogRouter = Router();

blogRouter.get("/", validate(listPublicBlogPostsSchema), listPublic);
blogRouter.get(
  "/admin",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(listAdminBlogPostsSchema),
  listAdmin,
);
blogRouter.post(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(createBlogPostSchema),
  create,
);
blogRouter.patch(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(updateBlogPostSchema),
  update,
);
blogRouter.delete(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(blogPostIdSchema),
  remove,
);
blogRouter.get("/:slug", validate(blogPostSlugSchema), getPublic);

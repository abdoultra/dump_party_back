import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import { create, listForActivity } from "./reviews.controller.js";
import {
  createReviewSchema,
  listActivityReviewsSchema,
} from "./reviews.validation.js";

export const reviewsRouter = Router();

reviewsRouter.get(
  "/activity/:activityId",
  validate(listActivityReviewsSchema),
  listForActivity,
);
reviewsRouter.post(
  "/",
  authenticate,
  authorize(USER_ROLES.CLIENT),
  validate(createReviewSchema),
  create,
);


import { Router } from "express";
import { newsletterRateLimiter } from "../../common/middleware/rate-limiters.js";
import { validate } from "../../common/middleware/validate.js";
import { subscribe, unsubscribe } from "./newsletter.controller.js";
import {
  subscribeNewsletterSchema,
  unsubscribeNewsletterSchema,
} from "./newsletter.validation.js";

export const newsletterRouter = Router();

newsletterRouter.post(
  "/subscriptions",
  newsletterRateLimiter,
  validate(subscribeNewsletterSchema),
  subscribe,
);
newsletterRouter.delete(
  "/subscriptions/:token",
  validate(unsubscribeNewsletterSchema),
  unsubscribe,
);

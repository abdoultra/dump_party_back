import { Router } from "express";
import { contactRateLimiter } from "../../common/middleware/rate-limiters.js";
import { validate } from "../../common/middleware/validate.js";
import { create } from "./contact.controller.js";
import { createContactMessageSchema } from "./contact.validation.js";

export const contactRouter = Router();

contactRouter.post(
  "/messages",
  contactRateLimiter,
  validate(createContactMessageSchema),
  create,
);

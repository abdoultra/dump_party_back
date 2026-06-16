import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import {
  create,
  listAdmin,
  listPublic,
  remove,
  update,
} from "./faqs.controller.js";
import {
  createFaqSchema,
  faqIdSchema,
  listAdminFaqsSchema,
  listPublicFaqsSchema,
  updateFaqSchema,
} from "./faqs.validation.js";

export const faqsRouter = Router();

faqsRouter.get("/", validate(listPublicFaqsSchema), listPublic);
faqsRouter.get(
  "/admin",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(listAdminFaqsSchema),
  listAdmin,
);
faqsRouter.post(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(createFaqSchema),
  create,
);
faqsRouter.patch(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(updateFaqSchema),
  update,
);
faqsRouter.delete(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(faqIdSchema),
  remove,
);

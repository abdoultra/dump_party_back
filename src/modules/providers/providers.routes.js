import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import { getMe, getOne, list, updateMe } from "./providers.controller.js";
import {
  listProvidersSchema,
  providerIdSchema,
  updateCurrentProviderSchema,
} from "./providers.validation.js";

export const providersRouter = Router();

providersRouter.get("/", validate(listProvidersSchema), list);
providersRouter.get(
  "/me",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  getMe,
);
providersRouter.patch(
  "/me",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  validate(updateCurrentProviderSchema),
  updateMe,
);
providersRouter.get("/:id", validate(providerIdSchema), getOne);


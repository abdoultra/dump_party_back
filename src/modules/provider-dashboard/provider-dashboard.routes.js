import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { requireActiveProvider } from "../../common/middleware/require-active-provider.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import { getDashboard } from "./provider-dashboard.controller.js";
import { providerDashboardSchema } from "./provider-dashboard.validation.js";

export const providerDashboardRouter = Router();

providerDashboardRouter.get(
  "/",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  requireActiveProvider,
  validate(providerDashboardSchema),
  getDashboard,
);

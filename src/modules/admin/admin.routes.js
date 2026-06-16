import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import {
  contactMessageHandling,
  contactMessages,
  emails,
  newsletterSubscriptions,
  overview,
  packs,
  providerStatus,
  providers,
  refundDecision,
  refunds,
  reportHandling,
  reports,
  reviewModeration,
  reviews,
  userStatus,
  users,
} from "./admin.controller.js";
import {
  adminHandleContactMessageSchema,
  adminListEmailsSchema,
  adminHandleReportSchema,
  adminListContactMessagesSchema,
  adminListNewsletterSchema,
  adminListPacksSchema,
  adminListProvidersSchema,
  adminListRefundsSchema,
  adminListReportsSchema,
  adminListReviewsSchema,
  adminListUsersSchema,
  adminModerateReviewSchema,
  adminOverviewSchema,
  adminProviderStatusSchema,
  adminDecideRefundSchema,
  adminUserStatusSchema,
} from "./admin.validation.js";

export const adminRouter = Router();

adminRouter.use(authenticate, authorize(USER_ROLES.ADMIN));
adminRouter.get("/overview", validate(adminOverviewSchema), overview);
adminRouter.get("/users", validate(adminListUsersSchema), users);
adminRouter.patch(
  "/users/:id/status",
  validate(adminUserStatusSchema),
  userStatus,
);
adminRouter.get(
  "/providers",
  validate(adminListProvidersSchema),
  providers,
);
adminRouter.patch(
  "/providers/:id/status",
  validate(adminProviderStatusSchema),
  providerStatus,
);
adminRouter.get("/packs", validate(adminListPacksSchema), packs);
adminRouter.get("/reviews", validate(adminListReviewsSchema), reviews);
adminRouter.patch(
  "/reviews/:id/moderation",
  validate(adminModerateReviewSchema),
  reviewModeration,
);
adminRouter.get("/reports", validate(adminListReportsSchema), reports);
adminRouter.patch(
  "/reports/:id",
  validate(adminHandleReportSchema),
  reportHandling,
);
adminRouter.get(
  "/newsletter-subscriptions",
  validate(adminListNewsletterSchema),
  newsletterSubscriptions,
);
adminRouter.get(
  "/contact-messages",
  validate(adminListContactMessagesSchema),
  contactMessages,
);
adminRouter.get("/emails", validate(adminListEmailsSchema), emails);
adminRouter.patch(
  "/contact-messages/:id",
  validate(adminHandleContactMessageSchema),
  contactMessageHandling,
);
adminRouter.get("/refunds", validate(adminListRefundsSchema), refunds);
adminRouter.patch(
  "/refunds/:id/decision",
  validate(adminDecideRefundSchema),
  refundDecision,
);

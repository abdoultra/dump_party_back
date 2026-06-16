import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { requireActiveProvider } from "../../common/middleware/require-active-provider.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import {
  cancelMine,
  cancelProvider,
  completeProvider,
  create,
  decide,
  getMine,
  getProvider,
  listMine,
  listProvider,
} from "./bookings.controller.js";
import {
  bookingIdSchema,
  cancelBookingSchema,
  completeBookingSchema,
  createBookingSchema,
  decideBookingSchema,
  listBookingsSchema,
} from "./bookings.validation.js";

export const bookingsRouter = Router();

bookingsRouter.post(
  "/",
  authenticate,
  authorize(USER_ROLES.CLIENT),
  validate(createBookingSchema),
  create,
);
bookingsRouter.get(
  "/mine",
  authenticate,
  authorize(USER_ROLES.CLIENT),
  validate(listBookingsSchema),
  listMine,
);
bookingsRouter.get(
  "/mine/:id",
  authenticate,
  authorize(USER_ROLES.CLIENT),
  validate(bookingIdSchema),
  getMine,
);
bookingsRouter.post(
  "/mine/:id/cancel",
  authenticate,
  authorize(USER_ROLES.CLIENT),
  validate(cancelBookingSchema),
  cancelMine,
);
bookingsRouter.get(
  "/provider",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  requireActiveProvider,
  validate(listBookingsSchema),
  listProvider,
);
bookingsRouter.get(
  "/provider/:id",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  requireActiveProvider,
  validate(bookingIdSchema),
  getProvider,
);
bookingsRouter.post(
  "/provider/:id/decision",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  requireActiveProvider,
  validate(decideBookingSchema),
  decide,
);
bookingsRouter.post(
  "/provider/:id/cancel",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  requireActiveProvider,
  validate(cancelBookingSchema),
  cancelProvider,
);
bookingsRouter.post(
  "/provider/:id/complete",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  requireActiveProvider,
  validate(completeBookingSchema),
  completeProvider,
);

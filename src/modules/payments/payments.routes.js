import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import { create, getMine, listMine } from "./payments.controller.js";
import {
  createPaymentSchema,
  listPaymentsSchema,
  paymentIdSchema,
} from "./payments.validation.js";

export const paymentsRouter = Router();

paymentsRouter.use(authenticate, authorize(USER_ROLES.CLIENT));
paymentsRouter.post("/", validate(createPaymentSchema), create);
paymentsRouter.get("/", validate(listPaymentsSchema), listMine);
paymentsRouter.get("/:id", validate(paymentIdSchema), getMine);


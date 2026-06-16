import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import { create, getMine, listMine } from "./refunds.controller.js";
import {
  createRefundSchema,
  listRefundsSchema,
  refundIdSchema,
} from "./refunds.validation.js";

export const refundsRouter = Router();

refundsRouter.use(authenticate, authorize(USER_ROLES.CLIENT));
refundsRouter.post("/", validate(createRefundSchema), create);
refundsRouter.get("/", validate(listRefundsSchema), listMine);
refundsRouter.get("/:id", validate(refundIdSchema), getMine);

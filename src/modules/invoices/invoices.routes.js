import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import {
  downloadMine,
  getMine,
  listMine,
} from "./invoices.controller.js";
import {
  invoiceIdSchema,
  listInvoicesSchema,
} from "./invoices.validation.js";

export const invoicesRouter = Router();

invoicesRouter.use(authenticate, authorize(USER_ROLES.CLIENT));
invoicesRouter.get("/", validate(listInvoicesSchema), listMine);
invoicesRouter.get("/:id/download", validate(invoiceIdSchema), downloadMine);
invoicesRouter.get("/:id", validate(invoiceIdSchema), getMine);


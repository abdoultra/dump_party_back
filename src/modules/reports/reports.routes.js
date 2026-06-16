import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { validate } from "../../common/middleware/validate.js";
import { create } from "./reports.controller.js";
import { createReportSchema } from "./reports.validation.js";

export const reportsRouter = Router();

reportsRouter.post("/", authenticate, validate(createReportSchema), create);


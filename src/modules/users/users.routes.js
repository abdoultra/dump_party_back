import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { validate } from "../../common/middleware/validate.js";
import { getMe, updateMe } from "./users.controller.js";
import { updateCurrentUserSchema } from "./users.validation.js";

export const usersRouter = Router();

usersRouter.use(authenticate);
usersRouter.get("/me", getMe);
usersRouter.patch("/me", validate(updateCurrentUserSchema), updateMe);


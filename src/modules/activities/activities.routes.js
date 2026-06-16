import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import {
  create,
  getOne,
  list,
  listMine,
  remove,
  update,
} from "./activities.controller.js";
import {
  activityIdSchema,
  createActivitySchema,
  listActivitiesSchema,
  listOwnActivitiesSchema,
  updateActivitySchema,
} from "./activities.validation.js";

export const activitiesRouter = Router();

activitiesRouter.get("/", validate(listActivitiesSchema), list);
activitiesRouter.get(
  "/mine",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  validate(listOwnActivitiesSchema),
  listMine,
);
activitiesRouter.post(
  "/",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  validate(createActivitySchema),
  create,
);
activitiesRouter.patch(
  "/:id",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  validate(updateActivitySchema),
  update,
);
activitiesRouter.delete(
  "/:id",
  authenticate,
  authorize(USER_ROLES.PROVIDER),
  validate(activityIdSchema),
  remove,
);
activitiesRouter.get("/:id", validate(activityIdSchema), getOne);


import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import { create, getOne, list, remove, update } from "./packs.controller.js";
import {
  createPackSchema,
  listPacksSchema,
  packIdSchema,
  updatePackSchema,
} from "./packs.validation.js";

export const packsRouter = Router();

packsRouter.get("/", validate(listPacksSchema), list);
packsRouter.post(
  "/",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(createPackSchema),
  create,
);
packsRouter.patch(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(updatePackSchema),
  update,
);
packsRouter.delete(
  "/:id",
  authenticate,
  authorize(USER_ROLES.ADMIN),
  validate(packIdSchema),
  remove,
);
packsRouter.get("/:id", validate(packIdSchema), getOne);


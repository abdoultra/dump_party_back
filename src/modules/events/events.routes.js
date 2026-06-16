import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { authorize } from "../../common/middleware/authorize.js";
import { validate } from "../../common/middleware/validate.js";
import { USER_ROLES } from "../users/user.model.js";
import { create, getOne, listMine, remove, update } from "./events.controller.js";
import {
  createEventSchema,
  eventIdSchema,
  listEventsSchema,
  updateEventSchema,
} from "./events.validation.js";

export const eventsRouter = Router();

eventsRouter.use(authenticate, authorize(USER_ROLES.CLIENT));
eventsRouter.get("/", validate(listEventsSchema), listMine);
eventsRouter.post("/", validate(createEventSchema), create);
eventsRouter.get("/:id", validate(eventIdSchema), getOne);
eventsRouter.patch("/:id", validate(updateEventSchema), update);
eventsRouter.delete("/:id", validate(eventIdSchema), remove);


import { Router } from "express";
import { authenticate } from "../../common/middleware/authenticate.js";
import { validate } from "../../common/middleware/validate.js";
import { remove, upload } from "./media.controller.js";
import { uploadSingleImage } from "./media-upload.middleware.js";
import {
  mediaIdSchema,
  uploadImageSchema,
} from "./media.validation.js";

export const mediaRouter = Router();

mediaRouter.use(authenticate);
mediaRouter.post(
  "/images",
  uploadSingleImage,
  validate(uploadImageSchema),
  upload,
);
mediaRouter.delete(
  "/images/:id",
  validate(mediaIdSchema),
  remove,
);

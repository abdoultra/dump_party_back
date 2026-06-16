import multer from "multer";
import { ApiError } from "../../common/utils/api-error.js";

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
    fields: 5,
  },
  fileFilter(_request, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(
        new ApiError(
          415,
          "Only JPEG, PNG and WebP images are accepted",
        ),
      );
      return;
    }
    callback(null, true);
  },
}).single("image");

export function uploadSingleImage(request, response, next) {
  upload(request, response, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Image size must not exceed 5 MB"
          : "Invalid image upload";
      next(new ApiError(400, message));
      return;
    }

    next(error);
  });
}

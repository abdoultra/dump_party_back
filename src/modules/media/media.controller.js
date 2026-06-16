import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  deleteImage,
  uploadImage,
} from "./media.service.js";

export const upload = asyncHandler(async (request, response) => {
  const asset = await uploadImage(
    request.auth.user,
    request.validated.body.purpose,
    request.file,
  );

  response.status(201).json({
    success: true,
    data: { asset },
  });
});

export const remove = asyncHandler(async (request, response) => {
  const asset = await deleteImage(
    request.auth.user,
    request.validated.params.id,
  );

  response.status(200).json({
    success: true,
    data: {
      message: "Media asset deleted",
      asset,
    },
  });
});

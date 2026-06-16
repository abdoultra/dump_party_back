import sharp from "sharp";
import { ApiError } from "../../common/utils/api-error.js";
import { USER_ROLES } from "../users/user.model.js";
import {
  MediaAsset,
  MEDIA_PURPOSES,
} from "./media-asset.model.js";
import {
  deleteStoredImage,
  storeImage,
} from "./media.storage.js";

const allowedPurposeRoles = {
  [MEDIA_PURPOSES.PROFILE]: Object.values(USER_ROLES),
  [MEDIA_PURPOSES.PROVIDER]: [
    USER_ROLES.PROVIDER,
    USER_ROLES.ADMIN,
  ],
  [MEDIA_PURPOSES.ACTIVITY]: [
    USER_ROLES.PROVIDER,
    USER_ROLES.ADMIN,
  ],
  [MEDIA_PURPOSES.PACK]: [USER_ROLES.ADMIN],
  [MEDIA_PURPOSES.BLOG]: [USER_ROLES.ADMIN],
};

export async function uploadImage(user, purpose, file) {
  if (!allowedPurposeRoles[purpose].includes(user.role)) {
    throw new ApiError(403, "This image purpose is not allowed");
  }
  if (!file?.buffer) {
    throw new ApiError(400, "An image file is required");
  }

  let processed;
  try {
    processed = await sharp(file.buffer, {
      failOn: "error",
      limitInputPixels: 40_000_000,
    })
      .rotate()
      .resize({
        width: 2000,
        height: 2000,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new ApiError(415, "The uploaded file is not a valid image");
  }

  const stored = await storeImage(processed.data, purpose);
  try {
    return await MediaAsset.create({
      uploader: user._id,
      purpose,
      ...stored,
      originalName: file.originalname,
      mimeType: "image/webp",
      size: processed.info.size,
      width: processed.info.width,
      height: processed.info.height,
    });
  } catch (error) {
    await deleteStoredImage(stored).catch(() => {});
    throw error;
  }
}

export async function deleteImage(user, mediaId) {
  const asset = await MediaAsset.findById(mediaId);
  if (!asset) throw new ApiError(404, "Media asset not found");

  if (
    user.role !== USER_ROLES.ADMIN &&
    asset.uploader.toString() !== user.id
  ) {
    throw new ApiError(403, "You cannot delete this media asset");
  }

  await deleteStoredImage(asset);
  await asset.deleteOne();
  return asset;
}

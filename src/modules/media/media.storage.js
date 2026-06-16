import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import { env } from "../../config/env.js";
import { ApiError } from "../../common/utils/api-error.js";

if (env.MEDIA_STORAGE === "CLOUDINARY") {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function storeImage(buffer, purpose) {
  if (env.MEDIA_STORAGE === "CLOUDINARY") {
    return storeWithCloudinary(buffer, purpose);
  }
  return storeLocally(buffer, purpose);
}

export async function deleteStoredImage(asset) {
  if (asset.storage === "CLOUDINARY") {
    await cloudinary.uploader.destroy(asset.storageKey, {
      resource_type: "image",
      invalidate: true,
    });
    return;
  }

  const uploadRoot = path.resolve(env.UPLOAD_DIR);
  const target = path.resolve(uploadRoot, asset.storageKey);
  if (!target.startsWith(`${uploadRoot}${path.sep}`)) {
    throw new ApiError(500, "Invalid stored media path");
  }
  await unlink(target).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
}

async function storeLocally(buffer, purpose) {
  const folder = purpose.toLowerCase();
  const fileName = `${randomUUID()}.webp`;
  const storageKey = path.posix.join(folder, fileName);
  const directory = path.resolve(env.UPLOAD_DIR, folder);
  await mkdir(directory, { recursive: true });
  await writeFile(path.resolve(directory, fileName), buffer, {
    flag: "wx",
  });

  return {
    storage: "LOCAL",
    storageKey,
    url: new URL(
      `/uploads/${storageKey}`,
      env.API_PUBLIC_URL,
    ).toString(),
  };
}

function storeWithCloudinary(buffer, purpose) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `dump-party/${purpose.toLowerCase()}`,
        resource_type: "image",
        format: "webp",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve({
          storage: "CLOUDINARY",
          storageKey: result.public_id,
          url: result.secure_url,
        });
      },
    );
    stream.end(buffer);
  });
}

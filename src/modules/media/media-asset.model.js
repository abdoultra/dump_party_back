import mongoose from "mongoose";

export const MEDIA_PURPOSES = Object.freeze({
  PROFILE: "PROFILE",
  PROVIDER: "PROVIDER",
  ACTIVITY: "ACTIVITY",
  PACK: "PACK",
  BLOG: "BLOG",
});

const mediaAssetSchema = new mongoose.Schema(
  {
    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    purpose: {
      type: String,
      enum: Object.values(MEDIA_PURPOSES),
      required: true,
      index: true,
    },
    storage: {
      type: String,
      enum: ["LOCAL", "CLOUDINARY"],
      required: true,
    },
    storageKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    originalName: {
      type: String,
      trim: true,
      maxlength: 255,
    },
    mimeType: {
      type: String,
      required: true,
      enum: ["image/webp"],
    },
    size: {
      type: Number,
      required: true,
      min: 1,
    },
    width: {
      type: Number,
      required: true,
      min: 1,
    },
    height: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, returnedObject) {
        delete returnedObject.__v;
        return returnedObject;
      },
    },
  },
);

export const MediaAsset = mongoose.model("MediaAsset", mediaAssetSchema);

import { z } from "zod";
import { MEDIA_PURPOSES } from "./media-asset.model.js";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid media identifier");

export const uploadImageSchema = z.object({
  body: z.object({
    purpose: z.enum(Object.values(MEDIA_PURPOSES)),
  }),
  params: z.object({}),
  query: z.object({}),
});

export const mediaIdSchema = z.object({
  body: z.object({}),
  params: z.object({ id: objectIdSchema }),
  query: z.object({}),
});

import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  createPack,
  deactivatePack,
  getPublicPack,
  listPacks,
  updatePack,
} from "./packs.service.js";

export const list = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listPacks(request.validated.query),
  });
});

export const getOne = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: { pack: await getPublicPack(request.validated.params.id) },
  });
});

export const create = asyncHandler(async (request, response) => {
  response.status(201).json({
    success: true,
    data: { pack: await createPack(request.validated.body) },
  });
});

export const update = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      pack: await updatePack(
        request.validated.params.id,
        request.validated.body,
      ),
    },
  });
});

export const remove = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: { pack: await deactivatePack(request.validated.params.id) },
  });
});


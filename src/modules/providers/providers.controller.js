import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  getProviderByUser,
  getPublicProvider,
  listProviders,
  updateProviderByUser,
} from "./providers.service.js";

export const list = asyncHandler(async (request, response) => {
  const result = await listProviders(request.validated.query);

  response.status(200).json({
    success: true,
    data: result,
  });
});

export const getOne = asyncHandler(async (request, response) => {
  const provider = await getPublicProvider(request.validated.params.id);

  response.status(200).json({
    success: true,
    data: {
      provider,
    },
  });
});

export const getMe = asyncHandler(async (request, response) => {
  const provider = await getProviderByUser(request.auth.userId);

  response.status(200).json({
    success: true,
    data: {
      provider,
    },
  });
});

export const updateMe = asyncHandler(async (request, response) => {
  const provider = await updateProviderByUser(
    request.auth.userId,
    request.validated.body,
  );

  response.status(200).json({
    success: true,
    data: {
      provider,
    },
  });
});


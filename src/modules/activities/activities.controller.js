import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  createActivity,
  deactivateActivity,
  getPublicActivity,
  listActivities,
  listOwnActivities,
  updateActivity,
} from "./activities.service.js";

export const list = asyncHandler(async (request, response) => {
  const result = await listActivities(request.validated.query);

  response.status(200).json({
    success: true,
    data: result,
  });
});

export const getOne = asyncHandler(async (request, response) => {
  const activity = await getPublicActivity(request.validated.params.id);

  response.status(200).json({
    success: true,
    data: {
      activity,
    },
  });
});

export const listMine = asyncHandler(async (request, response) => {
  const result = await listOwnActivities(
    request.auth.userId,
    request.validated.query,
  );

  response.status(200).json({
    success: true,
    data: result,
  });
});

export const create = asyncHandler(async (request, response) => {
  const activity = await createActivity(
    request.auth.userId,
    request.validated.body,
  );

  response.status(201).json({
    success: true,
    data: {
      activity,
    },
  });
});

export const update = asyncHandler(async (request, response) => {
  const activity = await updateActivity(
    request.auth.userId,
    request.validated.params.id,
    request.validated.body,
  );

  response.status(200).json({
    success: true,
    data: {
      activity,
    },
  });
});

export const remove = asyncHandler(async (request, response) => {
  const activity = await deactivateActivity(
    request.auth.userId,
    request.validated.params.id,
  );

  response.status(200).json({
    success: true,
    data: {
      activity,
    },
  });
});


import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  cancelEvent,
  createEvent,
  getOwnEvent,
  listOwnEvents,
  updateEvent,
} from "./events.service.js";

export const listMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listOwnEvents(request.auth.userId, request.validated.query),
  });
});

export const getOne = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      event: await getOwnEvent(
        request.auth.userId,
        request.validated.params.id,
      ),
    },
  });
});

export const create = asyncHandler(async (request, response) => {
  response.status(201).json({
    success: true,
    data: {
      event: await createEvent(request.auth.userId, request.validated.body),
    },
  });
});

export const update = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      event: await updateEvent(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body,
      ),
    },
  });
});

export const remove = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      event: await cancelEvent(
        request.auth.userId,
        request.validated.params.id,
      ),
    },
  });
});


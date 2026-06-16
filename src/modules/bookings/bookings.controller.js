import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  cancelClientBooking,
  cancelProviderBooking,
  completeProviderBooking,
  createBooking,
  decideBooking,
  getClientBooking,
  getProviderBooking,
  listClientBookings,
  listProviderBookings,
} from "./bookings.service.js";

export const create = asyncHandler(async (request, response) => {
  response.status(201).json({
    success: true,
    data: {
      booking: await createBooking(
        request.auth.userId,
        request.validated.body,
      ),
    },
  });
});

export const listMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listClientBookings(
      request.auth.userId,
      request.validated.query,
    ),
  });
});

export const listProvider = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listProviderBookings(
      request.auth.userId,
      request.validated.query,
    ),
  });
});

export const getMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      booking: await getClientBooking(
        request.auth.userId,
        request.validated.params.id,
      ),
    },
  });
});

export const getProvider = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      booking: await getProviderBooking(
        request.auth.userId,
        request.validated.params.id,
      ),
    },
  });
});

export const decide = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      booking: await decideBooking(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body,
      ),
    },
  });
});

export const cancelMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      booking: await cancelClientBooking(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body,
      ),
    },
  });
});

export const cancelProvider = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      booking: await cancelProviderBooking(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body,
      ),
    },
  });
});

export const completeProvider = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      booking: await completeProviderBooking(
        request.auth.userId,
        request.validated.params.id,
      ),
    },
  });
});

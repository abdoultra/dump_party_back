import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  getOwnRefund,
  listOwnRefunds,
  requestRefund,
} from "./refunds.service.js";

export const create = asyncHandler(async (request, response) => {
  response.status(201).json({
    success: true,
    data: {
      refund: await requestRefund(
        request.auth.userId,
        request.validated.body,
      ),
    },
  });
});

export const listMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listOwnRefunds(
      request.auth.userId,
      request.validated.query,
    ),
  });
});

export const getMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      refund: await getOwnRefund(
        request.auth.userId,
        request.validated.params.id,
      ),
    },
  });
});

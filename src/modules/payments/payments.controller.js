import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  createSimulatedPayment,
  getOwnPayment,
  listOwnPayments,
} from "./payments.service.js";

export const create = asyncHandler(async (request, response) => {
  const result = await createSimulatedPayment(
    request.auth.userId,
    request.validated.body,
  );

  response.status(result.reused ? 200 : 201).json({
    success: true,
    data: result,
  });
});

export const listMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listOwnPayments(
      request.auth.userId,
      request.validated.query,
    ),
  });
});

export const getMine = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      payment: await getOwnPayment(
        request.auth.userId,
        request.validated.params.id,
      ),
    },
  });
});


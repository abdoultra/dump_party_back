import { asyncHandler } from "../../common/utils/async-handler.js";
import { getProviderDashboard } from "./provider-dashboard.service.js";

export const getDashboard = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await getProviderDashboard(
      request.auth.userId,
      request.validated.query.period,
    ),
  });
});


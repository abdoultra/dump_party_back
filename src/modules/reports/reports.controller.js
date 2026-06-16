import { asyncHandler } from "../../common/utils/async-handler.js";
import { createReport } from "./reports.service.js";

export const create = asyncHandler(async (request, response) => {
  response.status(201).json({
    success: true,
    data: {
      report: await createReport(
        request.auth.userId,
        request.validated.body,
      ),
    },
  });
});


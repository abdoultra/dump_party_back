import { asyncHandler } from "../../common/utils/async-handler.js";
import { createContactMessage } from "./contact.service.js";

export const create = asyncHandler(async (request, response) => {
  if (request.validated.body.website) {
    response.status(201).json({
      success: true,
      data: { message: "Contact message registered" },
    });
    return;
  }

  const contactMessage = await createContactMessage(
    request.validated.body,
    {
      ipAddress: request.ip,
      userAgent: request.get("user-agent"),
    },
  );

  response.status(201).json({
    success: true,
    data: {
      message: "Contact message registered",
      contactMessage,
    },
  });
});

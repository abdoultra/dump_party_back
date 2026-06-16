import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  archiveFaq,
  createFaq,
  listAdminFaqs,
  listPublicFaqs,
  updateFaq,
} from "./faqs.service.js";

export const listPublic = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listPublicFaqs(request.validated.query),
  });
});

export const listAdmin = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listAdminFaqs(request.validated.query),
  });
});

export const create = asyncHandler(async (request, response) => {
  response.status(201).json({
    success: true,
    data: { faq: await createFaq(request.validated.body) },
  });
});

export const update = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      faq: await updateFaq(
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
      faq: await archiveFaq(request.validated.params.id),
    },
  });
});

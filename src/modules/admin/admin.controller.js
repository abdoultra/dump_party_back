import { asyncHandler } from "../../common/utils/async-handler.js";
import {
  getAdminOverview,
  handleContactMessage,
  handleRefundRequest,
  handleReport,
  listAdminContactMessages,
  listAdminEmails,
  listAdminNewsletterSubscriptions,
  listRefundRequests,
  listAdminPacks,
  listAdminProviders,
  listAdminReports,
  listAdminReviews,
  listAdminUsers,
  moderateReview,
  updateProviderStatus,
  updateUserStatus,
} from "./admin.service.js";

export const overview = asyncHandler(async (_request, response) => {
  response.status(200).json({
    success: true,
    data: await getAdminOverview(),
  });
});

export const users = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listAdminUsers(request.validated.query),
  });
});

export const userStatus = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      user: await updateUserStatus(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body.isActive,
      ),
    },
  });
});

export const providers = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listAdminProviders(request.validated.query),
  });
});

export const providerStatus = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      provider: await updateProviderStatus(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body.status,
      ),
    },
  });
});

export const packs = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listAdminPacks(request.validated.query),
  });
});

export const reviews = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listAdminReviews(request.validated.query),
  });
});

export const reviewModeration = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      review: await moderateReview(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body,
      ),
    },
  });
});

export const reports = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listAdminReports(request.validated.query),
  });
});

export const reportHandling = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      report: await handleReport(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body,
      ),
    },
  });
});

export const newsletterSubscriptions = asyncHandler(
  async (request, response) => {
    response.status(200).json({
      success: true,
      data: await listAdminNewsletterSubscriptions(request.validated.query),
    });
  },
);

export const contactMessages = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listAdminContactMessages(request.validated.query),
  });
});

export const emails = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listAdminEmails(request.validated.query),
  });
});

export const contactMessageHandling = asyncHandler(
  async (request, response) => {
    response.status(200).json({
      success: true,
      data: {
        contactMessage: await handleContactMessage(
          request.auth.userId,
          request.validated.params.id,
          request.validated.body,
        ),
      },
    });
  },
);

export const refunds = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: await listRefundRequests(request.validated.query),
  });
});

export const refundDecision = asyncHandler(async (request, response) => {
  response.status(200).json({
    success: true,
    data: {
      refund: await handleRefundRequest(
        request.auth.userId,
        request.validated.params.id,
        request.validated.body,
      ),
    },
  });
});

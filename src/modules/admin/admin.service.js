import { ApiError } from "../../common/utils/api-error.js";
import { Activity } from "../activities/activity.model.js";
import { Booking } from "../bookings/booking.model.js";
import {
  BlogPost,
  BLOG_POST_STATUSES,
} from "../blog/blog-post.model.js";
import {
  ContactMessage,
  CONTACT_STATUSES,
} from "../contact/contact-message.model.js";
import { Invoice } from "../invoices/invoice.model.js";
import { Faq, FAQ_STATUSES } from "../faqs/faq.model.js";
import {
  EmailDelivery,
  EMAIL_STATUSES,
} from "../emails/email-delivery.model.js";
import { listEmailDeliveries } from "../emails/emails.service.js";
import {
  NewsletterSubscription,
  NEWSLETTER_STATUSES,
} from "../newsletter/newsletter-subscription.model.js";
import {
  NOTIFICATION_TYPES,
} from "../notifications/notification.model.js";
import {
  createNotificationSafely,
} from "../notifications/notifications.service.js";
import { Pack } from "../packs/pack.model.js";
import { Payment, PAYMENT_STATUSES } from "../payments/payment.model.js";
import { Provider } from "../providers/provider.model.js";
import { Refund, REFUND_STATUSES } from "../refunds/refund.model.js";
import {
  decideRefund,
  listAdminRefunds,
} from "../refunds/refunds.service.js";
import { Report, REPORT_STATUSES } from "../reports/report.model.js";
import {
  refreshActivityRating,
} from "../reviews/reviews.service.js";
import { Review } from "../reviews/review.model.js";
import { User, USER_ROLES } from "../users/user.model.js";

export async function getAdminOverview() {
  const [
    users,
    clients,
    providerUsers,
    providers,
    pendingProviders,
    activities,
    packs,
    bookings,
    openReports,
    reviews,
    invoices,
    revenueResult,
    activeNewsletterSubscriptions,
    newContactMessages,
    pendingRefunds,
    refundedAmountResult,
    publishedBlogPosts,
    draftBlogPosts,
    publishedFaqs,
    draftFaqs,
    failedEmails,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: USER_ROLES.CLIENT }),
    User.countDocuments({ role: USER_ROLES.PROVIDER }),
    Provider.countDocuments(),
    Provider.countDocuments({ status: "DRAFT" }),
    Activity.countDocuments(),
    Pack.countDocuments(),
    Booking.countDocuments(),
    Report.countDocuments({
      status: { $in: [REPORT_STATUSES.OPEN, REPORT_STATUSES.IN_REVIEW] },
    }),
    Review.countDocuments(),
    Invoice.countDocuments(),
    Payment.aggregate([
      { $match: { status: PAYMENT_STATUSES.SUCCEEDED } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    NewsletterSubscription.countDocuments({
      status: NEWSLETTER_STATUSES.ACTIVE,
    }),
    ContactMessage.countDocuments({ status: CONTACT_STATUSES.NEW }),
    Refund.countDocuments({ status: REFUND_STATUSES.REQUESTED }),
    Refund.aggregate([
      { $match: { status: REFUND_STATUSES.APPROVED } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    BlogPost.countDocuments({ status: BLOG_POST_STATUSES.PUBLISHED }),
    BlogPost.countDocuments({ status: BLOG_POST_STATUSES.DRAFT }),
    Faq.countDocuments({ status: FAQ_STATUSES.PUBLISHED }),
    Faq.countDocuments({ status: FAQ_STATUSES.DRAFT }),
    EmailDelivery.countDocuments({ status: EMAIL_STATUSES.FAILED }),
  ]);

  return {
    users,
    clients,
    providerUsers,
    providers,
    pendingProviders,
    activities,
    packs,
    bookings,
    openReports,
    reviews,
    invoices,
    revenue: revenueResult[0]?.total ?? 0,
    currency: "EUR",
    activeNewsletterSubscriptions,
    newContactMessages,
    pendingRefunds,
    refundedAmount: refundedAmountResult[0]?.total ?? 0,
    publishedBlogPosts,
    draftBlogPosts,
    publishedFaqs,
    draftFaqs,
    failedEmails,
  };
}

export async function listAdminEmails(input) {
  return listEmailDeliveries(input);
}

export async function listAdminUsers(input) {
  const { search, role, isActive, page, limit } = input;
  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive;
  if (search) {
    const regex = new RegExp(escapeRegExp(search), "i");
    filter.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
    ];
  }
  return paginate(User, filter, page, limit, { createdAt: -1 });
}

export async function updateUserStatus(adminId, userId, isActive) {
  if (adminId === userId && !isActive) {
    throw new ApiError(409, "An administrator cannot deactivate itself");
  }
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { isActive } },
    { returnDocument: "after" },
  );
  if (!user) throw new ApiError(404, "User not found");

  if (!isActive && user.role === USER_ROLES.PROVIDER) {
    await Provider.updateOne(
      { user: user._id },
      { $set: { status: "SUSPENDED" } },
    );
  }

  return user;
}

export async function listAdminProviders(input) {
  const { search, status, page, limit } = input;
  const filter = {};
  if (status) filter.status = status;
  if (search) filter.$text = { $search: search };

  const [items, total] = await Promise.all([
    Provider.find(filter)
      .populate("user", "firstName lastName email isActive")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Provider.countDocuments(filter),
  ]);
  return pageResult(items, total, page, limit);
}

export async function updateProviderStatus(adminId, providerId, status) {
  const provider = await Provider.findByIdAndUpdate(
    providerId,
    { $set: { status } },
    { returnDocument: "after" },
  ).populate("user", "firstName lastName email isActive");
  if (!provider) throw new ApiError(404, "Provider not found");

  const messages = {
    DRAFT: {
      title: "Profil prestataire en attente",
      message: "Votre profil prestataire est en attente de validation.",
    },
    ACTIVE: {
      title: "Profil prestataire valide",
      message: "Votre profil prestataire est maintenant actif.",
    },
    SUSPENDED: {
      title: "Profil prestataire suspendu",
      message: "Votre profil prestataire a ete suspendu par l'administration.",
    },
  };
  const content = messages[status];

  await createNotificationSafely({
    recipient: provider.user._id,
    actor: adminId,
    type: NOTIFICATION_TYPES.PROVIDER_STATUS_CHANGED,
    title: content.title,
    message: content.message,
    resourceType: "PROVIDER",
    resourceId: provider._id,
    metadata: { status },
  });

  return provider;
}

export async function listAdminPacks(input) {
  const { status, page, limit } = input;
  return paginate(
    Pack,
    status ? { status } : {},
    page,
    limit,
    { createdAt: -1 },
  );
}

export async function listAdminReviews(input) {
  const { status, page, limit } = input;
  const filter = status ? { status } : {};
  const [items, total] = await Promise.all([
    Review.find(filter)
      .populate("client", "firstName lastName email")
      .populate("activity", "name")
      .populate("provider", "businessName")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Review.countDocuments(filter),
  ]);
  return pageResult(items, total, page, limit);
}

export async function moderateReview(adminId, reviewId, input) {
  const review = await Review.findByIdAndUpdate(
    reviewId,
    {
      $set: {
        status: input.status,
        moderationReason: input.reason,
        moderatedAt: new Date(),
        moderatedBy: adminId,
      },
    },
    { returnDocument: "after" },
  );
  if (!review) throw new ApiError(404, "Review not found");
  await refreshActivityRating(review.activity);
  return review;
}

export async function listAdminReports(input) {
  const { status, page, limit } = input;
  const filter = status ? { status } : {};
  const [items, total] = await Promise.all([
    Report.find(filter)
      .populate("reporter", "firstName lastName email role")
      .populate("handledBy", "firstName lastName email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Report.countDocuments(filter),
  ]);
  return pageResult(items, total, page, limit);
}

export async function handleReport(adminId, reportId, input) {
  const report = await Report.findByIdAndUpdate(
    reportId,
    {
      $set: {
        status: input.status,
        resolutionNote: input.resolutionNote,
        handledBy: adminId,
        handledAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
  if (!report) throw new ApiError(404, "Report not found");
  return report;
}

export async function listAdminNewsletterSubscriptions(input) {
  const { search, status, page, limit } = input;
  const filter = {};
  if (status) filter.status = status;
  if (search) filter.email = new RegExp(escapeRegExp(search), "i");

  return paginate(
    NewsletterSubscription,
    filter,
    page,
    limit,
    { createdAt: -1 },
  );
}

export async function listAdminContactMessages(input) {
  const { search, status, page, limit } = input;
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    const regex = new RegExp(escapeRegExp(search), "i");
    filter.$or = [
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { subject: regex },
    ];
  }

  const [items, total] = await Promise.all([
    ContactMessage.find(filter)
      .populate("handledBy", "firstName lastName email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    ContactMessage.countDocuments(filter),
  ]);

  return pageResult(items, total, page, limit);
}

export async function handleContactMessage(adminId, messageId, input) {
  if (
    input.status === CONTACT_STATUSES.RESOLVED &&
    !input.resolutionNote
  ) {
    throw new ApiError(
      400,
      "A resolution note is required to resolve a contact message",
    );
  }

  const message = await ContactMessage.findByIdAndUpdate(
    messageId,
    {
      $set: {
        status: input.status,
        resolutionNote: input.resolutionNote,
        handledBy: adminId,
        handledAt: new Date(),
      },
    },
    { returnDocument: "after" },
  ).populate("handledBy", "firstName lastName email");

  if (!message) throw new ApiError(404, "Contact message not found");
  return message;
}

export async function listRefundRequests(input) {
  return listAdminRefunds(input);
}

export async function handleRefundRequest(adminId, refundId, input) {
  return decideRefund(adminId, refundId, input);
}

async function paginate(Model, filter, page, limit, sort) {
  const [items, total] = await Promise.all([
    Model.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Model.countDocuments(filter),
  ]);
  return pageResult(items, total, page, limit);
}

function pageResult(items, total, page, limit) {
  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

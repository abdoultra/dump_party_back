import { rateLimit } from "express-rate-limit";

function createLimiter({
  windowMs,
  limit,
  message,
  skipSuccessfulRequests = false,
}) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests,
    handler(_request, response) {
      response.status(429).json({
        success: false,
        error: { message },
      });
    },
  });
}

export const loginRateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: "Too many login attempts, please try again later",
});

export const accountRecoveryRateLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: "Too many account recovery requests, please try again later",
});

export const contactRateLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: "Too many contact messages, please try again later",
});

export const newsletterRateLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: "Too many newsletter requests, please try again later",
});

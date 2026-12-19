import { rateLimit } from "express-rate-limit";

export const appLimiter = rateLimit({
  windowMs: 1000 * 60 * 10,
  limit: 500,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many requests. Please try again later",
    code: "RATE_LIMIT_EXCEEDED",
  },
});

export const loginLimiter = rateLimit({
  windowMs: 1000 * 60 * 10,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many unsuccessful login attempts. Please try again later",
    code: "LOGIN_RATE_LIMIT_EXCEEDED",
  },
});

export const registerLimiter = rateLimit({
  windowMs: 1000 * 60 * 10,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many registration attempts. Please try again later.",
    code: "REGISTER_RATE_LIMIT_EXCEEDED",
  },
});

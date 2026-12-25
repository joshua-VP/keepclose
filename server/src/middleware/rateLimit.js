import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

// Slows down password guessing. Successful requests do not count.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.authRateLimit,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new HttpError(429, 'Too many attempts. Please try again later.')),
});

import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export const adviceRateLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please wait a minute and try again.'
  }
});

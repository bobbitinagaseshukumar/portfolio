import rateLimit from 'express-rate-limit';
import { serverConfig } from '../config/serverConfig';
import { sendError } from '../utils/response';

/**
 * Standard General Rate Limiter (e.g. 300 req / 15 min)
 */
export const generalRateLimiter = rateLimit({
  windowMs: serverConfig.rateLimits.general.windowMs,
  max: serverConfig.rateLimits.general.max,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(
      res,
      'Too many requests from this IP. Please try again after 15 minutes.',
      'RATE_LIMIT_EXCEEDED',
      429
    );
  },
});

/**
 * Strict Rate Limiter for mutations / contact form submissions (e.g. 15 req / hour)
 */
export const sensitiveActionLimiter = rateLimit({
  windowMs: serverConfig.rateLimits.sensitive.windowMs,
  max: serverConfig.rateLimits.sensitive.max,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    sendError(
      res,
      'Submission limit reached. Please wait before sending more messages.',
      'RATE_LIMIT_EXCEEDED',
      429
    );
  },
});

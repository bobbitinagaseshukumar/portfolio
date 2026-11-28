import rateLimit from 'express-rate-limit';
import { serverConfig } from '../config/serverConfig';
import { sendError } from '../utils/response';

const isTestEnvironment = () =>
  process.env.NODE_ENV === 'test' ||
  process.env.npm_lifecycle_event === 'test' ||
  process.env.NODE_TEST_CONTEXT !== undefined;

/**
 * Standard General Rate Limiter (e.g. 300 req / 15 min)
 */
export const generalRateLimiter = rateLimit({
  windowMs: serverConfig.rateLimits.general.windowMs,
  max: 10000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnvironment(),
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
  max: 10000,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnvironment(),
  handler: (_req, res) => {
    sendError(
      res,
      'Submission limit reached. Please wait before sending more messages.',
      'RATE_LIMIT_EXCEEDED',
      429
    );
  },
});

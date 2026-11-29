import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { sendError } from '../utils/response';
import { env } from '../config/env';
import { analyticsService } from '../services/analyticsService';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let statusCode = 500;
  let errorCode = 'INTERNAL_SERVER_ERROR';
  let message = 'An unexpected error occurred';
  let details: any = undefined;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    errorCode = err.errorCode;
    message = err.message;
    details = err.details;
  } else if (err.name === 'SyntaxError' && 'body' in err) {
    // Malformed JSON body
    statusCode = 400;
    errorCode = 'INVALID_JSON';
    message = 'Malformed JSON request body';
  } else if (err.message && err.message.includes('CORS blocked')) {
    statusCode = 403;
    errorCode = 'CORS_FORBIDDEN';
    message = err.message;
  } else {
    // Unhandled exception
    if (env.NODE_ENV !== 'production') {
      message = err.message || message;
      details = { stack: err.stack };
    }
  }

  // Asynchronously record system error without blocking client error response
  if (statusCode >= 400) {
    const errorType =
      statusCode >= 500
        ? 'BACKEND_EXCEPTION'
        : errorCode === 'AUTH_ERROR' || errorCode === 'UNAUTHORIZED'
        ? 'AUTH_FAILURE'
        : 'API_FAILURE';

    analyticsService
      .recordSystemError({
        errorType,
        message,
        stackTrace: err.stack,
        route: req.originalUrl?.split('?')[0] || req.path || '/unknown',
        method: req.method,
        statusCode,
        metadata: { errorCode },
      })
      .catch(() => {});
  }

  if (env.NODE_ENV !== 'test') {
    console.error(`[Error Handler] ${errorCode} (${statusCode}): ${message}`);
  }

  sendError(res, message, errorCode, statusCode, details);
};

export default errorHandler;

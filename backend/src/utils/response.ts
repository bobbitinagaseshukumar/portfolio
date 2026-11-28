import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  meta?: Record<string, any>;
  timestamp: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  error: {
    code: string;
    details?: any;
  };
  timestamp: string;
}

/**
 * Standard Success Response Helper
 */
export const sendSuccess = <T>(
  res: Response,
  data?: T,
  message: string = 'Request completed successfully',
  statusCode: number = 200,
  meta?: Record<string, any>
): Response => {
  const payload: ApiResponse<T> = {
    success: true,
    message,
    ...(data !== undefined && { data }),
    ...(meta && { meta }),
    timestamp: new Date().toISOString(),
  };

  return res.status(statusCode).json(payload);
};

/**
 * Standard Error Response Helper
 */
export const sendError = (
  res: Response,
  message: string = 'An error occurred',
  errorCode: string = 'INTERNAL_ERROR',
  statusCode: number = 500,
  details?: any
): Response => {
  const payload: ApiErrorResponse = {
    success: false,
    message,
    error: {
      code: errorCode,
      ...(details !== undefined && { details }),
    },
    timestamp: new Date().toISOString(),
  };

  return res.status(statusCode).json(payload);
};

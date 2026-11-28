import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

/**
 * Auth Middleware Stub:
 * Prepares the architectural pipeline for future Supabase JWT verification
 * and administrator role authorization in the database/auth step.
 */
export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendError(res, 'Authorization token required. Please sign in.', 'UNAUTHORIZED', 401);
    return;
  }

  // Token decoding & Supabase verification will be hooked here
  next();
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
  // Admin role check stub
  next();
};

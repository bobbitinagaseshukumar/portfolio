import { Request, Response, NextFunction } from 'express';
import { authService, type AdminUser } from '../auth/authService';
import { sendError } from '../utils/response';

// Augment Express Request interface with admin property
declare global {
  namespace Express {
    interface Request {
      admin?: AdminUser;
    }
  }
}

/**
 * Authentication Middleware:
 * Validates cryptographic session tokens against the active administrator database.
 */
export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  let token: string | null = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.headers['x-admin-token']) {
    token = req.headers['x-admin-token'] as string;
  }

  if (!token) {
    sendError(
      res,
      'Authentication session token required. Please sign in.',
      'UNAUTHORIZED',
      401
    );
    return;
  }

  try {
    const admin = await authService.validateSession(token);

    if (!admin) {
      sendError(
        res,
        'Invalid or expired administrator session. Please sign in again.',
        'SESSION_EXPIRED',
        401
      );
      return;
    }

    if (!admin.isActive) {
      sendError(
        res,
        'Administrator account has been deactivated.',
        'ACCOUNT_DEACTIVATED',
        403
      );
      return;
    }

    req.admin = admin;
    next();
  } catch (err: any) {
    sendError(res, 'Authentication validation failed', 'AUTH_ERROR', 401, err.message);
  }
};

/**
 * Role-Based Access Control (RBAC) Middleware:
 * Enforces role level authorization on sensitive administrative endpoints.
 */
export const requireAdminRole = (
  allowedRoles: ('super_admin' | 'editor' | 'viewer')[] = ['super_admin']
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.admin) {
      sendError(res, 'Authentication required.', 'UNAUTHORIZED', 401);
      return;
    }

    if (!allowedRoles.includes(req.admin.role)) {
      sendError(
        res,
        `Access denied. Role "${req.admin.role}" lacks required permissions.`,
        'FORBIDDEN_ROLE',
        403
      );
      return;
    }

    next();
  };
};

export const authenticate = requireAuth;
export const requireAdmin = requireAdminRole(['super_admin', 'editor']);
export default requireAuth;

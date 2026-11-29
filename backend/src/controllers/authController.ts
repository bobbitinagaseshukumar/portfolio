import { Request, Response } from 'express';
import { authService } from '../auth/authService';
import { sendSuccess, sendError } from '../utils/response';

export const authController = {
  /**
   * POST /api/v1/auth/login
   * Initiates Email + Password authentication; dispatches 6-digit OTP.
   */
  login: async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body;
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    try {
      const result = await authService.initiatePasswordLogin(email, password, {
        ipAddress,
        userAgent,
      });

      sendSuccess(
        res,
        result,
        `Verification code sent to ${result.maskedEmail}. Please verify within 10 minutes.`,
        200
      );
    } catch (err: any) {
      sendError(res, err.message, err.errorCode || 'AUTH_ERROR', err.statusCode || 401);
    }
  },

  /**
   * POST /api/v1/auth/verify-otp
   * Validates 6-digit OTP and issues an authenticated admin session token.
   */
  verifyOtp: async (req: Request, res: Response): Promise<void> => {
    const { transactionId, otpCode } = req.body;
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    try {
      const result = await authService.verifyOtp(transactionId, otpCode, {
        ipAddress,
        userAgent,
      });

      sendSuccess(
        res,
        result,
        'Identity successfully verified. Authenticated admin session granted.',
        200
      );
    } catch (err: any) {
      sendError(res, err.message, err.errorCode || 'VERIFICATION_ERROR', err.statusCode || 400);
    }
  },

  /**
   * POST /api/v1/auth/resend-otp
   * Resends verification code with a strict 60s cooldown.
   */
  resendOtp: async (req: Request, res: Response): Promise<void> => {
    const { transactionId } = req.body;
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    try {
      const result = await authService.resendOtp(transactionId, {
        ipAddress,
        userAgent,
      });

      sendSuccess(res, result, 'New verification code has been dispatched.', 200);
    } catch (err: any) {
      sendError(res, err.message, err.errorCode || 'RESEND_ERROR', err.statusCode || 400);
    }
  },

  /**
   * POST /api/v1/auth/google
   * Verifies Google OAuth email against allowlist and initiates mandatory email OTP verification.
   */
  googleLogin: async (req: Request, res: Response): Promise<void> => {
    const email = req.body.email;
    const emailVerified = req.body.emailVerified ?? req.body.isEmailVerified;
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    try {
      const result = await authService.handleGoogleLogin(email, !!emailVerified, {
        ipAddress,
        userAgent,
      });

      sendSuccess(
        res,
        result,
        `Google identity verified. A mandatory second-factor verification code was sent to ${result.maskedEmail}.`,
        200
      );
    } catch (err: any) {
      sendError(res, err.message, err.errorCode || 'GOOGLE_AUTH_ERROR', err.statusCode || 403);
    }
  },

  /**
   * POST /api/v1/auth/forgot-password
   * Dispatches a single-use password recovery link to the administrator's registered email.
   */
  forgotPassword: async (req: Request, res: Response): Promise<void> => {
    const { email } = req.body;
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    try {
      const result = await authService.requestPasswordReset(email, {
        ipAddress,
        userAgent,
      });

      sendSuccess(res, result, result.message, 200);
    } catch (err: any) {
      sendError(res, err.message, err.errorCode || 'FORGOT_PASSWORD_ERROR', err.statusCode || 400);
    }
  },

  /**
   * POST /api/v1/auth/reset-password
   * Resets administrator password with a validated recovery token.
   */
  resetPassword: async (req: Request, res: Response): Promise<void> => {
    const { token, newPassword, confirmPassword } = req.body;
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    try {
      const result = await authService.resetPassword(token, newPassword, confirmPassword, {
        ipAddress,
        userAgent,
      });

      sendSuccess(res, result, result.message, 200);
    } catch (err: any) {
      sendError(res, err.message, err.errorCode || 'RESET_PASSWORD_ERROR', err.statusCode || 400);
    }
  },

  /**
   * POST /api/v1/auth/change-password
   * Changes administrator password for currently authenticated user and syncs to database.
   */
  changePassword: async (req: Request, res: Response): Promise<void> => {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const admin = (req as any).admin;
    const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress;
    const userAgent = req.headers['user-agent'];

    try {
      const result = await authService.changePassword(
        admin?.id || '00000000-0000-0000-0000-000000000001',
        currentPassword,
        newPassword,
        confirmPassword,
        { ipAddress, userAgent }
      );

      sendSuccess(res, result, result.message, 200);
    } catch (err: any) {
      sendError(res, err.message, err.errorCode || 'CHANGE_PASSWORD_ERROR', err.statusCode || 400);
    }
  },

  /**
   * GET /api/v1/auth/me
   * Returns current authenticated administrator profile and role.
   */
  getMe: (req: Request, res: Response): void => {
    sendSuccess(
      res,
      {
        admin: req.admin,
        sessionValid: true,
      },
      'Current authenticated administrator session retrieved'
    );
  },

  /**
   * POST /api/v1/auth/logout
   * Invalidates active session.
   */
  logout: async (req: Request, res: Response): Promise<void> => {
    const authHeader = req.headers.authorization;
    let token: string | null = null;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else if (req.headers['x-admin-token']) {
      token = req.headers['x-admin-token'] as string;
    }

    if (token) {
      const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.socket.remoteAddress;
      await authService.logout(token, { ipAddress });
    }

    sendSuccess(res, null, 'Signed out cleanly. Session has been revoked.');
  },
};

export default authController;

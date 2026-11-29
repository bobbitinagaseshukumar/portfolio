import { Router } from 'express';
import { authController } from '../../controllers/authController';
import { requireAuth } from '../../middleware/auth';
import { validate, Rules } from '../../middleware/validator';
import { sensitiveActionLimiter } from '../../middleware/rateLimiter';

const router = Router();

// 1. Password login initiation (Rate limited)
router.post(
  '/login',
  sensitiveActionLimiter,
  validate({
    body: {
      email: [Rules.required('Email'), Rules.isEmail('Email')],
      password: [Rules.required('Password'), Rules.minLength('Password', 4)],
    },
  }),
  authController.login
);

// 2. OTP verification (Rate limited)
router.post(
  '/verify-otp',
  sensitiveActionLimiter,
  validate({
    body: {
      transactionId: [Rules.required('Transaction ID')],
      otpCode: [Rules.required('OTP Code'), Rules.minLength('OTP Code', 6), Rules.maxLength('OTP Code', 6)],
    },
  }),
  authController.verifyOtp
);

// 3. Resend OTP (Rate limited)
router.post(
  '/resend-otp',
  sensitiveActionLimiter,
  validate({
    body: {
      transactionId: [Rules.required('Transaction ID')],
    },
  }),
  authController.resendOtp
);

// 4. Google OAuth callback verification with mandatory OTP (Rate limited)
router.post(
  '/google',
  sensitiveActionLimiter,
  validate({
    body: {
      email: [Rules.required('Email'), Rules.isEmail('Email')],
    },
  }),
  authController.googleLogin
);

// 5. Password Recovery Request (Rate limited)
router.post(
  '/forgot-password',
  sensitiveActionLimiter,
  validate({
    body: {
      email: [Rules.required('Email'), Rules.isEmail('Email')],
    },
  }),
  authController.forgotPassword
);

// 6. Password Reset Submission (Rate limited)
router.post(
  '/reset-password',
  sensitiveActionLimiter,
  validate({
    body: {
      token: [Rules.required('Recovery Token')],
      newPassword: [Rules.required('New Password'), Rules.minLength('New Password', 6)],
      confirmPassword: [Rules.required('Confirm Password'), Rules.minLength('Confirm Password', 6)],
    },
  }),
  authController.resetPassword
);

// 7. Change Password for Authenticated Administrator (Protected)
router.post(
  '/change-password',
  requireAuth,
  validate({
    body: {
      currentPassword: [Rules.required('Current Password')],
      newPassword: [Rules.required('New Password'), Rules.minLength('New Password', 6)],
      confirmPassword: [Rules.required('Confirm Password'), Rules.minLength('Confirm Password', 6)],
    },
  }),
  authController.changePassword
);

// 8. Current authenticated admin profile (Protected)
router.get('/me', requireAuth, authController.getMe);

// 9. Sign out & session revocation
router.post('/logout', authController.logout);

export default router;

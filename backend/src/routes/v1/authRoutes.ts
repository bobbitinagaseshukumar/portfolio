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

// 4. Google OAuth callback verification (Rate limited)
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

// 5. Current authenticated admin profile (Protected)
router.get('/me', requireAuth, authController.getMe);

// 6. Sign out & session revocation
router.post('/logout', authController.logout);

export default router;

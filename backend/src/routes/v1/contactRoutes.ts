import { Router } from 'express';
import { contactController } from '../../controllers/contactController';
import { validate, Rules } from '../../middleware/validator';
import { sensitiveActionLimiter } from '../../middleware/rateLimiter';

const router = Router();

// POST /api/v1/contact with rate limiting and schema validation
router.post(
  '/contact',
  sensitiveActionLimiter,
  validate({
    body: {
      name: [Rules.required('Name'), Rules.minLength('Name', 2)],
      email: [Rules.required('Email'), Rules.isEmail('Email')],
      message: [Rules.required('Message'), Rules.minLength('Message', 5)],
    },
  }),
  contactController.submitMessage
);

export default router;

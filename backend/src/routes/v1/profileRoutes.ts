import { Router } from 'express';
import { profileController } from '../../controllers/profileController';
import { requireAuth } from '../../middleware/auth';
import { sensitiveActionLimiter } from '../../middleware/rateLimiter';

const router = Router();

// Public endpoint (Live published profile for portfolio)
router.get('/profile', profileController.getProfile);

// Protected Administrator endpoints
router.get('/profile/admin', requireAuth, profileController.getAdminProfile);
router.put('/profile', requireAuth, profileController.updateProfile);
router.post('/profile/publish', requireAuth, sensitiveActionLimiter, profileController.publishProfile);
router.post('/profile/unpublish', requireAuth, sensitiveActionLimiter, profileController.unpublishProfile);
router.post('/profile/upload', requireAuth, sensitiveActionLimiter, profileController.uploadImage);
router.post('/profile/restore-default', requireAuth, profileController.restoreDefault);

export default router;

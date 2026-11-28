import { Router } from 'express';
import { socialLinksController } from '../../controllers/socialLinksController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public endpoint
router.get('/social-links', socialLinksController.getSocialLinks);

// Protected Admin endpoints
router.get('/social-links/admin', requireAuth, socialLinksController.getAdminSocialLinks);
router.post('/social-links', requireAuth, socialLinksController.createSocialLink);
router.put('/social-links/:id', requireAuth, socialLinksController.updateSocialLink);
router.delete('/social-links/:id', requireAuth, socialLinksController.deleteSocialLink);

export default router;

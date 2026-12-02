import { Router } from 'express';
import { socialLinksController } from '../../controllers/socialLinksController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public endpoints
router.get('/social-links', socialLinksController.getSocialLinks);
router.post('/social-links/:id/click', socialLinksController.recordClick);
router.get('/social-links/categories', socialLinksController.getCategories);

// Protected Admin endpoints
router.get('/social-links/admin', requireAuth, socialLinksController.getAdminSocialLinks);
router.post('/social-links', requireAuth, socialLinksController.createSocialLink);
router.post('/social-links/publish', requireAuth, socialLinksController.publishLinks);
router.post('/social-links/reorder', requireAuth, socialLinksController.reorderLinks);
router.patch('/social-links/reorder', requireAuth, socialLinksController.reorderLinks);
router.post('/social-links/bulk-visibility', requireAuth, socialLinksController.bulkVisibility);
router.post('/social-links/:id/verify', requireAuth, socialLinksController.verifyLink);
router.put('/social-links/:id', requireAuth, socialLinksController.updateSocialLink);
router.patch('/social-links/:id', requireAuth, socialLinksController.updateSocialLink);
router.delete('/social-links/:id', requireAuth, socialLinksController.deleteSocialLink);

// Categories Admin
router.post('/social-links/categories', requireAuth, socialLinksController.createCategory);
router.put('/social-links/categories/:id', requireAuth, socialLinksController.updateCategory);
router.delete('/social-links/categories/:id', requireAuth, socialLinksController.deleteCategory);

export default router;

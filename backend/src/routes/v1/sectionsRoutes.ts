import { Router } from 'express';
import { sectionsController } from '../../controllers/sectionsController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public
router.get('/sections', sectionsController.getPublicSections);

// Protected Admin
router.get('/sections/admin', requireAuth, sectionsController.getAllSections);
router.post('/sections', requireAuth, sectionsController.createSection);
router.put('/sections/:id', requireAuth, sectionsController.updateSection);
router.post('/sections/:id/toggle', requireAuth, sectionsController.toggleEnabled);
router.delete('/sections/:id', requireAuth, sectionsController.deleteSection);

export default router;

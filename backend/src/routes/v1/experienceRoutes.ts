import { Router } from 'express';
import { experienceController } from '../../controllers/experienceController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public Routes
router.get('/experience', experienceController.getExperience);
router.get('/experience/:slugOrId', experienceController.getExperienceBySlug);

// Admin Routes (Protected)
router.get('/admin/experience', requireAuth, experienceController.getAllExperiencesAdmin);
router.post('/admin/experience', requireAuth, experienceController.createExperience);
router.post('/admin/experience/reorder', requireAuth, experienceController.reorderExperiences);
router.post('/admin/experience/restore-defaults', requireAuth, experienceController.restoreDefaults);
router.put('/admin/experience/:id', requireAuth, experienceController.updateExperience);
router.delete('/admin/experience/:id', requireAuth, experienceController.deleteExperience);

export default router;

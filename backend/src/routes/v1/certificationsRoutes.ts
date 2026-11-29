import { Router } from 'express';
import { certificationsController } from '../../controllers/certificationsController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public Routes
router.get('/certifications', certificationsController.getCertifications);
router.get('/certifications/:id', certificationsController.getCertificationById);

// Admin Routes (Protected)
router.get('/admin/certifications', requireAuth, certificationsController.getAllCertificationsAdmin);
router.post('/admin/certifications', requireAuth, certificationsController.createCertification);
router.post('/admin/certifications/reorder', requireAuth, certificationsController.reorderCertifications);
router.post('/admin/certifications/restore-defaults', requireAuth, certificationsController.restoreDefaults);
router.put('/admin/certifications/:id', requireAuth, certificationsController.updateCertification);
router.delete('/admin/certifications/:id', requireAuth, certificationsController.deleteCertification);

export default router;

import { Router } from 'express';
import { resumeController } from '../../controllers/resumeController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Legacy Endpoint for backwards compatibility
router.get('/resume', resumeController.getResume);

// Public Resume Routes
router.get('/resumes', resumeController.getPublicResumes);
router.get('/resumes/default', resumeController.getDefaultResume);
router.get('/resumes/:id', resumeController.getPublicResumeById);
router.get('/resumes/:id/download', resumeController.downloadResume);

// Admin Resume Routes (Protected)
router.get('/admin/resumes', requireAuth, resumeController.getAllResumesAdmin);
router.post('/admin/resumes', requireAuth, resumeController.createResume);
router.post('/admin/resumes/upload', requireAuth, resumeController.uploadPdf);
router.post('/admin/resumes/reorder', requireAuth, resumeController.reorderResumes);
router.post('/admin/resumes/restore-defaults', requireAuth, resumeController.restoreDefaults);
router.get('/admin/resumes/:id', requireAuth, resumeController.getResumeByIdAdmin);
router.put('/admin/resumes/:id', requireAuth, resumeController.updateResume);
router.delete('/admin/resumes/:id', requireAuth, resumeController.deleteResume);
router.post('/admin/resumes/:id/replace-file', requireAuth, resumeController.replacePdf);
router.post('/admin/resumes/:id/publish', requireAuth, resumeController.togglePublish);
router.post('/admin/resumes/:id/set-default', requireAuth, resumeController.setDefaultResume);
router.get('/admin/resumes/:id/preview', requireAuth, resumeController.previewResume);

export default router;

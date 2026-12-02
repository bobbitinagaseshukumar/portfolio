import { Router } from 'express';
import { educationController } from '../../controllers/educationController';
import { requireAuth } from '../../middleware/auth';
import { sensitiveActionLimiter } from '../../middleware/rateLimiter';

const router = Router();

// ==========================================
// 1. PUBLIC ENDPOINTS
// ==========================================
// List published, visible academic records
router.get('/education', educationController.getEducation);

// Specific admin non-parameterized routes before :id
router.get('/education/admin/all', requireAuth, educationController.getAdminEducation);
router.put('/education/reorder', requireAuth, educationController.reorderEducation);
router.post('/education/upload', requireAuth, sensitiveActionLimiter, educationController.uploadDocument);
router.post('/education/restore-default', requireAuth, educationController.restoreDefault);

// Admin retrieve single record by ID
router.get('/education/admin/:id', requireAuth, educationController.getAdminEducationById);

// Public single record
router.get('/education/:id', educationController.getEducationById);

// ==========================================
// 2. PROTECTED ADMIN MUTATION ENDPOINTS
// ==========================================
router.post('/education', requireAuth, sensitiveActionLimiter, educationController.createEducation);
router.put('/education/:id', requireAuth, educationController.updateEducation);
router.delete('/education/:id', requireAuth, sensitiveActionLimiter, educationController.deleteEducation);

// Publishing & Lifecycle
router.post('/education/:id/publish', requireAuth, educationController.publishEducation);
router.post('/education/:id/unpublish', requireAuth, educationController.unpublishEducation);
router.post('/education/:id/archive', requireAuth, educationController.archiveEducation);
router.post('/education/:id/restore', requireAuth, educationController.restoreEducation);

// Achievements CRUD
router.post('/education/:id/achievements', requireAuth, educationController.createAchievement);
router.put('/education/:id/achievements/:achievementId', requireAuth, educationController.updateAchievement);
router.delete('/education/:id/achievements/:achievementId', requireAuth, educationController.deleteAchievement);

// Documents CRUD
router.post('/education/:id/documents', requireAuth, educationController.createDocument);
router.put('/education/:id/documents/:documentId', requireAuth, educationController.updateDocument);
router.delete('/education/:id/documents/:documentId', requireAuth, educationController.deleteDocument);

// Academic Semesters & Subject-Wise Marks CRUD
router.post('/education/:id/semesters', requireAuth, educationController.createSemester);
router.put('/education/:id/semesters/:semesterId', requireAuth, educationController.updateSemester);
router.delete('/education/:id/semesters/:semesterId', requireAuth, educationController.deleteSemester);
router.post('/education/:id/semesters/:semesterId/subjects', requireAuth, educationController.addSubject);
router.delete('/education/:id/semesters/:semesterId/subjects/:subjectId', requireAuth, educationController.deleteSubject);

// Education Media Gallery CRUD
router.post('/education/:id/media', requireAuth, educationController.addEducationMedia);
router.delete('/education/:id/media/:mediaId', requireAuth, educationController.deleteEducationMedia);

export default router;

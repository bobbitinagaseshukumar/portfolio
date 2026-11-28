import { Router } from 'express';
import { skillsController } from '../../controllers/skillsController';
import { requireAuth } from '../../middleware/auth';
import { sensitiveActionLimiter } from '../../middleware/rateLimiter';

const router = Router();

// ==========================================
// 1. PUBLIC ENDPOINTS
// ==========================================
router.get('/skills', skillsController.getSkills);
router.get('/skills/categories', skillsController.getCategories);

// Admin specific non-parameterized routes before :id
router.get('/skills/admin/all', requireAuth, skillsController.getAdminSkills);
router.get('/skills/admin/categories', requireAuth, skillsController.getAdminCategories);
router.put('/skills/reorder', requireAuth, skillsController.reorderSkills);
router.post('/skills/upload-icon', requireAuth, sensitiveActionLimiter, skillsController.uploadIcon);
router.post('/skills/restore-default', requireAuth, skillsController.restoreDefault);

// Category Management CRUD
router.post('/skills/categories', requireAuth, skillsController.createCategory);
router.put('/skills/categories/:id', requireAuth, skillsController.updateCategory);
router.delete('/skills/categories/:id', requireAuth, sensitiveActionLimiter, skillsController.deleteCategory);

// Admin retrieve single skill by ID
router.get('/skills/admin/:id', requireAuth, skillsController.getAdminSkillById);

// Public retrieve single skill by ID
router.get('/skills/:id', skillsController.getSkillById);

// ==========================================
// 2. PROTECTED ADMIN SKILL MUTATIONS
// ==========================================
router.post('/skills', requireAuth, sensitiveActionLimiter, skillsController.createSkill);
router.put('/skills/:id', requireAuth, skillsController.updateSkill);
router.delete('/skills/:id', requireAuth, sensitiveActionLimiter, skillsController.deleteSkill);

// Publishing & Lifecycle
router.post('/skills/:id/publish', requireAuth, skillsController.publishSkill);
router.post('/skills/:id/unpublish', requireAuth, skillsController.unpublishSkill);
router.post('/skills/:id/archive', requireAuth, skillsController.archiveSkill);
router.post('/skills/:id/restore', requireAuth, skillsController.restoreSkill);

// Project Associations
router.post('/skills/:id/projects', requireAuth, skillsController.associateProject);
router.delete('/skills/:id/projects/:projectId', requireAuth, skillsController.removeProjectAssociation);

export default router;

import { Router } from 'express';
import { projectsController } from '../../controllers/projectsController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public Routes
router.get('/projects/categories', projectsController.getCategories);
router.get('/projects', projectsController.getProjects);
router.get('/projects/:slugOrId', projectsController.getProjectBySlug);

// Admin Routes (Protected)
router.get('/admin/projects', requireAuth, projectsController.getAllProjectsAdmin);
router.post('/admin/projects', requireAuth, projectsController.createProject);
router.post('/admin/projects/reorder', requireAuth, projectsController.reorderProjects);
router.post('/admin/projects/restore-defaults', requireAuth, projectsController.restoreDefaults);
router.post('/admin/projects/:id/duplicate', requireAuth, projectsController.duplicateProject);
router.put('/admin/projects/:id', requireAuth, projectsController.updateProject);
router.delete('/admin/projects/:id', requireAuth, projectsController.deleteProject);

// Project Images
router.post('/admin/projects/:projectId/images', requireAuth, projectsController.uploadProjectImage);
router.delete('/admin/projects/:projectId/images/:imageId', requireAuth, projectsController.deleteProjectImage);

// Categories Management
router.post('/admin/projects/categories', requireAuth, projectsController.createCategory);
router.put('/admin/projects/categories/:id', requireAuth, projectsController.updateCategory);
router.delete('/admin/projects/categories/:id', requireAuth, projectsController.deleteCategory);

export default router;

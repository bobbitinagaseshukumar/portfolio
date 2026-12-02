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

// Project Images, Videos, Documents & Links
router.post('/admin/projects/:projectId/images', requireAuth, projectsController.uploadProjectImage);
router.delete('/admin/projects/:projectId/images/:imageId', requireAuth, projectsController.deleteProjectImage);

router.post('/admin/projects/:projectId/videos', requireAuth, projectsController.addProjectVideo);
router.delete('/admin/projects/:projectId/videos/:videoId', requireAuth, projectsController.deleteProjectVideo);

router.post('/admin/projects/:projectId/documents', requireAuth, projectsController.addProjectDocument);
router.delete('/admin/projects/:projectId/documents/:documentId', requireAuth, projectsController.deleteProjectDocument);

router.post('/admin/projects/:projectId/links', requireAuth, projectsController.addProjectLink);
router.delete('/admin/projects/:projectId/links/:linkId', requireAuth, projectsController.deleteProjectLink);

// Project Ideas & Case Study Planner
router.get('/admin/project-ideas', requireAuth, projectsController.listProjectIdeas);
router.post('/admin/project-ideas', requireAuth, projectsController.createProjectIdea);
router.put('/admin/project-ideas/:ideaId', requireAuth, projectsController.updateProjectIdea);
router.delete('/admin/project-ideas/:ideaId', requireAuth, projectsController.deleteProjectIdea);

// Categories Management
router.post('/admin/projects/categories', requireAuth, projectsController.createCategory);
router.put('/admin/projects/categories/:id', requireAuth, projectsController.updateCategory);
router.delete('/admin/projects/categories/:id', requireAuth, projectsController.deleteCategory);

export default router;

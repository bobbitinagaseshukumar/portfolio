import { Router } from 'express';
import { projectsController } from '../../controllers/projectsController';

const router = Router();
router.get('/projects', projectsController.getProjects);

export default router;

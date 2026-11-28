import { Router } from 'express';
import { skillsController } from '../../controllers/skillsController';

const router = Router();
router.get('/skills', skillsController.getSkills);

export default router;

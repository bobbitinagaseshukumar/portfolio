import { Router } from 'express';
import { experienceController } from '../../controllers/experienceController';

const router = Router();
router.get('/experience', experienceController.getExperience);

export default router;

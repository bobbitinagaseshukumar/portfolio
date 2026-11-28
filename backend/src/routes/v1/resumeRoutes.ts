import { Router } from 'express';
import { resumeController } from '../../controllers/resumeController';

const router = Router();
router.get('/resume', resumeController.getResume);

export default router;

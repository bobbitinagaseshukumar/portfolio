import { Router } from 'express';
import { certificationsController } from '../../controllers/certificationsController';

const router = Router();
router.get('/certifications', certificationsController.getCertifications);

export default router;

import { Router } from 'express';
import { educationController } from '../../controllers/educationController';

const router = Router();
router.get('/education', educationController.getEducation);

export default router;

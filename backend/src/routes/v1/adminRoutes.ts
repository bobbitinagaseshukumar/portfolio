import { Router } from 'express';
import { adminController } from '../../controllers/adminController';

const router = Router();
router.get('/overview', adminController.getOverview);

export default router;

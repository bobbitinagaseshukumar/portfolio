import { Router } from 'express';
import { adminController } from '../../controllers/adminController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Protected admin metrics overview
router.get('/overview', requireAuth, adminController.getOverview);

export default router;

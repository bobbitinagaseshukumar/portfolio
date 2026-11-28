import { Router } from 'express';
import { healthController } from '../controllers/healthController';

const router = Router();

// GET /api/health
router.get('/health', healthController.getHealth);

export default router;

import { Router } from 'express';
import { settingsController } from '../../controllers/settingsController';

const router = Router();
router.get('/settings', settingsController.getSettings);

export default router;

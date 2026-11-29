import { Router } from 'express';
import { settingsController } from '../../controllers/settingsController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public: Get published website settings
router.get('/settings', settingsController.getSettings);

// Protected Admin: Update website settings
router.put('/settings', requireAuth, settingsController.updateSettings);

export default router;

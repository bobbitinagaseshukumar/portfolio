import { Router } from 'express';
import { achievementsController } from '../../controllers/achievementsController';

const router = Router();
router.get('/achievements', achievementsController.getAchievements);

export default router;

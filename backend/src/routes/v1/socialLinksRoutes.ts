import { Router } from 'express';
import { socialLinksController } from '../../controllers/socialLinksController';

const router = Router();
router.get('/social-links', socialLinksController.getSocialLinks);

export default router;

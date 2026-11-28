import { Router } from 'express';
import { publishingController } from '../../controllers/publishingController';

const router = Router();
router.get('/status', publishingController.getStatus);

export default router;

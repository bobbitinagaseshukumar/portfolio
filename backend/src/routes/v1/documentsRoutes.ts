import { Router } from 'express';
import { documentsController } from '../../controllers/documentsController';

const router = Router();
router.get('/documents', documentsController.getDocuments);

export default router;

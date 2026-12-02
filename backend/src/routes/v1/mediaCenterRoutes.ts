import { Router } from 'express';
import { mediaCenterController } from '../../controllers/mediaCenterController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

router.get('/media-center/dashboard', requireAuth, mediaCenterController.getDashboard);
router.get('/media-center/assets', requireAuth, mediaCenterController.listAssets);
router.post('/media-center/upload', requireAuth, mediaCenterController.uploadAsset);
router.post('/media-center/upload-cropped', requireAuth, mediaCenterController.uploadCroppedImage);
router.patch('/media-center/assets/:id', requireAuth, mediaCenterController.updateAsset);
router.post('/media-center/assets/:id/replace', requireAuth, mediaCenterController.replaceAsset);
router.delete('/media-center/assets/:id', requireAuth, mediaCenterController.deleteAsset);
router.get('/media-center/categories', requireAuth, mediaCenterController.listCategories);
router.post('/media-center/categories', requireAuth, mediaCenterController.createCategory);
router.get('/media-center/history', requireAuth, mediaCenterController.listUploadHistory);

export default router;

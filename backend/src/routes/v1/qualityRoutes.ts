import { Router } from 'express';
import { qualityController } from '../../controllers/qualityController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Protected Admin Quality Control & Inspection Endpoints
router.post(['/admin/quality/scan', '/quality/scan'], requireAuth, qualityController.runScan);
router.get(['/admin/quality/latest', '/quality/latest'], requireAuth, qualityController.getLatest);
router.get(['/admin/quality/history', '/quality/history'], requireAuth, qualityController.getHistory);
router.get(['/admin/quality/issues', '/quality/issues'], requireAuth, qualityController.getIssues);
router.patch(['/admin/quality/issues/:id', '/quality/issues/:id'], requireAuth, qualityController.resolveIssue);
router.post(
  ['/admin/quality/issues/:id/auto-fix', '/admin/quality/issues/:id/autofix', '/quality/issues/:id/auto-fix', '/quality/issues/:id/autofix'],
  requireAuth,
  qualityController.applyAutoFix
);
router.get(['/admin/quality/settings', '/quality/settings'], requireAuth, qualityController.getSettings);
router.put(['/admin/quality/settings', '/quality/settings'], requireAuth, qualityController.updateSettings);
router.patch(['/admin/quality/settings', '/quality/settings'], requireAuth, qualityController.updateSettings);
router.get(['/admin/quality/export', '/quality/export'], requireAuth, qualityController.exportReport);

export default router;

import { Router } from 'express';
import { publishingController } from '../../controllers/publishingController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public / Legacy status route
router.get('/status', publishingController.getStatus);
router.get('/publishing/status', publishingController.getStatus);

// Admin Publishing Dashboard & Metrics (Protected)
router.get('/admin/publishing/status', requireAuth, publishingController.getPublishingDashboardStatus);

// Drafts Management & Autosave
router.get('/admin/publishing/drafts', requireAuth, publishingController.getAllDrafts);
router.post('/admin/publishing/drafts', requireAuth, publishingController.saveDraft);
router.get('/admin/publishing/drafts/:entityType/:entityId', requireAuth, publishingController.getDraftByEntity);
router.delete('/admin/publishing/drafts/:entityType/:entityId', requireAuth, publishingController.discardDraft);

// Validation Engine & Visual Comparison
router.post('/admin/publishing/validate', requireAuth, publishingController.validateContent);
router.post('/admin/publishing/compare', requireAuth, publishingController.compareVersions);

// Safe Publishing & Execution
router.post('/admin/publishing/publish', requireAuth, publishingController.executePublish);

// Scheduled Publications Queue
router.post('/admin/publishing/schedule', requireAuth, publishingController.schedulePublication);
router.get('/admin/publishing/schedules', requireAuth, publishingController.getScheduledPublications);
router.delete('/admin/publishing/schedules/:id', requireAuth, publishingController.cancelScheduledPublication);
router.post('/admin/publishing/schedules/:id/publish-now', requireAuth, publishingController.publishScheduledItemNow);

// Revision History & Rollback
router.get('/admin/publishing/history', requireAuth, publishingController.getPublishingHistory);
router.post('/admin/publishing/rollback', requireAuth, publishingController.executeRollback);

// Maintenance Mode & Availability Control
router.get('/admin/publishing/maintenance', requireAuth, publishingController.getMaintenanceConfig);
router.post('/admin/publishing/maintenance', requireAuth, publishingController.updateMaintenanceConfig);

export default router;

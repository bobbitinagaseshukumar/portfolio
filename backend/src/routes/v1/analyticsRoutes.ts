import { Router } from 'express';
import { analyticsController } from '../../controllers/analyticsController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public Ingestion Endpoints (Client Web Vitals, Tracking Events & Safe Error Captures)
router.post('/analytics/collect', analyticsController.collectEvents);
router.post('/analytics/vitals', analyticsController.collectVitals);
router.post('/analytics/errors', analyticsController.collectErrors);

// Protected Admin Analytics & Monitoring Endpoints
router.get('/admin/analytics/overview', requireAuth, analyticsController.getOverview);
router.get('/admin/analytics/events', requireAuth, analyticsController.getEvents);
router.get('/admin/analytics/live', requireAuth, analyticsController.getLiveActivity);
router.get('/admin/analytics/projects', requireAuth, analyticsController.getProjectInsights);
router.get('/admin/analytics/documents', requireAuth, analyticsController.getDocumentInsights);
router.get('/admin/analytics/performance', requireAuth, analyticsController.getPerformanceReport);
router.get('/admin/analytics/errors', requireAuth, analyticsController.getErrorsReport);
router.patch('/admin/analytics/errors/:id', requireAuth, analyticsController.updateErrorStatus);
router.get('/admin/analytics/alerts', requireAuth, analyticsController.getAlerts);
router.patch('/admin/analytics/alerts/:id', requireAuth, analyticsController.updateAlertStatus);
router.get('/admin/analytics/settings', requireAuth, analyticsController.getSettings);
router.put('/admin/analytics/settings', requireAuth, analyticsController.updateSettings);
router.get('/admin/analytics/export', requireAuth, analyticsController.exportData);

export default router;

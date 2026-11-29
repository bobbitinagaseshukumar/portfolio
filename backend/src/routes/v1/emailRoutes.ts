import { Router } from 'express';
import { emailSystemController } from '../../controllers/emailSystemController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// ==========================================
// 1. PUBLIC ENDPOINTS
// ==========================================

// Public Inquiries (Contact, Project, Recruiter, Collaboration, Feedback)
router.post('/inquiries', emailSystemController.submitInquiryPublic);

// Public Newsletter
router.post('/newsletter/subscribe', emailSystemController.subscribePublic);
router.get('/newsletter/confirm', emailSystemController.confirmSubscriberPublic);
router.get('/newsletter/unsubscribe', emailSystemController.unsubscribePublic);

// ==========================================
// 2. ADMIN ENDPOINTS (Protected)
// ==========================================

// Dashboard KPI overview
router.get('/admin/emails/dashboard', requireAuth, emailSystemController.getDashboard);

// Templates Catalog & Management
router.get('/admin/emails/templates', requireAuth, emailSystemController.getTemplates);
router.get('/admin/emails/templates/:id', requireAuth, emailSystemController.getTemplateById);
router.put('/admin/emails/templates/:id', requireAuth, emailSystemController.updateTemplate);
router.post('/admin/emails/templates/:id/toggle', requireAuth, emailSystemController.toggleTemplate);
router.post('/admin/emails/templates/:id/preview', requireAuth, emailSystemController.previewTemplate);
router.post('/admin/emails/templates/:id/send-test', requireAuth, emailSystemController.sendTestEmail);

// Email Logs & Retries
router.get('/admin/emails/logs', requireAuth, emailSystemController.getLogs);
router.post('/admin/emails/logs/:id/retry', requireAuth, emailSystemController.retryLog);

// Subscriber Audience Management
router.get('/admin/emails/subscribers', requireAuth, emailSystemController.getSubscribers);
router.delete('/admin/emails/subscribers/:id', requireAuth, emailSystemController.deleteSubscriber);

// Inquiries Inbox
router.get('/admin/emails/inquiries', requireAuth, emailSystemController.getInquiries);
router.put('/admin/emails/inquiries/:id/status', requireAuth, emailSystemController.updateInquiryStatus);

// Settings & Automation Controls
router.get('/admin/emails/settings', requireAuth, emailSystemController.getSettings);
router.put('/admin/emails/settings', requireAuth, emailSystemController.updateSettings);
router.post('/admin/emails/trigger-digest', requireAuth, emailSystemController.triggerDigest);

export default router;

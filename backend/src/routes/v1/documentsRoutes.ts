import { Router } from 'express';
import { documentsController } from '../../controllers/documentsController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public Routes
router.get('/documents', documentsController.getPublicDocuments);
router.get('/documents/related/:relationType/:relationId', documentsController.getRelatedDocuments);
router.get('/documents/:id', documentsController.getPublicDocumentById);
router.get('/documents/:id/download', documentsController.downloadDocument);

// Admin Routes (Protected)
router.get('/admin/documents', requireAuth, documentsController.getAllDocumentsAdmin);
router.post('/admin/documents', requireAuth, documentsController.createDocument);
router.post('/admin/documents/upload', requireAuth, documentsController.uploadDocumentFile);
router.post('/admin/documents/reorder', requireAuth, documentsController.reorderDocuments);
router.post('/admin/documents/restore-defaults', requireAuth, documentsController.restoreDefaults);
router.get('/admin/documents/:id', requireAuth, documentsController.getDocumentByIdAdmin);
router.put('/admin/documents/:id', requireAuth, documentsController.updateDocument);
router.delete('/admin/documents/:id', requireAuth, documentsController.deleteDocument);
router.post('/admin/documents/:id/replace-file', requireAuth, documentsController.replaceDocumentFile);
router.post('/admin/documents/:id/publish', requireAuth, documentsController.togglePublish);
router.post('/admin/documents/:id/visibility', requireAuth, documentsController.toggleVisibility);
router.get('/admin/documents/:id/preview', requireAuth, documentsController.previewDocument);

export default router;

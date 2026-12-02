import { Router } from 'express';
import { documentsController } from '../../controllers/documentsController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public Routes (strictly filtered to published and public documents)
router.get('/documents', documentsController.getPublicDocuments);
router.get('/documents/related/:relationType/:relationId', documentsController.getRelatedDocuments);
router.get('/documents/:id', documentsController.getPublicDocumentById);
router.get('/documents/:id/download', documentsController.downloadDocument);

// Admin Routes (Protected by Session Auth)
router.get('/admin/documents', requireAuth, documentsController.getAllDocumentsAdmin);
router.post('/admin/documents', requireAuth, documentsController.createDocument);
router.post('/admin/documents/upload', requireAuth, documentsController.uploadDocumentFile);
router.post('/admin/documents/multi-upload', requireAuth, documentsController.multiUploadDocumentFiles);
router.post('/admin/documents/bulk', requireAuth, documentsController.bulkOperation);
router.post('/admin/documents/reorder', requireAuth, documentsController.reorderDocuments);
router.post('/admin/documents/restore-defaults', requireAuth, documentsController.restoreDefaults);

router.get('/admin/documents/:id', requireAuth, documentsController.getDocumentByIdAdmin);
router.put('/admin/documents/:id', requireAuth, documentsController.updateDocument);
router.patch('/admin/documents/:id', requireAuth, documentsController.updateDocument);
router.delete('/admin/documents/:id', requireAuth, documentsController.deleteDocument);
router.get('/admin/documents/:id/dependencies', requireAuth, documentsController.checkDocumentDependencies);

// Versioning and Image Editing
router.post('/admin/documents/:id/replace-file', requireAuth, documentsController.replaceDocumentFile);
router.post('/admin/documents/:id/restore-version', requireAuth, documentsController.restoreFileVersion);
router.post('/admin/documents/:id/crop-image', requireAuth, documentsController.cropImage);
router.post('/admin/documents/:id/restore-original', requireAuth, documentsController.restoreOriginalImage);

// Publishing and Visibility
router.post('/admin/documents/:id/publish', requireAuth, documentsController.togglePublish);
router.post('/admin/documents/:id/visibility', requireAuth, documentsController.toggleVisibility);
router.get('/admin/documents/:id/preview', requireAuth, documentsController.previewDocument);
router.get('/admin/documents/:id/preview-url', requireAuth, documentsController.getAuthorizedPreviewUrl);

export default router;

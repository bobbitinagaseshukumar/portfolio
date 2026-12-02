import { Router } from 'express';
import { websiteEditorController } from '../../controllers/websiteEditorController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Public Site Configuration & Persistent Media Serving
router.get('/site/published', websiteEditorController.getPublicPublishedSite);
router.get('/media', websiteEditorController.listMediaAssets);
router.get('/media/:id/file', websiteEditorController.serveMediaFile);

// Protected Admin Visual Website Editor APIs
router.get('/admin/editor/state', requireAuth, websiteEditorController.getAdminEditorState);
router.post('/admin/editor/draft', requireAuth, websiteEditorController.saveDraft);
router.post('/admin/editor/publish', requireAuth, websiteEditorController.publishWebsite);
router.get('/admin/editor/versions', requireAuth, websiteEditorController.getPublishVersions);
router.post('/admin/editor/rollback/:versionId', requireAuth, websiteEditorController.rollbackVersion);
router.post('/admin/media/upload', requireAuth, websiteEditorController.uploadMediaAsset);

// Homepage Section & Element Visibility Controls
router.get('/admin/visibility/homepage', requireAuth, websiteEditorController.getHomepageVisibility);
router.post('/admin/visibility/homepage/draft', requireAuth, websiteEditorController.saveHomepageVisibilityDraft);
router.post('/admin/visibility/homepage/publish', requireAuth, websiteEditorController.publishHomepageVisibility);
router.post('/admin/visibility/homepage/restore-defaults', requireAuth, websiteEditorController.restoreHomepageVisibilityDefaults);

export default router;

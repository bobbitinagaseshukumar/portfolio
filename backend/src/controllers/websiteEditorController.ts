import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { websiteEditorService } from '../services/websiteEditorService';
import { visibilityService } from '../services/visibilityService';
import { AppError } from '../utils/errors';
import { auditService } from '../auth/auditService';

export const websiteEditorController = {
  /**
   * Public endpoint: returns ONLY published live website snapshot (never unpublished drafts).
   */
  getPublicPublishedSite: async (req: Request, res: Response): Promise<void> => {
    try {
      const slug = typeof req.query.slug === 'string' && req.query.slug.trim() ? req.query.slug.trim() : 'home';
      const site = await websiteEditorService.getPublicPublishedSite(slug);
      res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate');
      sendSuccess(res, site, 'Published website configuration retrieved');
    } catch (err: any) {
      if (err instanceof AppError) {
        sendError(res, err.message, err.errorCode, err.statusCode, err.details);
        return;
      }
      sendError(res, err.message || 'Failed to load published website configuration', 'PUBLIC_SITE_LOAD_ERROR', 500);
    }
  },

  /**
   * Admin endpoint: returns full editor bootstrap state (draft + published + themes + fonts + history).
   */
  getAdminEditorState: async (req: Request, res: Response): Promise<void> => {
    try {
      const slug = typeof req.query.slug === 'string' && req.query.slug.trim() ? req.query.slug.trim() : 'home';
      const state = await websiteEditorService.getAdminEditorState(slug);
      sendSuccess(res, state, 'Admin visual editor state retrieved');
    } catch (err: any) {
      if (err instanceof AppError) {
        sendError(res, err.message, err.errorCode, err.statusCode, err.details);
        return;
      }
      sendError(res, err.message || 'Failed to load editor state', 'EDITOR_STATE_ERROR', 500);
    }
  },

  /**
   * Admin endpoint: saves draft changes to DB (public `/` stays unchanged).
   */
  saveDraft: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id || null;
      const result = await websiteEditorService.saveDraft(req.body || {}, adminId);

      await auditService.log({
        adminId: adminId || 'admin',
        action: req.body?.isAutosave ? 'EDITOR_DRAFT_AUTOSAVED' : 'EDITOR_DRAFT_SAVED',
        resourceType: 'website_editor',
        resourceId: req.body?.slug || 'home',
        ipAddress: req.ip || '127.0.0.1',
        details: { revisionNumber: result.revisionNumber, sectionsCount: result.sectionsCount },
      });

      sendSuccess(res, result, 'Draft saved to Neon PostgreSQL cleanly (live site unchanged)', 200);
    } catch (err: any) {
      if (err instanceof AppError) {
        sendError(res, err.message, err.errorCode, err.statusCode, err.details);
        return;
      }
      sendError(res, err.message || 'Failed to save draft', 'EDITOR_DRAFT_SAVE_ERROR', 500);
    }
  },

  /**
   * Admin endpoint: publishes draft & visual changes live inside a single transaction.
   */
  publishWebsite: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id || null;
      const result = await websiteEditorService.publishWebsite(req.body || {}, adminId);

      await auditService.log({
        adminId: adminId || 'admin',
        action: 'EDITOR_PUBLISHED_LIVE',
        resourceType: 'website_release',
        resourceId: result.versionTag,
        ipAddress: req.ip || '127.0.0.1',
        details: { versionNumber: result.versionNumber, versionTag: result.versionTag },
      });

      sendSuccess(res, result, `Published ${result.versionTag} live successfully`);
    } catch (err: any) {
      if (err instanceof AppError) {
        sendError(res, err.message, err.errorCode, err.statusCode, err.details);
        return;
      }
      sendError(res, err.message || 'Failed to publish live website', 'EDITOR_PUBLISH_ERROR', 500);
    }
  },

  /**
   * Admin endpoint: lists publish versions for rollback.
   */
  getPublishVersions: async (req: Request, res: Response): Promise<void> => {
    try {
      const slug = typeof req.query.slug === 'string' && req.query.slug.trim() ? req.query.slug.trim() : 'home';
      const versions = await websiteEditorService.getPublishVersions(slug);
      sendSuccess(res, versions, 'Published versions retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to list versions', 'EDITOR_VERSIONS_ERROR', 500);
    }
  },

  /**
   * Admin endpoint: rolls back live site to historical immutable publish version.
   */
  rollbackVersion: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id || null;
      const { versionId } = req.params;
      const restored = await websiteEditorService.rollbackToVersion(versionId, adminId);

      await auditService.log({
        adminId: adminId || 'admin',
        action: 'EDITOR_ROLLED_BACK',
        resourceType: 'website_release',
        resourceId: versionId,
        ipAddress: req.ip || '127.0.0.1',
        details: { versionTag: restored.versionTag, versionNumber: restored.versionNumber },
      });

      sendSuccess(res, restored, `Website rolled back to ${restored.versionTag}`);
    } catch (err: any) {
      if (err instanceof AppError) {
        sendError(res, err.message, err.errorCode, err.statusCode, err.details);
        return;
      }
      sendError(res, err.message || 'Rollback failed', 'EDITOR_ROLLBACK_ERROR', 500);
    }
  },

  /**
   * Lists uploaded media assets from Neon PostgreSQL.
   */
  listMediaAssets: async (_req: Request, res: Response): Promise<void> => {
    try {
      const items = await websiteEditorService.listMediaAssets();
      sendSuccess(res, items, 'Media assets retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to list media assets', 'MEDIA_LIST_ERROR', 500);
    }
  },

  /**
   * Admin endpoint: uploads image/asset into Neon media_assets and returns persistent URL.
   */
  uploadMediaAsset: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id || null;
      const record = await websiteEditorService.uploadMediaAsset(req.body || {}, adminId);

      await auditService.log({
        adminId: adminId || 'admin',
        action: 'MEDIA_ASSET_UPLOADED',
        resourceType: 'media_assets',
        resourceId: record.id,
        ipAddress: req.ip || '127.0.0.1',
        details: { fileName: record.fileName, mimeType: record.mimeType, sizeBytes: record.sizeBytes },
      });

      sendSuccess(res, record, 'Media asset persisted to Neon PostgreSQL', 201);
    } catch (err: any) {
      if (err instanceof AppError) {
        sendError(res, err.message, err.errorCode, err.statusCode, err.details);
        return;
      }
      sendError(res, err.message || 'Media upload failed', 'MEDIA_UPLOAD_ERROR', 500);
    }
  },

  /**
   * Public endpoint: streams persisted binary asset from Neon PostgreSQL by ID.
   */
  serveMediaFile: async (req: Request, res: Response): Promise<void> => {
    try {
      const file = await websiteEditorService.getMediaBinary(req.params.id);
      if (!file) {
        sendError(res, 'Media asset not found', 'NOT_FOUND', 404);
        return;
      }
      res.setHeader('Content-Type', file.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Content-Disposition', `inline; filename="${file.fileName}"`);
      res.status(200).send(file.buffer);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to stream media file', 'MEDIA_SERVE_ERROR', 500);
    }
  },

  /**
   * Admin endpoint: returns full Homepage Section & Element Visibility state.
   */
  getHomepageVisibility: async (req: Request, res: Response): Promise<void> => {
    try {
      const slug = typeof req.query.slug === 'string' && req.query.slug.trim() ? req.query.slug.trim() : 'home';
      const data = await visibilityService.getVisibilityState(slug);
      sendSuccess(res, data, 'Homepage visibility state retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to load visibility settings', 'VISIBILITY_LOAD_ERROR', 500);
    }
  },

  /**
   * Admin endpoint: saves Homepage Section & Element Visibility as draft.
   */
  saveHomepageVisibilityDraft: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id || null;
      const data = await visibilityService.saveDraftVisibility(req.body || {}, adminId);
      sendSuccess(res, data, 'Homepage visibility draft saved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to save visibility draft', 'VISIBILITY_SAVE_ERROR', 500);
    }
  },

  /**
   * Admin endpoint: publishes Homepage Section & Element Visibility live.
   */
  publishHomepageVisibility: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id || null;
      const data = await visibilityService.publishVisibility(adminId, req.body?.changeSummary);
      sendSuccess(res, data, 'Homepage visibility settings published live');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to publish visibility settings', 'VISIBILITY_PUBLISH_ERROR', 500);
    }
  },

  /**
   * Admin endpoint: resets Homepage Section & Element Visibility to defaults in draft.
   */
  restoreHomepageVisibilityDefaults: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id || null;
      const data = await visibilityService.restoreDefaults(adminId);
      sendSuccess(res, data, 'Default homepage visibility restored to draft');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore default visibility', 'VISIBILITY_RESTORE_ERROR', 500);
    }
  },
};

export default websiteEditorController;

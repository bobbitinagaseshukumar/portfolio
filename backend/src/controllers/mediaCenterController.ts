import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { getPgPool } from '../database/client';
import { env } from '../config/env';
import { persistentObjectStorage, detectFileType, type StoredMediaObject } from '../storage';
import { DEFAULT_MEDIA_CATEGORIES } from '../database/mediaAppearanceSchema';
import { AppError, ValidationError } from '../utils/errors';
import { auditService } from '../auth/auditService';

function getActivePool() {
  if (env.NODE_ENV === 'test' && !process.env.RUN_PG_TESTS) {
    return null;
  }
  return getPgPool();
}

const testAssetsCache: StoredMediaObject[] = [];
const testCategoriesCache = DEFAULT_MEDIA_CATEGORIES.map((c, i) => ({
  id: `cat-${i + 1}`,
  categoryName: c.name,
  categorySlug: c.slug,
  description: c.description,
  isSystem: true,
}));
const testLogsCache: any[] = [];

function mapRow(r: any): StoredMediaObject {
  const mime = r.mime_type || 'application/octet-stream';
  const ext = r.file_extension || (r.file_name || '').split('.').pop()?.toLowerCase() || '';
  return {
    id: r.id,
    fileName: r.file_name,
    originalFileName: r.original_file_name || r.file_name,
    mimeType: mime,
    fileType: (r.file_type || detectFileType(mime, ext)) as any,
    fileExtension: ext,
    fileSize: Number(r.size_bytes) || 0,
    storageProvider: r.storage_provider || 'neon_object_store',
    storageKey: r.storage_path || '',
    publicUrl: r.public_url || `/api/v1/media/${r.id}/file`,
    category: r.category || 'Custom Images',
    width: r.width !== null && r.width !== undefined ? Number(r.width) : null,
    height: r.height !== null && r.height !== undefined ? Number(r.height) : null,
    altText: r.alt_text || null,
    sectionContext: r.section_context || null,
    originalAssetId: r.original_asset_id || null,
    cropMetadata: r.crop_metadata || {},
    isOptimized: Boolean(r.is_optimized),
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at || r.created_at).toISOString(),
  };
}

export const mediaCenterController = {
  /**
   * GET /api/v1/media-center/dashboard
   * Real database counts, storage totals, recent uploads, active website assets, and failed logs.
   */
  getDashboard: async (_req: Request, res: Response): Promise<void> => {
    try {
      const pool = getActivePool();
      const providerInfo = persistentObjectStorage.getProviderInfo();

      if (!pool) {
        const images = testAssetsCache.filter((a) => a.fileType === 'image');
        const pdfs = testAssetsCache.filter((a) => a.fileType === 'pdf');
        const videos = testAssetsCache.filter((a) => a.fileType === 'video');
        const docs = testAssetsCache.filter((a) => a.fileType === 'document');
        const totalBytes = testAssetsCache.reduce((s, a) => s + a.fileSize, 0);
        sendSuccess(res, {
          counts: {
            totalAssets: testAssetsCache.length,
            images: images.length,
            pdfs: pdfs.length,
            videos: videos.length,
            documents: docs.length,
            totalBytes,
          },
          recentUploads: testAssetsCache.slice(0, 8),
          recentlyUsedAssets: testAssetsCache.filter((a) => a.sectionContext).slice(0, 6),
          failedUploads: testLogsCache.filter((l) => l.status === 'failed').slice(0, 8),
          storage: providerInfo,
        });
        return;
      }

      const [assetsRes, docsRes, logsRes, usedRes] = await Promise.all([
        pool.query(
          `SELECT id, file_name, original_file_name, storage_path, storage_provider, public_url,
                  mime_type, file_type, file_extension, size_bytes, width, height, alt_text,
                  category, section_context, original_asset_id, crop_metadata, is_optimized,
                  created_at, updated_at
           FROM public.media_assets
           WHERE COALESCE(is_failed, false) = false
           ORDER BY created_at DESC`
        ),
        pool.query(`SELECT id, file_type, file_size_bytes FROM public.documents WHERE COALESCE(is_archived, false) = false`),
        pool.query(
          `SELECT id, media_asset_id, file_name, mime_type, file_size, media_type, status, error_message, created_at
           FROM public.media_upload_logs
           ORDER BY created_at DESC
           LIMIT 30`
        ),
        pool.query(
          `SELECT ma.id, ma.file_name, ma.original_file_name, ma.storage_path, ma.storage_provider,
                  ma.public_url, ma.mime_type, ma.file_type, ma.file_extension, ma.size_bytes,
                  ma.width, ma.height, ma.alt_text, ma.category, ma.section_context,
                  ma.original_asset_id, ma.crop_metadata, ma.is_optimized, ma.created_at, ma.updated_at
           FROM public.media_assets ma
           WHERE ma.section_context IS NOT NULL AND ma.section_context <> ''
           ORDER BY ma.updated_at DESC
           LIMIT 8`
        ),
      ]);

      const assets = assetsRes.rows.map(mapRow);
      const imageCount = assets.filter((a) => a.fileType === 'image').length;
      const pdfCount =
        assets.filter((a) => a.fileType === 'pdf').length +
        docsRes.rows.filter((d: any) => d.file_type === 'pdf').length;
      const videoCount =
        assets.filter((a) => a.fileType === 'video').length +
        docsRes.rows.filter((d: any) => d.file_type === 'video').length;
      const docCount =
        assets.filter((a) => a.fileType === 'document').length +
        docsRes.rows.filter((d: any) => d.file_type === 'document').length;

      const mediaBytes = assets.reduce((s, a) => s + a.fileSize, 0);
      const failedLogs = logsRes.rows.filter((l: any) => l.status === 'failed');

      sendSuccess(res, {
        counts: {
          totalAssets: assets.length,
          images: imageCount,
          pdfs: pdfCount,
          videos: videoCount,
          documents: docCount,
          totalBytes: mediaBytes,
        },
        recentUploads: assets.slice(0, 8),
        recentlyUsedAssets: usedRes.rows.map(mapRow),
        failedUploads: failedLogs.map((l: any) => ({
          id: l.id,
          fileName: l.file_name,
          mimeType: l.mime_type,
          fileSize: Number(l.file_size) || 0,
          mediaType: l.media_type,
          status: l.status,
          errorMessage: l.error_message,
          createdAt: new Date(l.created_at).toISOString(),
        })),
        storage: providerInfo,
      });
    } catch (err: any) {
      sendError(res, err.message || 'Failed to load media dashboard stats', 'MEDIA_DASHBOARD_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/media-center/assets
   * Search, filter by fileType & category, sort, and paginate media_assets.
   */
  listAssets: async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        fileType = 'all',
        category = 'all',
        search = '',
        sort = 'newest',
        page = '1',
        limit = '24',
      } = req.query;

      const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(String(limit), 10) || 24));
      const offset = (pageNum - 1) * limitNum;

      const pool = getActivePool();
      if (!pool) {
        let items = [...testAssetsCache];
        if (fileType !== 'all') items = items.filter((a) => a.fileType === String(fileType));
        if (category !== 'all') items = items.filter((a) => a.category.toLowerCase() === String(category).toLowerCase());
        if (String(search).trim()) {
          const q = String(search).toLowerCase();
          items = items.filter((a) => a.fileName.toLowerCase().includes(q) || a.category.toLowerCase().includes(q));
        }
        sendSuccess(res, {
          items: items.slice(offset, offset + limitNum),
          total: items.length,
          page: pageNum,
          limit: limitNum,
        });
        return;
      }

      const conditions: string[] = ['COALESCE(is_failed, false) = false'];
      const params: any[] = [];

      if (fileType && fileType !== 'all') {
        params.push(String(fileType).toLowerCase());
        conditions.push(`LOWER(file_type) = $${params.length}`);
      }
      if (category && category !== 'all') {
        params.push(String(category).toLowerCase());
        conditions.push(`LOWER(category) = $${params.length}`);
      }
      if (String(search).trim()) {
        params.push(`%${String(search).trim().toLowerCase()}%`);
        conditions.push(`(LOWER(file_name) LIKE $${params.length} OR LOWER(COALESCE(alt_text, '')) LIKE $${params.length} OR LOWER(category) LIKE $${params.length})`);
      }

      let orderBy = 'created_at DESC';
      if (sort === 'oldest') orderBy = 'created_at ASC';
      else if (sort === 'name') orderBy = 'file_name ASC';
      else if (sort === 'size') orderBy = 'size_bytes DESC';

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const countRes = await pool.query(`SELECT COUNT(*) AS cnt FROM public.media_assets ${whereClause}`, params);
      const total = Number(countRes.rows[0]?.cnt || 0);

      params.push(limitNum);
      params.push(offset);
      const rowsRes = await pool.query(
        `SELECT id, file_name, original_file_name, storage_path, storage_provider, public_url,
                mime_type, file_type, file_extension, size_bytes, width, height, alt_text,
                category, section_context, original_asset_id, crop_metadata, is_optimized,
                created_at, updated_at
         FROM public.media_assets
         ${whereClause}
         ORDER BY ${orderBy}
         LIMIT $${params.length - 1} OFFSET $${params.length}`,
        params
      );

      sendSuccess(res, {
        items: rowsRes.rows.map(mapRow),
        total,
        page: pageNum,
        limit: limitNum,
      });
    } catch (err: any) {
      sendError(res, err.message || 'Failed to list media assets', 'MEDIA_LIST_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/media-center/upload
   * Uploads original image, PDF, video, document, or font binary into Neon Object Store.
   */
  uploadAsset: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id || null;
      const { fileName, originalFileName, fileData, mimeType, category, sectionContext, width, height, altText } =
        req.body || {};

      const stored = await persistentObjectStorage.putObject({
        fileName,
        originalFileName,
        fileData,
        mimeType,
        category,
        sectionContext,
        width,
        height,
        altText,
        adminId,
      });

      if (!getActivePool()) {
        testAssetsCache.unshift(stored);
      }

      await auditService.log({
        adminId: adminId || 'admin',
        action: 'MEDIA_ASSET_UPLOADED',
        resourceType: 'media_assets',
        details: { id: stored.id, fileName: stored.fileName, fileType: stored.fileType, size: stored.fileSize },
      });

      sendSuccess(res, stored, 'File persisted cleanly to Neon Object Store', 201);
    } catch (err: any) {
      if (err instanceof AppError) {
        sendError(res, err.message, err.errorCode, err.statusCode, err.details);
        return;
      }
      sendError(res, err.message || 'Media upload failed', 'MEDIA_UPLOAD_ERROR', 400);
    }
  },

  /**
   * POST /api/v1/media-center/upload-cropped
   * Persists processed/cropped output as a distinct asset linked to originalAssetId + cropMetadata.
   * Never overwrites the original asset!
   */
  uploadCroppedImage: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id || null;
      const {
        fileName,
        originalFileName,
        originalFileData,
        originalMimeType,
        croppedDataUrl,
        mimeType,
        width,
        height,
        category,
        sectionContext,
        altText,
        originalAssetId,
        cropMetadata,
      } = req.body || {};

      if (!croppedDataUrl) {
        sendError(res, 'Cropped image payload is required', 'IMAGE_REQUIRED', 400);
        return;
      }

      // Preserve original uploaded asset separately if originalFileData was provided and no originalAssetId yet
      let preservedOriginalId: string | null = originalAssetId || null;
      let originalPublicUrl: string | null = null;
      if (!preservedOriginalId && originalFileData && !originalFileData.startsWith('blob:')) {
        const origStored = await persistentObjectStorage.putObject({
          fileName: `original-${originalFileName || fileName || 'image.png'}`,
          originalFileName: originalFileName || fileName,
          fileData: originalFileData,
          mimeType: originalMimeType || mimeType || 'image/png',
          category: category || 'Custom Images',
          sectionContext: sectionContext || null,
          altText: altText ? `${altText} (Original)` : 'Original uncropped upload',
          adminId,
        });
        preservedOriginalId = origStored.id;
        originalPublicUrl = origStored.publicUrl;
        if (!getActivePool()) {
          testAssetsCache.unshift(origStored);
        }
      }

      const croppedStored = await persistentObjectStorage.putObject({
        fileName: fileName || 'cropped-image.webp',
        originalFileName: originalFileName || fileName,
        fileData: croppedDataUrl,
        mimeType: mimeType || 'image/webp',
        category: category || 'Custom Images',
        sectionContext: sectionContext || null,
        width,
        height,
        altText: altText || fileName,
        originalAssetId: preservedOriginalId,
        cropMetadata: cropMetadata || {},
        adminId,
      });

      if (!getActivePool()) {
        testAssetsCache.unshift(croppedStored);
      }

      await auditService.log({
        adminId: adminId || 'admin',
        action: 'MEDIA_IMAGE_CROPPED',
        resourceType: 'media_assets',
        details: {
          croppedId: croppedStored.id,
          originalAssetId: preservedOriginalId,
          width: croppedStored.width,
          height: croppedStored.height,
        },
      });

      sendSuccess(
        res,
        {
          asset: croppedStored,
          originalAssetId: preservedOriginalId,
          originalPublicUrl,
        },
        'Cropped image saved separately while preserving original asset',
        201
      );
    } catch (err: any) {
      if (err instanceof AppError) {
        sendError(res, err.message, err.errorCode, err.statusCode, err.details);
        return;
      }
      sendError(res, err.message || 'Failed to save cropped image', 'MEDIA_CROP_ERROR', 400);
    }
  },

  /**
   * PATCH /api/v1/media-center/assets/:id
   * Updates asset metadata (fileName, altText, category, sectionContext).
   */
  updateAsset: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { fileName, altText, category, sectionContext } = req.body || {};
      const pool = getActivePool();
      if (!pool) {
        const idx = testAssetsCache.findIndex((a) => a.id === id);
        if (idx === -1) {
          sendError(res, 'Asset not found', 'NOT_FOUND', 404);
          return;
        }
        testAssetsCache[idx] = {
          ...testAssetsCache[idx],
          fileName: fileName || testAssetsCache[idx].fileName,
          altText: altText ?? testAssetsCache[idx].altText,
          category: category || testAssetsCache[idx].category,
          sectionContext: sectionContext ?? testAssetsCache[idx].sectionContext,
          updatedAt: new Date().toISOString(),
        };
        sendSuccess(res, testAssetsCache[idx], 'Media asset metadata updated');
        return;
      }

      const resDb = await pool.query(
        `UPDATE public.media_assets
         SET file_name = COALESCE($1, file_name),
             alt_text = COALESCE($2, alt_text),
             category = COALESCE($3, category),
             section_context = COALESCE($4, section_context),
             updated_at = NOW()
         WHERE id::text = $5
         RETURNING *`,
        [fileName || null, altText ?? null, category || null, sectionContext ?? null, id]
      );
      if (resDb.rows.length === 0) {
        sendError(res, 'Media asset not found', 'NOT_FOUND', 404);
        return;
      }
      sendSuccess(res, mapRow(resDb.rows[0]), 'Media asset metadata updated');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update media metadata', 'MEDIA_UPDATE_ERROR', 400);
    }
  },

  /**
   * POST /api/v1/media-center/assets/:id/replace
   */
  replaceAsset: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { fileName, fileData, mimeType, width, height } = req.body || {};
      const adminId = (req as any).user?.id || null;
      const updated = await persistentObjectStorage.replaceObjectBinary(id, {
        fileName,
        fileData,
        mimeType,
        width,
        height,
        adminId,
      });
      sendSuccess(res, updated, 'Media binary replaced cleanly');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to replace media asset', 'MEDIA_REPLACE_ERROR', 400);
    }
  },

  /**
   * DELETE /api/v1/media-center/assets/:id
   */
  deleteAsset: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePool();
      if (!pool) {
        const idx = testAssetsCache.findIndex((a) => a.id === id);
        if (idx === -1) {
          sendError(res, 'Media asset not found', 'NOT_FOUND', 404);
          return;
        }
        testAssetsCache.splice(idx, 1);
        sendSuccess(res, { deletedId: id }, 'Media asset deleted');
        return;
      }

      const del = await pool.query(`DELETE FROM public.media_assets WHERE id::text = $1 RETURNING id, file_name`, [id]);
      if (del.rows.length === 0) {
        sendError(res, 'Media asset not found', 'NOT_FOUND', 404);
        return;
      }
      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'MEDIA_ASSET_DELETED',
        resourceType: 'media_assets',
        details: { id, fileName: del.rows[0].file_name },
      });
      sendSuccess(res, { deletedId: id }, 'Media asset deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete media asset', 'MEDIA_DELETE_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/media-center/categories
   */
  listCategories: async (_req: Request, res: Response): Promise<void> => {
    try {
      const pool = getActivePool();
      if (!pool) {
        sendSuccess(res, testCategoriesCache);
        return;
      }
      const rowsRes = await pool.query(
        `SELECT id, category_name, category_slug, description, is_system, created_at
         FROM public.media_categories
         ORDER BY is_system DESC, category_name ASC`
      );
      sendSuccess(
        res,
        rowsRes.rows.map((r: any) => ({
          id: r.id,
          categoryName: r.category_name,
          categorySlug: r.category_slug,
          description: r.description,
          isSystem: Boolean(r.is_system),
          createdAt: r.created_at,
        }))
      );
    } catch (err: any) {
      sendError(res, err.message || 'Failed to list categories', 'MEDIA_CAT_LIST_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/media-center/categories
   */
  createCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const { categoryName, description } = req.body || {};
      if (!categoryName || !String(categoryName).trim()) {
        throw new ValidationError('Category name is required.');
      }
      const cleanName = String(categoryName).trim();
      const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const pool = getActivePool();
      if (!pool) {
        const created = {
          id: `cat-${Date.now()}`,
          categoryName: cleanName,
          categorySlug: slug,
          description: description || '',
          isSystem: false,
        };
        testCategoriesCache.push(created);
        sendSuccess(res, created, 'Category created', 201);
        return;
      }
      const ins = await pool.query(
        `INSERT INTO public.media_categories (category_name, category_slug, description, is_system)
         VALUES ($1, $2, $3, false)
         ON CONFLICT (category_slug) DO UPDATE SET category_name = EXCLUDED.category_name
         RETURNING id, category_name, category_slug, description, is_system`,
        [cleanName, slug, description || null]
      );
      const r = ins.rows[0];
      sendSuccess(
        res,
        {
          id: r.id,
          categoryName: r.category_name,
          categorySlug: r.category_slug,
          description: r.description,
          isSystem: Boolean(r.is_system),
        },
        'Media category created',
        201
      );
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create media category', 'MEDIA_CAT_CREATE_ERROR', 400);
    }
  },

  /**
   * GET /api/v1/media-center/history
   */
  listUploadHistory: async (_req: Request, res: Response): Promise<void> => {
    try {
      const pool = getActivePool();
      if (!pool) {
        sendSuccess(res, testLogsCache);
        return;
      }
      const rowsRes = await pool.query(
        `SELECT id, media_asset_id, file_name, mime_type, file_size, media_type, status, error_message, created_at
         FROM public.media_upload_logs
         ORDER BY created_at DESC
         LIMIT 100`
      );
      sendSuccess(
        res,
        rowsRes.rows.map((l: any) => ({
          id: l.id,
          mediaAssetId: l.media_asset_id,
          fileName: l.file_name,
          mimeType: l.mime_type,
          fileSize: Number(l.file_size) || 0,
          mediaType: l.media_type,
          status: l.status,
          errorMessage: l.error_message,
          createdAt: new Date(l.created_at).toISOString(),
        }))
      );
    } catch (err: any) {
      sendError(res, err.message || 'Failed to load upload history', 'MEDIA_HISTORY_ERROR', 500);
    }
  },
};

export default mediaCenterController;

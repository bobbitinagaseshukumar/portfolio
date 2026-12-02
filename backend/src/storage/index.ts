import { randomUUID } from 'crypto';
import { getPgPool } from '../database/client';
import { env } from '../config/env';
import { AppError, ValidationError } from '../utils/errors';

export type MediaFileType = 'image' | 'pdf' | 'video' | 'document' | 'font';

export interface StoredMediaObject {
  id: string;
  fileName: string;
  originalFileName: string;
  mimeType: string;
  fileType: MediaFileType;
  fileExtension: string;
  fileSize: number;
  storageProvider: string;
  storageKey: string;
  publicUrl: string;
  category: string;
  width: number | null;
  height: number | null;
  altText: string | null;
  sectionContext: string | null;
  originalAssetId: string | null;
  cropMetadata: Record<string, any>;
  isOptimized: boolean;
  createdAt: string;
  updatedAt: string;
}

const DANGEROUS_EXT_REGEX = /\.(exe|sh|bat|cmd|com|vbs|vbe|js|jse|wsf|wsh|msc|scr|pif|ps1|ps2|msi|msp|reg|hta|cpl|jar|dll|sys|php|phtml|cgi|py|rb|pl)$/i;

const ALLOWED_MIME_MAP: Record<string, { ext: string; fileType: MediaFileType; maxBytes: number }> = {
  // Images
  'image/png': { ext: 'png', fileType: 'image', maxBytes: 20 * 1024 * 1024 },
  'image/jpeg': { ext: 'jpg', fileType: 'image', maxBytes: 20 * 1024 * 1024 },
  'image/jpg': { ext: 'jpg', fileType: 'image', maxBytes: 20 * 1024 * 1024 },
  'image/webp': { ext: 'webp', fileType: 'image', maxBytes: 20 * 1024 * 1024 },
  'image/gif': { ext: 'gif', fileType: 'image', maxBytes: 15 * 1024 * 1024 },
  'image/svg+xml': { ext: 'svg', fileType: 'image', maxBytes: 5 * 1024 * 1024 },
  'image/x-icon': { ext: 'ico', fileType: 'image', maxBytes: 2 * 1024 * 1024 },
  // PDF & Documents
  'application/pdf': { ext: 'pdf', fileType: 'pdf', maxBytes: 35 * 1024 * 1024 },
  'application/msword': { ext: 'doc', fileType: 'document', maxBytes: 25 * 1024 * 1024 },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { ext: 'docx', fileType: 'document', maxBytes: 25 * 1024 * 1024 },
  'text/plain': { ext: 'txt', fileType: 'document', maxBytes: 5 * 1024 * 1024 },
  // Videos
  'video/mp4': { ext: 'mp4', fileType: 'video', maxBytes: 25 * 1024 * 1024 },
  'video/webm': { ext: 'webm', fileType: 'video', maxBytes: 25 * 1024 * 1024 },
  'video/quicktime': { ext: 'mov', fileType: 'video', maxBytes: 25 * 1024 * 1024 },
  // Fonts
  'font/woff2': { ext: 'woff2', fileType: 'font', maxBytes: 10 * 1024 * 1024 },
  'font/woff': { ext: 'woff', fileType: 'font', maxBytes: 10 * 1024 * 1024 },
  'font/ttf': { ext: 'ttf', fileType: 'font', maxBytes: 10 * 1024 * 1024 },
  'font/otf': { ext: 'otf', fileType: 'font', maxBytes: 10 * 1024 * 1024 },
  'application/font-woff': { ext: 'woff', fileType: 'font', maxBytes: 10 * 1024 * 1024 },
  'application/font-woff2': { ext: 'woff2', fileType: 'font', maxBytes: 10 * 1024 * 1024 },
  'application/x-font-ttf': { ext: 'ttf', fileType: 'font', maxBytes: 10 * 1024 * 1024 },
  'application/x-font-opentype': { ext: 'otf', fileType: 'font', maxBytes: 10 * 1024 * 1024 },
  'application/octet-stream': { ext: 'bin', fileType: 'document', maxBytes: 20 * 1024 * 1024 },
};

// In-memory store strictly for unit tests (`NODE_ENV === 'test' && !RUN_PG_TESTS`)
const testObjectStore = new Map<string, StoredMediaObject & { fileDataUrl: string }>();

function getPgPoolOrNull() {
  if (env.NODE_ENV === 'test' && !process.env.RUN_PG_TESTS) {
    return null;
  }
  return getPgPool();
}

export function sanitizeFileName(raw: string): string {
  return (raw || 'asset').replace(/[^a-zA-Z0-9._-]/g, '_');
}

export function detectFileType(mimeType: string, ext: string): MediaFileType {
  if (mimeType.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'ico'].includes(ext)) return 'image';
  if (mimeType === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (mimeType.startsWith('video/') || ['mp4', 'webm', 'mov'].includes(ext)) return 'video';
  if (mimeType.startsWith('font/') || mimeType.includes('font') || ['woff2', 'woff', 'ttf', 'otf'].includes(ext)) return 'font';
  return 'document';
}

export const persistentObjectStorage = {
  getProviderInfo() {
    return {
      provider: 'neon_object_store',
      label: 'Neon Persistent Object Storage',
      ephemeralDiskUsed: false,
      note: 'Binary assets are stored in Neon PostgreSQL and served via immutable HTTP endpoints (/api/v1/media/:id/file).',
    };
  },

  async logUploadAttempt(entry: {
    mediaAssetId?: string | null;
    fileName: string;
    mimeType?: string;
    fileSize: number;
    mediaType: string;
    status: 'completed' | 'failed';
    errorMessage?: string | null;
    adminId?: string | null;
  }) {
    const pool = getPgPoolOrNull();
    if (!pool) return;
    const validAdminUuid = entry.adminId && /^[0-9a-f-]{36}$/i.test(entry.adminId) ? entry.adminId : null;
    try {
      await pool.query(
        `INSERT INTO public.media_upload_logs (media_asset_id, file_name, mime_type, file_size, media_type, status, error_message, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          entry.mediaAssetId || null,
          entry.fileName,
          entry.mimeType || null,
          entry.fileSize || 0,
          entry.mediaType,
          entry.status,
          entry.errorMessage || null,
          validAdminUuid,
        ]
      );
    } catch {
      // Logging error should not mask primary response
    }
  },

  async putObject(params: {
    fileName: string;
    originalFileName?: string;
    fileData: string;
    mimeType: string;
    category?: string;
    sectionContext?: string | null;
    width?: number | null;
    height?: number | null;
    altText?: string | null;
    originalAssetId?: string | null;
    cropMetadata?: Record<string, any> | null;
    adminId?: string | null;
  }): Promise<StoredMediaObject> {
    const rawName = params.fileName || 'asset';
    if (DANGEROUS_EXT_REGEX.test(rawName)) {
      await this.logUploadAttempt({
        fileName: rawName,
        mimeType: params.mimeType,
        fileSize: 0,
        mediaType: 'blocked',
        status: 'failed',
        errorMessage: 'Executable or script files are prohibited.',
        adminId: params.adminId,
      });
      throw new AppError(
        'Executable, binary, and script uploads are strictly prohibited for system security.',
        400,
        'UNSAFE_FILE'
      );
    }

    if (!params.fileData || typeof params.fileData !== 'string') {
      throw new ValidationError('File binary data payload is required.');
    }

    if (params.fileData.startsWith('blob:')) {
      throw new ValidationError('Temporary browser blob URLs cannot be persisted.');
    }

    const cleanName = sanitizeFileName(rawName);
    const originalCleanName = sanitizeFileName(params.originalFileName || rawName);
    const ext = cleanName.split('.').pop()?.toLowerCase() || 'bin';
    const mimeLower = (params.mimeType || 'application/octet-stream').toLowerCase();
    const fileType = detectFileType(mimeLower, ext);

    if (mimeLower !== 'application/octet-stream' && !ALLOWED_MIME_MAP[mimeLower]) {
      // Allow known font or office mime by extension fallback if clean
      if (!['woff2', 'woff', 'ttf', 'otf', 'doc', 'docx', 'pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'svg', 'mp4', 'webm', 'mov', 'txt'].includes(ext)) {
        await this.logUploadAttempt({
          fileName: cleanName,
          mimeType: mimeLower,
          fileSize: 0,
          mediaType: fileType,
          status: 'failed',
          errorMessage: `Unsupported MIME type: ${mimeLower}`,
          adminId: params.adminId,
        });
        throw new ValidationError(`Unsupported MIME type "${mimeLower}".`);
      }
    }

    const base64Body = params.fileData.includes('base64,')
      ? params.fileData.split('base64,')[1]
      : params.fileData;
    const sizeBytes = Buffer.byteLength(base64Body, 'base64') || Math.round((params.fileData.length * 3) / 4);
    const maxBytes = ALLOWED_MIME_MAP[mimeLower]?.maxBytes || 25 * 1024 * 1024;
    if (sizeBytes > maxBytes) {
      await this.logUploadAttempt({
        fileName: cleanName,
        mimeType: mimeLower,
        fileSize: sizeBytes,
        mediaType: fileType,
        status: 'failed',
        errorMessage: `File exceeds limit (${Math.round(maxBytes / (1024 * 1024))}MB).`,
        adminId: params.adminId,
      });
      throw new ValidationError(`File exceeds maximum size of ${Math.round(maxBytes / (1024 * 1024))}MB.`);
    }

    const id = randomUUID();
    const publicUrl = `/api/v1/media/${id}/file`;
    const storageKey = `${fileType}/${id}-${cleanName}`;
    const category = params.category || (fileType === 'image' ? 'Custom Images' : fileType === 'pdf' ? 'Other Documents' : fileType);
    const now = new Date().toISOString();
    const dataUrl = params.fileData.startsWith('data:')
      ? params.fileData
      : `data:${mimeLower};base64,${base64Body}`;

    const stored: StoredMediaObject = {
      id,
      fileName: cleanName,
      originalFileName: originalCleanName,
      mimeType: mimeLower,
      fileType,
      fileExtension: ext,
      fileSize: sizeBytes,
      storageProvider: 'neon_object_store',
      storageKey,
      publicUrl,
      category,
      width: params.width ? Number(params.width) : null,
      height: params.height ? Number(params.height) : null,
      altText: params.altText || cleanName,
      sectionContext: params.sectionContext || null,
      originalAssetId: params.originalAssetId || null,
      cropMetadata: params.cropMetadata || {},
      isOptimized: Boolean(params.originalAssetId || params.cropMetadata),
      createdAt: now,
      updatedAt: now,
    };

    const pool = getPgPoolOrNull();
    if (!pool) {
      testObjectStore.set(id, { ...stored, fileDataUrl: dataUrl });
      return stored;
    }

    const validAdminUuid = params.adminId && /^[0-9a-f-]{36}$/i.test(params.adminId) ? params.adminId : null;
    const validOriginalId =
      params.originalAssetId && /^[0-9a-f-]{36}$/i.test(params.originalAssetId)
        ? params.originalAssetId
        : null;

    await pool.query(
      `INSERT INTO public.media_assets (
        id, file_name, original_file_name, storage_path, storage_bucket, storage_provider,
        public_url, mime_type, file_type, file_extension, size_bytes, width, height,
        alt_text, category, section_context, original_asset_id, crop_metadata,
        is_optimized, file_data_url, uploaded_by, title
      ) VALUES (
        $1, $2, $3, $4, 'neon-media', 'neon_object_store',
        $5, $6, $7, $8, $9, $10, $11,
        $12, $13, $14, $15, $16::jsonb,
        $17, $18, $19, $20
      )`,
      [
        id,
        cleanName,
        originalCleanName,
        storageKey,
        publicUrl,
        mimeLower,
        fileType,
        ext,
        sizeBytes,
        stored.width,
        stored.height,
        stored.altText,
        category,
        stored.sectionContext,
        validOriginalId,
        JSON.stringify(stored.cropMetadata),
        stored.isOptimized,
        dataUrl,
        validAdminUuid,
        cleanName,
      ]
    );

    await this.logUploadAttempt({
      mediaAssetId: id,
      fileName: cleanName,
      mimeType: mimeLower,
      fileSize: sizeBytes,
      mediaType: fileType,
      status: 'completed',
      adminId: validAdminUuid,
    });

    return stored;
  },

  async replaceObjectBinary(
    id: string,
    payload: {
      fileName?: string;
      fileData: string;
      mimeType: string;
      width?: number | null;
      height?: number | null;
      adminId?: string | null;
    }
  ): Promise<StoredMediaObject> {
    if (!payload.fileData || payload.fileData.startsWith('blob:')) {
      throw new ValidationError('Valid non-blob file binary payload is required.');
    }
    const base64Body = payload.fileData.includes('base64,')
      ? payload.fileData.split('base64,')[1]
      : payload.fileData;
    const sizeBytes = Buffer.byteLength(base64Body, 'base64') || Math.round((payload.fileData.length * 3) / 4);
    const cleanName = payload.fileName ? sanitizeFileName(payload.fileName) : undefined;
    const mimeLower = payload.mimeType.toLowerCase();
    const dataUrl = payload.fileData.startsWith('data:')
      ? payload.fileData
      : `data:${mimeLower};base64,${base64Body}`;

    const pool = getPgPoolOrNull();
    if (!pool) {
      const existing = testObjectStore.get(id);
      if (!existing) throw new ValidationError('Media asset not found');
      const updated = {
        ...existing,
        fileName: cleanName || existing.fileName,
        mimeType: mimeLower,
        fileSize: sizeBytes,
        width: payload.width ?? existing.width,
        height: payload.height ?? existing.height,
        fileDataUrl: dataUrl,
        updatedAt: new Date().toISOString(),
      };
      testObjectStore.set(id, updated);
      return updated;
    }

    const res = await pool.query(
      `UPDATE public.media_assets
       SET file_name = COALESCE($1, file_name),
           mime_type = $2,
           size_bytes = $3,
           width = COALESCE($4, width),
           height = COALESCE($5, height),
           file_data_url = $6,
           updated_at = NOW()
       WHERE id::text = $7
       RETURNING *`,
      [cleanName || null, mimeLower, sizeBytes, payload.width ?? null, payload.height ?? null, dataUrl, id]
    );
    if (res.rows.length === 0) throw new ValidationError('Media asset not found');
    const r = res.rows[0];
    return {
      id: r.id,
      fileName: r.file_name,
      originalFileName: r.original_file_name || r.file_name,
      mimeType: r.mime_type,
      fileType: r.file_type || detectFileType(r.mime_type, r.file_extension || ''),
      fileExtension: r.file_extension || '',
      fileSize: Number(r.size_bytes) || 0,
      storageProvider: r.storage_provider || 'neon_object_store',
      storageKey: r.storage_path,
      publicUrl: r.public_url || `/api/v1/media/${r.id}/file`,
      category: r.category || 'Custom Images',
      width: r.width !== null ? Number(r.width) : null,
      height: r.height !== null ? Number(r.height) : null,
      altText: r.alt_text || null,
      sectionContext: r.section_context || null,
      originalAssetId: r.original_asset_id || null,
      cropMetadata: r.crop_metadata || {},
      isOptimized: Boolean(r.is_optimized),
      createdAt: new Date(r.created_at).toISOString(),
      updatedAt: new Date(r.updated_at).toISOString(),
    };
  },

  async getObjectBinary(id: string): Promise<{ buffer: Buffer; mimeType: string; fileName: string } | null> {
    const pool = getPgPoolOrNull();
    let dataUrl: string | null = null;
    let mimeType = 'application/octet-stream';
    let fileName = 'asset';

    if (!pool) {
      const m = testObjectStore.get(id);
      if (!m || !m.fileDataUrl) return null;
      dataUrl = m.fileDataUrl;
      mimeType = m.mimeType;
      fileName = m.fileName;
    } else {
      const res = await pool.query(
        `SELECT file_data_url, mime_type, file_name FROM public.media_assets WHERE id::text = $1 LIMIT 1`,
        [id]
      );
      if (res.rows.length === 0 || !res.rows[0].file_data_url) return null;
      dataUrl = res.rows[0].file_data_url;
      mimeType = res.rows[0].mime_type || 'application/octet-stream';
      fileName = res.rows[0].file_name || 'asset';
    }

    if (!dataUrl) return null;
    const base64Match = dataUrl.match(/^data:([^;]+);base64,(.+)$/s);
    if (base64Match) {
      return {
        buffer: Buffer.from(base64Match[2], 'base64'),
        mimeType: base64Match[1] || mimeType,
        fileName,
      };
    }

    return {
      buffer: Buffer.from(dataUrl, 'utf8'),
      mimeType,
      fileName,
    };
  },
};

export default persistentObjectStorage;

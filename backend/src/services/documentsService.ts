import { randomUUID } from 'crypto';
import { queryPg } from '../database/client';
import { env } from '../config/env';
import { persistentObjectStorage } from '../storage';
import { AppError, NotFoundError, ValidationError } from '../utils/errors';

export interface FileVersionItem {
  version: number;
  file_url: string;
  file_name: string;
  file_size_bytes: number;
  mime_type?: string;
  replaced_at: string;
  replaced_by?: string;
  note?: string;
}

export interface DocumentRecord {
  id: string;
  title: string;
  description: string;
  category_name: string;
  file_url: string;
  original_file_url?: string;
  file_path?: string;
  file_name: string;
  file_type: string;
  file_extension: string;
  file_size_bytes: number;
  mime_type: string;
  visibility: 'public' | 'private' | 'restricted';
  status: 'published' | 'draft' | 'archived';
  is_archived?: boolean;
  is_featured: boolean;
  display_order: number;
  download_count: number;
  dimensions?: { width: number; height: number };
  page_count?: number;
  file_versions?: FileVersionItem[];
  related_section?: string;
  related_project_id?: string;
  related_education_id?: string;
  related_experience_id?: string;
  related_achievement_id?: string;
  related_certification_id?: string;
  tags: string[];
  notes?: string;
  uploaded_at: string;
  created_at: string;
  updated_at: string;
}

export interface FileDependency {
  type: string;
  id: string;
  title: string;
}

export interface DocumentStats {
  total: number;
  published: number;
  draft: number;
  archived: number;
  privateCount: number;
  totalBytesUsed: number;
  totalDownloads: number;
  categoryCounts: Record<string, number>;
}

const DANGEROUS_EXT_REGEX = /\.(exe|sh|bat|cmd|com|vbs|vbe|js|jse|wsf|wsh|msc|scr|pif|ps1|ps2|msi|msp|reg|hta|cpl|jar|dll|sys|php|phtml|cgi|py|rb|pl)$/i;

const SAFE_MIME_WHITELIST: Record<string, { ext: string; type: string; maxSize: number }> = {
  // Images
  'image/jpeg': { ext: 'jpg', type: 'image', maxSize: 20 * 1024 * 1024 },
  'image/png': { ext: 'png', type: 'image', maxSize: 20 * 1024 * 1024 },
  'image/webp': { ext: 'webp', type: 'image', maxSize: 20 * 1024 * 1024 },
  'image/gif': { ext: 'gif', type: 'image', maxSize: 15 * 1024 * 1024 },
  'image/svg+xml': { ext: 'svg', type: 'image', maxSize: 5 * 1024 * 1024 },
  'image/x-icon': { ext: 'ico', type: 'image', maxSize: 2 * 1024 * 1024 },
  // Documents & PDFs
  'application/pdf': { ext: 'pdf', type: 'pdf', maxSize: 40 * 1024 * 1024 },
  'application/msword': { ext: 'doc', type: 'document', maxSize: 25 * 1024 * 1024 },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { ext: 'docx', type: 'document', maxSize: 25 * 1024 * 1024 },
  'application/vnd.ms-excel': { ext: 'xls', type: 'document', maxSize: 25 * 1024 * 1024 },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': { ext: 'xlsx', type: 'document', maxSize: 25 * 1024 * 1024 },
  'application/vnd.ms-powerpoint': { ext: 'ppt', type: 'document', maxSize: 30 * 1024 * 1024 },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': { ext: 'pptx', type: 'document', maxSize: 30 * 1024 * 1024 },
  'text/plain': { ext: 'txt', type: 'document', maxSize: 5 * 1024 * 1024 },
  // Videos
  'video/mp4': { ext: 'mp4', type: 'video', maxSize: 100 * 1024 * 1024 },
  'video/webm': { ext: 'webm', type: 'video', maxSize: 100 * 1024 * 1024 },
  'video/quicktime': { ext: 'mov', type: 'video', maxSize: 100 * 1024 * 1024 },
};

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_');
}

function mapRowToDocument(r: any): DocumentRecord {
  return {
    id: r.id,
    title: r.title || 'Untitled Document',
    description: r.description || '',
    category_name: r.category_name || 'General Documents',
    file_url: r.file_url,
    original_file_url: r.original_file_url || r.file_url,
    file_path: r.file_path,
    file_name: r.file_name || 'document.pdf',
    file_type: r.file_type || 'pdf',
    file_extension: r.file_extension || 'pdf',
    file_size_bytes: Number(r.file_size_bytes) || 0,
    mime_type: r.mime_type || 'application/pdf',
    visibility: r.visibility || 'public',
    status: r.status || 'published',
    is_archived: Boolean(r.is_archived),
    is_featured: Boolean(r.is_featured),
    display_order: Number(r.display_order) || 0,
    download_count: Number(r.download_count) || 0,
    dimensions: r.dimensions || undefined,
    page_count: r.page_count ? Number(r.page_count) : undefined,
    file_versions: Array.isArray(r.file_versions) ? r.file_versions : [],
    related_section: r.related_section,
    related_project_id: r.related_project_id,
    related_education_id: r.related_education_id,
    related_experience_id: r.related_experience_id,
    related_achievement_id: r.related_achievement_id,
    related_certification_id: r.related_certification_id,
    tags: Array.isArray(r.tags) ? r.tags : [],
    notes: r.notes,
    uploaded_at: r.uploaded_at ? new Date(r.uploaded_at).toISOString() : new Date().toISOString(),
    created_at: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
    updated_at: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
  };
}

export const documentsService = {
  // Query documents from Neon PostgreSQL
  async getDocuments(params: {
    category?: string;
    type?: string;
    section?: string;
    tag?: string;
    search?: string;
    status?: string;
    visibility?: string;
    isArchived?: boolean;
  } = {}): Promise<DocumentRecord[]> {
    let query = `
      SELECT *
      FROM public.documents
      WHERE 1=1
    `;
    const values: any[] = [];

    if (params.category && params.category !== 'all') {
      values.push(params.category.toLowerCase());
      query += ` AND LOWER(category_name) = $${values.length}`;
    }

    if (params.type && params.type !== 'all') {
      values.push(params.type.toLowerCase());
      query += ` AND LOWER(file_type) = $${values.length}`;
    }

    if (params.section && params.section !== 'all') {
      values.push(params.section.toLowerCase());
      query += ` AND LOWER(related_section) = $${values.length}`;
    }

    if (params.status && params.status !== 'all') {
      values.push(params.status.toLowerCase());
      query += ` AND status::text = $${values.length}`;
    }

    if (params.visibility && params.visibility !== 'all') {
      values.push(params.visibility.toLowerCase());
      query += ` AND visibility::text = $${values.length}`;
    }

    if (params.isArchived !== undefined) {
      values.push(params.isArchived);
      query += ` AND is_archived = $${values.length}`;
    }

    if (params.search && params.search.trim()) {
      values.push(`%${params.search.trim().toLowerCase()}%`);
      query += ` AND (LOWER(title) LIKE $${values.length} OR LOWER(description) LIKE $${values.length} OR LOWER(file_name) LIKE $${values.length})`;
    }

    query += ` ORDER BY display_order ASC, created_at DESC`;

    const res = await queryPg(query, values);
    if (!res || res.rows.length === 0) {
      return [];
    }

    return res.rows.map(mapRowToDocument);
  },

  // Get single document by ID
  async getDocumentById(id: string): Promise<DocumentRecord | null> {
    const res = await queryPg(`SELECT * FROM public.documents WHERE id::text = $1 LIMIT 1`, [id]);
    if (!res || res.rows.length === 0) {
      return null;
    }
    return mapRowToDocument(res.rows[0]);
  },

  // Create new document in Neon PostgreSQL
  async createDocument(docData: Partial<DocumentRecord>): Promise<DocumentRecord> {
    const id = docData.id || randomUUID();
    const now = new Date().toISOString();
    const cleanFileName = sanitizeFileName(docData.file_name || 'document.pdf');
    const ext = cleanFileName.split('.').pop() || 'pdf';

    const res = await queryPg(
      `
      INSERT INTO public.documents (
        id, title, description, category_name, file_url, original_file_url,
        file_path, file_name, file_type, file_extension, file_size_bytes, mime_type,
        visibility, status, is_archived, is_featured, display_order, download_count,
        dimensions, page_count, file_versions, related_section, related_project_id,
        related_education_id, related_experience_id, related_achievement_id,
        related_certification_id, tags, notes, uploaded_at, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
        $13::public.document_visibility, $14::public.content_status, $15, $16, $17, $18,
        $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32
      )
      RETURNING *;
      `,
      [
        id,
        docData.title || cleanFileName,
        docData.description || '',
        docData.category_name || 'General Documents',
        docData.file_url,
        docData.original_file_url || docData.file_url,
        docData.file_path || null,
        cleanFileName,
        docData.file_type || (ext.match(/(png|jpg|jpeg|webp)/i) ? 'image' : ext === 'pdf' ? 'pdf' : 'document'),
        ext,
        docData.file_size_bytes || 102400,
        docData.mime_type || 'application/pdf',
        docData.visibility || 'public',
        docData.status || 'published',
        Boolean(docData.is_archived),
        Boolean(docData.is_featured),
        docData.display_order ?? 1,
        docData.download_count ?? 0,
        docData.dimensions ? JSON.stringify(docData.dimensions) : null,
        docData.page_count ?? null,
        JSON.stringify(docData.file_versions || []),
        docData.related_section || null,
        docData.related_project_id || null,
        docData.related_education_id || null,
        docData.related_experience_id || null,
        docData.related_achievement_id || null,
        docData.related_certification_id || null,
        docData.tags || [],
        docData.notes || null,
        now,
        now,
        now,
      ]
    );

    if (!res || res.rows.length === 0) {
      throw new Error('Failed to create document record in Neon PostgreSQL.');
    }

    return mapRowToDocument(res.rows[0]);
  },

  // Update existing document in Neon PostgreSQL
  async updateDocument(id: string, updates: Partial<DocumentRecord>): Promise<DocumentRecord> {
    const existing = await this.getDocumentById(id);
    if (!existing) {
      throw new NotFoundError(`Document with ID "${id}" not found.`);
    }

    const now = new Date().toISOString();
    const updated: DocumentRecord = {
      ...existing,
      ...updates,
      updated_at: now,
    };

    const res = await queryPg(
      `
      UPDATE public.documents SET
        title = $2,
        description = $3,
        category_name = $4,
        file_url = $5,
        original_file_url = $6,
        file_path = $7,
        file_name = $8,
        file_type = $9,
        file_extension = $10,
        file_size_bytes = $11,
        mime_type = $12,
        visibility = $13::public.document_visibility,
        status = $14::public.content_status,
        is_archived = $15,
        is_featured = $16,
        display_order = $17,
        download_count = $18,
        dimensions = $19,
        page_count = $20,
        file_versions = $21,
        related_section = $22,
        related_project_id = $23,
        related_education_id = $24,
        related_experience_id = $25,
        related_achievement_id = $26,
        related_certification_id = $27,
        tags = $28,
        notes = $29,
        updated_at = $30
      WHERE id::text = $1
      RETURNING *;
      `,
      [
        id,
        updated.title,
        updated.description,
        updated.category_name,
        updated.file_url,
        updated.original_file_url,
        updated.file_path,
        updated.file_name,
        updated.file_type,
        updated.file_extension,
        updated.file_size_bytes,
        updated.mime_type,
        updated.visibility,
        updated.status,
        updated.is_archived,
        updated.is_featured,
        updated.display_order,
        updated.download_count,
        updated.dimensions ? JSON.stringify(updated.dimensions) : null,
        updated.page_count ?? null,
        JSON.stringify(updated.file_versions || []),
        updated.related_section,
        updated.related_project_id,
        updated.related_education_id,
        updated.related_experience_id,
        updated.related_achievement_id,
        updated.related_certification_id,
        updated.tags,
        updated.notes,
        now,
      ]
    );

    if (!res || res.rows.length === 0) {
      throw new Error(`Failed to update document "${id}".`);
    }

    return mapRowToDocument(res.rows[0]);
  },

  // Delete document
  async deleteDocument(id: string, force = false): Promise<void> {
    const existing = await this.getDocumentById(id);
    if (!existing) {
      throw new NotFoundError(`Document with ID "${id}" not found.`);
    }

    if (!force) {
      const deps = await this.checkDependencies(id, existing.file_url);
      if (deps.length > 0) {
        throw new AppError(
          `Cannot delete document because it is currently referenced by ${deps.length} active website record(s).`,
          409,
          'DEPENDENCY_CONFLICT'
        );
      }
    }

    await queryPg(`DELETE FROM public.documents WHERE id::text = $1`, [id]);
  },

  // Universal File Upload with Extension & MIME Validation
  async uploadFile(payload: {
    fileName: string;
    fileData: string;
    mimeType: string;
    category?: string;
    section?: string;
    skipRecordCreation?: boolean;
  }): Promise<{
    fileUrl: string;
    filePath?: string;
    fileName: string;
    fileType: string;
    fileExtension: string;
    fileSizeBytes: number;
    mimeType: string;
    documentId?: string;
  }> {
    const { fileName, fileData, mimeType, category, section, skipRecordCreation } = payload;
    if (!fileData) {
      throw new AppError('No file payload provided for upload.', 400, 'FILE_REQUIRED');
    }

    const lowerName = (fileName || '').toLowerCase();
    if (DANGEROUS_EXT_REGEX.test(lowerName)) {
      throw new AppError(
        'Executable, binary, and script uploads are strictly prohibited for system security.',
        400,
        'UNSAFE_FILE'
      );
    }

    const cleanName = sanitizeFileName(fileName || 'file');
    const ext = cleanName.split('.').pop()?.toLowerCase() || 'bin';
    const effectiveMime = mimeType || 'application/octet-stream';
    const approxBytes = Math.round((fileData.length * 3) / 4);

    const safeMeta = SAFE_MIME_WHITELIST[effectiveMime];
    if (safeMeta && approxBytes > safeMeta.maxSize) {
      throw new AppError(
        `File exceeds maximum permitted size of ${Math.round(safeMeta.maxSize / (1024 * 1024))}MB.`,
        400,
        'FILE_TOO_LARGE'
      );
    }

    const docType = safeMeta?.type || (ext.match(/(png|jpg|jpeg|webp|gif|svg)/i) ? 'image' : ext === 'pdf' ? 'pdf' : 'document');
    let persistedUrl = fileData;
    let destinationPath = `uploads/${Date.now()}-${cleanName}`;
    let finalBytes = approxBytes;

    // Persist actual binary in Neon Object Store so we never store base64 payloads inside document URLs
    if (env.NODE_ENV !== 'test' || process.env.RUN_PG_TESTS) {
      const stored = await persistentObjectStorage.putObject({
        fileName: cleanName,
        originalFileName: fileName,
        fileData,
        mimeType: effectiveMime,
        category: category || (docType === 'image' ? 'Custom Images' : 'Other Documents'),
        sectionContext: section || null,
      });
      persistedUrl = stored.publicUrl;
      destinationPath = stored.storageKey;
      finalBytes = stored.fileSize;
    }

    let documentId: string | undefined;
    if (!skipRecordCreation) {
      // Create document record in Neon PostgreSQL
      const doc = await this.createDocument({
        title: cleanName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
        category_name: category || 'General Documents',
        file_url: persistedUrl,
        original_file_url: persistedUrl,
        file_path: destinationPath,
        file_name: cleanName,
        file_type: docType,
        file_extension: ext,
        file_size_bytes: finalBytes,
        mime_type: effectiveMime,
        related_section: section || undefined,
        visibility: 'public',
        status: 'published',
      });
      documentId = doc.id;
    }

    return {
      fileUrl: persistedUrl,
      filePath: destinationPath,
      fileName: cleanName,
      fileType: docType,
      fileExtension: ext,
      fileSizeBytes: finalBytes,
      mimeType: effectiveMime,
      documentId,
    };
  },

  // Image Crop & Non-Destructive Version Snapshotting
  async cropImage(
    id: string,
    croppedDataUrl: string,
    dimensions?: { width: number; height: number },
    cropPreset?: string
  ): Promise<DocumentRecord> {
    const doc = await this.getDocumentById(id);
    if (!doc) {
      throw new NotFoundError(`Document with ID "${id}" not found.`);
    }

    if (doc.file_type !== 'image') {
      throw new ValidationError('Cropping is only supported for image assets.');
    }

    const now = new Date().toISOString();
    const originalUrl = doc.original_file_url || doc.file_url;
    const currentVersions = doc.file_versions || [];

    // Snapshot previous version
    const newVersion: FileVersionItem = {
      version: currentVersions.length + 1,
      file_url: doc.file_url,
      file_name: doc.file_name,
      file_size_bytes: doc.file_size_bytes,
      mime_type: doc.mime_type,
      replaced_at: now,
      replaced_by: 'admin',
      note: `Cropped with preset: ${cropPreset || 'custom'}`,
    };

    const updatedVersions = [newVersion, ...currentVersions];
    let finalCroppedUrl = croppedDataUrl;
    let newSizeBytes = Math.round((croppedDataUrl.length * 3) / 4);

    if (croppedDataUrl.startsWith('data:image/') && (env.NODE_ENV !== 'test' || process.env.RUN_PG_TESTS)) {
      const origMatch = (originalUrl || '').match(/\/media\/([0-9a-f-]+)\/file/i);
      const storedCrop = await persistentObjectStorage.putObject({
        fileName: `cropped-${doc.file_name}`,
        originalFileName: doc.file_name,
        fileData: croppedDataUrl,
        mimeType: croppedDataUrl.match(/^data:([^;]+);/)?.[1] || 'image/webp',
        category: doc.category_name || 'Custom Images',
        sectionContext: doc.related_section || null,
        width: dimensions?.width || null,
        height: dimensions?.height || null,
        originalAssetId: origMatch ? origMatch[1] : null,
        cropMetadata: { preset: cropPreset || 'custom', croppedAt: now },
      });
      finalCroppedUrl = storedCrop.publicUrl;
      newSizeBytes = storedCrop.fileSize;
    }

    return await this.updateDocument(id, {
      file_url: finalCroppedUrl,
      original_file_url: originalUrl,
      file_size_bytes: newSizeBytes,
      dimensions: dimensions || doc.dimensions,
      file_versions: updatedVersions,
    });
  },

  // Restore Original Image
  async restoreOriginalImage(id: string): Promise<DocumentRecord> {
    const doc = await this.getDocumentById(id);
    if (!doc) {
      throw new NotFoundError(`Document with ID "${id}" not found.`);
    }

    if (!doc.original_file_url) {
      throw new ValidationError('No original asset version available for restoration.');
    }

    return await this.updateDocument(id, {
      file_url: doc.original_file_url,
    });
  },

  // Check Dependencies on website
  async checkDependencies(id: string, fileUrl: string): Promise<FileDependency[]> {
    const deps: FileDependency[] = [];

    // Check profiles
    const profRes = await queryPg(
      `SELECT id, name FROM public.profiles WHERE avatar_url = $1 OR hero_image_url = $1 OR background_image_url = $1 OR resume_url = $1 LIMIT 5`,
      [fileUrl]
    );
    if (profRes && profRes.rows.length > 0) {
      profRes.rows.forEach((p) => {
        deps.push({ type: 'Profile', id: p.id, title: `${p.name} Profile Asset` });
      });
    }

    // Check projects
    const projRes = await queryPg(
      `SELECT id, title FROM public.projects WHERE thumbnail_url = $1 OR cover_image_url = $1 LIMIT 5`,
      [fileUrl]
    );
    if (projRes && projRes.rows.length > 0) {
      projRes.rows.forEach((p) => {
        deps.push({ type: 'Project', id: p.id, title: p.title });
      });
    }

    // Check certifications
    const certRes = await queryPg(
      `SELECT id, title FROM public.certifications WHERE certificate_image_url = $1 OR certificate_pdf_url = $1 OR issuer_logo_url = $1 LIMIT 5`,
      [fileUrl]
    );
    if (certRes && certRes.rows.length > 0) {
      certRes.rows.forEach((c) => {
        deps.push({ type: 'Certification', id: c.id, title: c.title });
      });
    }

    return deps;
  },

  // Calculate Document Stats
  async getStats(): Promise<DocumentStats> {
    const docs = await this.getDocuments();
    const stats: DocumentStats = {
      total: docs.length,
      published: docs.filter((d) => d.status === 'published' && !d.is_archived).length,
      draft: docs.filter((d) => d.status === 'draft' || !d.status).length,
      archived: docs.filter((d) => d.is_archived).length,
      privateCount: docs.filter((d) => d.visibility === 'private').length,
      totalBytesUsed: docs.reduce((sum, d) => sum + (d.file_size_bytes || 0), 0),
      totalDownloads: docs.reduce((sum, d) => sum + (d.download_count || 0), 0),
      categoryCounts: {},
    };

    docs.forEach((d) => {
      const cat = d.category_name || 'General Documents';
      stats.categoryCounts[cat] = (stats.categoryCounts[cat] || 0) + 1;
    });

    return stats;
  },
};

export default documentsService;

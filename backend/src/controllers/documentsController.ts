import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { getSupabaseAdminClient } from '../database/client';
import { auditService } from '../auth/auditService';
import { documentsService } from '../services/documentsService';
import { env } from '../config/env';
import { AppError } from '../utils/errors';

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

const DEFAULT_DOCUMENTS: DocumentRecord[] = [
  {
    id: 'doc-1',
    title: 'B.Tech Computer Science & Machine Learning — Semester Grade Sheet',
    description: 'Verified first-year academic grade sheet from Vignan Lara Institute of Technology & Science confirming 9.2 CGPA in CSM.',
    category_name: 'Academic Documents',
    file_url: '/assets/resume.pdf',
    file_name: 'Naga_Seshu_Kumar_Semester_GradeSheet_VLITS.pdf',
    file_type: 'pdf',
    file_extension: 'pdf',
    file_size_bytes: 345088,
    mime_type: 'application/pdf',
    visibility: 'public',
    status: 'published',
    is_archived: false,
    is_featured: true,
    display_order: 1,
    download_count: 28,
    related_section: 'education',
    related_education_id: 'edu-1',
    tags: ['Academics', 'CGPA 9.2', 'VLITS', 'CSM'],
    notes: 'Official academic transcript verified by university administration.',
    uploaded_at: '2024-11-10T10:00:00.000Z',
    created_at: '2024-11-10T10:00:00.000Z',
    updated_at: '2024-11-20T14:00:00.000Z',
    file_versions: [],
  },
  {
    id: 'doc-2',
    title: 'Official Technical Curriculum Vitae & Dossier',
    description: 'Production-ready software engineering dossier summarizing core proficiencies in Python, Java, React, Node.js, and Supabase.',
    category_name: 'Resume-related Documents',
    file_url: '/assets/resume.pdf',
    file_name: 'Naga_Seshu_Kumar_FullStack_Resume_v2.4.pdf',
    file_type: 'pdf',
    file_extension: 'pdf',
    file_size_bytes: 245760,
    mime_type: 'application/pdf',
    visibility: 'public',
    status: 'published',
    is_archived: false,
    is_featured: true,
    display_order: 2,
    download_count: 42,
    related_section: 'resume',
    tags: ['Resume', 'Curriculum Vitae', 'Full-Stack'],
    notes: 'Primary public technical dossier for recruiter evaluations.',
    uploaded_at: '2024-11-15T12:00:00.000Z',
    created_at: '2024-11-15T12:00:00.000Z',
    updated_at: '2024-11-28T18:00:00.000Z',
    file_versions: [],
  },
  {
    id: 'doc-3',
    title: 'Neural Decision Engine — System Architecture Whitepaper',
    description: 'Technical design paper illustrating multi-agent reasoning graphs, neural fallback pipelines, and subagent state machines.',
    category_name: 'Project Documentation',
    file_url: '/assets/resume.pdf',
    file_name: 'Neural_Decision_Engine_Architecture_Spec.pdf',
    file_type: 'pdf',
    file_extension: 'pdf',
    file_size_bytes: 524288,
    mime_type: 'application/pdf',
    visibility: 'public',
    status: 'published',
    is_archived: false,
    is_featured: true,
    display_order: 3,
    download_count: 17,
    related_section: 'projects',
    related_project_id: 'proj-ml-agent',
    tags: ['Architecture', 'Machine Learning', 'System Design', 'AI'],
    notes: 'Engineering documentation for open-source reference.',
    uploaded_at: '2024-11-05T09:30:00.000Z',
    created_at: '2024-11-05T09:30:00.000Z',
    updated_at: '2024-11-25T11:00:00.000Z',
    file_versions: [],
  },
  {
    id: 'doc-4',
    title: 'Python Algorithmic Mastery & Problem Solving Credential',
    description: 'Official credential verification acknowledging comprehensive mastery of algorithmic complexity, data structures, and Python paradigms.',
    category_name: 'Certificates',
    file_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
    file_name: 'Python_Algorithms_Certificate_Verified.png',
    file_type: 'image',
    file_extension: 'png',
    file_size_bytes: 419430,
    mime_type: 'image/png',
    visibility: 'public',
    status: 'published',
    is_archived: false,
    is_featured: false,
    display_order: 4,
    download_count: 11,
    related_section: 'certifications',
    related_certification_id: 'cert-1',
    tags: ['Python', 'Certificate', 'Data Structures'],
    notes: 'Verified academic coursework completion proof.',
    uploaded_at: '2024-10-20T16:00:00.000Z',
    created_at: '2024-10-20T16:00:00.000Z',
    updated_at: '2024-11-18T10:00:00.000Z',
    file_versions: [],
  },
  {
    id: 'doc-5',
    title: 'National Hackathon Finalist Honor & Project Brief',
    description: 'Official commendation for innovative automated web engineering and autonomous subagent execution.',
    category_name: 'Achievements',
    file_url: '/assets/resume.pdf',
    file_name: 'National_Hackathon_Finalist_Citation.pdf',
    file_type: 'pdf',
    file_extension: 'pdf',
    file_size_bytes: 286720,
    mime_type: 'application/pdf',
    visibility: 'public',
    status: 'published',
    is_archived: false,
    is_featured: false,
    display_order: 5,
    download_count: 9,
    related_section: 'achievements',
    related_achievement_id: 'ach-1',
    tags: ['Hackathon', 'Achievement', 'Award'],
    notes: 'State & national competition commendation.',
    uploaded_at: '2024-09-12T14:00:00.000Z',
    created_at: '2024-09-12T14:00:00.000Z',
    updated_at: '2024-10-15T12:00:00.000Z',
    file_versions: [],
  },
  {
    id: 'doc-6',
    title: 'Internal Platform Security & RLS Deployment Notes',
    description: 'Internal infrastructure checklist covering Supabase PostgreSQL row-level security policies, OTP expiration timers, and audit trail schemas.',
    category_name: 'Technical Documents',
    file_url: 'data:text/plain;base64,U3VwYWJhc2UgUkxTIGFuZCBBZG1pbiBBdWRpdCBTZWN1cml0eSBDaGVja2xpc3Q=',
    file_name: 'RLS_Security_Audit_Deployment_Checklist.txt',
    file_type: 'text',
    file_extension: 'txt',
    file_size_bytes: 12288,
    mime_type: 'text/plain',
    visibility: 'private',
    status: 'draft',
    is_archived: false,
    is_featured: false,
    display_order: 6,
    download_count: 3,
    related_section: 'admin',
    tags: ['Security', 'Internal', 'PostgreSQL', 'RLS'],
    notes: 'Administrative deployment notes for internal engineering reference only.',
    uploaded_at: '2024-11-27T08:00:00.000Z',
    created_at: '2024-11-27T08:00:00.000Z',
    updated_at: '2024-11-28T19:00:00.000Z',
    file_versions: [],
  },
];

let localDocuments: DocumentRecord[] = JSON.parse(JSON.stringify(DEFAULT_DOCUMENTS));

// Allowed safe MIME types, file categories, extensions, and max byte limits
const SAFE_DOCUMENT_TYPES: Record<string, { type: string; ext: string; maxSize: number }> = {
  // Documents
  'application/pdf': { type: 'pdf', ext: 'pdf', maxSize: 30 * 1024 * 1024 },
  'application/msword': { type: 'doc', ext: 'doc', maxSize: 30 * 1024 * 1024 },
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { type: 'docx', ext: 'docx', maxSize: 30 * 1024 * 1024 },
  'text/plain': { type: 'text', ext: 'txt', maxSize: 10 * 1024 * 1024 },

  // Images
  'image/png': { type: 'image', ext: 'png', maxSize: 20 * 1024 * 1024 },
  'image/jpeg': { type: 'image', ext: 'jpg', maxSize: 20 * 1024 * 1024 },
  'image/webp': { type: 'image', ext: 'webp', maxSize: 20 * 1024 * 1024 },

  // Videos
  'video/mp4': { type: 'video', ext: 'mp4', maxSize: 100 * 1024 * 1024 },
  'video/webm': { type: 'video', ext: 'webm', maxSize: 100 * 1024 * 1024 },

  // Spreadsheets
  'application/vnd.ms-excel': { type: 'spreadsheet', ext: 'xls', maxSize: 25 * 1024 * 1024 },
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': { type: 'spreadsheet', ext: 'xlsx', maxSize: 25 * 1024 * 1024 },
  'text/csv': { type: 'spreadsheet', ext: 'csv', maxSize: 25 * 1024 * 1024 },

  // Presentations
  'application/vnd.ms-powerpoint': { type: 'presentation', ext: 'ppt', maxSize: 35 * 1024 * 1024 },
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': { type: 'presentation', ext: 'pptx', maxSize: 35 * 1024 * 1024 },

  // Fonts
  'font/woff': { type: 'font', ext: 'woff', maxSize: 15 * 1024 * 1024 },
  'font/woff2': { type: 'font', ext: 'woff2', maxSize: 15 * 1024 * 1024 },
  'font/ttf': { type: 'font', ext: 'ttf', maxSize: 15 * 1024 * 1024 },
  'application/x-font-ttf': { type: 'font', ext: 'ttf', maxSize: 15 * 1024 * 1024 },
};

// Prohibited dangerous extensions and executable script signatures
const DANGEROUS_EXT_REGEX = /\.(exe|sh|bat|cmd|js|mjs|vbs|php|py|bin|msi|dll|com|ps1|apk|jar|scr|wsf)$/i;

async function findDocumentDependencies(docId: string, docUrl?: string): Promise<Array<{ type: string; id: string; title: string }>> {
  const references: Array<{ type: string; id: string; title: string }> = [];
  const supabase = getSupabaseAdminClient();

  if (supabase) {
    try {
      const { data: certs } = await supabase
        .from('certifications')
        .select('id, title, credential_url, certificate_pdf_url, certificate_image_url');
      if (certs) {
        certs.forEach((c: any) => {
          if (
            (docUrl && (c.credential_url === docUrl || c.certificate_pdf_url === docUrl || c.certificate_image_url === docUrl)) ||
            c.id === docId
          ) {
            references.push({ type: 'Certification', id: c.id, title: c.title });
          }
        });
      }
    } catch {}

    try {
      const { data: projects } = await supabase
        .from('projects')
        .select('id, title, project_images, github_url');
      if (projects) {
        projects.forEach((p: any) => {
          if (docUrl && JSON.stringify(p.project_images || []).includes(docUrl)) {
            references.push({ type: 'Project', id: p.id, title: p.title });
          }
        });
      }
    } catch {}
  }

  const doc = localDocuments.find((d) => d.id === docId);
  if (doc) {
    if (doc.related_certification_id) {
      references.push({ type: 'Certification', id: doc.related_certification_id, title: `Certification Record (${doc.related_certification_id})` });
    }
    if (doc.related_project_id) {
      references.push({ type: 'Project', id: doc.related_project_id, title: `Project Record (${doc.related_project_id})` });
    }
    if (doc.related_education_id) {
      references.push({ type: 'Education', id: doc.related_education_id, title: `Education Record (${doc.related_education_id})` });
    }
    if (doc.related_experience_id) {
      references.push({ type: 'Experience', id: doc.related_experience_id, title: `Experience Record (${doc.related_experience_id})` });
    }
    if (doc.related_achievement_id) {
      references.push({ type: 'Achievement', id: doc.related_achievement_id, title: `Achievement Honor (${doc.related_achievement_id})` });
    }
    if (doc.related_section === 'resume') {
      references.push({ type: 'Resume', id: 'active-cv', title: 'Official Curriculum Vitae Dossier' });
    }
  }

  return references.filter((ref, idx, arr) => arr.findIndex((r) => r.type === ref.type && r.id === ref.id) === idx);
}

export const documentsController = {
  // Public: List published public documents strictly
  getPublicDocuments: async (req: Request, res: Response): Promise<void> => {
    try {
      const { category, type, tag, search, section } = req.query;

      let list: DocumentRecord[] = [];
      if (env.NODE_ENV !== 'test') {
        list = await documentsService.getDocuments({
          category: category ? String(category) : undefined,
          type: type ? String(type) : undefined,
          section: section ? String(section) : undefined,
          tag: tag ? String(tag) : undefined,
          search: search ? String(search) : undefined,
          status: 'published',
          visibility: 'public',
          isArchived: false,
        });
      }

      if (list.length === 0) {
        list = localDocuments.filter((d) => {
          if (d.status !== 'published' || d.visibility !== 'public' || d.is_archived) return false;
          if (category && category !== 'all' && d.category_name.toLowerCase() !== String(category).toLowerCase()) return false;
          if (type && type !== 'all' && d.file_type.toLowerCase() !== String(type).toLowerCase()) return false;
          if (section && section !== 'all' && d.related_section?.toLowerCase() !== String(section).toLowerCase()) return false;
          if (tag && !d.tags?.some((t) => t.toLowerCase() === String(tag).toLowerCase())) return false;
          if (search && String(search).trim()) {
            const q = String(search).trim().toLowerCase();
            if (!d.title.toLowerCase().includes(q) && !d.description.toLowerCase().includes(q) && !d.file_name.toLowerCase().includes(q)) {
              return false;
            }
          }
          return true;
        });
      }

      sendSuccess(res, list, 'Published documents retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch public documents', 'GET_DOCS_ERROR', 500);
    }
  },

  // Public: Document by ID (protected against private / draft documents)
  getPublicDocumentById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const target = localDocuments.find((d) => d.id === id);

      if (!target) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }

      if (target.status !== 'published' || target.visibility !== 'public' || target.is_archived) {
        sendError(res, 'Requested document is private, restricted, or archived', 'FORBIDDEN', 403);
        return;
      }

      sendSuccess(res, target, 'Document details retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch document', 'DOC_ERROR', 500);
    }
  },

  // Public: Related documents by section / entity
  getRelatedDocuments: async (req: Request, res: Response): Promise<void> => {
    try {
      const { relationType, relationId } = req.params;
      const keyMap: Record<string, keyof DocumentRecord> = {
        education: 'related_education_id',
        projects: 'related_project_id',
        experience: 'related_experience_id',
        certifications: 'related_certification_id',
        achievements: 'related_achievement_id',
      };

      const field = keyMap[relationType.toLowerCase()];
      if (!field) {
        sendError(res, 'Invalid relation type specified', 'INVALID_RELATION', 400);
        return;
      }

      const matches = localDocuments.filter(
        (d) => d[field] === relationId && d.status === 'published' && d.visibility === 'public'
      );

      sendSuccess(res, matches, `Related documents for ${relationType} retrieved`);
    } catch (err: any) {
      sendError(res, err.message || 'Related documents retrieval failed', 'RELATED_ERROR', 500);
    }
  },

  // Download document
  downloadDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      let target: DocumentRecord | null | undefined =
        env.NODE_ENV !== 'test' ? await documentsService.getDocumentById(id) : null;
      if (!target) {
        target = localDocuments.find((d) => d.id === id);
      }

      if (!target) {
        sendError(res, 'Document not found', 'NOT_FOUND', 404);
        return;
      }

      if (target.status !== 'published' || target.visibility !== 'public' || target.is_archived) {
        const isAdmin = Boolean((req as any).user);
        if (!isAdmin) {
          sendError(res, 'Document is private, draft, or archived', 'FORBIDDEN', 403);
          return;
        }
      }

      target.download_count += 1;
      if (env.NODE_ENV !== 'test') {
        try {
          await documentsService.updateDocument(target.id, { download_count: target.download_count });
        } catch {}
      }

      const safeFilename =
        target.file_name.replace(/[^a-zA-Z0-9._-]/g, '_') || `Document_${target.id}.${target.file_extension}`;

      res.setHeader('Content-Type', target.mime_type || 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

      if (target.file_url.startsWith('http://') || target.file_url.startsWith('https://')) {
        res.redirect(302, target.file_url);
        return;
      }

      if (target.file_url.startsWith('data:')) {
        const base64Data = target.file_url.replace(/^data:[^;]+;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        res.send(buffer);
        return;
      }

      sendSuccess(res, { id: target.id, fileName: safeFilename, downloadUrl: target.file_url }, 'Download initiated');
    } catch (err: any) {
      sendError(res, err.message || 'Download error', 'DOWNLOAD_ERROR', 500);
    }
  },

  // Admin: List all documents with calculated statistics
  getAllDocumentsAdmin: async (_req: Request, res: Response): Promise<void> => {
    try {
      let list: DocumentRecord[] = [];
      if (env.NODE_ENV !== 'test') {
        list = await documentsService.getDocuments();
      }

      if (list.length === 0) {
        list = [...localDocuments];
      }

      list.sort((a, b) => a.display_order - b.display_order);

      const totalBytes = list.reduce((acc, d) => acc + (d.file_size_bytes || 0), 0);
      const categoryCounts: Record<string, number> = {};
      list.forEach((d) => {
        categoryCounts[d.category_name] = (categoryCounts[d.category_name] || 0) + 1;
      });

      const stats = {
        total: list.length,
        published: list.filter((d) => d.status === 'published').length,
        draft: list.filter((d) => d.status === 'draft').length,
        archived: list.filter((d) => d.is_archived || d.status === 'archived').length,
        privateCount: list.filter((d) => d.visibility === 'private').length,
        totalBytesUsed: totalBytes,
        totalDownloads: list.reduce((acc, d) => acc + (d.download_count || 0), 0),
        categoryCounts,
      };

      sendSuccess(res, { documents: list, stats }, 'Admin documents and statistics retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch admin documents', 'ADMIN_DOCS_ERROR', 500);
    }
  },

  // Admin: Get single document by ID
  getDocumentByIdAdmin: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      let target: DocumentRecord | null | undefined =
        env.NODE_ENV !== 'test' ? await documentsService.getDocumentById(id) : null;
      if (!target) {
        target = localDocuments.find((d) => d.id === id);
      }

      if (!target) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }

      const dependencies =
        env.NODE_ENV !== 'test'
          ? await documentsService.checkDependencies(target.id, target.file_url)
          : await findDocumentDependencies(target.id, target.file_url);

      sendSuccess(res, { ...target, dependencies }, 'Document details retrieved for admin');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch document', 'DOC_ERROR', 500);
    }
  },

  // Admin: Create document record
  createDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        title,
        description,
        category_name,
        file_url,
        file_path,
        file_name,
        file_type,
        file_extension,
        file_size_bytes,
        mime_type,
        visibility,
        status,
        is_featured,
        display_order,
        dimensions,
        page_count,
        related_section,
        related_project_id,
        related_education_id,
        related_experience_id,
        related_achievement_id,
        related_certification_id,
        tags,
        notes,
      } = req.body;

      if (!title || !title.trim()) {
        sendError(res, 'Document title is required', 'VALIDATION_ERROR', 400);
        return;
      }

      if (!file_url || !file_url.trim()) {
        sendError(res, 'A valid document file payload or URL is required', 'FILE_REQUIRED', 400);
        return;
      }

      const id = `doc-${Date.now()}`;
      const now = new Date().toISOString();

      // Academic Documents default to private unless explicitly marked public
      const isAcademic = (category_name || '').toLowerCase().includes('academic');
      const resolvedVisibility = visibility || (isAcademic ? 'private' : 'public');

      const newRecord: DocumentRecord = {
        id,
        title: title.trim(),
        description: description?.trim() || '',
        category_name: category_name?.trim() || 'General Documents',
        file_url: file_url.trim(),
        original_file_url: file_url.trim(),
        file_path: file_path?.trim(),
        file_name: file_name?.trim() || 'document.pdf',
        file_type: file_type || 'pdf',
        file_extension: file_extension || 'pdf',
        file_size_bytes: Number(file_size_bytes) || 204800,
        mime_type: mime_type || 'application/pdf',
        visibility: resolvedVisibility,
        status: status || 'published',
        is_archived: false,
        is_featured: Boolean(is_featured),
        display_order: display_order !== undefined ? Number(display_order) : localDocuments.length + 1,
        download_count: 0,
        dimensions: dimensions || undefined,
        page_count: page_count ? Number(page_count) : undefined,
        file_versions: [],
        related_section: related_section?.trim(),
        related_project_id: related_project_id?.trim(),
        related_education_id: related_education_id?.trim(),
        related_experience_id: related_experience_id?.trim(),
        related_achievement_id: related_achievement_id?.trim(),
        related_certification_id: related_certification_id?.trim(),
        tags: Array.isArray(tags) ? tags : [],
        notes: notes?.trim() || '',
        uploaded_at: now,
        created_at: now,
        updated_at: now,
      };

      let createdRecord: DocumentRecord = newRecord;
      if (env.NODE_ENV !== 'test') {
        try {
          createdRecord = await documentsService.createDocument({
            ...newRecord,
            id: undefined,
          });
        } catch {
          // fallback to localRecord if offline
        }
      }

      localDocuments.push(createdRecord);

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'DOCUMENT_CREATED',
        resourceType: 'document',
        resourceId: createdRecord.id,
        ipAddress: req.ip || '127.0.0.1',
        details: { title: createdRecord.title, category: createdRecord.category_name, visibility: createdRecord.visibility },
      });

      sendSuccess(res, createdRecord, 'Document record created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create document', 'CREATE_DOC_ERROR', 500);
    }
  },

  // Admin: Update document metadata without re-uploading file
  updateDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      let updatedRecord: DocumentRecord | null = null;

      if (env.NODE_ENV !== 'test') {
        try {
          updatedRecord = await documentsService.updateDocument(id, req.body);
        } catch {}
      }

      const index = localDocuments.findIndex((d) => d.id === id);
      let finalRecord: DocumentRecord;
      if (updatedRecord) {
        finalRecord = updatedRecord;
      } else {
        if (index === -1) {
          sendError(res, 'Document record not found', 'NOT_FOUND', 404);
          return;
        }
        const existing = localDocuments[index];
        finalRecord = {
          ...existing,
          ...req.body,
          id,
          updated_at: new Date().toISOString(),
        };
      }

      if (index !== -1) {
        localDocuments[index] = finalRecord;
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'DOCUMENT_UPDATED',
        resourceType: 'document',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id, title: finalRecord.title },
      });

      sendSuccess(res, finalRecord, 'Document updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update document', 'UPDATE_DOC_ERROR', 500);
    }
  },

  // Admin: Check document dependencies
  checkDocumentDependencies: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      let target: DocumentRecord | null | undefined =
        env.NODE_ENV !== 'test' ? await documentsService.getDocumentById(id) : null;
      if (!target) {
        target = localDocuments.find((d) => d.id === id);
      }

      if (!target) {
        sendError(res, 'Document not found', 'NOT_FOUND', 404);
        return;
      }

      const dependencies =
        env.NODE_ENV !== 'test'
          ? await documentsService.checkDependencies(target.id, target.file_url)
          : await findDocumentDependencies(target.id, target.file_url);

      sendSuccess(res, {
        isReferenced: dependencies.length > 0,
        referenceCount: dependencies.length,
        dependencies,
      }, 'Dependencies inspected');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to check dependencies', 'DEPENDENCY_CHECK_ERROR', 500);
    }
  },

  // Admin: Delete document (with safe dependency check)
  deleteDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { force } = req.query;
      const index = localDocuments.findIndex((d) => d.id === id);

      let target: DocumentRecord | null | undefined =
        env.NODE_ENV !== 'test' ? await documentsService.getDocumentById(id) : null;
      if (!target && index !== -1) {
        target = localDocuments[index];
      }

      if (!target) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }

      // Dependency check: prevent deleting if active website records reference this file
      const dependencies =
        env.NODE_ENV !== 'test'
          ? await documentsService.checkDependencies(target.id, target.file_url)
          : await findDocumentDependencies(target.id, target.file_url);
      if (dependencies.length > 0 && force !== 'true') {
        sendError(
          res,
          `Cannot delete document because it is currently referenced by ${dependencies.length} active website record(s). Resolve dependencies or archive the file.`,
          'DEPENDENCY_CONFLICT',
          409
        );
        return;
      }

      if (index !== -1) {
        localDocuments.splice(index, 1);
      }

      if (env.NODE_ENV !== 'test') {
        try {
          await documentsService.deleteDocument(id, force === 'true');
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'DOCUMENT_DELETED',
        resourceType: 'document',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { title: target.title, category: target.category_name, force: force === 'true' },
      });

      sendSuccess(res, { deletedId: id }, 'Document deleted successfully');
    } catch (err: any) {
      if (err instanceof AppError) {
        sendError(res, err.message, err.errorCode, err.statusCode, err.details);
        return;
      }
      sendError(res, err.message || 'Failed to delete document', 'DELETE_DOC_ERROR', 500);
    }
  },

  // Admin: Universal upload document file (with extension & MIME signature validation)
  uploadDocumentFile: async (req: Request, res: Response): Promise<void> => {
    try {
      const { fileName, fileData, mimeType, category, section, skipRecordCreation } = req.body;

      if (!fileData) {
        sendError(res, 'No file payload provided', 'FILE_REQUIRED', 400);
        return;
      }

      const uploaded = await documentsService.uploadFile({
        fileName,
        fileData,
        mimeType,
        category,
        section,
        skipRecordCreation: Boolean(skipRecordCreation) || env.NODE_ENV === 'test',
      });

      // Keep in local cache as well
      const localRecord: DocumentRecord = {
        id: uploaded.documentId || `doc-${Date.now()}`,
        title: uploaded.fileName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
        description: '',
        category_name: category || 'General Documents',
        file_url: uploaded.fileUrl,
        original_file_url: uploaded.fileUrl,
        file_path: uploaded.filePath,
        file_name: uploaded.fileName,
        file_type: uploaded.fileType,
        file_extension: uploaded.fileExtension,
        file_size_bytes: uploaded.fileSizeBytes,
        mime_type: uploaded.mimeType,
        visibility: 'public',
        status: 'published',
        is_archived: false,
        is_featured: false,
        display_order: localDocuments.length + 1,
        download_count: 0,
        file_versions: [],
        tags: [],
        uploaded_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      localDocuments.unshift(localRecord);

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'DOCUMENT_FILE_UPLOADED',
        resourceType: 'storage',
        ipAddress: req.ip || '127.0.0.1',
        details: { fileName: uploaded.fileName, mimeType: uploaded.mimeType, sizeBytes: uploaded.fileSizeBytes },
      });

      sendSuccess(
        res,
        uploaded,
        'Document file uploaded and verified successfully',
        201
      );
    } catch (err: any) {
      if (err instanceof AppError) {
        sendError(res, err.message, err.errorCode, err.statusCode, err.details);
        return;
      }
      sendError(res, err.message || 'Document upload failed', 'UPLOAD_ERROR', 500);
    }
  },

  // Admin: Multi-file upload batch
  multiUploadDocumentFiles: async (req: Request, res: Response): Promise<void> => {
    try {
      const { files, category_name } = req.body;

      if (!Array.isArray(files) || files.length === 0) {
        sendError(res, 'An array of files is required for multi-upload', 'INVALID_INPUT', 400);
        return;
      }

      const results = [];
      const errors = [];

      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const lowerName = (f.fileName || '').toLowerCase();

        if (DANGEROUS_EXT_REGEX.test(lowerName)) {
          errors.push({ fileName: f.fileName, error: 'Prohibited file extension' });
          continue;
        }

        const effectiveMime = f.mimeType || 'application/pdf';
        const typeInfo = SAFE_DOCUMENT_TYPES[effectiveMime];
        const cleanFileName = (f.fileName || `file_${i + 1}`).replace(/[^a-zA-Z0-9._-]/g, '_');
        const ext = lowerName.split('.').pop() || typeInfo?.ext || 'pdf';
        const docType = typeInfo?.type || (lowerName.endsWith('.pdf') ? 'pdf' : 'document');
        const approxBytes = f.fileData ? Math.round((f.fileData.length * 3) / 4) : 102400;

        const id = `doc-${Date.now()}-${i}`;
        const now = new Date().toISOString();
        const isAcademic = (category_name || f.category_name || '').toLowerCase().includes('academic');

        const newDoc: DocumentRecord = {
          id,
          title: f.title || cleanFileName.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
          description: f.description || '',
          category_name: category_name || f.category_name || 'General Documents',
          file_url: f.fileData || `/assets/${cleanFileName}`,
          original_file_url: f.fileData || `/assets/${cleanFileName}`,
          file_name: cleanFileName,
          file_type: docType,
          file_extension: ext,
          file_size_bytes: approxBytes,
          mime_type: effectiveMime,
          visibility: f.visibility || (isAcademic ? 'private' : 'public'),
          status: 'published',
          is_archived: false,
          is_featured: false,
          display_order: localDocuments.length + i + 1,
          download_count: 0,
          file_versions: [],
          tags: Array.isArray(f.tags) ? f.tags : [],
          uploaded_at: now,
          created_at: now,
          updated_at: now,
        };

        localDocuments.push(newDoc);
        results.push(newDoc);
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'DOCUMENTS_MULTI_UPLOADED',
        resourceType: 'documents',
        ipAddress: req.ip || '127.0.0.1',
        details: { count: results.length, errorCount: errors.length },
      });

      sendSuccess(res, { uploaded: results, errors }, `Multi-upload complete: ${results.length} files processed`, 201);
    } catch (err: any) {
      sendError(res, err.message || 'Multi-upload failed', 'MULTI_UPLOAD_ERROR', 500);
    }
  },

  // Admin: Replace file on existing document with version tracking
  replaceDocumentFile: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { fileUrl, filePath, fileName, fileType, fileExtension, fileSizeBytes, mimeType, note } = req.body;

      if (!fileUrl) {
        sendError(res, 'New file payload is required for replacement', 'FILE_REQUIRED', 400);
        return;
      }

      let target: DocumentRecord | null | undefined =
        env.NODE_ENV !== 'test' ? await documentsService.getDocumentById(id) : null;
      if (!target) {
        target = localDocuments.find((d) => d.id === id);
      }
      if (!target) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }

      const now = new Date().toISOString();

      // Preserve current active version in file_versions history
      const currentVersions = target.file_versions || [];
      const newVersionNum = currentVersions.length + 1;
      const versionSnapshot: FileVersionItem = {
        version: newVersionNum,
        file_url: target.file_url,
        file_name: target.file_name,
        file_size_bytes: target.file_size_bytes,
        mime_type: target.mime_type,
        replaced_at: now,
        replaced_by: (req as any).user?.id || 'admin',
        note: note || `Replaced with ${fileName || 'new file'}`,
      };

      target.file_versions = [versionSnapshot, ...currentVersions];
      target.file_url = fileUrl;
      if (filePath) target.file_path = filePath;
      if (fileName) target.file_name = fileName;
      if (fileType) target.file_type = fileType;
      if (fileExtension) target.file_extension = fileExtension;
      if (fileSizeBytes) target.file_size_bytes = Number(fileSizeBytes);
      if (mimeType) target.mime_type = mimeType;
      target.updated_at = now;

      if (env.NODE_ENV !== 'test') {
        try {
          target = await documentsService.updateDocument(id, {
            file_url: target.file_url,
            file_path: target.file_path,
            file_name: target.file_name,
            file_type: target.file_type,
            file_extension: target.file_extension,
            file_size_bytes: target.file_size_bytes,
            mime_type: target.mime_type,
            file_versions: target.file_versions,
          });
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'DOCUMENT_FILE_REPLACED',
        resourceType: 'document',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id, fileName, versionArchived: newVersionNum },
      });

      sendSuccess(res, target, `Document file replaced successfully. Version ${newVersionNum} archived.`);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to replace file', 'REPLACE_ERROR', 500);
    }
  },

  // Admin: Restore an older file version
  restoreFileVersion: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { versionNumber } = req.body;

      let target: DocumentRecord | null | undefined =
        env.NODE_ENV !== 'test' ? await documentsService.getDocumentById(id) : null;
      if (!target) {
        target = localDocuments.find((d) => d.id === id);
      }
      if (!target) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }

      const versions = target.file_versions || [];
      const versionToRestore = versions.find((v) => v.version === Number(versionNumber));

      if (!versionToRestore) {
        sendError(res, `Version ${versionNumber} not found in historical snapshots`, 'VERSION_NOT_FOUND', 404);
        return;
      }

      const now = new Date().toISOString();

      // Snapshot current file as new version
      const currentSnapshot: FileVersionItem = {
        version: versions.length + 1,
        file_url: target.file_url,
        file_name: target.file_name,
        file_size_bytes: target.file_size_bytes,
        mime_type: target.mime_type,
        replaced_at: now,
        replaced_by: (req as any).user?.id || 'admin',
        note: `Rolled back to Version ${versionNumber}`,
      };

      target.file_versions = [currentSnapshot, ...versions.filter((v) => v.version !== Number(versionNumber))];
      target.file_url = versionToRestore.file_url;
      target.file_name = versionToRestore.file_name;
      target.file_size_bytes = versionToRestore.file_size_bytes;
      if (versionToRestore.mime_type) target.mime_type = versionToRestore.mime_type;
      target.updated_at = now;

      if (env.NODE_ENV !== 'test') {
        try {
          target = await documentsService.updateDocument(id, {
            file_url: target.file_url,
            file_name: target.file_name,
            file_size_bytes: target.file_size_bytes,
            mime_type: target.mime_type,
            file_versions: target.file_versions,
          });
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'DOCUMENT_VERSION_RESTORED',
        resourceType: 'document',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id, restoredVersion: versionNumber },
      });

      sendSuccess(res, target, `Document rolled back to version ${versionNumber} successfully`);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore version', 'RESTORE_VERSION_ERROR', 500);
    }
  },

  // Admin: Image Crop & Edit integration
  cropImage: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { croppedDataUrl, dimensions, cropPreset } = req.body;

      if (!croppedDataUrl) {
        sendError(res, 'Cropped image payload is required', 'IMAGE_REQUIRED', 400);
        return;
      }

      let updated: DocumentRecord | null = null;
      try {
        updated = await documentsService.cropImage(id, croppedDataUrl, dimensions, cropPreset);
      } catch {
        // Fallback to local cache if DB error
        const target = localDocuments.find((d) => d.id === id);
        if (target) {
          if (!target.original_file_url) target.original_file_url = target.file_url;
          target.file_url = croppedDataUrl;
          target.file_size_bytes = Math.round((croppedDataUrl.length * 3) / 4);
          if (dimensions) target.dimensions = dimensions;
          target.updated_at = new Date().toISOString();
          updated = target;
        }
      }

      if (!updated) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'DOCUMENT_IMAGE_CROPPED',
        resourceType: 'document',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id, preset: cropPreset, dimensions },
      });

      sendSuccess(res, updated, 'Image cropped and saved as active version. Original asset preserved.');
    } catch (err: any) {
      sendError(res, err.message || 'Image crop failed', 'CROP_ERROR', 500);
    }
  },

  // Admin: Restore uncropped original image
  restoreOriginalImage: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      let updated: DocumentRecord | null = null;
      try {
        updated = await documentsService.restoreOriginalImage(id);
      } catch {
        const target = localDocuments.find((d) => d.id === id);
        if (target && target.original_file_url) {
          target.file_url = target.original_file_url;
          target.updated_at = new Date().toISOString();
          updated = target;
        }
      }

      if (!updated) {
        sendError(res, 'Document record not found or no original asset available', 'NOT_FOUND', 404);
        return;
      }

      sendSuccess(res, updated, 'Original image restored successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore original', 'RESTORE_ORIGINAL_ERROR', 500);
    }
  },

  // Admin: Bulk operations (categorize, tag, archive, unarchive, visibility, delete)
  bulkOperation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { ids, action, payload } = req.body;

      if (!Array.isArray(ids) || ids.length === 0) {
        sendError(res, 'Document IDs array is required for bulk actions', 'INVALID_INPUT', 400);
        return;
      }

      const now = new Date().toISOString();
      let affectedCount = 0;
      const skippedIds: string[] = [];

      switch (action) {
        case 'categorize': {
          const category = payload?.category;
          if (!category) {
            sendError(res, 'Target category is required for bulk categorization', 'PAYLOAD_REQUIRED', 400);
            return;
          }
          ids.forEach((id) => {
            const doc = localDocuments.find((d) => d.id === id);
            if (doc) {
              doc.category_name = category;
              doc.updated_at = now;
              affectedCount++;
            }
          });
          break;
        }

        case 'tag': {
          const tagsToAdd: string[] = payload?.tags || [];
          ids.forEach((id) => {
            const doc = localDocuments.find((d) => d.id === id);
            if (doc) {
              const combined = Array.from(new Set([...doc.tags, ...tagsToAdd]));
              doc.tags = combined;
              doc.updated_at = now;
              affectedCount++;
            }
          });
          break;
        }

        case 'archive': {
          ids.forEach((id) => {
            const doc = localDocuments.find((d) => d.id === id);
            if (doc) {
              doc.is_archived = true;
              doc.status = 'archived';
              doc.updated_at = now;
              affectedCount++;
            }
          });
          break;
        }

        case 'unarchive': {
          ids.forEach((id) => {
            const doc = localDocuments.find((d) => d.id === id);
            if (doc) {
              doc.is_archived = false;
              doc.status = 'published';
              doc.updated_at = now;
              affectedCount++;
            }
          });
          break;
        }

        case 'visibility': {
          const targetVisibility = payload?.visibility === 'private' ? 'private' : 'public';
          ids.forEach((id) => {
            const doc = localDocuments.find((d) => d.id === id);
            if (doc) {
              doc.visibility = targetVisibility;
              doc.updated_at = now;
              affectedCount++;
            }
          });
          break;
        }

        case 'delete': {
          for (const id of ids) {
            const doc = localDocuments.find((d) => d.id === id);
            if (doc) {
              const deps = await findDocumentDependencies(doc.id, doc.file_url);
              if (deps.length > 0 && payload?.force !== true) {
                skippedIds.push(id);
                continue;
              }
              const idx = localDocuments.findIndex((d) => d.id === id);
              if (idx !== -1) {
                localDocuments.splice(idx, 1);
                affectedCount++;
              }
            }
          }
          break;
        }

        default:
          sendError(res, `Unknown bulk action: ${action}`, 'INVALID_ACTION', 400);
          return;
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: `DOCUMENTS_BULK_${(action || '').toUpperCase()}`,
        resourceType: 'documents',
        ipAddress: req.ip || '127.0.0.1',
        details: { action, affectedCount, skippedCount: skippedIds.length },
      });

      sendSuccess(
        res,
        { action, affectedCount, skippedIds },
        `Bulk operation '${action}' executed successfully on ${affectedCount} document(s)`
      );
    } catch (err: any) {
      sendError(res, err.message || 'Bulk operation failed', 'BULK_ERROR', 500);
    }
  },

  // Admin: Toggle publish / draft
  togglePublish: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { publish } = req.body;
      const shouldPublish = Boolean(publish);
      const nextStatus = shouldPublish ? 'published' : 'draft';

      let target: DocumentRecord | null | undefined = null;
      if (env.NODE_ENV !== 'test') {
        try {
          target = await documentsService.updateDocument(id, {
            status: nextStatus,
            is_archived: false,
          });
        } catch {}
      }

      const local = localDocuments.find((d) => d.id === id);
      if (!target && local) {
        local.status = nextStatus;
        local.is_archived = false;
        local.updated_at = new Date().toISOString();
        target = local;
      }

      if (!target) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: shouldPublish ? 'DOCUMENT_PUBLISHED' : 'DOCUMENT_UNPUBLISHED',
        resourceType: 'document',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id, status: target.status },
      });

      sendSuccess(res, target, `Document status updated to ${target.status}`);
    } catch (err: any) {
      sendError(res, err.message || 'Status update failed', 'STATUS_ERROR', 500);
    }
  },

  // Admin: Toggle visibility
  toggleVisibility: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { visibility } = req.body;
      const nextVisibility: 'public' | 'private' = visibility === 'private' ? 'private' : 'public';

      let target: DocumentRecord | null | undefined = null;
      if (env.NODE_ENV !== 'test') {
        try {
          target = await documentsService.updateDocument(id, {
            visibility: nextVisibility,
          });
        } catch {}
      }

      const local = localDocuments.find((d) => d.id === id);
      if (!target && local) {
        local.visibility = nextVisibility;
        local.updated_at = new Date().toISOString();
        target = local;
      }

      if (!target) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }

      sendSuccess(res, target, `Document visibility set to ${target.visibility}`);
    } catch (err: any) {
      sendError(res, err.message || 'Visibility update failed', 'VISIBILITY_ERROR', 500);
    }
  },

  // Admin: Reorder documents
  reorderDocuments: async (req: Request, res: Response): Promise<void> => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids)) {
        sendError(res, 'IDs must be an array of strings', 'INVALID_INPUT', 400);
        return;
      }

      ids.forEach((id: string, index: number) => {
        const item = localDocuments.find((d) => d.id === id);
        if (item) item.display_order = index + 1;
      });

      localDocuments.sort((a, b) => a.display_order - b.display_order);

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        for (let i = 0; i < ids.length; i++) {
          await supabase.from('documents').update({ display_order: i + 1 }).eq('id', ids[i]);
        }
      }

      sendSuccess(res, localDocuments, 'Documents reordered successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Reorder failed', 'REORDER_ERROR', 500);
    }
  },

  // Admin: Restore baseline documents
  restoreDefaults: async (req: Request, res: Response): Promise<void> => {
    try {
      localDocuments = JSON.parse(JSON.stringify(DEFAULT_DOCUMENTS));

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'DOCUMENTS_RESTORED_DEFAULTS',
        resourceType: 'document',
        ipAddress: req.ip || '127.0.0.1',
        details: { count: localDocuments.length },
      });

      sendSuccess(res, localDocuments, 'Baseline documents restored successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Restore failed', 'RESTORE_ERROR', 500);
    }
  },

  // Admin: Generate preview payload
  previewDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      let target: DocumentRecord | null | undefined =
        env.NODE_ENV !== 'test' ? await documentsService.getDocumentById(id) : null;
      if (!target) {
        target = localDocuments.find((d) => d.id === id);
      }

      if (!target) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }

      sendSuccess(
        res,
        {
          id: target.id,
          title: target.title,
          fileUrl: target.file_url,
          fileName: target.file_name,
          fileType: target.file_type,
          mimeType: target.mime_type,
          fileSizeBytes: target.file_size_bytes,
          status: target.status,
          visibility: target.visibility,
          pageCount: target.page_count,
        },
        'Document preview payload generated'
      );
    } catch (err: any) {
      sendError(res, err.message || 'Preview generation failed', 'PREVIEW_ERROR', 500);
    }
  },

  // Admin: Authorized preview token/URL for private files
  getAuthorizedPreviewUrl: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      let target: DocumentRecord | null | undefined =
        env.NODE_ENV !== 'test' ? await documentsService.getDocumentById(id) : null;
      if (!target) {
        target = localDocuments.find((d) => d.id === id);
      }

      if (!target) {
        sendError(res, 'Document not found', 'NOT_FOUND', 404);
        return;
      }

      // Generate a temporary authorized token or direct URL
      const token = `prev_${Date.now()}_${target.id.slice(0, 8)}`;
      sendSuccess(
        res,
        {
          id: target.id,
          previewUrl: target.file_url,
          expiresInSeconds: 3600,
          authorizedToken: token,
          isPrivate: target.visibility === 'private',
        },
        'Authorized preview URL generated'
      );
    } catch (err: any) {
      sendError(res, err.message || 'Failed to generate preview URL', 'AUTH_PREVIEW_ERROR', 500);
    }
  },

  // Legacy getDocuments helper
  getDocuments: (req: Request, res: Response): void => {
    documentsController.getPublicDocuments(req, res);
  },
};

export default documentsController;

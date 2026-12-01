import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { sendSuccess, sendError } from '../utils/response';
import { getSupabaseClient, getSupabaseAdminClient, queryPg } from '../database/client';
import { env } from '../config/env';
import { auditService } from '../auth/auditService';

function isNeonPgActive(): boolean {
  return env.NODE_ENV !== 'test' || Boolean(process.env.RUN_PG_TESTS);
}

function mapPgResumeRow(item: any): ResumeRecord {
  return {
    id: item.id,
    title: item.title || item.version_name || 'Resume Document',
    description: item.description || '',
    category: item.category || 'Full-Stack Developer',
    file_url: item.file_url,
    file_path: item.file_path,
    file_name: item.file_name || 'Naga_Seshu_Kumar_Resume.pdf',
    file_size_bytes: Number(item.file_size_bytes) || 0,
    mime_type: item.mime_type || 'application/pdf',
    version_label: item.version_label || item.version_name || 'v1.0',
    version_number: item.version_number,
    is_default: Boolean(item.is_default || item.is_active),
    is_visible: Boolean(item.is_visible),
    is_draft: Boolean(item.is_draft),
    is_archived: Boolean(item.is_archived),
    status: item.status || 'published',
    display_order: item.display_order ?? 0,
    download_count: Number(item.download_count) || 0,
    notes: item.notes || item.change_notes,
    uploaded_at: item.uploaded_at || item.created_at,
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
}

export interface ResumeRecord {
  id: string;
  title: string;
  description: string;
  category: string;
  file_url: string;
  file_path?: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string;
  version_label: string;
  version_number?: string;
  is_default: boolean;
  is_visible: boolean;
  is_draft: boolean;
  is_archived: boolean;
  status: 'draft' | 'published' | 'archived';
  display_order: number;
  download_count: number;
  notes?: string;
  uploaded_at: string;
  created_at: string;
  updated_at: string;
}

// Confirmed Baseline Resumes for Naga Seshu Kumar (B.Tech CSM, Vignan Lara Institute)
const DEFAULT_RESUMES: ResumeRecord[] = [
  {
    id: 'resume-1',
    title: 'Full-Stack Developer Resume (Primary Dossier)',
    description: 'Comprehensive software engineering resume emphasizing React, TypeScript, Node.js/Express, PostgreSQL, REST APIs, and production deployments.',
    category: 'Full-Stack Developer',
    file_url: '/assets/resume.pdf',
    file_name: 'Naga_Seshu_Kumar_FullStack_Resume_v2.4.pdf',
    file_size_bytes: 245760,
    mime_type: 'application/pdf',
    version_label: 'v2.4 — Production Edition',
    version_number: '2.4',
    is_default: true,
    is_visible: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 1,
    download_count: 42,
    notes: 'Default resume served for general hiring, recruiters, and engineering team evaluations.',
    uploaded_at: '2024-11-20T10:00:00.000Z',
    created_at: '2024-11-20T10:00:00.000Z',
    updated_at: '2024-11-28T18:00:00.000Z',
  },
  {
    id: 'resume-2',
    title: 'AI & Machine Learning Engineering Resume',
    description: 'Focused curriculum resume highlighting Python, data structures, machine learning reasoning algorithms, and Computer Science & Machine Learning (CSM) coursework.',
    category: 'AI/ML Developer',
    file_url: '/assets/resume.pdf',
    file_name: 'Naga_Seshu_Kumar_AIML_Resume_v2.1.pdf',
    file_size_bytes: 218112,
    mime_type: 'application/pdf',
    version_label: 'v2.1 — Specialization Edition',
    version_number: '2.1',
    is_default: false,
    is_visible: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 2,
    download_count: 19,
    notes: 'Tailored for applied AI, machine learning engineering, and data science research internships.',
    uploaded_at: '2024-11-15T14:30:00.000Z',
    created_at: '2024-11-15T14:30:00.000Z',
    updated_at: '2024-11-26T12:00:00.000Z',
  },
  {
    id: 'resume-3',
    title: 'Undergraduate Academic Curriculum & Coursework Vitae',
    description: 'Official academic dossier detailing Vignan Lara Institute B.Tech CSM coursework, verified CGPA of 9.2, core computer science foundations, and 2029 graduation target.',
    category: 'Academic',
    file_url: '/assets/resume.pdf',
    file_name: 'Naga_Seshu_Kumar_Academic_CV_v1.8.pdf',
    file_size_bytes: 184320,
    mime_type: 'application/pdf',
    version_label: 'v1.8 — Academic Dossier',
    version_number: '1.8',
    is_default: false,
    is_visible: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 3,
    download_count: 14,
    notes: 'For academic verification, university presentations, and student hackathon credential screenings.',
    uploaded_at: '2024-10-10T09:00:00.000Z',
    created_at: '2024-10-10T09:00:00.000Z',
    updated_at: '2024-11-10T16:00:00.000Z',
  },
  {
    id: 'resume-4',
    title: 'Frontend & Interactive 3D Developer Resume',
    description: 'Specialized portfolio resume highlighting Three.js, WebGL shader optimization, Tailwind CSS, UI/UX systems, and responsive layout mastery.',
    category: 'Frontend Developer',
    file_url: '/assets/resume.pdf',
    file_name: 'Naga_Seshu_Kumar_Frontend_3D_Resume_v1.5.pdf',
    file_size_bytes: 204800,
    mime_type: 'application/pdf',
    version_label: 'v1.5 — Interactive Focus',
    version_number: '1.5',
    is_default: false,
    is_visible: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 4,
    download_count: 8,
    notes: 'Targeted release for creative technologist and senior frontend roles.',
    uploaded_at: '2024-09-05T11:00:00.000Z',
    created_at: '2024-09-05T11:00:00.000Z',
    updated_at: '2024-11-05T15:00:00.000Z',
  },
];

let localResumes: ResumeRecord[] = JSON.parse(JSON.stringify(DEFAULT_RESUMES));

export const resumeController = {
  // Legacy Endpoint for backwards compatibility (/api/v1/resume)
  getResume: (_req: Request, res: Response): void => {
    const defaultResume =
      localResumes.find((r) => r.is_default && r.is_visible && r.status === 'published') ||
      localResumes[0];

    sendSuccess(
      res,
      {
        fullName: 'Naga Seshu Kumar',
        degree: 'B.Tech — CSM',
        college: 'Vignan Lara Institute of Technology & Science',
        cgpa: '9.2',
        graduationYear: '2029',
        skills: ['Python', 'Java', 'JavaScript', 'React', 'Node.js', 'PostgreSQL', 'Three.js'],
        downloadUrl: defaultResume?.file_url || '/assets/resume.pdf',
        defaultResume,
      },
      'Resume data retrieved successfully'
    );
  },

  // Public: List all published, visible, non-archived resumes
  getPublicResumes: async (req: Request, res: Response): Promise<void> => {
    try {
      const { category, search } = req.query;

      if (isNeonPgActive()) {
        const pgRes = await queryPg(
          `SELECT * FROM public.resume_versions
           WHERE status = 'published' AND is_visible = true AND is_archived = false AND is_draft = false
           ORDER BY is_default DESC, display_order ASC, created_at DESC`
        );
        if (pgRes && pgRes.rows.length > 0) {
          let list = pgRes.rows.map(mapPgResumeRow);
          if (category && category !== 'all') {
            list = list.filter((r) => r.category.toLowerCase() === String(category).toLowerCase());
          }
          if (search) {
            const s = String(search).toLowerCase();
            list = list.filter(
              (r) =>
                r.title.toLowerCase().includes(s) ||
                r.description.toLowerCase().includes(s) ||
                r.category.toLowerCase().includes(s) ||
                r.version_label.toLowerCase().includes(s)
            );
          }
          sendSuccess(res, list, 'Public resumes retrieved successfully');
          return;
        }
      }

      const supabase = getSupabaseClient();

      if (supabase) {
        let query = supabase
          .from('resume_versions')
          .select('*')
          .eq('status', 'published')
          .eq('is_visible', true)
          .eq('is_archived', false)
          .order('display_order', { ascending: true });

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          let list = data.map((item: any) => ({
            id: item.id,
            title: item.title || item.version_name || 'Resume Document',
            description: item.description || '',
            category: item.category || 'Full-Stack Developer',
            file_url: item.file_url,
            file_name: item.file_name || 'resume.pdf',
            file_size_bytes: Number(item.file_size_bytes) || 0,
            mime_type: item.mime_type || 'application/pdf',
            version_label: item.version_label || item.version_name || 'v1.0',
            version_number: item.version_number,
            is_default: Boolean(item.is_default || item.is_active),
            is_visible: Boolean(item.is_visible),
            is_draft: Boolean(item.is_draft),
            is_archived: Boolean(item.is_archived),
            status: item.status || 'published',
            display_order: item.display_order ?? 0,
            download_count: Number(item.download_count) || 0,
            notes: item.notes || item.change_notes,
            uploaded_at: item.uploaded_at || item.created_at,
            created_at: item.created_at,
            updated_at: item.updated_at,
          }));

          if (category && category !== 'all') {
            list = list.filter((r: any) => r.category.toLowerCase() === String(category).toLowerCase());
          }
          if (search) {
            const s = String(search).toLowerCase();
            list = list.filter(
              (r: any) =>
                r.title.toLowerCase().includes(s) ||
                r.description.toLowerCase().includes(s) ||
                r.category.toLowerCase().includes(s) ||
                r.version_label.toLowerCase().includes(s)
            );
          }

          sendSuccess(res, list, 'Public resumes retrieved successfully');
          return;
        }
      }

      // In-Memory Fallback
      let list = localResumes.filter(
        (r) => r.status === 'published' && r.is_visible && !r.is_archived && !r.is_draft
      );

      if (category && category !== 'all') {
        list = list.filter((r) => r.category.toLowerCase() === String(category).toLowerCase());
      }
      if (search) {
        const s = String(search).toLowerCase();
        list = list.filter(
          (r) =>
            r.title.toLowerCase().includes(s) ||
            r.description.toLowerCase().includes(s) ||
            r.category.toLowerCase().includes(s) ||
            r.version_label.toLowerCase().includes(s)
        );
      }

      list.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, list, 'Public resumes retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch public resumes', 'FETCH_RESUMES_ERROR', 500);
    }
  },

  // Public: Get default resume
  getDefaultResume: async (_req: Request, res: Response): Promise<void> => {
    try {
      if (isNeonPgActive()) {
        const pgRes = await queryPg(
          `SELECT * FROM public.resume_versions
           WHERE status = 'published' AND is_visible = true AND is_archived = false AND is_draft = false
           ORDER BY (is_default OR is_active) DESC, display_order ASC
           LIMIT 1`
        );
        if (pgRes && pgRes.rows.length > 0) {
          sendSuccess(res, mapPgResumeRow(pgRes.rows[0]), 'Default resume retrieved successfully');
          return;
        }
      }

      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('resume_versions')
          .select('*')
          .eq('status', 'published')
          .eq('is_visible', true)
          .eq('is_archived', false)
          .eq('is_default', true)
          .limit(1)
          .maybeSingle();

        if (!error && data) {
          const item: ResumeRecord = {
            id: data.id,
            title: data.title || data.version_name || 'Resume Document',
            description: data.description || '',
            category: data.category || 'Full-Stack Developer',
            file_url: data.file_url,
            file_name: data.file_name || 'resume.pdf',
            file_size_bytes: Number(data.file_size_bytes) || 0,
            mime_type: data.mime_type || 'application/pdf',
            version_label: data.version_label || data.version_name || 'v1.0',
            version_number: data.version_number,
            is_default: true,
            is_visible: true,
            is_draft: false,
            is_archived: false,
            status: 'published',
            display_order: data.display_order ?? 1,
            download_count: Number(data.download_count) || 0,
            notes: data.notes || data.change_notes,
            uploaded_at: data.uploaded_at || data.created_at,
            created_at: data.created_at,
            updated_at: data.updated_at,
          };
          sendSuccess(res, item, 'Default resume retrieved successfully');
          return;
        }
      }

      // In-Memory Fallback
      const defaultItem =
        localResumes.find((r) => r.is_default && r.status === 'published' && r.is_visible) ||
        localResumes.find((r) => r.status === 'published' && r.is_visible) ||
        localResumes[0];

      if (!defaultItem) {
        sendError(res, 'No published resume available', 'RESUME_NOT_FOUND', 404);
        return;
      }

      sendSuccess(res, defaultItem, 'Default resume retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch default resume', 'DEFAULT_RESUME_ERROR', 500);
    }
  },

  // Public: Get single resume detail
  getPublicResumeById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const supabase = getSupabaseClient();

      if (supabase) {
        const { data, error } = await supabase
          .from('resume_versions')
          .select('*')
          .eq('id', id)
          .eq('status', 'published')
          .eq('is_visible', true)
          .eq('is_archived', false)
          .maybeSingle();

        if (!error && data) {
          const item: ResumeRecord = {
            id: data.id,
            title: data.title || data.version_name,
            description: data.description || '',
            category: data.category || 'Full-Stack Developer',
            file_url: data.file_url,
            file_name: data.file_name || 'resume.pdf',
            file_size_bytes: Number(data.file_size_bytes) || 0,
            mime_type: data.mime_type || 'application/pdf',
            version_label: data.version_label || data.version_name,
            version_number: data.version_number,
            is_default: Boolean(data.is_default || data.is_active),
            is_visible: true,
            is_draft: false,
            is_archived: false,
            status: 'published',
            display_order: data.display_order ?? 1,
            download_count: Number(data.download_count) || 0,
            notes: data.notes,
            uploaded_at: data.uploaded_at || data.created_at,
            created_at: data.created_at,
            updated_at: data.updated_at,
          };
          sendSuccess(res, item, 'Resume retrieved successfully');
          return;
        }
      }

      const item = localResumes.find(
        (r) => r.id === id && r.status === 'published' && r.is_visible && !r.is_archived
      );

      if (!item) {
        sendError(res, 'Resume not found or not published', 'RESUME_NOT_FOUND', 404);
        return;
      }

      sendSuccess(res, item, 'Resume retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch resume', 'FETCH_RESUME_ERROR', 500);
    }
  },

  // Public & Tracked: Download resume
  downloadResume: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      let target: ResumeRecord | undefined;

      if (isNeonPgActive()) {
        const pgRes = await queryPg(`SELECT * FROM public.resume_versions WHERE id::text = $1 LIMIT 1`, [id]);
        if (pgRes && pgRes.rows.length > 0) {
          target = mapPgResumeRow(pgRes.rows[0]);
          await queryPg(
            `UPDATE public.resume_versions SET download_count = COALESCE(download_count, 0) + 1 WHERE id::text = $1`,
            [id]
          );
          await queryPg(
            `INSERT INTO public.resume_download_logs (resume_id, visitor_ip, user_agent) VALUES ($1, $2, $3)`,
            [id, req.ip || '127.0.0.1', req.headers['user-agent'] || 'unknown']
          );
        }
      }

      const supabase = !target ? getSupabaseClient() : null;

      if (supabase) {
        const { data } = await supabase
          .from('resume_versions')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (data) {
          target = {
            id: data.id,
            title: data.title || data.version_name,
            description: data.description,
            category: data.category,
            file_url: data.file_url,
            file_name: data.file_name || 'Naga_Seshu_Kumar_Resume.pdf',
            file_size_bytes: Number(data.file_size_bytes) || 245760,
            mime_type: data.mime_type || 'application/pdf',
            version_label: data.version_label || data.version_name,
            version_number: data.version_number,
            is_default: Boolean(data.is_default || data.is_active),
            is_visible: Boolean(data.is_visible),
            is_draft: Boolean(data.is_draft),
            is_archived: Boolean(data.is_archived),
            status: data.status,
            display_order: data.display_order ?? 0,
            download_count: (Number(data.download_count) || 0) + 1,
            notes: data.notes,
            uploaded_at: data.uploaded_at,
            created_at: data.created_at,
            updated_at: data.updated_at,
          };

          // Increment count in Supabase
          await supabase
            .from('resume_versions')
            .update({ download_count: target.download_count })
            .eq('id', id);

          // Log download anonymously
          await supabase.from('resume_download_logs').insert({
            resume_id: id,
            visitor_ip: req.ip || '127.0.0.1',
            user_agent: req.headers['user-agent'] || 'unknown',
          });
        }
      }

      if (!target) {
        target = localResumes.find((r) => r.id === id);
      }

      if (!target) {
        sendError(res, 'Resume document not found', 'NOT_FOUND', 404);
        return;
      }

      // Check access permission (must be published unless authenticated)
      if (target.status !== 'published' || !target.is_visible || target.is_archived) {
        // If not published, check if admin request
        const isAdmin = Boolean((req as any).user);
        if (!isAdmin) {
          sendError(res, 'This resume version is private or currently in draft', 'FORBIDDEN', 403);
          return;
        }
      }

      // Increment local count
      target.download_count += 1;

      // Sanitize filename for Content-Disposition
      const safeFilename =
        target.file_name?.replace(/[^a-zA-Z0-9._-]/g, '_') ||
        `Naga_Seshu_Kumar_${target.category.replace(/[^a-zA-Z0-9]/g, '_')}_Resume.pdf`;

      res.setHeader('Content-Type', target.mime_type || 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

      // If file_url is an external URL (e.g. Supabase storage public URL or HTTP)
      if (target.file_url.startsWith('http://') || target.file_url.startsWith('https://')) {
        res.redirect(302, target.file_url);
        return;
      }

      // If file_url is a base64 Data URI
      if (target.file_url.startsWith('data:application/pdf;base64,')) {
        const base64Data = target.file_url.replace(/^data:application\/pdf;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        res.send(buffer);
        return;
      }

      // Resolve static PDF path safely from backend/assets or frontend/public/assets
      const candidatePaths = [
        path.resolve(__dirname, '../../assets/resume.pdf'),
        path.resolve(process.cwd(), 'assets/resume.pdf'),
        path.resolve(process.cwd(), 'backend/assets/resume.pdf'),
        path.resolve(process.cwd(), 'frontend/public', target.file_url.replace(/^\/+/, '')),
        path.resolve(process.cwd(), '../frontend/public', target.file_url.replace(/^\/+/, '')),
      ];
      const existingPdfPath = candidatePaths.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
      if (existingPdfPath) {
        const pdfBytes = fs.readFileSync(existingPdfPath);
        res.send(pdfBytes);
        return;
      }

      sendError(res, 'No uploaded PDF binary found for this resume.', 'RESUME_FILE_MISSING', 404);
    } catch (err: any) {
      sendError(res, err.message || 'Download error', 'DOWNLOAD_ERROR', 500);
    }
  },

  // Admin: Get all resumes (drafts, archived, published) with statistics
  getAllResumesAdmin: async (_req: Request, res: Response): Promise<void> => {
    try {
      let list: ResumeRecord[] = [];

      const pgRes = await queryPg(`SELECT * FROM public.resume_versions ORDER BY display_order ASC, created_at DESC`);
      if (pgRes && pgRes.rows.length > 0) {
        list = pgRes.rows.map((item: any) => ({
          id: item.id,
          title: item.title || item.version_name || 'Resume Document',
          description: item.description || '',
          category: item.category || 'Full-Stack Developer',
          file_url: item.file_url,
          file_path: item.file_path,
          file_name: item.file_name || 'resume.pdf',
          file_size_bytes: Number(item.file_size_bytes) || 0,
          mime_type: item.mime_type || 'application/pdf',
          version_label: item.version_label || item.version_name || 'v1.0',
          version_number: item.version_number,
          is_default: Boolean(item.is_default || item.is_active),
          is_visible: Boolean(item.is_visible),
          is_draft: Boolean(item.is_draft),
          is_archived: Boolean(item.is_archived),
          status: item.status || 'published',
          display_order: item.display_order ?? 0,
          download_count: Number(item.download_count) || 0,
          notes: item.notes || item.change_notes,
          uploaded_at: item.uploaded_at || item.created_at,
          created_at: item.created_at,
          updated_at: item.updated_at,
        }));
      }

      if (list.length === 0) {
        list = [...localResumes];
      }

      list.sort((a, b) => a.display_order - b.display_order);

      const stats = {
        total: list.length,
        published: list.filter((r) => r.status === 'published' && !r.is_archived).length,
        draft: list.filter((r) => r.status === 'draft' || r.is_draft).length,
        archived: list.filter((r) => r.status === 'archived' || r.is_archived).length,
        totalDownloads: list.reduce((sum, r) => sum + (r.download_count || 0), 0),
        defaultResumeTitle: list.find((r) => r.is_default)?.title || 'None selected',
        defaultResumeId: list.find((r) => r.is_default)?.id || null,
      };

      sendSuccess(res, { resumes: list, stats }, 'Admin resumes retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch admin resumes', 'ADMIN_RESUMES_ERROR', 500);
    }
  },

  // Admin: Get single resume by ID
  getResumeByIdAdmin: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const supabase = getSupabaseAdminClient();

      if (supabase) {
        const { data, error } = await supabase
          .from('resume_versions')
          .select('*')
          .eq('id', id)
          .maybeSingle();

        if (!error && data) {
          const item: ResumeRecord = {
            id: data.id,
            title: data.title || data.version_name,
            description: data.description || '',
            category: data.category || 'Full-Stack Developer',
            file_url: data.file_url,
            file_path: data.file_path,
            file_name: data.file_name || 'resume.pdf',
            file_size_bytes: Number(data.file_size_bytes) || 0,
            mime_type: data.mime_type || 'application/pdf',
            version_label: data.version_label || data.version_name,
            version_number: data.version_number,
            is_default: Boolean(data.is_default || data.is_active),
            is_visible: Boolean(data.is_visible),
            is_draft: Boolean(data.is_draft),
            is_archived: Boolean(data.is_archived),
            status: data.status || 'published',
            display_order: data.display_order ?? 0,
            download_count: Number(data.download_count) || 0,
            notes: data.notes || data.change_notes,
            uploaded_at: data.uploaded_at || data.created_at,
            created_at: data.created_at,
            updated_at: data.updated_at,
          };
          sendSuccess(res, item, 'Resume detail retrieved');
          return;
        }
      }

      const item = localResumes.find((r) => r.id === id);
      if (!item) {
        sendError(res, 'Resume record not found', 'NOT_FOUND', 404);
        return;
      }

      sendSuccess(res, item, 'Resume detail retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Error fetching resume', 'GET_RESUME_ERROR', 500);
    }
  },

  // Admin: Create new resume
  createResume: async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        title,
        description,
        category,
        file_url,
        file_path,
        file_name,
        file_size_bytes,
        mime_type,
        version_label,
        version_number,
        is_default,
        is_visible,
        is_draft,
        status,
        notes,
      } = req.body;

      if (!title || !title.trim()) {
        sendError(res, 'Resume title is required', 'VALIDATION_ERROR', 400);
        return;
      }

      if (!file_url || !file_url.trim()) {
        sendError(res, 'A valid PDF file is required to create a resume record', 'FILE_REQUIRED', 400);
        return;
      }

      const id = `resume-${Date.now()}`;
      const now = new Date().toISOString();
      const shouldBeDefault = Boolean(is_default);

      // If set as default, clear other defaults in local memory
      if (shouldBeDefault) {
        localResumes.forEach((r) => {
          r.is_default = false;
        });
      }

      const newRecord: ResumeRecord = {
        id,
        title: title.trim(),
        description: description?.trim() || '',
        category: category?.trim() || 'Full-Stack Developer',
        file_url: file_url.trim(),
        file_path: file_path?.trim(),
        file_name: file_name?.trim() || 'resume.pdf',
        file_size_bytes: Number(file_size_bytes) || 204800,
        mime_type: mime_type?.trim() || 'application/pdf',
        version_label: version_label?.trim() || 'v1.0',
        version_number: version_number?.trim() || '1.0',
        is_default: shouldBeDefault,
        is_visible: is_visible !== undefined ? Boolean(is_visible) : true,
        is_draft: is_draft !== undefined ? Boolean(is_draft) : status === 'draft',
        is_archived: status === 'archived',
        status: status || (is_draft ? 'draft' : 'published'),
        display_order: localResumes.length + 1,
        download_count: 0,
        notes: notes?.trim() || '',
        uploaded_at: now,
        created_at: now,
        updated_at: now,
      };

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        if (shouldBeDefault) {
          await supabase.from('resume_versions').update({ is_default: false, is_active: false }).neq('id', id);
        }

        const { data, error } = await supabase
          .from('resume_versions')
          .insert({
            title: newRecord.title,
            version_name: newRecord.version_label,
            description: newRecord.description,
            category: newRecord.category,
            file_url: newRecord.file_url,
            file_path: newRecord.file_path,
            file_name: newRecord.file_name,
            file_size_bytes: newRecord.file_size_bytes,
            mime_type: newRecord.mime_type,
            version_label: newRecord.version_label,
            version_number: newRecord.version_number,
            is_default: newRecord.is_default,
            is_active: newRecord.is_default,
            is_visible: newRecord.is_visible,
            is_draft: newRecord.is_draft,
            is_archived: newRecord.is_archived,
            status: newRecord.status,
            display_order: newRecord.display_order,
            download_count: 0,
            notes: newRecord.notes,
            change_notes: newRecord.notes,
          })
          .select()
          .single();

        if (!error && data) {
          newRecord.id = data.id;
        }
      }

      if (isNeonPgActive()) {
        if (shouldBeDefault) {
          await queryPg(`UPDATE public.resume_versions SET is_default = false, is_active = false`);
        }
        const pgIns = await queryPg(
          `INSERT INTO public.resume_versions
             (profile_id, version_name, title, description, category, file_url, file_path, file_name,
              file_size_bytes, mime_type, version_label, version_number, is_default, is_active,
              is_visible, is_draft, is_archived, status, display_order, download_count, notes, change_notes)
           VALUES
             ('00000000-0000-0000-0000-000000000001', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $12, $13, $14, $15, $16, $17, 0, $18, $18)
           RETURNING *`,
          [
            newRecord.version_label,
            newRecord.title,
            newRecord.description,
            newRecord.category,
            newRecord.file_url,
            newRecord.file_path || null,
            newRecord.file_name,
            newRecord.file_size_bytes,
            newRecord.mime_type,
            newRecord.version_label,
            newRecord.version_number,
            newRecord.is_default,
            newRecord.is_visible,
            newRecord.is_draft,
            newRecord.is_archived,
            newRecord.status,
            newRecord.display_order,
            newRecord.notes,
          ]
        );
        if (pgIns && pgIns.rows.length > 0) {
          newRecord.id = pgIns.rows[0].id;
        }
      }

      localResumes.push(newRecord);

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'RESUME_CREATED',
        resourceType: 'resume',
        resourceId: newRecord.id,
        ipAddress: req.ip || '127.0.0.1',
        details: { title: newRecord.title, category: newRecord.category, isDefault: newRecord.is_default },
      });

      sendSuccess(res, newRecord, 'Resume created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create resume', 'CREATE_RESUME_ERROR', 500);
    }
  },

  // Admin: Update resume
  updateResume: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const index = localResumes.findIndex((r) => r.id === id);
      const now = new Date().toISOString();

      const existing = index !== -1 ? localResumes[index] : null;
      const shouldBeDefault = req.body.is_default !== undefined ? Boolean(req.body.is_default) : existing?.is_default;

      if (shouldBeDefault) {
        localResumes.forEach((r) => {
          if (r.id !== id) r.is_default = false;
        });
      }

      const updatedFields: Partial<ResumeRecord> = {
        title: req.body.title !== undefined ? req.body.title.trim() : existing?.title,
        description: req.body.description !== undefined ? req.body.description.trim() : existing?.description,
        category: req.body.category !== undefined ? req.body.category.trim() : existing?.category,
        file_url: req.body.file_url !== undefined ? req.body.file_url.trim() : existing?.file_url,
        file_path: req.body.file_path !== undefined ? req.body.file_path?.trim() : existing?.file_path,
        file_name: req.body.file_name !== undefined ? req.body.file_name?.trim() : existing?.file_name,
        file_size_bytes: req.body.file_size_bytes !== undefined ? Number(req.body.file_size_bytes) : existing?.file_size_bytes,
        mime_type: req.body.mime_type !== undefined ? req.body.mime_type : existing?.mime_type,
        version_label: req.body.version_label !== undefined ? req.body.version_label.trim() : existing?.version_label,
        version_number: req.body.version_number !== undefined ? req.body.version_number?.trim() : existing?.version_number,
        is_default: shouldBeDefault,
        is_visible: req.body.is_visible !== undefined ? Boolean(req.body.is_visible) : existing?.is_visible,
        is_draft: req.body.is_draft !== undefined ? Boolean(req.body.is_draft) : existing?.is_draft,
        is_archived: req.body.status === 'archived' || (req.body.is_archived !== undefined ? Boolean(req.body.is_archived) : existing?.is_archived),
        status: req.body.status || (req.body.is_draft ? 'draft' : existing?.status || 'published'),
        display_order: req.body.display_order !== undefined ? Number(req.body.display_order) : existing?.display_order,
        notes: req.body.notes !== undefined ? req.body.notes.trim() : existing?.notes,
        updated_at: now,
      };

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        if (shouldBeDefault) {
          await supabase.from('resume_versions').update({ is_default: false, is_active: false }).neq('id', id);
        }

        await supabase
          .from('resume_versions')
          .update({
            title: updatedFields.title,
            version_name: updatedFields.version_label,
            description: updatedFields.description,
            category: updatedFields.category,
            file_url: updatedFields.file_url,
            file_path: updatedFields.file_path,
            file_name: updatedFields.file_name,
            file_size_bytes: updatedFields.file_size_bytes,
            mime_type: updatedFields.mime_type,
            version_label: updatedFields.version_label,
            version_number: updatedFields.version_number,
            is_default: updatedFields.is_default,
            is_active: updatedFields.is_default,
            is_visible: updatedFields.is_visible,
            is_draft: updatedFields.is_draft,
            is_archived: updatedFields.is_archived,
            status: updatedFields.status,
            display_order: updatedFields.display_order,
            notes: updatedFields.notes,
            change_notes: updatedFields.notes,
            updated_at: now,
          })
          .eq('id', id);
      }

      if (isNeonPgActive()) {
        if (shouldBeDefault) {
          await queryPg(`UPDATE public.resume_versions SET is_default = false, is_active = false WHERE id::text <> $1`, [id]);
        }
        await queryPg(
          `UPDATE public.resume_versions SET
             title = COALESCE($2, title),
             version_name = COALESCE($3, version_name),
             description = COALESCE($4, description),
             category = COALESCE($5, category),
             file_url = COALESCE($6, file_url),
             file_name = COALESCE($7, file_name),
             file_size_bytes = COALESCE($8, file_size_bytes),
             version_label = COALESCE($3, version_label),
             is_default = COALESCE($9, is_default),
             is_active = COALESCE($9, is_active),
             is_visible = COALESCE($10, is_visible),
             is_draft = COALESCE($11, is_draft),
             is_archived = COALESCE($12, is_archived),
             status = COALESCE($13, status),
             notes = COALESCE($14, notes),
             updated_at = NOW()
           WHERE id::text = $1`,
          [
            id,
            updatedFields.title || null,
            updatedFields.version_label || null,
            updatedFields.description || null,
            updatedFields.category || null,
            updatedFields.file_url || null,
            updatedFields.file_name || null,
            updatedFields.file_size_bytes ?? null,
            updatedFields.is_default ?? null,
            updatedFields.is_visible ?? null,
            updatedFields.is_draft ?? null,
            updatedFields.is_archived ?? null,
            updatedFields.status || null,
            updatedFields.notes || null,
          ]
        );
      }

      if (index !== -1) {
        localResumes[index] = { ...localResumes[index], ...updatedFields };
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'RESUME_UPDATED',
        resourceType: 'resume',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id, changes: Object.keys(req.body) },
      });

      sendSuccess(res, index !== -1 ? localResumes[index] : { id, ...updatedFields }, 'Resume updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update resume', 'UPDATE_RESUME_ERROR', 500);
    }
  },

  // Admin: Delete resume
  deleteResume: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const index = localResumes.findIndex((r) => r.id === id);

      if (index === -1) {
        sendError(res, 'Resume record not found', 'NOT_FOUND', 404);
        return;
      }

      const deleted = localResumes[index];
      localResumes.splice(index, 1);

      // If the deleted resume was default, assign default to another published resume if one exists
      if (deleted.is_default && localResumes.length > 0) {
        const nextDefault = localResumes.find((r) => r.status === 'published' && r.is_visible) || localResumes[0];
        if (nextDefault) {
          nextDefault.is_default = true;
        }
      }

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        await supabase.from('resume_versions').delete().eq('id', id);
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'RESUME_DELETED',
        resourceType: 'resume',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { title: deleted.title, category: deleted.category },
      });

      sendSuccess(res, { deletedId: id }, 'Resume deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete resume', 'DELETE_RESUME_ERROR', 500);
    }
  },

  // Admin: Upload PDF resume file
  uploadPdf: async (req: Request, res: Response): Promise<void> => {
    try {
      const { fileName, fileData, mimeType } = req.body;

      if (!fileData) {
        sendError(res, 'No file payload provided', 'FILE_REQUIRED', 400);
        return;
      }

      const effectiveMime = mimeType || 'application/pdf';
      if (!effectiveMime.includes('pdf')) {
        sendError(res, 'Only PDF resumes are supported', 'INVALID_FILE_TYPE', 400);
        return;
      }

      // Check max file size (15MB limit)
      const approxBytes = Math.round((fileData.length * 3) / 4);
      const MAX_BYTES = 15 * 1024 * 1024; // 15MB
      if (approxBytes > MAX_BYTES) {
        sendError(res, 'Resume PDF exceeds maximum size limit of 15MB', 'FILE_TOO_LARGE', 400);
        return;
      }

      const cleanFileName = (fileName || 'resume.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
      const destinationKey = `resumes/${Date.now()}-${cleanFileName}`;
      let publicUrl = fileData; // Fallback to Data URI

      const client = getSupabaseAdminClient();
      if (client) {
        try {
          const buffer = Buffer.from(fileData.replace(/^data:[^;]+;base64,/, ''), 'base64');
          const { error: uploadError } = await client.storage
            .from('portfolio-documents')
            .upload(destinationKey, buffer, {
              contentType: effectiveMime,
              upsert: true,
            });

          if (!uploadError) {
            const { data: publicData } = client.storage
              .from('portfolio-documents')
              .getPublicUrl(destinationKey);
            if (publicData?.publicUrl) {
              publicUrl = publicData.publicUrl;
            }
          }
        } catch {
          // Fall back to Data URI if storage bucket is unreachable
        }
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'RESUME_FILE_UPLOADED',
        resourceType: 'storage',
        ipAddress: req.ip || '127.0.0.1',
        details: { fileName: cleanFileName, mimeType: effectiveMime, sizeBytes: approxBytes },
      });

      sendSuccess(
        res,
        {
          fileUrl: publicUrl,
          filePath: destinationKey,
          fileName: cleanFileName,
          fileSizeBytes: approxBytes,
          mimeType: effectiveMime,
        },
        'Resume PDF uploaded successfully',
        201
      );
    } catch (err: any) {
      sendError(res, err.message || 'Resume upload failed', 'UPLOAD_ERROR', 500);
    }
  },

  // Admin: Replace PDF on existing resume
  replacePdf: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { fileUrl, filePath, fileName, fileSizeBytes, mimeType } = req.body;

      if (!fileUrl) {
        sendError(res, 'New file URL or payload is required', 'FILE_REQUIRED', 400);
        return;
      }

      const target = localResumes.find((r) => r.id === id);
      const now = new Date().toISOString();

      if (target) {
        target.file_url = fileUrl;
        if (filePath) target.file_path = filePath;
        if (fileName) target.file_name = fileName;
        if (fileSizeBytes) target.file_size_bytes = Number(fileSizeBytes);
        if (mimeType) target.mime_type = mimeType;
        target.updated_at = now;
      }

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        await supabase
          .from('resume_versions')
          .update({
            file_url: fileUrl,
            file_path: filePath,
            file_name: fileName,
            file_size_bytes: fileSizeBytes,
            mime_type: mimeType || 'application/pdf',
            updated_at: now,
          })
          .eq('id', id);
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'RESUME_FILE_REPLACED',
        resourceType: 'resume',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id, fileName },
      });

      sendSuccess(res, target, 'Resume PDF file replaced successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to replace resume file', 'REPLACE_FILE_ERROR', 500);
    }
  },

  // Admin: Set resume as default
  setDefaultResume: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      let target: ResumeRecord | undefined = localResumes.find((r) => r.id === id);

      if (isNeonPgActive()) {
        const pgTarget = await queryPg(`SELECT * FROM public.resume_versions WHERE id::text = $1 LIMIT 1`, [id]);
        if (pgTarget && pgTarget.rows.length > 0) {
          await queryPg(`UPDATE public.resume_versions SET is_default = false, is_active = false`);
          const pgUpd = await queryPg(
            `UPDATE public.resume_versions
             SET is_default = true, is_active = true, status = 'published', is_visible = true, is_draft = false, updated_at = NOW()
             WHERE id::text = $1
             RETURNING *`,
            [id]
          );
          if (pgUpd && pgUpd.rows.length > 0) {
            target = mapPgResumeRow(pgUpd.rows[0]);
          }
        }
      }

      if (!target) {
        sendError(res, 'Resume record not found', 'NOT_FOUND', 404);
        return;
      }

      localResumes.forEach((r) => {
        r.is_default = r.id === id;
      });

      target.status = 'published';
      target.is_visible = true;
      target.is_draft = false;

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        await supabase.from('resume_versions').update({ is_default: false, is_active: false }).neq('id', id);
        await supabase
          .from('resume_versions')
          .update({
            is_default: true,
            is_active: true,
            status: 'published',
            is_visible: true,
            is_draft: false,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id);
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'RESUME_SET_DEFAULT',
        resourceType: 'resume',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id, title: target.title },
      });

      sendSuccess(res, target, `Resume "${target.title}" set as primary default`);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to set default resume', 'SET_DEFAULT_ERROR', 500);
    }
  },

  // Admin: Publish / Unpublish resume
  togglePublish: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { publish } = req.body; // boolean
      const shouldPublish = Boolean(publish);

      const target = localResumes.find((r) => r.id === id);
      if (!target) {
        sendError(res, 'Resume record not found', 'NOT_FOUND', 404);
        return;
      }

      target.status = shouldPublish ? 'published' : 'draft';
      target.is_draft = !shouldPublish;
      target.updated_at = new Date().toISOString();

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        await supabase
          .from('resume_versions')
          .update({
            status: target.status,
            is_draft: target.is_draft,
            updated_at: target.updated_at,
          })
          .eq('id', id);
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: shouldPublish ? 'RESUME_PUBLISHED' : 'RESUME_UNPUBLISHED',
        resourceType: 'resume',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id, status: target.status },
      });

      sendSuccess(res, target, `Resume status updated to ${target.status}`);
    } catch (err: any) {
      sendError(res, err.message || 'Status update failed', 'STATUS_ERROR', 500);
    }
  },

  // Admin: Reorder resumes
  reorderResumes: async (req: Request, res: Response): Promise<void> => {
    try {
      const { ids } = req.body;
      if (!Array.isArray(ids)) {
        sendError(res, 'IDs must be an array of string identifiers', 'INVALID_INPUT', 400);
        return;
      }

      ids.forEach((id: string, index: number) => {
        const item = localResumes.find((r) => r.id === id);
        if (item) {
          item.display_order = index + 1;
        }
      });

      localResumes.sort((a, b) => a.display_order - b.display_order);

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        for (let i = 0; i < ids.length; i++) {
          await supabase.from('resume_versions').update({ display_order: i + 1 }).eq('id', ids[i]);
        }
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'RESUMES_REORDERED',
        resourceType: 'resume',
        ipAddress: req.ip || '127.0.0.1',
        details: { orderCount: ids.length },
      });

      sendSuccess(res, localResumes, 'Resumes reordered successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to reorder resumes', 'REORDER_ERROR', 500);
    }
  },

  // Admin: Restore baseline default resumes
  restoreDefaults: async (req: Request, res: Response): Promise<void> => {
    try {
      localResumes = JSON.parse(JSON.stringify(DEFAULT_RESUMES));

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'RESUMES_RESTORED_DEFAULTS',
        resourceType: 'resume',
        ipAddress: req.ip || '127.0.0.1',
        details: { count: localResumes.length },
      });

      sendSuccess(res, localResumes, 'Baseline resumes restored successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore defaults', 'RESTORE_ERROR', 500);
    }
  },

  // Admin: Generate secure preview URL / metadata
  previewResume: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const target = localResumes.find((r) => r.id === id);

      if (!target) {
        sendError(res, 'Resume record not found', 'NOT_FOUND', 404);
        return;
      }

      sendSuccess(
        res,
        {
          id: target.id,
          title: target.title,
          fileUrl: target.file_url,
          fileName: target.file_name,
          mimeType: target.mime_type,
          versionLabel: target.version_label,
          status: target.status,
          isDefault: target.is_default,
        },
        'Resume preview access granted'
      );
    } catch (err: any) {
      sendError(res, err.message || 'Failed to generate preview', 'PREVIEW_ERROR', 500);
    }
  },
};

export default resumeController;

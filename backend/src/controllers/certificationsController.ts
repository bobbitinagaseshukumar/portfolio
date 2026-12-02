import { Request, Response } from 'express';
import { Pool } from 'pg';
import { sendSuccess, sendError } from '../utils/response';
import { getPgPool } from '../database/client';
import { env } from '../config/env';

function getActivePgPool(): Pool | null {
  if (env.NODE_ENV === 'test' && !process.env.RUN_PG_TESTS) {
    return null;
  }
  return getPgPool();
}

const isUuid = (v: unknown): v is string =>
  typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export interface CertificateDisplaySettings {
  showOnHomepage: boolean;
  showInSection: boolean;
  showImage: boolean;
  showPdf: boolean;
  showVerification: boolean;
  showDate: boolean;
  showIssuer: boolean;
}

export const DEFAULT_CERT_DISPLAY_SETTINGS: CertificateDisplaySettings = {
  showOnHomepage: true,
  showInSection: true,
  showImage: true,
  showPdf: true,
  showVerification: true,
  showDate: true,
  showIssuer: true,
};

export interface CertificatePdfVersion {
  version: number;
  url: string;
  uploadedAt: string;
  note?: string;
}

export interface CertificationRecord {
  id: string;
  title: string;
  issuer_name: string;
  issuer_logo_url?: string;
  category: string;
  credential_id?: string;
  credential_url?: string;
  certificate_image_url?: string;
  original_image_url?: string;
  certificate_pdf_url?: string;
  pdf_versions?: CertificatePdfVersion[];
  issue_date: string;
  expiration_date?: string | null;
  does_not_expire: boolean;
  description?: string;
  related_skills: string[];
  related_projects: string[];
  related_education: string[];
  related_experience: string[];
  is_featured: boolean;
  is_visible: boolean;
  show_on_homepage: boolean;
  show_in_section: boolean;
  display_settings: CertificateDisplaySettings;
  is_draft: boolean;
  is_archived: boolean;
  status: 'draft' | 'published' | 'archived';
  display_order: number;
  published_at?: string;
  created_at?: string;
  updated_at?: string;
}

const DEFAULT_CERTIFICATIONS: CertificationRecord[] = [
  {
    id: 'cert-1',
    title: 'Python Programming Foundations & Data Structures',
    issuer_name: 'Academic Curriculum & Technical Coursework',
    issuer_logo_url: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=120&q=80',
    category: 'Programming',
    credential_id: 'VLITS-CSM-PY-2024',
    credential_url: 'https://vignanlara.org',
    certificate_image_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
    certificate_pdf_url: '',
    pdf_versions: [],
    issue_date: '2024-03-15',
    expiration_date: null,
    does_not_expire: true,
    description: 'Comprehensive evaluation covering Python syntax, memory management, algorithmic data structures, recursion, and object-oriented paradigms.',
    related_skills: ['Python', 'Data Structures & Algorithms', 'Problem Solving'],
    related_projects: ['Neural Decision & Machine Learning Reasoning Engine'],
    related_education: ['B.Tech in Computer Science and Machine Learning'],
    related_experience: ['Student Technical Community & Developer Club'],
    is_featured: true,
    is_visible: true,
    show_on_homepage: true,
    show_in_section: true,
    display_settings: { ...DEFAULT_CERT_DISPLAY_SETTINGS },
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 1,
    published_at: '2024-03-15T00:00:00Z',
    created_at: '2024-03-15T00:00:00Z',
    updated_at: '2024-11-20T00:00:00Z',
  },
  {
    id: 'cert-2',
    title: 'Modern Web Development & React Architecture',
    issuer_name: 'Full-Stack Practical Specialization',
    issuer_logo_url: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=120&q=80',
    category: 'Web Development',
    credential_id: 'REACT-ARCH-2024-SK',
    credential_url: 'https://github.com/bobbitinagaseshukumar',
    certificate_image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    certificate_pdf_url: '',
    pdf_versions: [],
    issue_date: '2024-06-20',
    expiration_date: null,
    does_not_expire: true,
    description: 'Advanced frontend component architecture, lifecycle hooks, state management, TypeScript integration, and responsive layout engineering.',
    related_skills: ['React', 'TypeScript', 'Tailwind CSS', 'State Management'],
    related_projects: ['Full-Stack Developer CMS & Admin Portal', 'Real-Time 3D Hulk Ground Smash Cinematic Portfolio'],
    related_education: ['B.Tech in Computer Science and Machine Learning'],
    related_experience: ['Technical Lead & Full-Stack Developer'],
    is_featured: true,
    is_visible: true,
    show_on_homepage: true,
    show_in_section: true,
    display_settings: { ...DEFAULT_CERT_DISPLAY_SETTINGS },
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 2,
    published_at: '2024-06-20T00:00:00Z',
    created_at: '2024-06-20T00:00:00Z',
    updated_at: '2024-11-20T00:00:00Z',
  },
  {
    id: 'cert-3',
    title: 'Relational Database Management Systems & SQL Optimization',
    issuer_name: 'Academic Curriculum & Practice',
    issuer_logo_url: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=120&q=80',
    category: 'Database',
    credential_id: 'DBMS-SQL-2024-VIGNAN',
    credential_url: 'https://vignanlara.org',
    certificate_image_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    certificate_pdf_url: '',
    pdf_versions: [],
    issue_date: '2024-05-10',
    expiration_date: null,
    does_not_expire: true,
    description: 'In-depth mastery of relational schema design, third-normal form normalization, indexing strategies, ACID guarantees, and complex query plans.',
    related_skills: ['PostgreSQL', 'SQL Optimization', 'Database Architecture'],
    related_projects: ['Full-Stack Developer CMS & Admin Portal'],
    related_education: ['B.Tech in Computer Science and Machine Learning'],
    related_experience: [],
    is_featured: false,
    is_visible: true,
    show_on_homepage: true,
    show_in_section: true,
    display_settings: { ...DEFAULT_CERT_DISPLAY_SETTINGS },
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 3,
    published_at: '2024-05-10T00:00:00Z',
    created_at: '2024-05-10T00:00:00Z',
    updated_at: '2024-11-20T00:00:00Z',
  },
  {
    id: 'cert-4',
    title: 'Java & Object-Oriented Software Engineering',
    issuer_name: 'Academic Specialization',
    issuer_logo_url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=120&q=80',
    category: 'Software Engineering',
    credential_id: 'JAVA-OOP-2023-CSM',
    credential_url: 'https://vignanlara.org',
    certificate_image_url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
    certificate_pdf_url: '',
    pdf_versions: [],
    issue_date: '2023-12-10',
    expiration_date: null,
    does_not_expire: true,
    description: 'Core Java fundamentals, collections framework, exception handling, polymorphism, multithreading basics, and design patterns.',
    related_skills: ['Java', 'Object-Oriented Programming', 'Software Engineering'],
    related_projects: [],
    related_education: ['B.Tech in Computer Science and Machine Learning'],
    related_experience: [],
    is_featured: false,
    is_visible: true,
    show_on_homepage: true,
    show_in_section: true,
    display_settings: { ...DEFAULT_CERT_DISPLAY_SETTINGS },
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 4,
    published_at: '2023-12-10T00:00:00Z',
    created_at: '2023-12-10T00:00:00Z',
    updated_at: '2024-11-20T00:00:00Z',
  },
];

let localCertifications: CertificationRecord[] = JSON.parse(JSON.stringify(DEFAULT_CERTIFICATIONS));
let pgCertsSeeded = false;

function formatPgCertRow(row: any): CertificationRecord {
  const ds: CertificateDisplaySettings = { ...DEFAULT_CERT_DISPLAY_SETTINGS, ...(row.display_settings || {}) };
  return {
    id: row.id,
    title: row.title,
    issuer_name: row.issuer_name || 'Academic Institution',
    issuer_logo_url: row.issuer_logo_url || '',
    category: row.category || 'Software Engineering',
    credential_id: row.credential_id || '',
    credential_url: row.credential_url || '',
    certificate_image_url: row.certificate_image_url || '',
    original_image_url: row.original_image_url || undefined,
    certificate_pdf_url: row.certificate_pdf_url || '',
    pdf_versions: Array.isArray(row.pdf_versions) ? row.pdf_versions : [],
    issue_date: row.issue_date ? new Date(row.issue_date).toISOString().slice(0, 10) : '',
    expiration_date: row.expiration_date ? new Date(row.expiration_date).toISOString().slice(0, 10) : null,
    does_not_expire: Boolean(row.does_not_expire),
    description: row.description || '',
    related_skills: Array.isArray(row.related_skills) ? row.related_skills : [],
    related_projects: Array.isArray(row.related_projects) ? row.related_projects : [],
    related_education: Array.isArray(row.related_education) ? row.related_education : [],
    related_experience: Array.isArray(row.related_experience) ? row.related_experience : [],
    is_featured: Boolean(row.is_featured),
    is_visible: row.is_visible !== false,
    show_on_homepage: row.show_on_homepage !== false && ds.showOnHomepage !== false,
    show_in_section: row.show_in_section !== false && ds.showInSection !== false,
    display_settings: ds,
    is_draft: Boolean(row.is_draft),
    is_archived: Boolean(row.is_archived),
    status: row.status,
    display_order: Number(row.display_order || 1),
    published_at: row.published_at || undefined,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function ensurePgBaselineCerts(pool: Pool): Promise<void> {
  if (pgCertsSeeded) return;
  pgCertsSeeded = true;
  try {
    const cntRes = await pool.query(`SELECT COUNT(*)::int AS c FROM public.certifications`);
    if (Number(cntRes.rows[0]?.c || 0) === 0) {
      for (const c of DEFAULT_CERTIFICATIONS) {
        await pool.query(
          `INSERT INTO public.certifications (
             title, issuer_name, issuer_logo_url, category, credential_id, credential_url,
             certificate_image_url, certificate_pdf_url, pdf_versions, issue_date, expiration_date,
             does_not_expire, description, related_skills, related_projects, related_education,
             related_experience, is_featured, is_visible, show_on_homepage, show_in_section,
             display_settings, is_draft, is_archived, status, display_order, published_at
           ) VALUES (
             $1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22::jsonb,$23,$24,$25::content_status,$26,$27
           )`,
          [
            c.title,
            c.issuer_name,
            c.issuer_logo_url || '',
            c.category,
            c.credential_id || '',
            c.credential_url || '',
            c.certificate_image_url || '',
            c.certificate_pdf_url || '',
            JSON.stringify(c.pdf_versions || []),
            c.issue_date,
            c.expiration_date || null,
            c.does_not_expire,
            c.description || '',
            c.related_skills,
            c.related_projects,
            c.related_education,
            c.related_experience,
            c.is_featured,
            c.is_visible,
            c.show_on_homepage,
            c.show_in_section,
            JSON.stringify(c.display_settings),
            c.is_draft,
            c.is_archived,
            c.status,
            c.display_order,
            c.published_at || new Date().toISOString(),
          ]
        );
      }
    }
  } catch (err: any) {
    pgCertsSeeded = false;
    console.warn('[Certifications Seed Warning]', err.message);
  }
}

export const certificationsController = {
  getCertifications: async (req: Request, res: Response): Promise<void> => {
    try {
      const { category, search, featured, placement } = req.query;
      const pool = getActivePgPool();

      if (pool) {
        await ensurePgBaselineCerts(pool);
        const resPg = await pool.query(
          `SELECT * FROM public.certifications
           WHERE is_visible = true AND is_archived = false AND is_draft = false AND status = 'published'
           ORDER BY display_order ASC`
        );
        let result = resPg.rows.map(formatPgCertRow);

        if (placement === 'homepage') {
          result = result.filter((c) => c.show_on_homepage !== false);
        } else if (placement === 'section') {
          result = result.filter((c) => c.show_in_section !== false);
        }
        if (featured === 'true') result = result.filter((c) => c.is_featured);
        if (category && category !== 'all') {
          result = result.filter((c) => c.category.toLowerCase() === String(category).toLowerCase());
        }
        if (search) {
          const s = String(search).toLowerCase();
          result = result.filter(
            (c) =>
              c.title.toLowerCase().includes(s) ||
              c.issuer_name.toLowerCase().includes(s) ||
              (c.description && c.description.toLowerCase().includes(s)) ||
              c.related_skills.some((sk) => sk.toLowerCase().includes(s))
          );
        }
        sendSuccess(res, result, 'Certifications retrieved successfully');
        return;
      }

      let result = localCertifications.filter(
        (c) => !c.is_archived && c.is_visible && (c.status === 'published' || !c.is_draft)
      );
      if (placement === 'homepage') result = result.filter((c) => c.show_on_homepage !== false);
      if (placement === 'section') result = result.filter((c) => c.show_in_section !== false);
      if (category && category !== 'all') {
        result = result.filter((c) => c.category.toLowerCase() === String(category).toLowerCase());
      }
      if (featured === 'true') result = result.filter((c) => c.is_featured);
      if (search) {
        const s = String(search).toLowerCase();
        result = result.filter(
          (c) =>
            c.title.toLowerCase().includes(s) ||
            c.issuer_name.toLowerCase().includes(s) ||
            (c.description && c.description.toLowerCase().includes(s)) ||
            c.related_skills.some((sk) => sk.toLowerCase().includes(s))
        );
      }
      result.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, result, 'Certifications retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch certifications', 'FETCH_CERTIFICATIONS_ERROR', 500);
    }
  },

  getCertificationById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool) {
        if (!isUuid(id)) {
          sendError(res, `Certification with ID "${id}" not found`, 'CERTIFICATION_NOT_FOUND', 404);
          return;
        }
        const resPg = await pool.query(`SELECT * FROM public.certifications WHERE id = $1`, [id]);
        if (!resPg.rows[0]) {
          sendError(res, `Certification with ID "${id}" not found`, 'CERTIFICATION_NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, formatPgCertRow(resPg.rows[0]), 'Certification details retrieved successfully');
        return;
      }

      const found = localCertifications.find((c) => c.id === id);
      if (!found) {
        sendError(res, `Certification with ID "${id}" not found`, 'CERTIFICATION_NOT_FOUND', 404);
        return;
      }
      sendSuccess(res, found, 'Certification details retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch certification detail', 'FETCH_CERTIFICATION_ERROR', 500);
    }
  },

  getAllCertificationsAdmin: async (_req: Request, res: Response): Promise<void> => {
    try {
      const pool = getActivePgPool();
      if (pool) {
        await ensurePgBaselineCerts(pool);
        const resPg = await pool.query(`SELECT * FROM public.certifications ORDER BY display_order ASC`);
        sendSuccess(res, resPg.rows.map(formatPgCertRow), 'Admin certifications retrieved successfully');
        return;
      }
      localCertifications.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localCertifications, 'Admin certifications retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch admin certifications', 'FETCH_ADMIN_CERTIFICATIONS_ERROR', 500);
    }
  },

  createCertification: async (req: Request, res: Response): Promise<void> => {
    try {
      const body = req.body;
      if (!body.title || !body.issuer_name) {
        sendError(res, 'Certification title and issuing organization are required fields', 'VALIDATION_ERROR', 400);
        return;
      }

      const doesNotExpire = body.does_not_expire !== undefined ? Boolean(body.does_not_expire) : !body.expiration_date;
      const issueDate = body.issue_date || new Date().toISOString().split('T')[0];
      const displaySettings: CertificateDisplaySettings = {
        ...DEFAULT_CERT_DISPLAY_SETTINGS,
        ...(body.display_settings || {}),
      };
      const pdfVersions: CertificatePdfVersion[] = body.certificate_pdf_url
        ? [{ version: 1, url: body.certificate_pdf_url, uploadedAt: new Date().toISOString(), note: 'Initial upload' }]
        : [];

      const pool = getActivePgPool();
      if (pool) {
        const ordRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS o FROM public.certifications`);
        const displayOrder = typeof body.display_order === 'number' ? body.display_order : Number(ordRes.rows[0]?.o || 1);
        const statusVal = body.status || (body.is_draft ? 'draft' : 'published');
        const isDraft = statusVal === 'draft' ? true : Boolean(body.is_draft);

        const ins = await pool.query(
          `INSERT INTO public.certifications (
             title, issuer_name, issuer_logo_url, category, credential_id, credential_url,
             certificate_image_url, original_image_url, certificate_pdf_url, pdf_versions,
             issue_date, expiration_date, does_not_expire, description, related_skills,
             related_projects, related_education, related_experience, is_featured, is_visible,
             show_on_homepage, show_in_section, display_settings, is_draft, is_archived,
             status, display_order, published_at
           ) VALUES (
             $1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23::jsonb,$24,$25,$26::content_status,$27,$28
           ) RETURNING *`,
          [
            body.title,
            body.issuer_name,
            body.issuer_logo_url || '',
            body.category || 'Software Engineering',
            body.credential_id || '',
            body.credential_url || '',
            body.certificate_image_url || '',
            body.original_image_url || null,
            body.certificate_pdf_url || '',
            JSON.stringify(pdfVersions),
            issueDate,
            doesNotExpire ? null : body.expiration_date || null,
            doesNotExpire,
            body.description || '',
            Array.isArray(body.related_skills) ? body.related_skills : [],
            Array.isArray(body.related_projects) ? body.related_projects : [],
            Array.isArray(body.related_education) ? body.related_education : [],
            Array.isArray(body.related_experience) ? body.related_experience : [],
            Boolean(body.is_featured),
            body.is_visible !== undefined ? Boolean(body.is_visible) : true,
            body.show_on_homepage !== undefined ? Boolean(body.show_on_homepage) : displaySettings.showOnHomepage,
            body.show_in_section !== undefined ? Boolean(body.show_in_section) : displaySettings.showInSection,
            JSON.stringify(displaySettings),
            isDraft,
            Boolean(body.is_archived),
            statusVal,
            displayOrder,
            statusVal === 'published' ? new Date().toISOString() : null,
          ]
        );
        sendSuccess(res, formatPgCertRow(ins.rows[0]), 'Certification created successfully', 201);
        return;
      }

      const newCert: CertificationRecord = {
        id: `cert-${Date.now()}`,
        title: body.title,
        issuer_name: body.issuer_name,
        issuer_logo_url: body.issuer_logo_url || '',
        category: body.category || 'Software Engineering',
        credential_id: body.credential_id || '',
        credential_url: body.credential_url || '',
        certificate_image_url: body.certificate_image_url || '',
        original_image_url: body.original_image_url || undefined,
        certificate_pdf_url: body.certificate_pdf_url || '',
        pdf_versions: pdfVersions,
        issue_date: issueDate,
        expiration_date: doesNotExpire ? null : body.expiration_date || null,
        does_not_expire: doesNotExpire,
        description: body.description || '',
        related_skills: Array.isArray(body.related_skills) ? body.related_skills : [],
        related_projects: Array.isArray(body.related_projects) ? body.related_projects : [],
        related_education: Array.isArray(body.related_education) ? body.related_education : [],
        related_experience: Array.isArray(body.related_experience) ? body.related_experience : [],
        is_featured: Boolean(body.is_featured),
        is_visible: body.is_visible !== undefined ? Boolean(body.is_visible) : true,
        show_on_homepage: body.show_on_homepage !== undefined ? Boolean(body.show_on_homepage) : true,
        show_in_section: body.show_in_section !== undefined ? Boolean(body.show_in_section) : true,
        display_settings: displaySettings,
        is_draft: body.is_draft !== undefined ? Boolean(body.is_draft) : false,
        is_archived: Boolean(body.is_archived),
        status: body.status || (body.is_draft ? 'draft' : 'published'),
        display_order: typeof body.display_order === 'number' ? body.display_order : localCertifications.length + 1,
        published_at: body.status === 'published' ? new Date().toISOString() : undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      localCertifications.push(newCert);
      sendSuccess(res, newCert, 'Certification created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create certification', 'CREATE_CERTIFICATION_ERROR', 500);
    }
  },

  updateCertification: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const body = req.body;
      const pool = getActivePgPool();

      if (pool) {
        if (!isUuid(id)) {
          sendError(res, `Certification with ID ${id} not found`, 'CERTIFICATION_NOT_FOUND', 404);
          return;
        }
        const exRes = await pool.query(`SELECT * FROM public.certifications WHERE id = $1`, [id]);
        if (!exRes.rows[0]) {
          sendError(res, `Certification with ID ${id} not found`, 'CERTIFICATION_NOT_FOUND', 404);
          return;
        }
        const ex = exRes.rows[0];
        const doesNotExpire = body.does_not_expire !== undefined ? Boolean(body.does_not_expire) : ex.does_not_expire;
        const displaySettings: CertificateDisplaySettings = {
          ...DEFAULT_CERT_DISPLAY_SETTINGS,
          ...(ex.display_settings || {}),
          ...(body.display_settings || {}),
        };
        let pdfVersions: CertificatePdfVersion[] = Array.isArray(ex.pdf_versions) ? [...ex.pdf_versions] : [];
        if (body.certificate_pdf_url && body.certificate_pdf_url !== ex.certificate_pdf_url) {
          pdfVersions.unshift({
            version: pdfVersions.length + 1,
            url: body.certificate_pdf_url,
            uploadedAt: new Date().toISOString(),
            note: body.pdf_version_note || 'Updated certificate PDF',
          });
        }
        const statusVal = body.status || ex.status;
        const isDraft =
          body.status === 'published' ? false : body.status === 'draft' ? true : body.is_draft !== undefined ? Boolean(body.is_draft) : ex.is_draft;

        const upd = await pool.query(
          `UPDATE public.certifications SET
             title=$1, issuer_name=$2, issuer_logo_url=$3, category=$4, credential_id=$5, credential_url=$6,
             certificate_image_url=$7, original_image_url=$8, certificate_pdf_url=$9, pdf_versions=$10::jsonb,
             issue_date=$11, expiration_date=$12, does_not_expire=$13, description=$14,
             related_skills=$15, related_projects=$16, related_education=$17, related_experience=$18,
             is_featured=$19, is_visible=$20, show_on_homepage=$21, show_in_section=$22, display_settings=$23::jsonb,
             is_draft=$24, is_archived=$25, status=$26::content_status, display_order=$27,
             published_at = CASE WHEN $26 = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END,
             updated_at = NOW()
           WHERE id = $28 RETURNING *`,
          [
            body.title ?? ex.title,
            body.issuer_name ?? ex.issuer_name,
            body.issuer_logo_url ?? ex.issuer_logo_url,
            body.category ?? ex.category,
            body.credential_id ?? ex.credential_id,
            body.credential_url ?? ex.credential_url,
            body.certificate_image_url ?? ex.certificate_image_url,
            body.original_image_url ?? ex.original_image_url,
            body.certificate_pdf_url ?? ex.certificate_pdf_url,
            JSON.stringify(pdfVersions),
            body.issue_date ?? ex.issue_date,
            doesNotExpire ? null : body.expiration_date !== undefined ? body.expiration_date : ex.expiration_date,
            doesNotExpire,
            body.description ?? ex.description,
            body.related_skills ?? ex.related_skills ?? [],
            body.related_projects ?? ex.related_projects ?? [],
            body.related_education ?? ex.related_education ?? [],
            body.related_experience ?? ex.related_experience ?? [],
            body.is_featured !== undefined ? Boolean(body.is_featured) : ex.is_featured,
            body.is_visible !== undefined ? Boolean(body.is_visible) : ex.is_visible,
            body.show_on_homepage !== undefined ? Boolean(body.show_on_homepage) : displaySettings.showOnHomepage,
            body.show_in_section !== undefined ? Boolean(body.show_in_section) : displaySettings.showInSection,
            JSON.stringify(displaySettings),
            isDraft,
            body.is_archived !== undefined ? Boolean(body.is_archived) : ex.is_archived,
            statusVal,
            body.display_order !== undefined ? Number(body.display_order) : ex.display_order,
            id,
          ]
        );
        sendSuccess(res, formatPgCertRow(upd.rows[0]), 'Certification updated successfully');
        return;
      }

      const index = localCertifications.findIndex((c) => c.id === id);
      if (index === -1) {
        sendError(res, `Certification with ID ${id} not found`, 'CERTIFICATION_NOT_FOUND', 404);
        return;
      }
      const existing = localCertifications[index];
      const doesNotExpire = body.does_not_expire !== undefined ? Boolean(body.does_not_expire) : existing.does_not_expire;
      const pdfVersions = [...(existing.pdf_versions || [])];
      if (body.certificate_pdf_url && body.certificate_pdf_url !== existing.certificate_pdf_url) {
        pdfVersions.unshift({
          version: pdfVersions.length + 1,
          url: body.certificate_pdf_url,
          uploadedAt: new Date().toISOString(),
        });
      }
      const updated: CertificationRecord = {
        ...existing,
        ...body,
        pdf_versions: pdfVersions,
        does_not_expire: doesNotExpire,
        expiration_date: doesNotExpire ? null : body.expiration_date !== undefined ? body.expiration_date : existing.expiration_date,
        updated_at: new Date().toISOString(),
      };
      if (body.status === 'published' && existing.status !== 'published') {
        updated.published_at = new Date().toISOString();
        updated.is_draft = false;
      } else if (body.status === 'draft') {
        updated.is_draft = true;
      }
      localCertifications[index] = updated;
      sendSuccess(res, updated, 'Certification updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update certification', 'UPDATE_CERTIFICATION_ERROR', 500);
    }
  },

  deleteCertification: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool) {
        if (!isUuid(id)) {
          sendError(res, `Certification with ID ${id} not found`, 'CERTIFICATION_NOT_FOUND', 404);
          return;
        }
        const del = await pool.query(`DELETE FROM public.certifications WHERE id = $1 RETURNING *`, [id]);
        if (!del.rows[0]) {
          sendError(res, `Certification with ID ${id} not found`, 'CERTIFICATION_NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, formatPgCertRow(del.rows[0]), 'Certification deleted successfully');
        return;
      }

      const index = localCertifications.findIndex((c) => c.id === id);
      if (index === -1) {
        sendError(res, `Certification with ID ${id} not found`, 'CERTIFICATION_NOT_FOUND', 404);
        return;
      }
      const deleted = localCertifications.splice(index, 1)[0];
      sendSuccess(res, deleted, 'Certification deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete certification', 'DELETE_CERTIFICATION_ERROR', 500);
    }
  },

  reorderCertifications: async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderedIds } = req.body;
      if (!Array.isArray(orderedIds)) {
        sendError(res, 'orderedIds must be an array of certification IDs', 'VALIDATION_ERROR', 400);
        return;
      }
      const pool = getActivePgPool();
      if (pool) {
        for (let i = 0; i < orderedIds.length; i++) {
          if (isUuid(orderedIds[i])) {
            await pool.query(`UPDATE public.certifications SET display_order = $1 WHERE id = $2`, [i + 1, orderedIds[i]]);
          }
        }
        const resPg = await pool.query(`SELECT * FROM public.certifications ORDER BY display_order ASC`);
        sendSuccess(res, resPg.rows.map(formatPgCertRow), 'Certifications reordered successfully');
        return;
      }

      orderedIds.forEach((id: string, index: number) => {
        const item = localCertifications.find((c) => c.id === id);
        if (item) item.display_order = index + 1;
      });
      localCertifications.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localCertifications, 'Certifications reordered successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to reorder certifications', 'REORDER_CERTIFICATIONS_ERROR', 500);
    }
  },

  restoreDefaults: async (_req: Request, res: Response): Promise<void> => {
    try {
      localCertifications = JSON.parse(JSON.stringify(DEFAULT_CERTIFICATIONS));
      const pool = getActivePgPool();
      if (pool) {
        pgCertsSeeded = false;
        await ensurePgBaselineCerts(pool);
        const resPg = await pool.query(`SELECT * FROM public.certifications ORDER BY display_order ASC`);
        sendSuccess(res, resPg.rows.map(formatPgCertRow), 'Default baseline certifications restored successfully');
        return;
      }
      sendSuccess(res, localCertifications, 'Default baseline certifications restored successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore default certifications', 'RESTORE_ERROR', 500);
    }
  },
};

export default certificationsController;

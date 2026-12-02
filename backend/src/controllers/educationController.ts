import crypto from 'crypto';
import { Request, Response } from 'express';
import { Pool } from 'pg';
import { sendSuccess, sendError } from '../utils/response';
import { getPgPool } from '../database/client';
import { env } from '../config/env';
import { auditService } from '../auth/auditService';

function getActivePgPool(): Pool | null {
  if (env.NODE_ENV === 'test' && !process.env.RUN_PG_TESTS) {
    return null;
  }
  return getPgPool();
}

const isUuid = (v: unknown): v is string =>
  typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export interface EducationAchievement {
  id: string;
  educationId: string;
  title: string;
  description: string;
  category: string;
  dateAwarded?: string;
  documentUrl?: string;
  imageUrl?: string;
  isVisible: boolean;
  createdAt?: string;
}

export interface EducationDocumentVersion {
  version: number;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  note?: string;
}

export interface EducationDocument {
  id: string;
  educationId: string;
  semesterId?: string | null;
  title: string;
  fileUrl: string;
  originalImageUrl?: string;
  fileType: string;
  fileSize: number;
  examType?: string;
  academicYear?: string;
  description?: string;
  isPrivate: boolean;
  isVisible: boolean;
  mimeType: string;
  versions?: EducationDocumentVersion[];
  createdAt?: string;
}

export interface SemesterSubject {
  id: string;
  semesterId: string;
  educationId: string;
  subjectName: string;
  subjectCode?: string;
  internalMarks: number;
  externalMarks: number;
  maxMarks: number;
  obtainedMarks: number;
  credits?: number;
  grade?: string;
  status: string;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AcademicSemester {
  id: string;
  educationId: string;
  semesterNumber: number;
  title: string;
  academicYear?: string;
  examType: string;
  totalSubjects: number;
  maximumMarks: number;
  obtainedMarks: number;
  percentage: number;
  gpaSgpa: number;
  resultStatus: string;
  examDate?: string;
  notes?: string;
  isVisible: boolean;
  displayOrder: number;
  subjects: SemesterSubject[];
  createdAt?: string;
  updatedAt?: string;
}

export interface EducationMediaItem {
  id: string;
  educationId: string;
  title?: string;
  caption?: string;
  imageUrl: string;
  originalImageUrl?: string;
  isVisible: boolean;
  displayOrder: number;
  createdAt?: string;
}

export interface EducationDisplaySettings {
  showSection: boolean;
  showInstitution: boolean;
  showCgpa: boolean;
  showSemesterMarks: boolean;
  showSubjectMarks: boolean;
  showMarksheets: boolean;
  showCertificates: boolean;
  showImages: boolean;
  showTimeline: boolean;
}

export const DEFAULT_EDUCATION_DISPLAY_SETTINGS: EducationDisplaySettings = {
  showSection: true,
  showInstitution: true,
  showCgpa: true,
  showSemesterMarks: true,
  showSubjectMarks: true,
  showMarksheets: false,
  showCertificates: true,
  showImages: true,
  showTimeline: true,
};

export interface EducationRecord {
  id: string;
  profileId?: string;
  institution: string;
  institutionLogoUrl?: string;
  degree: string;
  fieldOfStudy: string;
  educationLevel: 'undergraduate' | 'high_school' | 'secondary' | 'postgraduate' | 'certification';
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  gradeScore: string;
  gradingSystem: 'CGPA' | 'Percentage' | 'GPA';
  location: string;
  description: string;
  relevantSubjects: string[];
  displayOrder: number;
  isVisible: boolean;
  showOnHomepage: boolean;
  showOnAbout: boolean;
  isPublished: boolean;
  isDraft: boolean;
  isArchived: boolean;
  displaySettings: EducationDisplaySettings;
  achievements: EducationAchievement[];
  documents: EducationDocument[];
  semesters: AcademicSemester[];
  media: EducationMediaItem[];
  createdAt: string;
  updatedAt: string;
}

export function calculateSubjectTotals(input: {
  internalMarks?: number;
  externalMarks?: number;
  maxMarks?: number;
  obtainedMarks?: number;
}): { internalMarks: number; externalMarks: number; maxMarks: number; obtainedMarks: number } {
  const maxMarks = Math.max(1, Number(input.maxMarks ?? 100) || 100);
  const internalMarks = Math.max(0, Number(input.internalMarks ?? 0) || 0);
  const externalMarks = Math.max(0, Number(input.externalMarks ?? 0) || 0);
  const computedSum = internalMarks + externalMarks;
  const obtainedRaw =
    input.obtainedMarks !== undefined && input.obtainedMarks !== null && computedSum === 0
      ? Number(input.obtainedMarks) || 0
      : computedSum > 0
        ? computedSum
        : Number(input.obtainedMarks || 0);
  const obtainedMarks = Math.max(0, Math.min(maxMarks, Math.round(obtainedRaw * 100) / 100));
  return { internalMarks, externalMarks, maxMarks, obtainedMarks };
}

export function calculateSemesterSummaryFromSubjects(
  subjects: SemesterSubject[],
  fallback?: { totalSubjects?: number; maximumMarks?: number; obtainedMarks?: number }
): { totalSubjects: number; maximumMarks: number; obtainedMarks: number; percentage: number } {
  if (!subjects || subjects.length === 0) {
    const maxM = Math.max(0, Number(fallback?.maximumMarks || 0));
    const obtM = Math.max(0, Math.min(maxM || Number.MAX_SAFE_INTEGER, Number(fallback?.obtainedMarks || 0)));
    const pct = maxM > 0 ? Math.round((obtM / maxM) * 10000) / 100 : 0;
    return {
      totalSubjects: Math.max(0, Number(fallback?.totalSubjects || 0)),
      maximumMarks: maxM,
      obtainedMarks: obtM,
      percentage: pct,
    };
  }
  const maximumMarks = subjects.reduce((sum, s) => sum + (Number(s.maxMarks) || 0), 0);
  const obtainedMarks = subjects.reduce((sum, s) => sum + (Number(s.obtainedMarks) || 0), 0);
  const percentage = maximumMarks > 0 ? Math.round((obtainedMarks / maximumMarks) * 10000) / 100 : 0;
  return {
    totalSubjects: subjects.length,
    maximumMarks: Math.round(maximumMarks * 100) / 100,
    obtainedMarks: Math.round(obtainedMarks * 100) / 100,
    percentage,
  };
}

export const DEFAULT_EDUCATION_RECORDS: EducationRecord[] = [
  {
    id: 'edu-vignan-lara-csm',
    institution: 'Vignan Lara Institute of Technology & Science',
    institutionLogoUrl: '',
    degree: 'B.Tech',
    fieldOfStudy: 'Computer Science and Machine Learning (CSM)',
    educationLevel: 'undergraduate',
    startDate: '2025-08-01',
    endDate: '2029-06-30',
    isCurrent: true,
    gradeScore: '9.2',
    gradingSystem: 'CGPA',
    location: 'Vadlamudi, Guntur, Andhra Pradesh, India',
    description:
      'Pursuing foundational studies in Computer Science and Engineering with specialization in Machine Learning, modern web architectures, distributed systems, and real-time 3D simulation.',
    relevantSubjects: [
      'Data Structures & Algorithms',
      'Machine Learning Foundations',
      'Database Management Systems (SQL & Relational Models)',
      'Full-Stack Software Engineering',
      'Object-Oriented Programming (Java & Python)',
      'Discrete Mathematics & Linear Algebra',
    ],
    displayOrder: 1,
    isVisible: true,
    showOnHomepage: true,
    showOnAbout: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    displaySettings: { ...DEFAULT_EDUCATION_DISPLAY_SETTINGS },
    achievements: [
      {
        id: 'ach-vignan-1',
        educationId: 'edu-vignan-lara-csm',
        title: 'Academic Excellence Award — Semester Distinction',
        description: 'Recognized for achieving 9.2 CGPA in foundational core computing and mathematical sciences coursework.',
        category: 'Academic Distinction',
        dateAwarded: '2025-12-15',
        documentUrl: '',
        imageUrl: '',
        isVisible: true,
        createdAt: '2025-12-15T00:00:00.000Z',
      },
      {
        id: 'ach-vignan-2',
        educationId: 'edu-vignan-lara-csm',
        title: 'Smart Systems & AI Hackathon Finalist',
        description: 'Developed prototype intelligent decision agent integrating computer vision and automated reasoning.',
        category: 'Hackathon / Contest',
        dateAwarded: '2026-02-20',
        documentUrl: '',
        imageUrl: '',
        isVisible: true,
        createdAt: '2026-02-20T00:00:00.000Z',
      },
    ],
    documents: [
      {
        id: 'doc-vignan-1',
        educationId: 'edu-vignan-lara-csm',
        title: 'Official Semester Grade Sheet',
        fileUrl: '/documents/academic_transcript_s1.pdf',
        fileType: 'pdf',
        fileSize: 524288,
        examType: 'Regular',
        academicYear: '2025-2026',
        isPrivate: true,
        isVisible: true,
        mimeType: 'application/pdf',
        versions: [],
        createdAt: '2025-12-20T00:00:00.000Z',
      },
    ],
    semesters: [],
    media: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
];

let activeEducationRecords: EducationRecord[] = JSON.parse(JSON.stringify(DEFAULT_EDUCATION_RECORDS));
let pgEducationSeeded = false;

async function ensurePgBaselineEducation(pool: Pool): Promise<void> {
  if (pgEducationSeeded) return;
  pgEducationSeeded = true;
  try {
    const cntRes = await pool.query(`SELECT COUNT(*)::int AS c FROM public.education`);
    if (Number(cntRes.rows[0]?.c || 0) === 0) {
      for (const rec of DEFAULT_EDUCATION_RECORDS) {
        const ins = await pool.query(
          `INSERT INTO public.education (
             institution, institution_logo_url, degree, field_of_study, education_level,
             start_date, end_date, is_current, grade_score, grading_system, location,
             description, relevant_subjects, display_order, is_visible, show_on_homepage,
             show_on_about, is_published, is_draft, is_archived, display_settings
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21::jsonb)
           RETURNING id`,
          [
            rec.institution,
            rec.institutionLogoUrl || '',
            rec.degree,
            rec.fieldOfStudy,
            rec.educationLevel,
            rec.startDate,
            rec.endDate || null,
            rec.isCurrent,
            rec.gradeScore,
            rec.gradingSystem,
            rec.location,
            rec.description,
            rec.relevantSubjects,
            rec.displayOrder,
            rec.isVisible,
            rec.showOnHomepage,
            rec.showOnAbout,
            rec.isPublished,
            rec.isDraft,
            rec.isArchived,
            JSON.stringify(rec.displaySettings),
          ]
        );
        const eduId = ins.rows[0]?.id;
        if (eduId) {
          for (const ach of rec.achievements) {
            await pool.query(
              `INSERT INTO public.education_achievements (education_id, title, description, category, date_awarded, document_url, image_url, is_visible)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
              [eduId, ach.title, ach.description, ach.category, ach.dateAwarded || null, ach.documentUrl || '', ach.imageUrl || '', ach.isVisible]
            );
          }
          for (const doc of rec.documents) {
            await pool.query(
              `INSERT INTO public.education_documents (education_id, title, file_url, file_type, file_size, exam_type, academic_year, is_private, is_visible, mime_type, versions)
               VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb)`,
              [eduId, doc.title, doc.fileUrl, doc.fileType, doc.fileSize, doc.examType || 'Regular', doc.academicYear || '', doc.isPrivate, doc.isVisible, doc.mimeType, JSON.stringify(doc.versions || [])]
            );
          }
        }
      }
    }
  } catch (err: any) {
    pgEducationSeeded = false;
    console.warn('[Education Seed Warning]', err.message);
  }
}

async function hydratePgEducation(pool: Pool, rows: any[], isAdmin: boolean): Promise<EducationRecord[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);

  const [achRes, docRes, semRes, subRes, mediaRes] = await Promise.all([
    pool.query(`SELECT * FROM public.education_achievements WHERE education_id = ANY($1::uuid[]) ORDER BY created_at ASC`, [ids]),
    pool.query(`SELECT * FROM public.education_documents WHERE education_id = ANY($1::uuid[]) ORDER BY created_at DESC`, [ids]),
    pool.query(`SELECT * FROM public.academic_semesters WHERE education_id = ANY($1::uuid[]) ORDER BY display_order ASC, semester_number ASC`, [ids]),
    pool.query(`SELECT * FROM public.semester_subjects WHERE education_id = ANY($1::uuid[]) ORDER BY display_order ASC, subject_name ASC`, [ids]),
    pool.query(`SELECT * FROM public.education_media WHERE education_id = ANY($1::uuid[]) ORDER BY display_order ASC`, [ids]),
  ]);

  return rows.map((r) => {
    const ds: EducationDisplaySettings = { ...DEFAULT_EDUCATION_DISPLAY_SETTINGS, ...(r.display_settings || {}) };
    const allSubs: SemesterSubject[] = subRes.rows
      .filter((s) => s.education_id === r.id)
      .map((s) => ({
        id: s.id,
        semesterId: s.semester_id,
        educationId: s.education_id,
        subjectName: s.subject_name,
        subjectCode: s.subject_code || '',
        internalMarks: Number(s.internal_marks || 0),
        externalMarks: Number(s.external_marks || 0),
        maxMarks: Number(s.max_marks || 100),
        obtainedMarks: Number(s.obtained_marks || 0),
        credits: s.credits !== null ? Number(s.credits) : 0,
        grade: s.grade || '',
        status: s.status || 'Pass',
        displayOrder: Number(s.display_order || 1),
        createdAt: s.created_at,
        updatedAt: s.updated_at,
      }));

    const semesters: AcademicSemester[] = semRes.rows
      .filter((sem) => sem.education_id === r.id && (isAdmin || sem.is_visible))
      .map((sem) => {
        const semSubs = allSubs.filter((s) => s.semesterId === sem.id);
        return {
          id: sem.id,
          educationId: sem.education_id,
          semesterNumber: Number(sem.semester_number || 1),
          title: sem.title,
          academicYear: sem.academic_year || '',
          examType: sem.exam_type || 'Regular',
          totalSubjects: Number(sem.total_subjects || semSubs.length || 0),
          maximumMarks: Number(sem.maximum_marks || 0),
          obtainedMarks: Number(sem.obtained_marks || 0),
          percentage: Number(sem.percentage || 0),
          gpaSgpa: Number(sem.gpa_sgpa || 0),
          resultStatus: sem.result_status || 'Pass',
          examDate: sem.exam_date || '',
          notes: sem.notes || '',
          isVisible: sem.is_visible !== false,
          displayOrder: Number(sem.display_order || 1),
          subjects: isAdmin || ds.showSubjectMarks ? semSubs : [],
          createdAt: sem.created_at,
          updatedAt: sem.updated_at,
        };
      });

    const achievements: EducationAchievement[] = achRes.rows
      .filter((a) => a.education_id === r.id && (isAdmin || a.is_visible))
      .map((a) => ({
        id: a.id,
        educationId: a.education_id,
        title: a.title,
        description: a.description || '',
        category: a.category || 'Academic Distinction',
        dateAwarded: a.date_awarded ? new Date(a.date_awarded).toISOString().slice(0, 10) : undefined,
        documentUrl: a.document_url || '',
        imageUrl: a.image_url || '',
        isVisible: a.is_visible !== false,
        createdAt: a.created_at,
      }));

    const documents: EducationDocument[] = docRes.rows
      .filter((d) => d.education_id === r.id && (isAdmin || (d.is_private === false && d.is_visible !== false && ds.showMarksheets)))
      .map((d) => ({
        id: d.id,
        educationId: d.education_id,
        semesterId: d.semester_id || null,
        title: d.title,
        fileUrl: d.file_url,
        originalImageUrl: d.original_image_url || undefined,
        fileType: d.file_type || 'pdf',
        fileSize: Number(d.file_size || 0),
        examType: d.exam_type || 'Regular',
        academicYear: d.academic_year || '',
        description: d.description || '',
        isPrivate: d.is_private !== false,
        isVisible: d.is_visible !== false,
        mimeType: d.mime_type || 'application/pdf',
        versions: Array.isArray(d.versions) ? d.versions : [],
        createdAt: d.created_at,
      }));

    const media: EducationMediaItem[] = mediaRes.rows
      .filter((m) => m.education_id === r.id && (isAdmin || (m.is_visible !== false && ds.showImages)))
      .map((m) => ({
        id: m.id,
        educationId: m.education_id,
        title: m.title || '',
        caption: m.caption || '',
        imageUrl: m.image_url,
        originalImageUrl: m.original_image_url || undefined,
        isVisible: m.is_visible !== false,
        displayOrder: Number(m.display_order || 1),
        createdAt: m.created_at,
      }));

    return {
      id: r.id,
      profileId: r.profile_id || undefined,
      institution: r.institution,
      institutionLogoUrl: r.institution_logo_url || '',
      degree: r.degree,
      fieldOfStudy: r.field_of_study,
      educationLevel: r.education_level || 'undergraduate',
      startDate: r.start_date ? new Date(r.start_date).toISOString().slice(0, 10) : '',
      endDate: r.end_date ? new Date(r.end_date).toISOString().slice(0, 10) : undefined,
      isCurrent: Boolean(r.is_current),
      gradeScore: r.grade_score || '',
      gradingSystem: r.grading_system || 'CGPA',
      location: r.location || '',
      description: r.description || '',
      relevantSubjects: Array.isArray(r.relevant_subjects) ? r.relevant_subjects : [],
      displayOrder: Number(r.display_order || 1),
      isVisible: r.is_visible !== false,
      showOnHomepage: r.show_on_homepage !== false,
      showOnAbout: r.show_on_about !== false,
      isPublished: Boolean(r.is_published),
      isDraft: Boolean(r.is_draft),
      isArchived: Boolean(r.is_archived),
      displaySettings: ds,
      achievements,
      documents,
      semesters: isAdmin || ds.showSemesterMarks ? semesters : [],
      media,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  });
}

async function recalculateSemesterPg(pool: Pool, semesterId: string): Promise<void> {
  const subsRes = await pool.query(`SELECT * FROM public.semester_subjects WHERE semester_id = $1`, [semesterId]);
  if (subsRes.rows.length === 0) return;
  const formatted: SemesterSubject[] = subsRes.rows.map((s) => ({
    id: s.id,
    semesterId: s.semester_id,
    educationId: s.education_id,
    subjectName: s.subject_name,
    internalMarks: Number(s.internal_marks || 0),
    externalMarks: Number(s.external_marks || 0),
    maxMarks: Number(s.max_marks || 100),
    obtainedMarks: Number(s.obtained_marks || 0),
    status: s.status || 'Pass',
    displayOrder: Number(s.display_order || 1),
  }));
  const summary = calculateSemesterSummaryFromSubjects(formatted);
  await pool.query(
    `UPDATE public.academic_semesters
     SET total_subjects = $1, maximum_marks = $2, obtained_marks = $3, percentage = $4, updated_at = NOW()
     WHERE id = $5`,
    [summary.totalSubjects, summary.maximumMarks, summary.obtainedMarks, summary.percentage, semesterId]
  );
}

export const educationController = {
  getEducation: async (_req: Request, res: Response): Promise<void> => {
    try {
      const pool = getActivePgPool();
      if (pool) {
        await ensurePgBaselineEducation(pool);
        const resPg = await pool.query(
          `SELECT * FROM public.education
           WHERE is_published = true AND is_visible = true AND is_archived = false
           ORDER BY display_order ASC`
        );
        const hydrated = await hydratePgEducation(pool, resPg.rows, false);
        const sanitized = hydrated.map((rec) => ({
          ...rec,
          score: rec.displaySettings.showCgpa ? `${rec.gradingSystem}: ${rec.gradeScore}` : '',
        }));
        sendSuccess(res, sanitized, 'Published academic records retrieved');
        return;
      }

      const publicRecords = activeEducationRecords
        .filter((r) => r.isPublished && r.isVisible && !r.isArchived)
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((r) => ({
          ...r,
          score: `${r.gradingSystem}: ${r.gradeScore}`,
          achievements: r.achievements.filter((a) => a.isVisible),
          documents: r.displaySettings?.showMarksheets
            ? r.documents.filter((d) => !d.isPrivate && d.isVisible)
            : [],
        }));

      sendSuccess(res, publicRecords, 'Published academic records retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve education records', 'FETCH_ERROR', 500);
    }
  },

  getEducationById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool) {
        if (!isUuid(id)) {
          sendError(res, 'Academic record not found or unpublished', 'NOT_FOUND', 404);
          return;
        }
        const resPg = await pool.query(
          `SELECT * FROM public.education WHERE id = $1 AND is_published = true AND is_visible = true AND is_archived = false`,
          [id]
        );
        if (!resPg.rows[0]) {
          sendError(res, 'Academic record not found or unpublished', 'NOT_FOUND', 404);
          return;
        }
        const [hydrated] = await hydratePgEducation(pool, [resPg.rows[0]], false);
        sendSuccess(res, { ...hydrated, score: `${hydrated.gradingSystem}: ${hydrated.gradeScore}` }, 'Academic record retrieved successfully');
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id && r.isPublished && r.isVisible && !r.isArchived);
      if (!record) {
        sendError(res, 'Academic record not found or unpublished', 'NOT_FOUND', 404);
        return;
      }
      sendSuccess(
        res,
        {
          ...record,
          score: `${record.gradingSystem}: ${record.gradeScore}`,
          achievements: record.achievements.filter((a) => a.isVisible),
          documents: [],
        },
        'Academic record retrieved successfully'
      );
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve record', 'FETCH_ERROR', 500);
    }
  },

  getAdminEducation: async (_req: Request, res: Response): Promise<void> => {
    try {
      const pool = getActivePgPool();
      if (pool) {
        await ensurePgBaselineEducation(pool);
        const resPg = await pool.query(`SELECT * FROM public.education ORDER BY display_order ASC`);
        const hydrated = await hydratePgEducation(pool, resPg.rows, true);
        sendSuccess(res, hydrated, 'All administrative education records retrieved');
        return;
      }
      const sorted = [...activeEducationRecords].sort((a, b) => a.displayOrder - b.displayOrder);
      sendSuccess(res, sorted, 'All administrative education records retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve admin records', 'FETCH_ERROR', 500);
    }
  },

  getAdminEducationById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool) {
        if (!isUuid(id)) {
          sendError(res, 'Education record not found', 'NOT_FOUND', 404);
          return;
        }
        const resPg = await pool.query(`SELECT * FROM public.education WHERE id = $1`, [id]);
        if (!resPg.rows[0]) {
          sendError(res, 'Education record not found', 'NOT_FOUND', 404);
          return;
        }
        const [hydrated] = await hydratePgEducation(pool, [resPg.rows[0]], true);
        sendSuccess(res, hydrated, 'Education record retrieved');
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }
      sendSuccess(res, record, 'Education record retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve record', 'FETCH_ERROR', 500);
    }
  },

  createEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        institution,
        degree,
        fieldOfStudy,
        educationLevel = 'undergraduate',
        startDate,
        endDate,
        isCurrent = false,
        gradeScore,
        gradingSystem = 'CGPA',
        location = '',
        description = '',
        relevantSubjects = [],
        institutionLogoUrl = '',
        isPublished = false,
        isDraft = true,
        showOnHomepage = true,
        showOnAbout = true,
        displaySettings = DEFAULT_EDUCATION_DISPLAY_SETTINGS,
      } = req.body;

      if (!institution || !degree || !fieldOfStudy || !startDate) {
        sendError(res, 'Institution, degree, field of study, and start date are required', 'VALIDATION_ERROR', 400);
        return;
      }

      const pool = getActivePgPool();
      if (pool) {
        const ordRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS o FROM public.education`);
        const ins = await pool.query(
          `INSERT INTO public.education (
             institution, institution_logo_url, degree, field_of_study, education_level,
             start_date, end_date, is_current, grade_score, grading_system, location,
             description, relevant_subjects, display_order, is_visible, show_on_homepage,
             show_on_about, is_published, is_draft, is_archived, display_settings
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,true,$15,$16,$17,$18,false,$19::jsonb)
           RETURNING *`,
          [
            institution.trim(),
            institutionLogoUrl.trim(),
            degree.trim(),
            fieldOfStudy.trim(),
            educationLevel,
            startDate,
            isCurrent ? null : endDate || null,
            Boolean(isCurrent),
            gradeScore?.trim() || '0',
            gradingSystem,
            location.trim(),
            description.trim(),
            Array.isArray(relevantSubjects) ? relevantSubjects : [],
            Number(ordRes.rows[0]?.o || 1),
            Boolean(showOnHomepage),
            Boolean(showOnAbout),
            Boolean(isPublished),
            Boolean(isDraft),
            JSON.stringify({ ...DEFAULT_EDUCATION_DISPLAY_SETTINGS, ...displaySettings }),
          ]
        );
        const [hydrated] = await hydratePgEducation(pool, [ins.rows[0]], true);
        await auditService.log({
          adminId: (req as any).user?.id || 'admin',
          action: 'EDUCATION_RECORD_CREATED',
          resourceType: 'education',
          resourceId: hydrated.id,
          ipAddress: req.ip || '127.0.0.1',
          details: { institution: hydrated.institution, degree: hydrated.degree },
        });
        sendSuccess(res, hydrated, 'Education record created successfully', 201);
        return;
      }

      const newRecord: EducationRecord = {
        id: `edu-${Date.now()}`,
        institution: institution.trim(),
        institutionLogoUrl: institutionLogoUrl.trim(),
        degree: degree.trim(),
        fieldOfStudy: fieldOfStudy.trim(),
        educationLevel,
        startDate,
        endDate: isCurrent ? undefined : endDate,
        isCurrent: Boolean(isCurrent),
        gradeScore: gradeScore?.trim() || '',
        gradingSystem,
        location: location.trim(),
        description: description.trim(),
        relevantSubjects: Array.isArray(relevantSubjects) ? relevantSubjects : [],
        displayOrder: activeEducationRecords.length + 1,
        isVisible: true,
        showOnHomepage: Boolean(showOnHomepage),
        showOnAbout: Boolean(showOnAbout),
        isPublished: Boolean(isPublished),
        isDraft: Boolean(isDraft),
        isArchived: false,
        displaySettings: { ...DEFAULT_EDUCATION_DISPLAY_SETTINGS, ...displaySettings },
        achievements: [],
        documents: [],
        semesters: [],
        media: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      activeEducationRecords.push(newRecord);
      sendSuccess(res, newRecord, 'Education record created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create education record', 'SERVER_ERROR', 500);
    }
  },

  updateEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const pool = getActivePgPool();

      if (pool) {
        if (!isUuid(id)) {
          sendError(res, 'Education record not found', 'NOT_FOUND', 404);
          return;
        }
        const exRes = await pool.query(`SELECT * FROM public.education WHERE id = $1`, [id]);
        if (!exRes.rows[0]) {
          sendError(res, 'Education record not found', 'NOT_FOUND', 404);
          return;
        }
        const ex = exRes.rows[0];
        const mergedDisplay = { ...DEFAULT_EDUCATION_DISPLAY_SETTINGS, ...(ex.display_settings || {}), ...(updates.displaySettings || {}) };
        const isCurrentVal = updates.isCurrent !== undefined ? Boolean(updates.isCurrent) : ex.is_current;

        const upd = await pool.query(
          `UPDATE public.education SET
             institution = $1, institution_logo_url = $2, degree = $3, field_of_study = $4,
             education_level = $5, start_date = $6, end_date = $7, is_current = $8,
             grade_score = $9, grading_system = $10, location = $11, description = $12,
             relevant_subjects = $13, is_visible = $14, show_on_homepage = $15, show_on_about = $16,
             is_published = $17, is_draft = $18, is_archived = $19, display_settings = $20::jsonb,
             updated_at = NOW()
           WHERE id = $21 RETURNING *`,
          [
            updates.institution ?? ex.institution,
            updates.institutionLogoUrl ?? ex.institution_logo_url,
            updates.degree ?? ex.degree,
            updates.fieldOfStudy ?? ex.field_of_study,
            updates.educationLevel ?? ex.education_level,
            updates.startDate ?? ex.start_date,
            isCurrentVal ? null : updates.endDate !== undefined ? updates.endDate : ex.end_date,
            isCurrentVal,
            updates.gradeScore ?? ex.grade_score,
            updates.gradingSystem ?? ex.grading_system,
            updates.location ?? ex.location,
            updates.description ?? ex.description,
            updates.relevantSubjects ?? ex.relevant_subjects,
            updates.isVisible !== undefined ? Boolean(updates.isVisible) : ex.is_visible,
            updates.showOnHomepage !== undefined ? Boolean(updates.showOnHomepage) : ex.show_on_homepage,
            updates.showOnAbout !== undefined ? Boolean(updates.showOnAbout) : ex.show_on_about,
            updates.isPublished !== undefined ? Boolean(updates.isPublished) : ex.is_published,
            updates.isDraft !== undefined ? Boolean(updates.isDraft) : ex.is_draft,
            updates.isArchived !== undefined ? Boolean(updates.isArchived) : ex.is_archived,
            JSON.stringify(mergedDisplay),
            id,
          ]
        );
        const [hydrated] = await hydratePgEducation(pool, [upd.rows[0]], true);
        await auditService.log({
          adminId: (req as any).user?.id || 'admin',
          action: 'EDUCATION_RECORD_UPDATED',
          resourceType: 'education',
          resourceId: id,
          ipAddress: req.ip || '127.0.0.1',
          details: { updates: Object.keys(updates) },
        });
        sendSuccess(res, hydrated, 'Education record updated successfully');
        return;
      }

      const index = activeEducationRecords.findIndex((r) => r.id === id);
      if (index === -1) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }
      const current = activeEducationRecords[index];
      const updatedRecord: EducationRecord = {
        ...current,
        ...updates,
        id: current.id,
        achievements: updates.achievements || current.achievements,
        documents: updates.documents || current.documents,
        updatedAt: new Date().toISOString(),
      };
      activeEducationRecords[index] = updatedRecord;
      sendSuccess(res, updatedRecord, 'Education record updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update education record', 'SERVER_ERROR', 500);
    }
  },

  deleteEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool) {
        if (!isUuid(id)) {
          sendError(res, 'Education record not found', 'NOT_FOUND', 404);
          return;
        }
        const del = await pool.query(`DELETE FROM public.education WHERE id = $1 RETURNING id`, [id]);
        if (!del.rows[0]) {
          sendError(res, 'Education record not found', 'NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, { id }, 'Education record deleted successfully');
        return;
      }

      const index = activeEducationRecords.findIndex((r) => r.id === id);
      if (index === -1) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }
      activeEducationRecords.splice(index, 1);
      sendSuccess(res, { id }, 'Education record deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete education record', 'SERVER_ERROR', 500);
    }
  },

  reorderEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderList } = req.body;
      if (!Array.isArray(orderList)) {
        sendError(res, 'Invalid order list format. Expected array of { id, displayOrder }', 'VALIDATION_ERROR', 400);
        return;
      }
      const pool = getActivePgPool();
      if (pool) {
        for (const item of orderList) {
          if (isUuid(item.id) && typeof item.displayOrder === 'number') {
            await pool.query(`UPDATE public.education SET display_order = $1 WHERE id = $2`, [item.displayOrder, item.id]);
          }
        }
        const resPg = await pool.query(`SELECT * FROM public.education ORDER BY display_order ASC`);
        const hydrated = await hydratePgEducation(pool, resPg.rows, true);
        sendSuccess(res, hydrated, 'Education display order updated successfully');
        return;
      }

      for (const item of orderList) {
        const record = activeEducationRecords.find((r) => r.id === item.id);
        if (record && typeof item.displayOrder === 'number') {
          record.displayOrder = item.displayOrder;
          record.updatedAt = new Date().toISOString();
        }
      }
      activeEducationRecords.sort((a, b) => a.displayOrder - b.displayOrder);
      sendSuccess(res, activeEducationRecords, 'Education display order updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to reorder education records', 'SERVER_ERROR', 500);
    }
  },

  publishEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(id)) {
        const upd = await pool.query(
          `UPDATE public.education SET is_published = true, is_draft = false, is_archived = false, updated_at = NOW() WHERE id = $1 RETURNING *`,
          [id]
        );
        if (!upd.rows[0]) {
          sendError(res, 'Education record not found', 'NOT_FOUND', 404);
          return;
        }
        const [hydrated] = await hydratePgEducation(pool, [upd.rows[0]], true);
        sendSuccess(res, hydrated, 'Education record published to live portfolio');
        return;
      }
      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }
      record.isPublished = true;
      record.isDraft = false;
      record.isArchived = false;
      record.updatedAt = new Date().toISOString();
      sendSuccess(res, record, 'Education record published to live portfolio');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to publish record', 'SERVER_ERROR', 500);
    }
  },

  unpublishEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(id)) {
        const upd = await pool.query(`UPDATE public.education SET is_published = false, updated_at = NOW() WHERE id = $1 RETURNING *`, [id]);
        if (!upd.rows[0]) {
          sendError(res, 'Education record not found', 'NOT_FOUND', 404);
          return;
        }
        const [hydrated] = await hydratePgEducation(pool, [upd.rows[0]], true);
        sendSuccess(res, hydrated, 'Education record unpublished');
        return;
      }
      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }
      record.isPublished = false;
      record.updatedAt = new Date().toISOString();
      sendSuccess(res, record, 'Education record unpublished');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to unpublish record', 'SERVER_ERROR', 500);
    }
  },

  archiveEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(id)) {
        const upd = await pool.query(`UPDATE public.education SET is_archived = true, is_published = false, updated_at = NOW() WHERE id = $1 RETURNING *`, [id]);
        if (!upd.rows[0]) {
          sendError(res, 'Education record not found', 'NOT_FOUND', 404);
          return;
        }
        const [hydrated] = await hydratePgEducation(pool, [upd.rows[0]], true);
        sendSuccess(res, hydrated, 'Education record archived successfully');
        return;
      }
      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }
      record.isArchived = true;
      record.isPublished = false;
      record.updatedAt = new Date().toISOString();
      sendSuccess(res, record, 'Education record archived successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to archive record', 'SERVER_ERROR', 500);
    }
  },

  restoreEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(id)) {
        const upd = await pool.query(`UPDATE public.education SET is_archived = false, updated_at = NOW() WHERE id = $1 RETURNING *`, [id]);
        if (!upd.rows[0]) {
          sendError(res, 'Education record not found', 'NOT_FOUND', 404);
          return;
        }
        const [hydrated] = await hydratePgEducation(pool, [upd.rows[0]], true);
        sendSuccess(res, hydrated, 'Education record restored from archive');
        return;
      }
      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }
      record.isArchived = false;
      record.updatedAt = new Date().toISOString();
      sendSuccess(res, record, 'Education record restored from archive');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore record', 'SERVER_ERROR', 500);
    }
  },

  // =========================================================================
  // ACHIEVEMENTS
  // =========================================================================
  createAchievement: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { title, description = '', category = 'Academic Distinction', dateAwarded, documentUrl = '', imageUrl = '', isVisible = true } = req.body;
      if (!title) {
        sendError(res, 'Achievement title is required', 'VALIDATION_ERROR', 400);
        return;
      }

      const pool = getActivePgPool();
      if (pool && isUuid(id)) {
        const ins = await pool.query(
          `INSERT INTO public.education_achievements (education_id, title, description, category, date_awarded, document_url, image_url, is_visible)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
          [id, title.trim(), description.trim(), category.trim(), dateAwarded || null, documentUrl.trim(), imageUrl.trim(), Boolean(isVisible)]
        );
        const r = ins.rows[0];
        sendSuccess(
          res,
          {
            id: r.id,
            educationId: r.education_id,
            title: r.title,
            description: r.description,
            category: r.category,
            dateAwarded: r.date_awarded,
            documentUrl: r.document_url,
            imageUrl: r.image_url,
            isVisible: r.is_visible,
            createdAt: r.created_at,
          },
          'Academic achievement added successfully',
          201
        );
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Parent education record not found', 'NOT_FOUND', 404);
        return;
      }
      const newAchievement: EducationAchievement = {
        id: `ach-${Date.now()}`,
        educationId: id,
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        dateAwarded,
        documentUrl: documentUrl.trim(),
        imageUrl: imageUrl.trim(),
        isVisible: Boolean(isVisible),
        createdAt: new Date().toISOString(),
      };
      record.achievements.push(newAchievement);
      record.updatedAt = new Date().toISOString();
      sendSuccess(res, newAchievement, 'Academic achievement added successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to add achievement', 'SERVER_ERROR', 500);
    }
  },

  updateAchievement: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, achievementId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(id) && isUuid(achievementId)) {
        const b = req.body;
        const upd = await pool.query(
          `UPDATE public.education_achievements SET
             title = COALESCE($1, title), description = COALESCE($2, description),
             category = COALESCE($3, category), date_awarded = COALESCE($4, date_awarded),
             is_visible = COALESCE($5, is_visible)
           WHERE id = $6 AND education_id = $7 RETURNING *`,
          [b.title, b.description, b.category, b.dateAwarded || null, b.isVisible, achievementId, id]
        );
        if (!upd.rows[0]) {
          sendError(res, 'Achievement not found', 'NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, upd.rows[0], 'Achievement updated successfully');
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Parent education record not found', 'NOT_FOUND', 404);
        return;
      }
      const achIndex = record.achievements.findIndex((a) => a.id === achievementId);
      if (achIndex === -1) {
        sendError(res, 'Achievement not found', 'NOT_FOUND', 404);
        return;
      }
      record.achievements[achIndex] = { ...record.achievements[achIndex], ...req.body, id: achievementId, educationId: id };
      sendSuccess(res, record.achievements[achIndex], 'Achievement updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update achievement', 'SERVER_ERROR', 500);
    }
  },

  deleteAchievement: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, achievementId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(id) && isUuid(achievementId)) {
        const del = await pool.query(`DELETE FROM public.education_achievements WHERE id = $1 AND education_id = $2 RETURNING id`, [achievementId, id]);
        if (!del.rows[0]) {
          sendError(res, 'Achievement not found', 'NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, { id: achievementId }, 'Achievement deleted successfully');
        return;
      }
      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Parent education record not found', 'NOT_FOUND', 404);
        return;
      }
      const achIndex = record.achievements.findIndex((a) => a.id === achievementId);
      if (achIndex === -1) {
        sendError(res, 'Achievement not found', 'NOT_FOUND', 404);
        return;
      }
      record.achievements.splice(achIndex, 1);
      sendSuccess(res, { id: achievementId }, 'Achievement deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete achievement', 'SERVER_ERROR', 500);
    }
  },

  // =========================================================================
  // ACADEMIC SEMESTERS & SUBJECT-WISE MARKS (Calculated Totals)
  // =========================================================================
  createSemester: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const b = req.body;
      if (!b.title) {
        sendError(res, 'Semester title is required', 'VALIDATION_ERROR', 400);
        return;
      }
      const calc = calculateSemesterSummaryFromSubjects([], {
        totalSubjects: b.totalSubjects,
        maximumMarks: b.maximumMarks,
        obtainedMarks: b.obtainedMarks,
      });

      const pool = getActivePgPool();
      if (pool && isUuid(id)) {
        const ordRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS o FROM public.academic_semesters WHERE education_id=$1`, [id]);
        const ins = await pool.query(
          `INSERT INTO public.academic_semesters (
             education_id, semester_number, title, academic_year, exam_type,
             total_subjects, maximum_marks, obtained_marks, percentage, gpa_sgpa,
             result_status, exam_date, notes, is_visible, display_order
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
          [
            id,
            Number(b.semesterNumber || 1),
            b.title.trim(),
            b.academicYear || '',
            b.examType || 'Regular',
            calc.totalSubjects,
            calc.maximumMarks,
            calc.obtainedMarks,
            calc.percentage,
            Number(b.gpaSgpa || 0),
            b.resultStatus || 'Pass',
            b.examDate || '',
            b.notes || '',
            b.isVisible !== undefined ? Boolean(b.isVisible) : true,
            Number(ordRes.rows[0]?.o || 1),
          ]
        );
        const s = ins.rows[0];
        sendSuccess(
          res,
          {
            id: s.id,
            educationId: s.education_id,
            semesterNumber: s.semester_number,
            title: s.title,
            academicYear: s.academic_year,
            examType: s.exam_type,
            totalSubjects: Number(s.total_subjects),
            maximumMarks: Number(s.maximum_marks),
            obtainedMarks: Number(s.obtained_marks),
            percentage: Number(s.percentage),
            gpaSgpa: Number(s.gpa_sgpa),
            resultStatus: s.result_status,
            examDate: s.exam_date,
            notes: s.notes,
            isVisible: s.is_visible,
            displayOrder: s.display_order,
            subjects: [],
          },
          'Academic semester added successfully',
          201
        );
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Parent education record not found', 'NOT_FOUND', 404);
        return;
      }
      const newSem: AcademicSemester = {
        id: `sem-${crypto.randomUUID().slice(0, 8)}`,
        educationId: id,
        semesterNumber: Number(b.semesterNumber || record.semesters.length + 1),
        title: b.title.trim(),
        academicYear: b.academicYear || '',
        examType: b.examType || 'Regular',
        totalSubjects: calc.totalSubjects,
        maximumMarks: calc.maximumMarks,
        obtainedMarks: calc.obtainedMarks,
        percentage: calc.percentage,
        gpaSgpa: Number(b.gpaSgpa || 0),
        resultStatus: b.resultStatus || 'Pass',
        examDate: b.examDate || '',
        notes: b.notes || '',
        isVisible: b.isVisible !== undefined ? Boolean(b.isVisible) : true,
        displayOrder: record.semesters.length + 1,
        subjects: [],
      };
      record.semesters.push(newSem);
      sendSuccess(res, newSem, 'Academic semester added successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to add semester', 'SERVER_ERROR', 500);
    }
  },

  updateSemester: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, semesterId } = req.params;
      const b = req.body;
      const pool = getActivePgPool();
      if (pool && isUuid(id) && isUuid(semesterId)) {
        const exRes = await pool.query(`SELECT * FROM public.academic_semesters WHERE id = $1 AND education_id = $2`, [semesterId, id]);
        if (!exRes.rows[0]) {
          sendError(res, 'Semester not found', 'NOT_FOUND', 404);
          return;
        }
        const ex = exRes.rows[0];
        const calc = calculateSemesterSummaryFromSubjects([], {
          totalSubjects: b.totalSubjects ?? ex.total_subjects,
          maximumMarks: b.maximumMarks ?? ex.maximum_marks,
          obtainedMarks: b.obtainedMarks ?? ex.obtained_marks,
        });
        const upd = await pool.query(
          `UPDATE public.academic_semesters SET
             semester_number=$1, title=$2, academic_year=$3, exam_type=$4,
             total_subjects=$5, maximum_marks=$6, obtained_marks=$7, percentage=$8,
             gpa_sgpa=$9, result_status=$10, exam_date=$11, notes=$12, is_visible=$13, updated_at=NOW()
           WHERE id=$14 RETURNING *`,
          [
            Number(b.semesterNumber ?? ex.semester_number),
            b.title ?? ex.title,
            b.academicYear ?? ex.academic_year,
            b.examType ?? ex.exam_type,
            calc.totalSubjects,
            calc.maximumMarks,
            calc.obtainedMarks,
            b.percentage !== undefined ? Number(b.percentage) : calc.percentage,
            Number(b.gpaSgpa ?? ex.gpa_sgpa),
            b.resultStatus ?? ex.result_status,
            b.examDate ?? ex.exam_date,
            b.notes ?? ex.notes,
            b.isVisible !== undefined ? Boolean(b.isVisible) : ex.is_visible,
            semesterId,
          ]
        );
        sendSuccess(res, upd.rows[0], 'Semester updated successfully');
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id);
      const sem = record?.semesters.find((s) => s.id === semesterId);
      if (!sem) {
        sendError(res, 'Semester not found', 'NOT_FOUND', 404);
        return;
      }
      Object.assign(sem, b, { id: semesterId, educationId: id });
      const summary = calculateSemesterSummaryFromSubjects(sem.subjects, sem);
      sem.totalSubjects = summary.totalSubjects;
      sem.maximumMarks = summary.maximumMarks;
      sem.obtainedMarks = summary.obtainedMarks;
      sem.percentage = summary.percentage;
      sendSuccess(res, sem, 'Semester updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update semester', 'SERVER_ERROR', 500);
    }
  },

  deleteSemester: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, semesterId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(id) && isUuid(semesterId)) {
        const del = await pool.query(`DELETE FROM public.academic_semesters WHERE id = $1 AND education_id = $2 RETURNING id`, [semesterId, id]);
        if (!del.rows[0]) {
          sendError(res, 'Semester not found', 'NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, { id: semesterId }, 'Semester deleted successfully');
        return;
      }
      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }
      const idx = record.semesters.findIndex((s) => s.id === semesterId);
      if (idx === -1) {
        sendError(res, 'Semester not found', 'NOT_FOUND', 404);
        return;
      }
      record.semesters.splice(idx, 1);
      sendSuccess(res, { id: semesterId }, 'Semester deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete semester', 'SERVER_ERROR', 500);
    }
  },

  addSubject: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, semesterId } = req.params;
      const b = req.body;
      if (!b.subjectName) {
        sendError(res, 'Subject name is required', 'VALIDATION_ERROR', 400);
        return;
      }
      const totals = calculateSubjectTotals(b);

      const pool = getActivePgPool();
      if (pool && isUuid(id) && isUuid(semesterId)) {
        const ordRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS o FROM public.semester_subjects WHERE semester_id=$1`, [semesterId]);
        const ins = await pool.query(
          `INSERT INTO public.semester_subjects (
             semester_id, education_id, subject_name, subject_code,
             internal_marks, external_marks, max_marks, obtained_marks, credits, grade, status, display_order
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
          [
            semesterId,
            id,
            b.subjectName.trim(),
            b.subjectCode || '',
            totals.internalMarks,
            totals.externalMarks,
            totals.maxMarks,
            totals.obtainedMarks,
            Number(b.credits || 0),
            b.grade || '',
            b.status || 'Pass',
            Number(ordRes.rows[0]?.o || 1),
          ]
        );
        await recalculateSemesterPg(pool, semesterId);
        const s = ins.rows[0];
        sendSuccess(
          res,
          {
            id: s.id,
            semesterId: s.semester_id,
            educationId: s.education_id,
            subjectName: s.subject_name,
            subjectCode: s.subject_code,
            internalMarks: Number(s.internal_marks),
            externalMarks: Number(s.external_marks),
            maxMarks: Number(s.max_marks),
            obtainedMarks: Number(s.obtained_marks),
            credits: Number(s.credits || 0),
            grade: s.grade,
            status: s.status,
            displayOrder: s.display_order,
          },
          'Subject marks added and semester total updated',
          201
        );
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id);
      const sem = record?.semesters.find((s) => s.id === semesterId);
      if (!sem) {
        sendError(res, 'Semester not found', 'NOT_FOUND', 404);
        return;
      }
      const sub: SemesterSubject = {
        id: `sub-${crypto.randomUUID().slice(0, 8)}`,
        semesterId,
        educationId: id,
        subjectName: b.subjectName.trim(),
        subjectCode: b.subjectCode || '',
        internalMarks: totals.internalMarks,
        externalMarks: totals.externalMarks,
        maxMarks: totals.maxMarks,
        obtainedMarks: totals.obtainedMarks,
        credits: Number(b.credits || 0),
        grade: b.grade || '',
        status: b.status || 'Pass',
        displayOrder: sem.subjects.length + 1,
      };
      sem.subjects.push(sub);
      const summary = calculateSemesterSummaryFromSubjects(sem.subjects);
      sem.totalSubjects = summary.totalSubjects;
      sem.maximumMarks = summary.maximumMarks;
      sem.obtainedMarks = summary.obtainedMarks;
      sem.percentage = summary.percentage;
      sendSuccess(res, sub, 'Subject marks added and semester total updated', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to add subject', 'SERVER_ERROR', 500);
    }
  },

  deleteSubject: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, semesterId, subjectId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(id) && isUuid(semesterId) && isUuid(subjectId)) {
        const del = await pool.query(`DELETE FROM public.semester_subjects WHERE id = $1 AND semester_id = $2 RETURNING id`, [subjectId, semesterId]);
        if (!del.rows[0]) {
          sendError(res, 'Subject not found', 'NOT_FOUND', 404);
          return;
        }
        await recalculateSemesterPg(pool, semesterId);
        sendSuccess(res, { id: subjectId }, 'Subject deleted and semester total updated');
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id);
      const sem = record?.semesters.find((s) => s.id === semesterId);
      if (!sem) {
        sendError(res, 'Semester not found', 'NOT_FOUND', 404);
        return;
      }
      const idx = sem.subjects.findIndex((s) => s.id === subjectId);
      if (idx === -1) {
        sendError(res, 'Subject not found', 'NOT_FOUND', 404);
        return;
      }
      sem.subjects.splice(idx, 1);
      const summary = calculateSemesterSummaryFromSubjects(sem.subjects);
      sem.totalSubjects = summary.totalSubjects;
      sem.maximumMarks = summary.maximumMarks;
      sem.obtainedMarks = summary.obtainedMarks;
      sem.percentage = summary.percentage;
      sendSuccess(res, { id: subjectId }, 'Subject deleted');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete subject', 'SERVER_ERROR', 500);
    }
  },

  // =========================================================================
  // EDUCATION GALLERY MEDIA (With Mandatory Crop Original URL)
  // =========================================================================
  addEducationMedia: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { title = '', caption = '', imageUrl, originalImageUrl, isVisible = true } = req.body;
      if (!imageUrl) {
        sendError(res, 'imageUrl is required', 'VALIDATION_ERROR', 400);
        return;
      }

      const pool = getActivePgPool();
      if (pool && isUuid(id)) {
        const ordRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS o FROM public.education_media WHERE education_id=$1`, [id]);
        const ins = await pool.query(
          `INSERT INTO public.education_media (education_id, title, caption, image_url, original_image_url, is_visible, display_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
          [id, title, caption, imageUrl, originalImageUrl || null, Boolean(isVisible), Number(ordRes.rows[0]?.o || 1)]
        );
        const m = ins.rows[0];
        sendSuccess(
          res,
          { id: m.id, educationId: m.education_id, title: m.title, caption: m.caption, imageUrl: m.image_url, originalImageUrl: m.original_image_url, isVisible: m.is_visible, displayOrder: m.display_order },
          'Education image added successfully',
          201
        );
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }
      const item: EducationMediaItem = {
        id: `emedia-${Date.now()}`,
        educationId: id,
        title,
        caption,
        imageUrl,
        originalImageUrl,
        isVisible: Boolean(isVisible),
        displayOrder: record.media.length + 1,
        createdAt: new Date().toISOString(),
      };
      record.media.push(item);
      sendSuccess(res, item, 'Education image added successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to add education media', 'SERVER_ERROR', 500);
    }
  },

  deleteEducationMedia: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, mediaId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(id) && isUuid(mediaId)) {
        const del = await pool.query(`DELETE FROM public.education_media WHERE id = $1 AND education_id = $2 RETURNING id`, [mediaId, id]);
        if (!del.rows[0]) {
          sendError(res, 'Education image not found', 'NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, { id: mediaId }, 'Education image removed');
        return;
      }
      const record = activeEducationRecords.find((r) => r.id === id);
      const idx = record?.media.findIndex((m) => m.id === mediaId) ?? -1;
      if (!record || idx === -1) {
        sendError(res, 'Education image not found', 'NOT_FOUND', 404);
        return;
      }
      record.media.splice(idx, 1);
      sendSuccess(res, { id: mediaId }, 'Education image removed');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to remove education media', 'SERVER_ERROR', 500);
    }
  },

  // =========================================================================
  // DOCUMENTS & MARKSHEETS (Versioned + Private By Default)
  // =========================================================================
  uploadDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { fileData, fileName, mimeType, fileCategory = 'document' } = req.body;
      if (!fileData || !fileName || !mimeType) {
        sendError(res, 'File data, file name, and MIME type are required', 'VALIDATION_ERROR', 400);
        return;
      }
      const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'application/pdf'];
      if (!ALLOWED_MIMES.includes(mimeType.toLowerCase())) {
        sendError(res, `Unsupported format '${mimeType}'. Allowed: JPG, PNG, WEBP, SVG, PDF`, 'INVALID_FILE_TYPE', 400);
        return;
      }
      const approxBytes = Math.ceil((fileData.length * 3) / 4);
      if (approxBytes > 10 * 1024 * 1024) {
        sendError(res, 'File exceeds maximum size limit of 10MB', 'FILE_TOO_LARGE', 400);
        return;
      }
      const cleanFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
      sendSuccess(
        res,
        { url: fileData, fileName: cleanFileName, mimeType, fileSize: approxBytes, category: fileCategory },
        'File uploaded and validated successfully'
      );
    } catch (err: any) {
      sendError(res, err.message || 'File upload failed', 'UPLOAD_ERROR', 500);
    }
  },

  createDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const {
        title,
        fileUrl,
        originalImageUrl,
        fileType = 'pdf',
        fileSize = 0,
        isPrivate = true,
        isVisible = true,
        mimeType = 'application/pdf',
        semesterId = null,
        examType = 'Regular',
        academicYear = '',
        description = '',
      } = req.body;

      if (!title || !fileUrl) {
        sendError(res, 'Document title and file URL are required', 'VALIDATION_ERROR', 400);
        return;
      }

      const initialVersion: EducationDocumentVersion = {
        version: 1,
        fileUrl: fileUrl.trim(),
        mimeType,
        fileSize: Number(fileSize) || 0,
        uploadedAt: new Date().toISOString(),
        note: 'Initial upload',
      };

      const pool = getActivePgPool();
      if (pool && isUuid(id)) {
        const ins = await pool.query(
          `INSERT INTO public.education_documents (
             education_id, semester_id, title, file_url, original_image_url, file_type, file_size,
             exam_type, academic_year, description, is_private, is_visible, mime_type, versions
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb) RETURNING *`,
          [
            id,
            isUuid(semesterId) ? semesterId : null,
            title.trim(),
            fileUrl.trim(),
            originalImageUrl || null,
            fileType.toLowerCase(),
            Number(fileSize) || 0,
            examType,
            academicYear,
            description,
            Boolean(isPrivate),
            Boolean(isVisible),
            mimeType,
            JSON.stringify([initialVersion]),
          ]
        );
        const d = ins.rows[0];
        sendSuccess(
          res,
          {
            id: d.id,
            educationId: d.education_id,
            semesterId: d.semester_id,
            title: d.title,
            fileUrl: d.file_url,
            originalImageUrl: d.original_image_url,
            fileType: d.file_type,
            fileSize: Number(d.file_size || 0),
            examType: d.exam_type,
            academicYear: d.academic_year,
            description: d.description,
            isPrivate: d.is_private,
            isVisible: d.is_visible,
            mimeType: d.mime_type,
            versions: d.versions,
            createdAt: d.created_at,
          },
          'Document metadata added successfully',
          201
        );
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Parent education record not found', 'NOT_FOUND', 404);
        return;
      }
      const newDoc: EducationDocument = {
        id: `doc-${Date.now()}`,
        educationId: id,
        semesterId,
        title: title.trim(),
        fileUrl: fileUrl.trim(),
        originalImageUrl,
        fileType: fileType.toLowerCase(),
        fileSize: Number(fileSize) || 0,
        examType,
        academicYear,
        description,
        isPrivate: Boolean(isPrivate),
        isVisible: Boolean(isVisible),
        mimeType,
        versions: [initialVersion],
        createdAt: new Date().toISOString(),
      };
      record.documents.push(newDoc);
      record.updatedAt = new Date().toISOString();
      sendSuccess(res, newDoc, 'Document metadata added successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to add document', 'SERVER_ERROR', 500);
    }
  },

  updateDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, documentId } = req.params;
      const b = req.body;
      const pool = getActivePgPool();

      if (pool && isUuid(id) && isUuid(documentId)) {
        const exRes = await pool.query(`SELECT * FROM public.education_documents WHERE id = $1 AND education_id = $2`, [documentId, id]);
        if (!exRes.rows[0]) {
          sendError(res, 'Document record not found', 'NOT_FOUND', 404);
          return;
        }
        const ex = exRes.rows[0];
        let versions: EducationDocumentVersion[] = Array.isArray(ex.versions) ? [...ex.versions] : [];
        if (b.fileUrl && b.fileUrl !== ex.file_url) {
          versions.unshift({
            version: versions.length + 1,
            fileUrl: b.fileUrl,
            mimeType: b.mimeType || ex.mime_type || 'application/pdf',
            fileSize: Number(b.fileSize || 0),
            uploadedAt: new Date().toISOString(),
            note: b.versionNote || 'Replaced marksheet file',
          });
        }
        const upd = await pool.query(
          `UPDATE public.education_documents SET
             title = $1, file_url = $2, file_type = $3, file_size = $4,
             semester_id = $5, exam_type = $6, academic_year = $7, description = $8,
             is_private = $9, is_visible = $10, mime_type = $11, versions = $12::jsonb
           WHERE id = $13 RETURNING *`,
          [
            b.title ?? ex.title,
            b.fileUrl ?? ex.file_url,
            b.fileType ?? ex.file_type,
            b.fileSize ?? ex.file_size,
            b.semesterId !== undefined ? (isUuid(b.semesterId) ? b.semesterId : null) : ex.semester_id,
            b.examType ?? ex.exam_type,
            b.academicYear ?? ex.academic_year,
            b.description ?? ex.description,
            b.isPrivate !== undefined ? Boolean(b.isPrivate) : ex.is_private,
            b.isVisible !== undefined ? Boolean(b.isVisible) : ex.is_visible,
            b.mimeType ?? ex.mime_type,
            JSON.stringify(versions),
            documentId,
          ]
        );
        sendSuccess(res, upd.rows[0], 'Document updated successfully');
        return;
      }

      const record = activeEducationRecords.find((r) => r.id === id);
      const doc = record?.documents.find((d) => d.id === documentId);
      if (!doc) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }
      if (b.fileUrl && b.fileUrl !== doc.fileUrl) {
        doc.versions = doc.versions || [];
        doc.versions.unshift({
          version: doc.versions.length + 1,
          fileUrl: b.fileUrl,
          mimeType: b.mimeType || doc.mimeType,
          fileSize: Number(b.fileSize || 0),
          uploadedAt: new Date().toISOString(),
        });
      }
      Object.assign(doc, b);
      sendSuccess(res, doc, 'Document updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update document', 'SERVER_ERROR', 500);
    }
  },

  deleteDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, documentId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(id) && isUuid(documentId)) {
        const del = await pool.query(`DELETE FROM public.education_documents WHERE id = $1 AND education_id = $2 RETURNING id`, [documentId, id]);
        if (!del.rows[0]) {
          sendError(res, 'Document record not found', 'NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, { id: documentId }, 'Document metadata removed successfully');
        return;
      }
      const record = activeEducationRecords.find((r) => r.id === id);
      if (!record) {
        sendError(res, 'Parent education record not found', 'NOT_FOUND', 404);
        return;
      }
      const docIndex = record.documents.findIndex((d) => d.id === documentId);
      if (docIndex === -1) {
        sendError(res, 'Document record not found', 'NOT_FOUND', 404);
        return;
      }
      record.documents.splice(docIndex, 1);
      sendSuccess(res, { id: documentId }, 'Document metadata removed successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to remove document', 'SERVER_ERROR', 500);
    }
  },

  restoreDefault: async (_req: Request, res: Response): Promise<void> => {
    try {
      activeEducationRecords = JSON.parse(JSON.stringify(DEFAULT_EDUCATION_RECORDS));
      const pool = getActivePgPool();
      if (pool) {
        pgEducationSeeded = false;
        await ensurePgBaselineEducation(pool);
        const resPg = await pool.query(`SELECT * FROM public.education ORDER BY display_order ASC`);
        const hydrated = await hydratePgEducation(pool, resPg.rows, true);
        sendSuccess(res, hydrated, 'Education records restored to verified student baseline');
        return;
      }
      sendSuccess(res, activeEducationRecords, 'Education records restored to verified student baseline');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore default records', 'SERVER_ERROR', 500);
    }
  },
};

export default educationController;

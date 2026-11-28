import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { getSupabaseAdminClient, getSupabaseClient } from '../database/client';
import { auditService } from '../auth/auditService';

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

export interface EducationDocument {
  id: string;
  educationId: string;
  title: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  isPrivate: boolean;
  mimeType: string;
  createdAt?: string;
}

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
  isPublished: boolean;
  isDraft: boolean;
  isArchived: boolean;
  achievements: EducationAchievement[];
  documents: EducationDocument[];
  createdAt: string;
  updatedAt: string;
}

// Initial verified education record for Naga Seshu Kumar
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
    isPublished: true,
    isDraft: false,
    isArchived: false,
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
        isPrivate: true,
        mimeType: 'application/pdf',
        createdAt: '2025-12-20T00:00:00.000Z',
      },
    ],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
];

// Resilient memory store for fallback and test suites
let activeEducationRecords: EducationRecord[] = JSON.parse(JSON.stringify(DEFAULT_EDUCATION_RECORDS));

export const educationController = {
  /**
   * GET /api/v1/education
   * Public: Retrieve published, visible, non-archived education records with visible achievements.
   * Strips all private documents.
   */
  getEducation: async (_req: Request, res: Response): Promise<void> => {
    try {
      const client = getSupabaseClient();
      if (client) {
        const { data: records, error } = await client
          .from('education')
          .select(`
            *,
            achievements:education_achievements(*)
          `)
          .eq('is_published', true)
          .eq('is_visible', true)
          .eq('is_archived', false)
          .order('display_order', { ascending: true });

        if (!error && records && records.length > 0) {
          const sanitized = records.map((rec) => ({
            id: rec.id,
            institution: rec.institution,
            institutionLogoUrl: rec.institution_logo_url || '',
            degree: rec.degree,
            fieldOfStudy: rec.field_of_study,
            educationLevel: rec.education_level || 'undergraduate',
            startDate: rec.start_date,
            endDate: rec.end_date,
            isCurrent: rec.is_current,
            gradeScore: rec.grade_score,
            gradingSystem: rec.grading_system || 'CGPA',
            score: `${rec.grading_system || 'CGPA'}: ${rec.grade_score}`,
            location: rec.location || '',
            description: rec.description || '',
            relevantSubjects: rec.relevant_subjects || [],
            displayOrder: rec.display_order,
            achievements: (rec.achievements || [])
              .filter((a: any) => a.is_visible)
              .map((a: any) => ({
                id: a.id,
                title: a.title,
                description: a.description,
                category: a.category || 'Academic Distinction',
                dateAwarded: a.date_awarded,
                documentUrl: a.document_url,
                imageUrl: a.image_url,
              })),
          }));
          sendSuccess(res, sanitized, 'Published academic records retrieved');
          return;
        }
      }

      // Memory fallback
      const publicRecords = activeEducationRecords
        .filter((r) => r.isPublished && r.isVisible && !r.isArchived)
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((r) => ({
          ...r,
          score: `${r.gradingSystem}: ${r.gradeScore}`,
          achievements: r.achievements.filter((a) => a.isVisible),
          documents: [], // Strict privacy: do not expose documents in public listing
        }));

      sendSuccess(res, publicRecords, 'Published academic records retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve education records', 'FETCH_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/education/:id
   * Public: Retrieve a single published education record by ID.
   */
  getEducationById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const record = activeEducationRecords.find(
        (r) => r.id === id && r.isPublished && r.isVisible && !r.isArchived
      );

      if (!record) {
        sendError(res, 'Academic record not found or unpublished', 'NOT_FOUND', 404);
        return;
      }

      const sanitized = {
        ...record,
        score: `${record.gradingSystem}: ${record.gradeScore}`,
        achievements: record.achievements.filter((a) => a.isVisible),
        documents: [], // Private documents omitted
      };

      sendSuccess(res, sanitized, 'Academic record retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve record', 'FETCH_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/education/admin/all
   * Protected: Admin list of all education records with full metadata, achievements, and documents.
   */
  getAdminEducation: async (_req: Request, res: Response): Promise<void> => {
    try {
      const client = getSupabaseAdminClient();
      if (client) {
        const { data, error } = await client
          .from('education')
          .select(`
            *,
            achievements:education_achievements(*),
            documents:education_documents(*)
          `)
          .order('display_order', { ascending: true });

        if (!error && data && data.length > 0) {
          sendSuccess(res, data, 'All administrative education records retrieved');
          return;
        }
      }

      // Memory store fallback
      const sorted = [...activeEducationRecords].sort((a, b) => a.displayOrder - b.displayOrder);
      sendSuccess(res, sorted, 'All administrative education records retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve admin records', 'FETCH_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/education/admin/:id
   * Protected: Admin retrieve single record by ID.
   */
  getAdminEducationById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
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

  /**
   * POST /api/v1/education
   * Protected: Create a new education record.
   */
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
      } = req.body;

      if (!institution || !degree || !fieldOfStudy || !startDate) {
        sendError(
          res,
          'Institution, degree, field of study, and start date are required',
          'VALIDATION_ERROR',
          400
        );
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
        isPublished: Boolean(isPublished),
        isDraft: Boolean(isDraft),
        isArchived: false,
        achievements: [],
        documents: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      activeEducationRecords.push(newRecord);

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_RECORD_CREATED',
        resourceType: 'education',
        resourceId: newRecord.id,
        ipAddress: req.ip || '127.0.0.1',
        details: { institution: newRecord.institution, degree: newRecord.degree },
      });

      sendSuccess(res, newRecord, 'Education record created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create education record', 'SERVER_ERROR', 500);
    }
  },

  /**
   * PUT /api/v1/education/:id
   * Protected: Update an existing education record.
   */
  updateEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const index = activeEducationRecords.findIndex((r) => r.id === id);

      if (index === -1) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }

      const current = activeEducationRecords[index];
      const updates = req.body;

      const updatedRecord: EducationRecord = {
        ...current,
        ...updates,
        id: current.id, // Immutable ID
        achievements: updates.achievements || current.achievements,
        documents: updates.documents || current.documents,
        updatedAt: new Date().toISOString(),
      };

      activeEducationRecords[index] = updatedRecord;

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_RECORD_UPDATED',
        resourceType: 'education',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { updates: Object.keys(updates) },
      });

      sendSuccess(res, updatedRecord, 'Education record updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update education record', 'SERVER_ERROR', 500);
    }
  },

  /**
   * DELETE /api/v1/education/:id
   * Protected: Delete an education record and all cascading associations.
   */
  deleteEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const index = activeEducationRecords.findIndex((r) => r.id === id);

      if (index === -1) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }

      const deleted = activeEducationRecords[index];
      activeEducationRecords.splice(index, 1);

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_RECORD_DELETED',
        resourceType: 'education',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { institution: deleted.institution, degree: deleted.degree },
      });

      sendSuccess(res, { id }, 'Education record deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete education record', 'SERVER_ERROR', 500);
    }
  },

  /**
   * PUT /api/v1/education/reorder
   * Protected: Reorder multiple education records.
   */
  reorderEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderList } = req.body; // Array of { id: string, displayOrder: number }

      if (!Array.isArray(orderList)) {
        sendError(
          res,
          'Invalid order list format. Expected array of { id, displayOrder }',
          'VALIDATION_ERROR',
          400
        );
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

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_RECORDS_REORDERED',
        resourceType: 'education',
        ipAddress: req.ip || '127.0.0.1',
        details: { count: orderList.length },
      });

      sendSuccess(res, activeEducationRecords, 'Education display order updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to reorder education records', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/education/:id/publish
   * Protected: Publish an education record.
   */
  publishEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const record = activeEducationRecords.find((r) => r.id === id);

      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }

      record.isPublished = true;
      record.isDraft = false;
      record.isArchived = false;
      record.updatedAt = new Date().toISOString();

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_RECORD_PUBLISHED',
        resourceType: 'education',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id },
      });

      sendSuccess(res, record, 'Education record published to live portfolio');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to publish record', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/education/:id/unpublish
   * Protected: Unpublish / hide an education record.
   */
  unpublishEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const record = activeEducationRecords.find((r) => r.id === id);

      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }

      record.isPublished = false;
      record.updatedAt = new Date().toISOString();

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_RECORD_UNPUBLISHED',
        resourceType: 'education',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id },
      });

      sendSuccess(res, record, 'Education record unpublished');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to unpublish record', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/education/:id/archive
   * Protected: Archive an education record.
   */
  archiveEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const record = activeEducationRecords.find((r) => r.id === id);

      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }

      record.isArchived = true;
      record.isPublished = false;
      record.updatedAt = new Date().toISOString();

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_RECORD_ARCHIVED',
        resourceType: 'education',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id },
      });

      sendSuccess(res, record, 'Education record archived successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to archive record', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/education/:id/restore
   * Protected: Restore an archived education record.
   */
  restoreEducation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const record = activeEducationRecords.find((r) => r.id === id);

      if (!record) {
        sendError(res, 'Education record not found', 'NOT_FOUND', 404);
        return;
      }

      record.isArchived = false;
      record.updatedAt = new Date().toISOString();

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_RECORD_RESTORED',
        resourceType: 'education',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id },
      });

      sendSuccess(res, record, 'Education record restored from archive');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore record', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/education/:id/achievements
   * Protected: Add an achievement to an education record.
   */
  createAchievement: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const record = activeEducationRecords.find((r) => r.id === id);

      if (!record) {
        sendError(res, 'Parent education record not found', 'NOT_FOUND', 404);
        return;
      }

      const {
        title,
        description = '',
        category = 'Academic Distinction',
        dateAwarded,
        documentUrl = '',
        imageUrl = '',
        isVisible = true,
      } = req.body;

      if (!title) {
        sendError(res, 'Achievement title is required', 'VALIDATION_ERROR', 400);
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

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_ACHIEVEMENT_CREATED',
        resourceType: 'education_achievements',
        resourceId: newAchievement.id,
        ipAddress: req.ip || '127.0.0.1',
        details: { educationId: id, title },
      });

      sendSuccess(res, newAchievement, 'Academic achievement added successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to add achievement', 'SERVER_ERROR', 500);
    }
  },

  /**
   * PUT /api/v1/education/:id/achievements/:achievementId
   * Protected: Update an achievement.
   */
  updateAchievement: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, achievementId } = req.params;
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

      const current = record.achievements[achIndex];
      record.achievements[achIndex] = {
        ...current,
        ...req.body,
        id: current.id,
        educationId: id,
      };
      record.updatedAt = new Date().toISOString();

      sendSuccess(res, record.achievements[achIndex], 'Achievement updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update achievement', 'SERVER_ERROR', 500);
    }
  },

  /**
   * DELETE /api/v1/education/:id/achievements/:achievementId
   * Protected: Delete an achievement.
   */
  deleteAchievement: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, achievementId } = req.params;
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
      record.updatedAt = new Date().toISOString();

      sendSuccess(res, { id: achievementId }, 'Achievement deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete achievement', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/education/upload
   * Protected: Upload and validate an educational media asset (logo, certificate, marksheet).
   */
  uploadDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { fileData, fileName, mimeType, fileCategory = 'document' } = req.body;

      if (!fileData || !fileName || !mimeType) {
        sendError(res, 'File data, file name, and MIME type are required', 'VALIDATION_ERROR', 400);
        return;
      }

      // Enforce supported formats: images & PDF documents
      const ALLOWED_MIMES = [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/svg+xml',
        'application/pdf',
      ];

      if (!ALLOWED_MIMES.includes(mimeType.toLowerCase())) {
        sendError(
          res,
          `Unsupported format '${mimeType}'. Allowed: JPG, PNG, WEBP, SVG, PDF`,
          'INVALID_FILE_TYPE',
          400
        );
        return;
      }

      // Enforce file size limit (max 10MB)
      const approxBytes = Math.ceil((fileData.length * 3) / 4);
      const MAX_BYTES = 10 * 1024 * 1024; // 10MB

      if (approxBytes > MAX_BYTES) {
        sendError(res, 'File exceeds maximum size limit of 10MB', 'FILE_TOO_LARGE', 400);
        return;
      }

      const cleanFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
      const destinationKey = `education/${Date.now()}-${cleanFileName}`;

      const client = getSupabaseAdminClient();
      let publicUrl = fileData; // Default fallback: Data URI

      if (client) {
        try {
          const buffer = Buffer.from(fileData.replace(/^data:[^;]+;base64,/, ''), 'base64');
          const { error: uploadError } = await client.storage
            .from('portfolio-media')
            .upload(destinationKey, buffer, {
              contentType: mimeType,
              upsert: true,
            });

          if (!uploadError) {
            const { data: publicData } = client.storage
              .from('portfolio-media')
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
        action: 'EDUCATION_FILE_UPLOADED',
        resourceType: 'storage',
        ipAddress: req.ip || '127.0.0.1',
        details: { fileName, mimeType, category: fileCategory, sizeBytes: approxBytes },
      });

      sendSuccess(
        res,
        {
          url: publicUrl,
          fileName: cleanFileName,
          mimeType,
          fileSize: approxBytes,
          category: fileCategory,
        },
        'File uploaded and validated successfully'
      );
    } catch (err: any) {
      sendError(res, err.message || 'File upload failed', 'UPLOAD_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/education/:id/documents
   * Protected: Add document metadata to an education record.
   */
  createDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const record = activeEducationRecords.find((r) => r.id === id);

      if (!record) {
        sendError(res, 'Parent education record not found', 'NOT_FOUND', 404);
        return;
      }

      const { title, fileUrl, fileType = 'pdf', fileSize = 0, isPrivate = true, mimeType = 'application/pdf' } = req.body;

      if (!title || !fileUrl) {
        sendError(res, 'Document title and file URL are required', 'VALIDATION_ERROR', 400);
        return;
      }

      const newDoc: EducationDocument = {
        id: `doc-${Date.now()}`,
        educationId: id,
        title: title.trim(),
        fileUrl: fileUrl.trim(),
        fileType: fileType.toLowerCase(),
        fileSize: Number(fileSize) || 0,
        isPrivate: Boolean(isPrivate),
        mimeType,
        createdAt: new Date().toISOString(),
      };

      record.documents.push(newDoc);
      record.updatedAt = new Date().toISOString();

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_DOCUMENT_ADDED',
        resourceType: 'education_documents',
        resourceId: newDoc.id,
        ipAddress: req.ip || '127.0.0.1',
        details: { educationId: id, title, isPrivate },
      });

      sendSuccess(res, newDoc, 'Document metadata added successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to add document', 'SERVER_ERROR', 500);
    }
  },

  /**
   * DELETE /api/v1/education/:id/documents/:documentId
   * Protected: Remove document metadata.
   */
  deleteDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, documentId } = req.params;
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
      record.updatedAt = new Date().toISOString();

      sendSuccess(res, { id: documentId }, 'Document metadata removed successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to remove document', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/education/restore-default
   * Protected: Restore default verified student academic record.
   */
  restoreDefault: async (req: Request, res: Response): Promise<void> => {
    try {
      activeEducationRecords = JSON.parse(JSON.stringify(DEFAULT_EDUCATION_RECORDS));

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'EDUCATION_DEFAULT_RESTORED',
        resourceType: 'education',
        ipAddress: req.ip || '127.0.0.1',
        details: { timestamp: new Date().toISOString() },
      });

      sendSuccess(
        res,
        activeEducationRecords,
        'Education records restored to verified student baseline'
      );
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore default records', 'SERVER_ERROR', 500);
    }
  },
};

export default educationController;

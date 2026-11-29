import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { getSupabaseClient } from '../database/client';

export interface CertificationRecord {
  id: string;
  title: string;
  issuer_name: string;
  issuer_logo_url?: string;
  category: string;
  credential_id?: string;
  credential_url?: string;
  certificate_image_url?: string;
  certificate_pdf_url?: string;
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
  is_draft: boolean;
  is_archived: boolean;
  status: 'draft' | 'published' | 'archived';
  display_order: number;
  published_at?: string;
  created_at?: string;
  updated_at?: string;
}

// Confirmed Baseline Certification Records (Reflects genuine academic curriculum & technical specializations)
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
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 4,
    published_at: '2023-12-10T00:00:00Z',
    created_at: '2023-12-10T00:00:00Z',
    updated_at: '2024-11-20T00:00:00Z',
  },
];

// Fallback in-memory state
let localCertifications: CertificationRecord[] = JSON.parse(JSON.stringify(DEFAULT_CERTIFICATIONS));

export const certificationsController = {
  // Public: Get all published, visible, non-archived certifications
  getCertifications: async (req: Request, res: Response): Promise<void> => {
    try {
      const { category, search, featured } = req.query;
      const supabase = getSupabaseClient();

      if (supabase) {
        let query = supabase
          .from('certifications')
          .select(`
            *,
            organization:certification_organizations(id, name, logo_url, website_url)
          `)
          .eq('is_visible', true)
          .eq('is_archived', false)
          .eq('status', 'published')
          .order('display_order', { ascending: true });

        if (featured === 'true') {
          query = query.eq('is_featured', true);
        }

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          let result = data.map((item: any) => ({
            id: item.id,
            title: item.title,
            issuer_name: item.organization?.name || item.issuer_name || 'Academic Institution',
            issuer_logo_url: item.organization?.logo_url || item.issuer_logo_url,
            category: item.category || 'Software Engineering',
            credential_id: item.credential_id,
            credential_url: item.credential_url,
            certificate_image_url: item.certificate_image_url,
            certificate_pdf_url: item.certificate_pdf_url,
            issue_date: item.issue_date,
            expiration_date: item.expiration_date,
            does_not_expire: item.does_not_expire,
            description: item.description,
            related_skills: item.related_skills || [],
            related_projects: item.related_projects || [],
            related_education: item.related_education || [],
            related_experience: item.related_experience || [],
            is_featured: item.is_featured,
            is_visible: item.is_visible,
            is_draft: item.is_draft,
            is_archived: item.is_archived,
            status: item.status,
            display_order: item.display_order,
            published_at: item.published_at,
            created_at: item.created_at,
            updated_at: item.updated_at,
          }));

          if (category && category !== 'all') {
            result = result.filter((c: any) => c.category.toLowerCase() === String(category).toLowerCase());
          }
          if (search) {
            const s = String(search).toLowerCase();
            result = result.filter((c: any) =>
              c.title.toLowerCase().includes(s) ||
              c.issuer_name.toLowerCase().includes(s) ||
              (c.description && c.description.toLowerCase().includes(s)) ||
              c.related_skills.some((sk: string) => sk.toLowerCase().includes(s))
            );
          }

          sendSuccess(res, result, 'Certifications retrieved successfully');
          return;
        }
      }

      // In-memory fallback
      let result = localCertifications.filter(c => !c.is_archived && c.is_visible && (c.status === 'published' || !c.is_draft));
      if (category && category !== 'all') {
        result = result.filter(c => c.category.toLowerCase() === String(category).toLowerCase());
      }
      if (featured === 'true') {
        result = result.filter(c => c.is_featured);
      }
      if (search) {
        const s = String(search).toLowerCase();
        result = result.filter(c =>
          c.title.toLowerCase().includes(s) ||
          c.issuer_name.toLowerCase().includes(s) ||
          (c.description && c.description.toLowerCase().includes(s)) ||
          c.related_skills.some(sk => sk.toLowerCase().includes(s))
        );
      }

      result.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, result, 'Certifications retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch certifications', 'FETCH_CERTIFICATIONS_ERROR', 500);
    }
  },

  // Public: Get single certification by ID
  getCertificationById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const supabase = getSupabaseClient();

      if (supabase) {
        const { data, error } = await supabase
          .from('certifications')
          .select(`
            *,
            organization:certification_organizations(id, name, logo_url, website_url)
          `)
          .eq('id', id)
          .single();

        if (!error && data) {
          const formatted = {
            id: data.id,
            title: data.title,
            issuer_name: data.organization?.name || data.issuer_name || 'Academic Institution',
            issuer_logo_url: data.organization?.logo_url || data.issuer_logo_url,
            category: data.category || 'Software Engineering',
            credential_id: data.credential_id,
            credential_url: data.credential_url,
            certificate_image_url: data.certificate_image_url,
            certificate_pdf_url: data.certificate_pdf_url,
            issue_date: data.issue_date,
            expiration_date: data.expiration_date,
            does_not_expire: data.does_not_expire,
            description: data.description,
            related_skills: data.related_skills || [],
            related_projects: data.related_projects || [],
            related_education: data.related_education || [],
            related_experience: data.related_experience || [],
            is_featured: data.is_featured,
            is_visible: data.is_visible,
            is_draft: data.is_draft,
            is_archived: data.is_archived,
            status: data.status,
            display_order: data.display_order,
            published_at: data.published_at,
            created_at: data.created_at,
            updated_at: data.updated_at,
          };
          sendSuccess(res, formatted, 'Certification details retrieved successfully');
          return;
        }
      }

      const found = localCertifications.find(c => c.id === id);
      if (!found) {
        sendError(res, `Certification with ID "${id}" not found`, 'CERTIFICATION_NOT_FOUND', 404);
        return;
      }

      sendSuccess(res, found, 'Certification details retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch certification detail', 'FETCH_CERTIFICATION_ERROR', 500);
    }
  },

  // Admin: Get all certifications (including drafts, archived, hidden)
  getAllCertificationsAdmin: async (_req: Request, res: Response): Promise<void> => {
    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('certifications')
          .select(`
            *,
            organization:certification_organizations(id, name, logo_url, website_url)
          `)
          .order('display_order', { ascending: true });

        if (!error && data) {
          const formatted = data.map((item: any) => ({
            id: item.id,
            title: item.title,
            issuer_name: item.organization?.name || item.issuer_name || 'Academic Institution',
            issuer_logo_url: item.organization?.logo_url || item.issuer_logo_url,
            category: item.category || 'Software Engineering',
            credential_id: item.credential_id,
            credential_url: item.credential_url,
            certificate_image_url: item.certificate_image_url,
            certificate_pdf_url: item.certificate_pdf_url,
            issue_date: item.issue_date,
            expiration_date: item.expiration_date,
            does_not_expire: item.does_not_expire,
            description: item.description,
            related_skills: item.related_skills || [],
            related_projects: item.related_projects || [],
            related_education: item.related_education || [],
            related_experience: item.related_experience || [],
            is_featured: item.is_featured,
            is_visible: item.is_visible,
            is_draft: item.is_draft,
            is_archived: item.is_archived,
            status: item.status,
            display_order: item.display_order,
            published_at: item.published_at,
            created_at: item.created_at,
            updated_at: item.updated_at,
          }));
          sendSuccess(res, formatted, 'Admin certifications retrieved successfully');
          return;
        }
      }

      localCertifications.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localCertifications, 'Admin certifications retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch admin certifications', 'FETCH_ADMIN_CERTIFICATIONS_ERROR', 500);
    }
  },

  // Admin: Create Certification
  createCertification: async (req: Request, res: Response): Promise<void> => {
    try {
      const body = req.body;
      if (!body.title || !body.issuer_name) {
        sendError(res, 'Certification title and issuing organization are required fields', 'VALIDATION_ERROR', 400);
        return;
      }

      const newId = `cert-${Date.now()}`;
      const displayOrder = typeof body.display_order === 'number' ? body.display_order : localCertifications.length + 1;
      const doesNotExpire = body.does_not_expire !== undefined ? Boolean(body.does_not_expire) : !body.expiration_date;

      const newCert: CertificationRecord = {
        id: newId,
        title: body.title,
        issuer_name: body.issuer_name,
        issuer_logo_url: body.issuer_logo_url || '',
        category: body.category || 'Software Engineering',
        credential_id: body.credential_id || '',
        credential_url: body.credential_url || '',
        certificate_image_url: body.certificate_image_url || '',
        certificate_pdf_url: body.certificate_pdf_url || '',
        issue_date: body.issue_date || new Date().toISOString().split('T')[0],
        expiration_date: doesNotExpire ? null : (body.expiration_date || null),
        does_not_expire: doesNotExpire,
        description: body.description || '',
        related_skills: Array.isArray(body.related_skills) ? body.related_skills : [],
        related_projects: Array.isArray(body.related_projects) ? body.related_projects : [],
        related_education: Array.isArray(body.related_education) ? body.related_education : [],
        related_experience: Array.isArray(body.related_experience) ? body.related_experience : [],
        is_featured: Boolean(body.is_featured),
        is_visible: body.is_visible !== undefined ? Boolean(body.is_visible) : true,
        is_draft: body.is_draft !== undefined ? Boolean(body.is_draft) : false,
        is_archived: Boolean(body.is_archived),
        status: body.status || (body.is_draft ? 'draft' : 'published'),
        display_order: displayOrder,
        published_at: body.status === 'published' ? new Date().toISOString() : undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('certifications')
          .insert({
            title: newCert.title,
            issuer_name: newCert.issuer_name,
            issuer_logo_url: newCert.issuer_logo_url,
            category: newCert.category,
            credential_id: newCert.credential_id,
            credential_url: newCert.credential_url,
            certificate_image_url: newCert.certificate_image_url,
            certificate_pdf_url: newCert.certificate_pdf_url,
            issue_date: newCert.issue_date,
            expiration_date: newCert.expiration_date,
            does_not_expire: newCert.does_not_expire,
            description: newCert.description,
            related_skills: newCert.related_skills,
            related_projects: newCert.related_projects,
            related_education: newCert.related_education,
            related_experience: newCert.related_experience,
            is_featured: newCert.is_featured,
            is_visible: newCert.is_visible,
            is_draft: newCert.is_draft,
            is_archived: newCert.is_archived,
            status: newCert.status,
            display_order: newCert.display_order,
          })
          .select()
          .single();

        if (!error && data) {
          newCert.id = data.id;
        }
      }

      localCertifications.push(newCert);
      sendSuccess(res, newCert, 'Certification created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create certification', 'CREATE_CERTIFICATION_ERROR', 500);
    }
  },

  // Admin: Update Certification
  updateCertification: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const body = req.body;

      const index = localCertifications.findIndex(c => c.id === id);
      if (index === -1) {
        sendError(res, `Certification with ID ${id} not found`, 'CERTIFICATION_NOT_FOUND', 404);
        return;
      }

      const existing = localCertifications[index];
      const doesNotExpire = body.does_not_expire !== undefined ? Boolean(body.does_not_expire) : existing.does_not_expire;

      const updated: CertificationRecord = {
        ...existing,
        ...body,
        does_not_expire: doesNotExpire,
        expiration_date: doesNotExpire ? null : (body.expiration_date !== undefined ? body.expiration_date : existing.expiration_date),
        updated_at: new Date().toISOString(),
      };

      if (body.status === 'published' && existing.status !== 'published') {
        updated.published_at = new Date().toISOString();
        updated.is_draft = false;
      } else if (body.status === 'draft') {
        updated.is_draft = true;
      }

      localCertifications[index] = updated;

      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase
          .from('certifications')
          .update({
            title: updated.title,
            issuer_name: updated.issuer_name,
            issuer_logo_url: updated.issuer_logo_url,
            category: updated.category,
            credential_id: updated.credential_id,
            credential_url: updated.credential_url,
            certificate_image_url: updated.certificate_image_url,
            certificate_pdf_url: updated.certificate_pdf_url,
            issue_date: updated.issue_date,
            expiration_date: updated.expiration_date,
            does_not_expire: updated.does_not_expire,
            description: updated.description,
            related_skills: updated.related_skills,
            related_projects: updated.related_projects,
            related_education: updated.related_education,
            related_experience: updated.related_experience,
            is_featured: updated.is_featured,
            is_visible: updated.is_visible,
            is_draft: updated.is_draft,
            is_archived: updated.is_archived,
            status: updated.status,
            display_order: updated.display_order,
            updated_at: updated.updated_at,
          })
          .eq('id', id);
      }

      sendSuccess(res, updated, 'Certification updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update certification', 'UPDATE_CERTIFICATION_ERROR', 500);
    }
  },

  // Admin: Delete Certification
  deleteCertification: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const index = localCertifications.findIndex(c => c.id === id);
      if (index === -1) {
        sendError(res, `Certification with ID ${id} not found`, 'CERTIFICATION_NOT_FOUND', 404);
        return;
      }

      const deleted = localCertifications.splice(index, 1)[0];

      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase.from('certifications').delete().eq('id', id);
      }

      sendSuccess(res, deleted, 'Certification deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete certification', 'DELETE_CERTIFICATION_ERROR', 500);
    }
  },

  // Admin: Reorder Certifications
  reorderCertifications: async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderedIds } = req.body;
      if (!Array.isArray(orderedIds)) {
        sendError(res, 'orderedIds must be an array of certification IDs', 'VALIDATION_ERROR', 400);
        return;
      }

      orderedIds.forEach((id: string, index: number) => {
        const item = localCertifications.find(c => c.id === id);
        if (item) {
          item.display_order = index + 1;
        }
      });

      const supabase = getSupabaseClient();
      if (supabase) {
        for (let i = 0; i < orderedIds.length; i++) {
          await supabase.from('certifications').update({ display_order: i + 1 }).eq('id', orderedIds[i]);
        }
      }

      localCertifications.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localCertifications, 'Certifications reordered successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to reorder certifications', 'REORDER_CERTIFICATIONS_ERROR', 500);
    }
  },

  // Admin: Restore Baseline Certifications
  restoreDefaults: async (_req: Request, res: Response): Promise<void> => {
    try {
      localCertifications = JSON.parse(JSON.stringify(DEFAULT_CERTIFICATIONS));
      sendSuccess(res, localCertifications, 'Default baseline certifications restored successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore default certifications', 'RESTORE_ERROR', 500);
    }
  },
};

export default certificationsController;

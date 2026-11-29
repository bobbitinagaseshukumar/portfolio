import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { getSupabaseClient } from '../database/client';

export interface ExperienceDocument {
  id: string;
  title: string;
  file_url: string;
  file_type?: string;
}

export interface ExperienceRecord {
  id: string;
  title: string;
  slug: string;
  company_name: string;
  organization_logo_url?: string;
  organization_website_url?: string;
  organization_description?: string;
  category: string; // e.g. 'Professional', 'Academic', 'Volunteer', 'Research', 'Leadership'
  experience_type: string; // 'Full-time', 'Part-time', 'Internship', 'Freelance', 'Volunteer', 'Research', 'Leadership', 'Academic', 'Other'
  location: string;
  start_date: string;
  end_date?: string | null;
  is_current: boolean;
  description: string;
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
  related_skills: string[];
  related_projects: string[];
  documents: ExperienceDocument[];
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

// Confirmed Baseline Experience Records
// (Preserves genuine student background: B.Tech CSM at Vignan Lara, Student Tech Community Leadership, Open-Source WebGL research)
const DEFAULT_EXPERIENCES: ExperienceRecord[] = [
  {
    id: 'exp-1',
    title: 'Technical Lead & Full-Stack Developer',
    slug: 'technical-lead-student-community',
    company_name: 'Student Technical Community & Developer Club',
    organization_logo_url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=200&q=80',
    organization_website_url: 'https://vignanlara.org',
    organization_description: 'Active student technical community driving software workshops, project cohorts, and open-source hackathons.',
    category: 'Leadership & Community',
    experience_type: 'Leadership',
    location: 'Vadlamudi, Guntur, AP, India',
    start_date: '2024-06-01',
    end_date: null,
    is_current: true,
    description: 'Leading student development teams, mentoring peers in modern TypeScript and full-stack paradigms, and organizing hands-on technical workshops.',
    responsibilities: [
      'Organized weekly hands-on coding bootcamps focusing on Git, React, and Node.js fundamentals',
      'Architected internal student portal prototypes and review workflows for hackathon submissions',
      'Mentored 40+ engineering peers in web development and data structures principles',
    ],
    achievements: [
      'Coordinated technical events engaging 150+ student participants across CSM and CSE departments',
      'Designed technical competition problem statements and automated evaluation criteria',
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'Express', 'Git', 'GitHub', 'Tailwind CSS'],
    related_skills: ['Full-Stack Development', 'React', 'Node.js', 'Team Leadership', 'Mentorship'],
    related_projects: ['Full-Stack Developer CMS & Admin Portal'],
    documents: [],
    is_featured: true,
    is_visible: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 1,
    published_at: '2024-06-01T00:00:00Z',
    created_at: '2024-06-01T00:00:00Z',
    updated_at: '2024-11-20T00:00:00Z',
  },
  {
    id: 'exp-2',
    title: 'Open-Source WebGL & Creative Engineering Contributor',
    slug: 'opensource-webgl-contributor',
    company_name: 'Open-Source 3D Graphics Ecosystem',
    organization_logo_url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=200&q=80',
    organization_website_url: 'https://github.com/bobbitinagaseshukumar',
    organization_description: 'Independent open-source research and experimentation in WebGL, Three.js shaders, and interactive web graphics.',
    category: 'Research & Open Source',
    experience_type: 'Research',
    location: 'Remote',
    start_date: '2024-01-01',
    end_date: null,
    is_current: true,
    description: 'Experimenting with procedural vertex shaders, particle systems, GLSL mathematics, and real-time GPU rendering workflows.',
    responsibilities: [
      'Engineered procedural GLSL shaders for real-time shockwave fracturing and dynamic bloom',
      'Benchmarked rendering performance across mobile and desktop GPUs to prevent thermal throttling',
      'Documented WebGL shader patterns and reusable React Three Fiber scene synchronizers',
    ],
    achievements: [
      'Achieved stable 60 FPS on low-power devices with GPU instancing and procedural particle emitters',
      'Published open-source portfolio centerpiece codebases on GitHub',
    ],
    technologies: ['Three.js', 'WebGL', 'GLSL', 'React Three Fiber', 'TypeScript', 'Web Audio API'],
    related_skills: ['Three.js / WebGL', 'GLSL Shaders', 'Mathematics & Physics Simulations', 'Creative Engineering'],
    related_projects: ['Real-Time 3D Hulk Ground Smash Cinematic Portfolio'],
    documents: [],
    is_featured: true,
    is_visible: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 2,
    published_at: '2024-01-01T00:00:00Z',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-11-20T00:00:00Z',
  },
];

// Fallback in-memory state
let localExperiences: ExperienceRecord[] = JSON.parse(JSON.stringify(DEFAULT_EXPERIENCES));

export const experienceController = {
  // Public: Get all published, visible, non-archived experiences
  getExperience: async (req: Request, res: Response): Promise<void> => {
    try {
      const { category, type, search } = req.query;
      const supabase = getSupabaseClient();

      if (supabase) {
        let query = supabase
          .from('experiences')
          .select('*')
          .eq('is_visible', true)
          .eq('is_archived', false)
          .eq('status', 'published')
          .order('display_order', { ascending: true });

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          let result = data.map((item: any) => ({
            id: item.id,
            title: item.role_title || item.title,
            slug: item.slug || item.id,
            company_name: item.company_name,
            organization_logo_url: item.organization_logo_url,
            organization_website_url: item.organization_website_url,
            organization_description: item.organization_description,
            category: item.category || 'Professional',
            experience_type: item.experience_type || item.employment_type || 'Full-time',
            location: item.location || '',
            start_date: item.start_date,
            end_date: item.end_date,
            is_current: item.is_current,
            description: item.description || '',
            responsibilities: item.responsibilities || [],
            achievements: item.achievements || [],
            technologies: item.technologies || item.technologies_used || [],
            related_skills: item.related_skills || [],
            related_projects: item.related_projects || [],
            documents: item.documents || [],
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
            result = result.filter((e: any) => e.category.toLowerCase() === String(category).toLowerCase());
          }
          if (type && type !== 'all') {
            result = result.filter((e: any) => e.experience_type.toLowerCase() === String(type).toLowerCase());
          }
          if (search) {
            const s = String(search).toLowerCase();
            result = result.filter((e: any) =>
              e.title.toLowerCase().includes(s) ||
              e.company_name.toLowerCase().includes(s) ||
              e.description.toLowerCase().includes(s) ||
              e.technologies.some((t: string) => t.toLowerCase().includes(s))
            );
          }

          sendSuccess(res, result, 'Experience records retrieved successfully');
          return;
        }
      }

      // In-memory fallback
      let result = localExperiences.filter(e => !e.is_archived && e.is_visible && (e.status === 'published' || !e.is_draft));
      if (category && category !== 'all') {
        result = result.filter(e => e.category.toLowerCase() === String(category).toLowerCase());
      }
      if (type && type !== 'all') {
        result = result.filter(e => e.experience_type.toLowerCase() === String(type).toLowerCase());
      }
      if (search) {
        const s = String(search).toLowerCase();
        result = result.filter(e =>
          e.title.toLowerCase().includes(s) ||
          e.company_name.toLowerCase().includes(s) ||
          e.description.toLowerCase().includes(s) ||
          e.technologies.some(t => t.toLowerCase().includes(s))
        );
      }

      result.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, result, 'Experience records retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch experience records', 'FETCH_EXPERIENCES_ERROR', 500);
    }
  },

  // Public: Get single experience by slug or ID
  getExperienceBySlug: async (req: Request, res: Response): Promise<void> => {
    try {
      const { slugOrId } = req.params;
      const supabase = getSupabaseClient();

      if (supabase) {
        const { data, error } = await supabase
          .from('experiences')
          .select('*')
          .or(`slug.eq.${slugOrId},id.eq.${slugOrId}`)
          .single();

        if (!error && data) {
          const formatted = {
            id: data.id,
            title: data.role_title || data.title,
            slug: data.slug || data.id,
            company_name: data.company_name,
            organization_logo_url: data.organization_logo_url,
            organization_website_url: data.organization_website_url,
            organization_description: data.organization_description,
            category: data.category || 'Professional',
            experience_type: data.experience_type || data.employment_type || 'Full-time',
            location: data.location || '',
            start_date: data.start_date,
            end_date: data.end_date,
            is_current: data.is_current,
            description: data.description || '',
            responsibilities: data.responsibilities || [],
            achievements: data.achievements || [],
            technologies: data.technologies || data.technologies_used || [],
            related_skills: data.related_skills || [],
            related_projects: data.related_projects || [],
            documents: data.documents || [],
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
          sendSuccess(res, formatted, 'Experience detail retrieved successfully');
          return;
        }
      }

      const found = localExperiences.find(e => e.slug === slugOrId || e.id === slugOrId);
      if (!found) {
        sendError(res, `Experience entry with ID or slug "${slugOrId}" not found`, 'EXPERIENCE_NOT_FOUND', 404);
        return;
      }

      sendSuccess(res, found, 'Experience detail retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch experience detail', 'FETCH_EXPERIENCE_ERROR', 500);
    }
  },

  // Admin: Get all experience records (including drafts, archived, hidden)
  getAllExperiencesAdmin: async (_req: Request, res: Response): Promise<void> => {
    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('experiences')
          .select('*')
          .order('display_order', { ascending: true });

        if (!error && data) {
          const formatted = data.map((item: any) => ({
            id: item.id,
            title: item.role_title || item.title,
            slug: item.slug || item.id,
            company_name: item.company_name,
            organization_logo_url: item.organization_logo_url,
            organization_website_url: item.organization_website_url,
            organization_description: item.organization_description,
            category: item.category || 'Professional',
            experience_type: item.experience_type || item.employment_type || 'Full-time',
            location: item.location || '',
            start_date: item.start_date,
            end_date: item.end_date,
            is_current: item.is_current,
            description: item.description || '',
            responsibilities: item.responsibilities || [],
            achievements: item.achievements || [],
            technologies: item.technologies || item.technologies_used || [],
            related_skills: item.related_skills || [],
            related_projects: item.related_projects || [],
            documents: item.documents || [],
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
          sendSuccess(res, formatted, 'Admin experience records retrieved successfully');
          return;
        }
      }

      localExperiences.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localExperiences, 'Admin experience records retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch admin experiences', 'FETCH_ADMIN_EXPERIENCES_ERROR', 500);
    }
  },

  // Admin: Create Experience Record
  createExperience: async (req: Request, res: Response): Promise<void> => {
    try {
      const body = req.body;
      if (!body.title || !body.company_name || !body.start_date) {
        sendError(res, 'Role title, organization name, and start date are required fields', 'VALIDATION_ERROR', 400);
        return;
      }

      const generatedSlug = body.slug || `${body.title}-${body.company_name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const newId = `exp-${Date.now()}`;
      const displayOrder = typeof body.display_order === 'number' ? body.display_order : localExperiences.length + 1;

      const newExp: ExperienceRecord = {
        id: newId,
        title: body.title,
        slug: generatedSlug,
        company_name: body.company_name,
        organization_logo_url: body.organization_logo_url || '',
        organization_website_url: body.organization_website_url || '',
        organization_description: body.organization_description || '',
        category: body.category || 'Professional',
        experience_type: body.experience_type || 'Full-time',
        location: body.location || '',
        start_date: body.start_date,
        end_date: body.is_current ? null : (body.end_date || null),
        is_current: Boolean(body.is_current),
        description: body.description || '',
        responsibilities: Array.isArray(body.responsibilities) ? body.responsibilities : [],
        achievements: Array.isArray(body.achievements) ? body.achievements : [],
        technologies: Array.isArray(body.technologies) ? body.technologies : [],
        related_skills: Array.isArray(body.related_skills) ? body.related_skills : [],
        related_projects: Array.isArray(body.related_projects) ? body.related_projects : [],
        documents: Array.isArray(body.documents) ? body.documents : [],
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
          .from('experiences')
          .insert({
            company_name: newExp.company_name,
            role_title: newExp.title,
            slug: newExp.slug,
            organization_logo_url: newExp.organization_logo_url,
            organization_website_url: newExp.organization_website_url,
            organization_description: newExp.organization_description,
            category: newExp.category,
            experience_type: newExp.experience_type,
            employment_type: newExp.experience_type,
            location: newExp.location,
            start_date: newExp.start_date,
            end_date: newExp.end_date,
            is_current: newExp.is_current,
            description: newExp.description,
            responsibilities: newExp.responsibilities,
            achievements: newExp.achievements,
            technologies_used: newExp.technologies,
            related_skills: newExp.related_skills,
            related_projects: newExp.related_projects,
            documents: newExp.documents,
            is_featured: newExp.is_featured,
            is_visible: newExp.is_visible,
            is_draft: newExp.is_draft,
            is_archived: newExp.is_archived,
            status: newExp.status,
            display_order: newExp.display_order,
          })
          .select()
          .single();

        if (!error && data) {
          newExp.id = data.id;
        }
      }

      localExperiences.push(newExp);
      sendSuccess(res, newExp, 'Experience record created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create experience record', 'CREATE_EXPERIENCE_ERROR', 500);
    }
  },

  // Admin: Update Experience Record
  updateExperience: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const body = req.body;

      const index = localExperiences.findIndex(e => e.id === id);
      if (index === -1) {
        sendError(res, `Experience entry with ID ${id} not found`, 'EXPERIENCE_NOT_FOUND', 404);
        return;
      }

      const existing = localExperiences[index];
      const updated: ExperienceRecord = {
        ...existing,
        ...body,
        updated_at: new Date().toISOString(),
      };

      if (body.status === 'published' && existing.status !== 'published') {
        updated.published_at = new Date().toISOString();
        updated.is_draft = false;
      } else if (body.status === 'draft') {
        updated.is_draft = true;
      }

      if (updated.is_current) {
        updated.end_date = null;
      }

      localExperiences[index] = updated;

      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase
          .from('experiences')
          .update({
            company_name: updated.company_name,
            role_title: updated.title,
            slug: updated.slug,
            organization_logo_url: updated.organization_logo_url,
            organization_website_url: updated.organization_website_url,
            organization_description: updated.organization_description,
            category: updated.category,
            experience_type: updated.experience_type,
            employment_type: updated.experience_type,
            location: updated.location,
            start_date: updated.start_date,
            end_date: updated.end_date,
            is_current: updated.is_current,
            description: updated.description,
            responsibilities: updated.responsibilities,
            achievements: updated.achievements,
            technologies_used: updated.technologies,
            related_skills: updated.related_skills,
            related_projects: updated.related_projects,
            documents: updated.documents,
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

      sendSuccess(res, updated, 'Experience record updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update experience record', 'UPDATE_EXPERIENCE_ERROR', 500);
    }
  },

  // Admin: Delete Experience Record
  deleteExperience: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const index = localExperiences.findIndex(e => e.id === id);
      if (index === -1) {
        sendError(res, `Experience entry with ID ${id} not found`, 'EXPERIENCE_NOT_FOUND', 404);
        return;
      }

      const deleted = localExperiences.splice(index, 1)[0];

      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase.from('experiences').delete().eq('id', id);
      }

      sendSuccess(res, deleted, 'Experience record deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete experience record', 'DELETE_EXPERIENCE_ERROR', 500);
    }
  },

  // Admin: Reorder Experiences
  reorderExperiences: async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderedIds } = req.body;
      if (!Array.isArray(orderedIds)) {
        sendError(res, 'orderedIds must be an array of experience IDs', 'VALIDATION_ERROR', 400);
        return;
      }

      orderedIds.forEach((id: string, index: number) => {
        const item = localExperiences.find(e => e.id === id);
        if (item) {
          item.display_order = index + 1;
        }
      });

      const supabase = getSupabaseClient();
      if (supabase) {
        for (let i = 0; i < orderedIds.length; i++) {
          await supabase.from('experiences').update({ display_order: i + 1 }).eq('id', orderedIds[i]);
        }
      }

      localExperiences.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localExperiences, 'Experience records reordered successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to reorder experiences', 'REORDER_EXPERIENCES_ERROR', 500);
    }
  },

  // Admin: Restore Baseline Experiences
  restoreDefaults: async (_req: Request, res: Response): Promise<void> => {
    try {
      localExperiences = JSON.parse(JSON.stringify(DEFAULT_EXPERIENCES));
      sendSuccess(res, localExperiences, 'Default baseline experience records restored successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore default experiences', 'RESTORE_ERROR', 500);
    }
  },
};

export default experienceController;

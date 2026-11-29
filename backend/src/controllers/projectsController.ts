import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { getSupabaseClient } from '../database/client';

export interface ProjectCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  display_order: number;
  is_visible: boolean;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  alt_text: string;
  caption?: string;
  is_cover: boolean;
  display_order: number;
  created_at?: string;
}

export interface ProjectFeature {
  id: string;
  project_id: string;
  feature_text: string;
  display_order: number;
}

export interface ProjectRecord {
  id: string;
  title: string;
  slug: string;
  tagline?: string;
  description: string;
  detailed_description?: string;
  category_id?: string;
  category?: string;
  thumbnail_url?: string;
  cover_image_url?: string;
  github_url?: string;
  githubUrl?: string; // backwards compatibility
  live_url?: string;
  liveUrl?: string;
  demo_video_url?: string;
  start_date?: string;
  end_date?: string;
  project_status: 'planning' | 'in_progress' | 'completed' | 'maintenance' | 'archived';
  show_status: boolean;
  challenges?: string;
  solutions?: string;
  responsibilities?: string;
  future_improvements?: string;
  is_featured: boolean;
  is_visible: boolean;
  is_draft: boolean;
  is_archived: boolean;
  status: 'draft' | 'published' | 'archived';
  display_order: number;
  technologies: string[];
  tech?: string[]; // backwards compatibility
  images?: ProjectImage[];
  features?: string[];
  created_at?: string;
  updated_at?: string;
  published_at?: string;
}

const DEFAULT_CATEGORIES: ProjectCategory[] = [
  { id: 'cat-creative', name: 'Creative Engineering', slug: 'creative-engineering', description: 'Interactive WebGL, Three.js shaders & real-time graphics experiences', display_order: 1, is_visible: true },
  { id: 'cat-fullstack', name: 'Full-Stack Web', slug: 'full-stack-web', description: 'End-to-end cloud applications, scalable APIs & dynamic user interfaces', display_order: 2, is_visible: true },
  { id: 'cat-aiml', name: 'AI & Machine Learning', slug: 'ai-machine-learning', description: 'Intelligent decision models, neural agents & predictive systems', display_order: 3, is_visible: true },
  { id: 'cat-systems', name: 'Systems & Architecture', slug: 'systems-architecture', description: 'Distributed systems, performance engineering & microservices', display_order: 4, is_visible: true },
];

const DEFAULT_PROJECTS: ProjectRecord[] = [
  {
    id: 'proj-hulk-3d',
    title: 'Real-Time 3D Hulk Ground Smash Cinematic Portfolio',
    slug: 'hulk-3d-ground-smash-portfolio',
    tagline: 'High-octane WebGL interactive superhero experience with physics debris',
    description: 'Full-screen 3D WebGL ground smash intro with procedural physics debris, camera trauma, and GLSL shaders.',
    detailed_description: 'A cutting-edge interactive WebGL portfolio centerpiece utilizing Three.js and React Three Fiber. Features procedural physics shockwaves, customized vertex displacement shaders for ground fracturing, volumetric smoke particles, and dynamic spatial audio triggered by user interactions.',
    category_id: 'cat-creative',
    category: 'Creative Engineering',
    thumbnail_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    cover_image_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80',
    github_url: 'https://github.com/bobbitinagaseshukumar/portfolio',
    githubUrl: 'https://github.com/bobbitinagaseshukumar/portfolio',
    live_url: 'https://seshukumar.dev',
    liveUrl: 'https://seshukumar.dev',
    demo_video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    start_date: '2024-01-01',
    end_date: '2024-06-30',
    project_status: 'completed',
    show_status: true,
    challenges: 'Achieving 60fps on mobile devices while rendering over 20,000 instanced dust and debris mesh particles during high-velocity camera shake.',
    solutions: 'Implemented GPU instanced rendering, dynamic level-of-detail (LOD) degradation on low-tier hardware, and custom GLSL vertex shader calculations.',
    responsibilities: 'Engineered custom GLSL shaders, camera shake physics mathematics, React Three Fiber lifecycle hooks, and sound design synchronization.',
    future_improvements: 'Add WebGPU compute pass support for real-time fluid simulation and physics ragdoll collision.',
    is_featured: true,
    is_visible: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 1,
    technologies: ['Three.js', 'React', 'TypeScript', 'GLSL', 'Web Audio API'],
    tech: ['Three.js', 'React', 'TypeScript', 'GLSL', 'Web Audio API'],
    features: [
      'Procedural ground fracture shockwaves rendered at 60 FPS',
      'Realistic dual-frequency trauma-based camera shake formula',
      'Interactive cinematic lighting with dynamic shadows and bloom',
      'Adaptive performance manager with automatic resolution scaling',
    ],
    images: [
      {
        id: 'img-1',
        project_id: 'proj-hulk-3d',
        image_url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
        alt_text: 'Hulk 3D Ground Smash Impact Wave',
        caption: 'Impact wave shockwave render with particle instancing',
        is_cover: true,
        display_order: 1,
      },
      {
        id: 'img-2',
        project_id: 'proj-hulk-3d',
        image_url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
        alt_text: 'GLSL Wireframe Debris View',
        caption: 'Wireframe and vertex displacement debug view',
        is_cover: false,
        display_order: 2,
      },
    ],
    published_at: '2024-06-30T00:00:00Z',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-06-30T00:00:00Z',
  },
  {
    id: 'proj-portfolio-cms',
    title: 'Full-Stack Developer CMS & Admin Portal',
    slug: 'developer-portfolio-cms-admin-portal',
    tagline: 'Enterprise-grade headless content management with granular Row-Level Security',
    description: 'Multi-tier content management system with Supabase backend, real-time 3D background, and dynamic theme controls.',
    detailed_description: 'Comprehensive administrative dashboard architecture allowing real-time portfolio management, multi-device preview, verified email OTP authentication, audit logging, and asset optimization for multimedia delivery.',
    category_id: 'cat-fullstack',
    category: 'Full-Stack Web',
    thumbnail_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    cover_image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&q=80',
    github_url: 'https://github.com/bobbitinagaseshukumar',
    githubUrl: 'https://github.com/bobbitinagaseshukumar',
    live_url: 'https://admin.seshukumar.dev',
    liveUrl: 'https://admin.seshukumar.dev',
    start_date: '2024-07-01',
    end_date: '2024-11-28',
    project_status: 'completed',
    show_status: true,
    challenges: 'Strict security enforcement preventing unauthorized modification while enabling fast sub-50ms API responses for public visitors.',
    solutions: 'PostgreSQL Row-Level Security policies combined with Express server-side session guards and optimized indexed database queries.',
    responsibilities: 'Architected REST API, PostgreSQL schema, OTP authentication flows, and responsive Admin UI.',
    future_improvements: 'Introduce Webhook notifications and activity digest subscriptions.',
    is_featured: true,
    is_visible: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 2,
    technologies: ['Node.js', 'Express', 'React', 'Supabase', 'Tailwind CSS', 'TypeScript'],
    tech: ['Node.js', 'Express', 'React', 'Supabase', 'Tailwind CSS', 'TypeScript'],
    features: [
      'JWT and OTP-authenticated administrative dashboard',
      'Instant draft-to-publish toggles and real-time live site updates',
      'Interactive multi-viewport device preview (Desktop, Tablet, Mobile)',
      'Storage bucket integration with MIME validation and secure upload',
    ],
    images: [
      {
        id: 'img-3',
        project_id: 'proj-portfolio-cms',
        image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
        alt_text: 'Admin Dashboard Overview',
        caption: 'Analytics and project management control panel',
        is_cover: true,
        display_order: 1,
      },
    ],
    published_at: '2024-11-28T00:00:00Z',
    created_at: '2024-07-01T00:00:00Z',
    updated_at: '2024-11-28T00:00:00Z',
  },
  {
    id: 'proj-ml-agent',
    title: 'Neural Decision & Machine Learning Reasoning Engine',
    slug: 'neural-decision-ml-reasoning-engine',
    tagline: 'High-throughput predictive scoring and automated decision graphs',
    description: 'High-throughput decision tree and neural agent architecture for real-time anomaly detection and predictive evaluation.',
    detailed_description: 'An advanced machine learning decision engine capable of processing time-series signals and structured telemetry to classify system anomalies, evaluate performance degradation, and optimize execution pipelines.',
    category_id: 'cat-aiml',
    category: 'AI & Machine Learning',
    thumbnail_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    cover_image_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80',
    github_url: 'https://github.com/bobbitinagaseshukumar/ml-reasoning-engine',
    githubUrl: 'https://github.com/bobbitinagaseshukumar/ml-reasoning-engine',
    start_date: '2024-09-01',
    project_status: 'in_progress',
    show_status: true,
    challenges: 'Minimizing classification latency under high request concurrency without sacrificing accuracy.',
    solutions: 'Model quantization, batched tensor inference, and vector caching layer.',
    responsibilities: 'Designed pipeline data preprocessing, model training scripts, and benchmark harness.',
    future_improvements: 'Integration with streaming Kafka topics for real-time IoT feeds.',
    is_featured: false,
    is_visible: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 3,
    technologies: ['Python', 'NumPy', 'Pandas', 'Scikit-Learn', 'FastAPI', 'Docker'],
    tech: ['Python', 'NumPy', 'Pandas', 'Scikit-Learn', 'FastAPI', 'Docker'],
    features: [
      'Sub-15ms inference latency on multi-variable telemetry streams',
      'Automated outlier detection and automated feature importance scaling',
      'Containerized microservice packaging with health telemetry',
    ],
    images: [],
    published_at: '2024-10-15T00:00:00Z',
    created_at: '2024-09-01T00:00:00Z',
    updated_at: '2024-11-20T00:00:00Z',
  },
];

// In-memory store for fallback/dev/mock mode when Supabase is not configured
let localProjects: ProjectRecord[] = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
let localCategories: ProjectCategory[] = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));

export const projectsController = {
  // Public Catalog: Return published, visible, non-archived projects
  getProjects: async (req: Request, res: Response): Promise<void> => {
    try {
      const { category, search, featured } = req.query;

      const supabase = getSupabaseClient();
      if (supabase) {
        let query = supabase
          .from('projects')
          .select(`
            id, title, slug, tagline, description, detailed_description,
            category_id, thumbnail_url, cover_image_url, github_url, live_url, demo_video_url,
            start_date, end_date, project_status, show_status, challenges, solutions, responsibilities,
            future_improvements, is_featured, is_visible, is_draft, is_archived, status, display_order,
            created_at, updated_at, published_at,
            category:project_categories(id, name, slug),
            images:project_images(id, image_url, alt_text, caption, is_cover, display_order),
            features:project_features(id, feature_text, display_order),
            project_technologies(technology:technologies(id, name))
          `)
          .eq('is_visible', true)
          .eq('is_archived', false)
          .order('display_order', { ascending: true });

        if (featured === 'true') {
          query = query.eq('is_featured', true);
        }

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          const formatted = data.map((item: any) => {
            const techList = item.project_technologies?.map((pt: any) => pt.technology?.name).filter(Boolean) || [];
            return {
              ...item,
              category: item.category?.name || 'Uncategorized',
              category_slug: item.category?.slug,
              githubUrl: item.github_url,
              liveUrl: item.live_url,
              technologies: techList.length > 0 ? techList : ['TypeScript', 'React'],
              tech: techList.length > 0 ? techList : ['TypeScript', 'React'],
              features: item.features?.sort((a: any, b: any) => a.display_order - b.display_order).map((f: any) => f.feature_text) || [],
              images: item.images?.sort((a: any, b: any) => a.display_order - b.display_order) || [],
            };
          });

          let result = formatted;
          if (category) {
            result = result.filter((p: any) => p.category?.toLowerCase() === String(category).toLowerCase() || p.category_slug === category);
          }
          if (search) {
            const s = String(search).toLowerCase();
            result = result.filter((p: any) => p.title.toLowerCase().includes(s) || p.description.toLowerCase().includes(s));
          }

          sendSuccess(res, result, 'Projects showcase retrieved successfully');
          return;
        }
      }

      // In-memory fallback
      let result = localProjects.filter(p => !p.is_archived && p.is_visible && (p.status === 'published' || !p.is_draft));
      if (category && category !== 'all') {
        const catObj = localCategories.find(c => c.slug === category || c.name.toLowerCase() === String(category).toLowerCase());
        const catName = catObj ? catObj.name : String(category);
        result = result.filter(p => p.category?.toLowerCase() === catName.toLowerCase() || p.category_id === category);
      }
      if (featured === 'true') {
        result = result.filter(p => p.is_featured);
      }
      if (search) {
        const s = String(search).toLowerCase();
        result = result.filter(p => p.title.toLowerCase().includes(s) || p.description.toLowerCase().includes(s) || p.technologies.some(t => t.toLowerCase().includes(s)));
      }

      result.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, result, 'Projects showcase retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch projects', 'FETCH_PROJECTS_ERROR', 500);
    }
  },

  // Public: Get Project Details by Slug or ID
  getProjectBySlug: async (req: Request, res: Response): Promise<void> => {
    try {
      const { slugOrId } = req.params;

      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('projects')
          .select(`
            id, title, slug, tagline, description, detailed_description,
            category_id, thumbnail_url, cover_image_url, github_url, live_url, demo_video_url,
            start_date, end_date, project_status, show_status, challenges, solutions, responsibilities,
            future_improvements, is_featured, is_visible, is_draft, is_archived, status, display_order,
            created_at, updated_at, published_at,
            category:project_categories(id, name, slug),
            images:project_images(id, image_url, alt_text, caption, is_cover, display_order),
            features:project_features(id, feature_text, display_order),
            project_technologies(technology:technologies(id, name))
          `)
          .or(`slug.eq.${slugOrId},id.eq.${slugOrId}`)
          .single();

        if (!error && data) {
          const techList = data.project_technologies?.map((pt: any) => pt.technology?.name).filter(Boolean) || [];
          const categoryObj = Array.isArray(data.category) ? data.category[0] : data.category;
          const project = {
            ...data,
            category: categoryObj?.name || 'Uncategorized',
            category_slug: categoryObj?.slug,
            githubUrl: data.github_url,
            liveUrl: data.live_url,
            technologies: techList.length > 0 ? techList : ['TypeScript', 'React'],
            tech: techList.length > 0 ? techList : ['TypeScript', 'React'],
            features: data.features?.sort((a: any, b: any) => a.display_order - b.display_order).map((f: any) => f.feature_text) || [],
            images: data.images?.sort((a: any, b: any) => a.display_order - b.display_order) || [],
          };
          sendSuccess(res, project, 'Project details retrieved successfully');
          return;
        }
      }

      const found = localProjects.find(p => p.slug === slugOrId || p.id === slugOrId);
      if (!found) {
        sendError(res, `Project with slug or ID "${slugOrId}" not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }

      sendSuccess(res, found, 'Project details retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch project detail', 'FETCH_PROJECT_ERROR', 500);
    }
  },

  // Admin: Get all projects (including drafts, archived, hidden)
  getAllProjectsAdmin: async (_req: Request, res: Response): Promise<void> => {
    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('projects')
          .select(`
            *,
            category:project_categories(id, name, slug),
            images:project_images(id, image_url, alt_text, caption, is_cover, display_order),
            features:project_features(id, feature_text, display_order),
            project_technologies(technology:technologies(id, name))
          `)
          .order('display_order', { ascending: true });

        if (!error && data) {
          const formatted = data.map((item: any) => {
            const techList = item.project_technologies?.map((pt: any) => pt.technology?.name).filter(Boolean) || [];
            return {
              ...item,
              category: item.category?.name || 'Uncategorized',
              category_slug: item.category?.slug,
              githubUrl: item.github_url,
              liveUrl: item.live_url,
              technologies: techList,
              tech: techList,
              features: item.features?.sort((a: any, b: any) => a.display_order - b.display_order).map((f: any) => f.feature_text) || [],
              images: item.images?.sort((a: any, b: any) => a.display_order - b.display_order) || [],
            };
          });
          sendSuccess(res, formatted, 'Admin projects retrieved successfully');
          return;
        }
      }

      localProjects.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localProjects, 'Admin projects retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch admin projects', 'FETCH_ADMIN_PROJECTS_ERROR', 500);
    }
  },

  // Admin: Create Project
  createProject: async (req: Request, res: Response): Promise<void> => {
    try {
      const body = req.body;
      if (!body.title || !body.description) {
        sendError(res, 'Title and description are required fields', 'VALIDATION_ERROR', 400);
        return;
      }

      const generatedSlug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const newId = `proj-${Date.now()}`;
      const displayOrder = typeof body.display_order === 'number' ? body.display_order : localProjects.length + 1;

      const newProject: ProjectRecord = {
        id: newId,
        title: body.title,
        slug: generatedSlug,
        tagline: body.tagline || '',
        description: body.description,
        detailed_description: body.detailed_description || '',
        category_id: body.category_id || 'cat-fullstack',
        category: body.category || 'Full-Stack Web',
        thumbnail_url: body.thumbnail_url || '',
        cover_image_url: body.cover_image_url || '',
        github_url: body.github_url || body.githubUrl || '',
        githubUrl: body.github_url || body.githubUrl || '',
        live_url: body.live_url || body.liveUrl || '',
        liveUrl: body.live_url || body.liveUrl || '',
        demo_video_url: body.demo_video_url || '',
        start_date: body.start_date || null,
        end_date: body.end_date || null,
        project_status: body.project_status || 'completed',
        show_status: body.show_status !== undefined ? body.show_status : true,
        challenges: body.challenges || '',
        solutions: body.solutions || '',
        responsibilities: body.responsibilities || '',
        future_improvements: body.future_improvements || '',
        is_featured: Boolean(body.is_featured),
        is_visible: body.is_visible !== undefined ? Boolean(body.is_visible) : true,
        is_draft: body.is_draft !== undefined ? Boolean(body.is_draft) : false,
        is_archived: Boolean(body.is_archived),
        status: body.status || (body.is_draft ? 'draft' : 'published'),
        display_order: displayOrder,
        technologies: Array.isArray(body.technologies) ? body.technologies : (body.tech || []),
        tech: Array.isArray(body.technologies) ? body.technologies : (body.tech || []),
        features: Array.isArray(body.features) ? body.features : [],
        images: Array.isArray(body.images) ? body.images : [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        published_at: body.status === 'published' ? new Date().toISOString() : undefined,
      };

      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('projects')
          .insert({
            title: newProject.title,
            slug: newProject.slug,
            tagline: newProject.tagline,
            description: newProject.description,
            detailed_description: newProject.detailed_description,
            category_id: newProject.category_id,
            thumbnail_url: newProject.thumbnail_url,
            cover_image_url: newProject.cover_image_url,
            github_url: newProject.github_url,
            live_url: newProject.live_url,
            demo_video_url: newProject.demo_video_url,
            start_date: newProject.start_date,
            end_date: newProject.end_date,
            project_status: newProject.project_status,
            show_status: newProject.show_status,
            challenges: newProject.challenges,
            solutions: newProject.solutions,
            responsibilities: newProject.responsibilities,
            future_improvements: newProject.future_improvements,
            is_featured: newProject.is_featured,
            is_visible: newProject.is_visible,
            is_draft: newProject.is_draft,
            is_archived: newProject.is_archived,
            status: newProject.status,
            display_order: newProject.display_order,
          })
          .select()
          .single();

        if (!error && data) {
          newProject.id = data.id;
        }
      }

      localProjects.push(newProject);
      sendSuccess(res, newProject, 'Project created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create project', 'CREATE_PROJECT_ERROR', 500);
    }
  },

  // Admin: Update Project
  updateProject: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const body = req.body;

      const index = localProjects.findIndex(p => p.id === id);
      if (index === -1) {
        sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }

      const existing = localProjects[index];
      const updated: ProjectRecord = {
        ...existing,
        ...body,
        githubUrl: body.github_url !== undefined ? body.github_url : (body.githubUrl !== undefined ? body.githubUrl : existing.githubUrl),
        github_url: body.github_url !== undefined ? body.github_url : (body.githubUrl !== undefined ? body.githubUrl : existing.github_url),
        liveUrl: body.live_url !== undefined ? body.live_url : (body.liveUrl !== undefined ? body.liveUrl : existing.liveUrl),
        live_url: body.live_url !== undefined ? body.live_url : (body.liveUrl !== undefined ? body.liveUrl : existing.live_url),
        technologies: body.technologies ? body.technologies : (body.tech ? body.tech : existing.technologies),
        tech: body.technologies ? body.technologies : (body.tech ? body.tech : existing.tech),
        updated_at: new Date().toISOString(),
      };

      if (body.status === 'published' && existing.status !== 'published') {
        updated.published_at = new Date().toISOString();
        updated.is_draft = false;
      } else if (body.status === 'draft') {
        updated.is_draft = true;
      }

      localProjects[index] = updated;

      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase
          .from('projects')
          .update({
            title: updated.title,
            slug: updated.slug,
            tagline: updated.tagline,
            description: updated.description,
            detailed_description: updated.detailed_description,
            category_id: updated.category_id,
            thumbnail_url: updated.thumbnail_url,
            cover_image_url: updated.cover_image_url,
            github_url: updated.github_url,
            live_url: updated.live_url,
            demo_video_url: updated.demo_video_url,
            start_date: updated.start_date,
            end_date: updated.end_date,
            project_status: updated.project_status,
            show_status: updated.show_status,
            challenges: updated.challenges,
            solutions: updated.solutions,
            responsibilities: updated.responsibilities,
            future_improvements: updated.future_improvements,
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

      sendSuccess(res, updated, 'Project updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update project', 'UPDATE_PROJECT_ERROR', 500);
    }
  },

  // Admin: Delete Project
  deleteProject: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const index = localProjects.findIndex(p => p.id === id);
      if (index === -1) {
        sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }

      const deleted = localProjects.splice(index, 1)[0];

      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase.from('projects').delete().eq('id', id);
      }

      sendSuccess(res, deleted, 'Project deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete project', 'DELETE_PROJECT_ERROR', 500);
    }
  },

  // Admin: Duplicate Project
  duplicateProject: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const source = localProjects.find(p => p.id === id);
      if (!source) {
        sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }

      const timestamp = Date.now();
      const newSlug = `${source.slug}-copy-${timestamp.toString().slice(-4)}`;
      const duplicated: ProjectRecord = {
        ...JSON.parse(JSON.stringify(source)),
        id: `proj-${timestamp}`,
        title: `${source.title} (Copy)`,
        slug: newSlug,
        is_draft: true,
        status: 'draft',
        is_visible: false,
        display_order: localProjects.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        published_at: undefined,
      };

      localProjects.push(duplicated);

      const supabase = getSupabaseClient();
      if (supabase) {
        const { data } = await supabase
          .from('projects')
          .insert({
            title: duplicated.title,
            slug: duplicated.slug,
            tagline: duplicated.tagline,
            description: duplicated.description,
            detailed_description: duplicated.detailed_description,
            category_id: duplicated.category_id,
            thumbnail_url: duplicated.thumbnail_url,
            cover_image_url: duplicated.cover_image_url,
            github_url: duplicated.github_url,
            live_url: duplicated.live_url,
            demo_video_url: duplicated.demo_video_url,
            start_date: duplicated.start_date,
            end_date: duplicated.end_date,
            project_status: duplicated.project_status,
            show_status: duplicated.show_status,
            challenges: duplicated.challenges,
            solutions: duplicated.solutions,
            responsibilities: duplicated.responsibilities,
            future_improvements: duplicated.future_improvements,
            is_featured: false,
            is_visible: false,
            is_draft: true,
            is_archived: false,
            status: 'draft',
            display_order: duplicated.display_order,
          })
          .select()
          .single();

        if (data) {
          duplicated.id = data.id;
        }
      }

      sendSuccess(res, duplicated, 'Project duplicated successfully as draft', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to duplicate project', 'DUPLICATE_PROJECT_ERROR', 500);
    }
  },

  // Admin: Reorder Projects
  reorderProjects: async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderedIds } = req.body;
      if (!Array.isArray(orderedIds)) {
        sendError(res, 'orderedIds must be an array of project IDs', 'VALIDATION_ERROR', 400);
        return;
      }

      orderedIds.forEach((id: string, index: number) => {
        const p = localProjects.find(item => item.id === id);
        if (p) {
          p.display_order = index + 1;
        }
      });

      const supabase = getSupabaseClient();
      if (supabase) {
        for (let i = 0; i < orderedIds.length; i++) {
          await supabase.from('projects').update({ display_order: i + 1 }).eq('id', orderedIds[i]);
        }
      }

      localProjects.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localProjects, 'Projects reordered successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to reorder projects', 'REORDER_PROJECTS_ERROR', 500);
    }
  },

  // Categories: List all categories
  getCategories: async (_req: Request, res: Response): Promise<void> => {
    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('project_categories')
          .select('*')
          .order('display_order', { ascending: true });

        if (!error && data && data.length > 0) {
          sendSuccess(res, data, 'Project categories retrieved successfully');
          return;
        }
      }

      localCategories.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localCategories, 'Project categories retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch categories', 'FETCH_CATEGORIES_ERROR', 500);
    }
  },

  // Admin: Create Category
  createCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, description } = req.body;
      if (!name) {
        sendError(res, 'Category name is required', 'VALIDATION_ERROR', 400);
        return;
      }

      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const newCat: ProjectCategory = {
        id: `cat-${Date.now()}`,
        name,
        slug,
        description: description || '',
        display_order: localCategories.length + 1,
        is_visible: true,
      };

      const supabase = getSupabaseClient();
      if (supabase) {
        const { data } = await supabase
          .from('project_categories')
          .insert({ name: newCat.name, slug: newCat.slug, description: newCat.description, display_order: newCat.display_order })
          .select()
          .single();
        if (data) newCat.id = data.id;
      }

      localCategories.push(newCat);
      sendSuccess(res, newCat, 'Category created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create category', 'CREATE_CATEGORY_ERROR', 500);
    }
  },

  // Admin: Update Category
  updateCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { name, description, is_visible, display_order } = req.body;

      const cat = localCategories.find(c => c.id === id);
      if (!cat) {
        sendError(res, `Category with ID ${id} not found`, 'CATEGORY_NOT_FOUND', 404);
        return;
      }

      if (name) {
        cat.name = name;
        cat.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      }
      if (description !== undefined) cat.description = description;
      if (is_visible !== undefined) cat.is_visible = Boolean(is_visible);
      if (display_order !== undefined) cat.display_order = Number(display_order);

      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase.from('project_categories').update({
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          is_visible: cat.is_visible,
          display_order: cat.display_order,
        }).eq('id', id);
      }

      sendSuccess(res, cat, 'Category updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update category', 'UPDATE_CATEGORY_ERROR', 500);
    }
  },

  // Admin: Delete Category with safe project re-assignment
  deleteCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { reassignToId } = req.body;

      const catIndex = localCategories.findIndex(c => c.id === id);
      if (catIndex === -1) {
        sendError(res, `Category with ID ${id} not found`, 'CATEGORY_NOT_FOUND', 404);
        return;
      }

      // Reassign projects to default or specified category
      const targetCatId = reassignToId || (localCategories.find(c => c.id !== id)?.id || 'cat-fullstack');
      const targetCat = localCategories.find(c => c.id === targetCatId);

      localProjects.forEach(p => {
        if (p.category_id === id) {
          p.category_id = targetCatId;
          p.category = targetCat?.name || 'Full-Stack Web';
        }
      });

      const deleted = localCategories.splice(catIndex, 1)[0];

      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase.from('projects').update({ category_id: targetCatId }).eq('category_id', id);
        await supabase.from('project_categories').delete().eq('id', id);
      }

      sendSuccess(res, { deleted, reassignedTo: targetCatId }, 'Category deleted and projects safely reassigned');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete category', 'DELETE_CATEGORY_ERROR', 500);
    }
  },

  // Admin: Upload project image (mock & storage placeholder)
  uploadProjectImage: async (req: Request, res: Response): Promise<void> => {
    try {
      const { projectId } = req.params;
      const { imageUrl, altText, caption, isCover } = req.body;

      if (!imageUrl) {
        sendError(res, 'imageUrl is required', 'VALIDATION_ERROR', 400);
        return;
      }

      const p = localProjects.find(item => item.id === projectId);
      if (!p) {
        sendError(res, `Project with ID ${projectId} not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }

      if (!p.images) p.images = [];

      const newImage: ProjectImage = {
        id: `img-${Date.now()}`,
        project_id: projectId,
        image_url: imageUrl,
        alt_text: altText || p.title,
        caption: caption || '',
        is_cover: Boolean(isCover),
        display_order: p.images.length + 1,
        created_at: new Date().toISOString(),
      };

      if (newImage.is_cover) {
        p.images.forEach(img => { img.is_cover = false; });
        p.cover_image_url = newImage.image_url;
      }

      p.images.push(newImage);

      sendSuccess(res, newImage, 'Project image uploaded successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to upload project image', 'UPLOAD_IMAGE_ERROR', 500);
    }
  },

  // Admin: Delete project image
  deleteProjectImage: async (req: Request, res: Response): Promise<void> => {
    try {
      const { projectId, imageId } = req.params;
      const p = localProjects.find(item => item.id === projectId);
      if (!p || !p.images) {
        sendError(res, 'Project or project image not found', 'NOT_FOUND', 404);
        return;
      }

      const idx = p.images.findIndex(img => img.id === imageId);
      if (idx === -1) {
        sendError(res, `Image with ID ${imageId} not found`, 'IMAGE_NOT_FOUND', 404);
        return;
      }

      const removed = p.images.splice(idx, 1)[0];
      if (removed.is_cover && p.images.length > 0) {
        p.images[0].is_cover = true;
        p.cover_image_url = p.images[0].image_url;
      } else if (p.images.length === 0) {
        p.cover_image_url = '';
      }

      sendSuccess(res, removed, 'Project image deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete project image', 'DELETE_IMAGE_ERROR', 500);
    }
  },

  // Admin: Restore Baseline Projects
  restoreDefaults: async (_req: Request, res: Response): Promise<void> => {
    try {
      localProjects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
      localCategories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
      sendSuccess(res, localProjects, 'Default baseline projects restored successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore default projects', 'RESTORE_ERROR', 500);
    }
  },
};

export default projectsController;

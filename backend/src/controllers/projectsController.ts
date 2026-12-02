import crypto from 'crypto';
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
  original_image_url?: string;
  alt_text: string;
  caption?: string;
  is_cover: boolean;
  display_order: number;
  created_at?: string;
}

export interface ProjectVideo {
  id: string;
  project_id: string;
  title: string;
  video_url: string;
  thumbnail_url?: string;
  source_type: 'upload' | 'youtube' | 'vimeo' | 'loom' | 'custom_url';
  duration_label?: string;
  description?: string;
  is_featured: boolean;
  is_visible: boolean;
  display_order: number;
  created_at?: string;
}

export interface ProjectDocument {
  id: string;
  project_id: string;
  title: string;
  file_url: string;
  file_type: string;
  mime_type?: string;
  file_size?: number;
  description?: string;
  is_private: boolean;
  is_visible: boolean;
  display_order: number;
  created_at?: string;
}

export interface ProjectLinkItem {
  id: string;
  project_id: string;
  label: string;
  url: string;
  icon_key: string;
  display_order: number;
  created_at?: string;
}

export interface ProjectIdeaRecord {
  id: string;
  project_id?: string | null;
  title: string;
  problem_statement?: string;
  proposed_solution?: string;
  objective?: string;
  target_users?: string;
  core_features: string[];
  proposed_technologies: string[];
  architecture_notes?: string;
  roadmap?: string;
  challenges?: string;
  future_improvements?: string;
  research_references: Array<{ label: string; url: string }>;
  supporting_media: Array<{ title: string; url: string; type: string }>;
  status: 'idea' | 'researching' | 'planning' | 'in_development' | 'testing' | 'completed' | 'archived';
  is_private: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectDisplaySettings {
  showThumbnail: boolean;
  showGallery: boolean;
  showVideos: boolean;
  showDocuments: boolean;
  showTechStack: boolean;
  showStatusBadge: boolean;
  showLinks: boolean;
  showCaseStudy: boolean;
}

export const DEFAULT_PROJECT_DISPLAY_SETTINGS: ProjectDisplaySettings = {
  showThumbnail: true,
  showGallery: true,
  showVideos: true,
  showDocuments: true,
  showTechStack: true,
  showStatusBadge: true,
  showLinks: true,
  showCaseStudy: true,
};

export interface ProjectRecord {
  id: string;
  title: string;
  slug: string;
  tagline?: string;
  description: string;
  detailed_description?: string;
  category_id?: string | null;
  category?: string;
  thumbnail_url?: string;
  cover_image_url?: string;
  github_url?: string;
  githubUrl?: string;
  live_url?: string;
  liveUrl?: string;
  demo_video_url?: string;
  start_date?: string | null;
  end_date?: string | null;
  project_status: 'planning' | 'in_progress' | 'completed' | 'maintenance' | 'archived';
  show_status: boolean;
  challenges?: string;
  solutions?: string;
  responsibilities?: string;
  future_improvements?: string;
  is_featured: boolean;
  is_visible: boolean;
  show_on_homepage: boolean;
  show_on_projects_page: boolean;
  is_draft: boolean;
  is_archived: boolean;
  status: 'draft' | 'published' | 'archived';
  display_order: number;
  technologies: string[];
  tech?: string[];
  display_settings?: ProjectDisplaySettings;
  images?: ProjectImage[];
  videos?: ProjectVideo[];
  documents?: ProjectDocument[];
  links?: ProjectLinkItem[];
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
    show_on_homepage: true,
    show_on_projects_page: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 1,
    technologies: ['Three.js', 'React', 'TypeScript', 'GLSL', 'Web Audio API'],
    tech: ['Three.js', 'React', 'TypeScript', 'GLSL', 'Web Audio API'],
    display_settings: { ...DEFAULT_PROJECT_DISPLAY_SETTINGS },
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
    videos: [],
    documents: [],
    links: [],
    published_at: '2024-06-30T00:00:00Z',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-06-30T00:00:00Z',
  },
  {
    id: 'proj-portfolio-cms',
    title: 'Full-Stack Developer CMS & Admin Portal',
    slug: 'developer-portfolio-cms-admin-portal',
    tagline: 'Enterprise-grade headless content management with Neon PostgreSQL',
    description: 'Multi-tier content management system with Neon PostgreSQL backend, visual live preview, and dynamic theme controls.',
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
    solutions: 'Neon PostgreSQL relational schema combined with Express server-side session guards and indexed database queries.',
    responsibilities: 'Architected REST API, PostgreSQL schema, OTP authentication flows, and responsive Admin UI.',
    future_improvements: 'Introduce Webhook notifications and activity digest subscriptions.',
    is_featured: true,
    is_visible: true,
    show_on_homepage: true,
    show_on_projects_page: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 2,
    technologies: ['Node.js', 'Express', 'React', 'PostgreSQL', 'Tailwind CSS', 'TypeScript'],
    tech: ['Node.js', 'Express', 'React', 'PostgreSQL', 'Tailwind CSS', 'TypeScript'],
    display_settings: { ...DEFAULT_PROJECT_DISPLAY_SETTINGS },
    features: [
      'JWT and OTP-authenticated administrative dashboard',
      'Instant draft-to-publish toggles and real-time live site updates',
      'Interactive multi-viewport device preview (Desktop, Tablet, Mobile)',
      'Media management integration with interactive image cropping',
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
    videos: [],
    documents: [],
    links: [],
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
    show_on_homepage: true,
    show_on_projects_page: true,
    is_draft: false,
    is_archived: false,
    status: 'published',
    display_order: 3,
    technologies: ['Python', 'NumPy', 'Pandas', 'Scikit-Learn', 'FastAPI', 'Docker'],
    tech: ['Python', 'NumPy', 'Pandas', 'Scikit-Learn', 'FastAPI', 'Docker'],
    display_settings: { ...DEFAULT_PROJECT_DISPLAY_SETTINGS },
    features: [
      'Sub-15ms inference latency on multi-variable telemetry streams',
      'Automated outlier detection and automated feature importance scaling',
      'Containerized microservice packaging with health telemetry',
    ],
    images: [],
    videos: [],
    documents: [],
    links: [],
    published_at: '2024-10-15T00:00:00Z',
    created_at: '2024-09-01T00:00:00Z',
    updated_at: '2024-11-20T00:00:00Z',
  },
];

let localProjects: ProjectRecord[] = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
let localCategories: ProjectCategory[] = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
let localIdeas: ProjectIdeaRecord[] = [];
let pgSeedAttempted = false;

async function ensurePgBaselineProjects(pool: Pool): Promise<void> {
  if (pgSeedAttempted) return;
  pgSeedAttempted = true;
  try {
    const catCountRes = await pool.query(`SELECT COUNT(*)::int AS c FROM public.project_categories`);
    const catMap = new Map<string, string>();
    if (Number(catCountRes.rows[0]?.c || 0) === 0) {
      for (const c of DEFAULT_CATEGORIES) {
        const res = await pool.query(
          `INSERT INTO public.project_categories (name, slug, description, display_order, is_visible)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name
           RETURNING id, slug`,
          [c.name, c.slug, c.description || '', c.display_order, c.is_visible]
        );
        if (res.rows[0]) catMap.set(c.name, res.rows[0].id);
      }
    } else {
      const existingCats = await pool.query(`SELECT id, name FROM public.project_categories`);
      existingCats.rows.forEach((r) => catMap.set(r.name, r.id));
    }

    const projCountRes = await pool.query(`SELECT COUNT(*)::int AS c FROM public.projects`);
    if (Number(projCountRes.rows[0]?.c || 0) === 0) {
      for (const p of DEFAULT_PROJECTS) {
        const catId = p.category ? catMap.get(p.category) || null : null;
        const ins = await pool.query(
          `INSERT INTO public.projects (
             category_id, category, title, slug, tagline, description, detailed_description,
             github_url, live_url, demo_video_url, thumbnail_url, cover_image_url,
             start_date, end_date, project_status, show_status, challenges, solutions,
             responsibilities, future_improvements, is_featured, is_visible,
             show_on_homepage, show_on_projects_page, is_draft, is_archived, status,
             display_order, technologies, features, display_settings, published_at
           ) VALUES (
             $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27::content_status,$28,$29::jsonb,$30::jsonb,$31::jsonb,$32
           )
           ON CONFLICT (slug) DO NOTHING
           RETURNING id`,
          [
            catId,
            p.category || 'Full-Stack Web',
            p.title,
            p.slug,
            p.tagline || '',
            p.description,
            p.detailed_description || '',
            p.github_url || '',
            p.live_url || '',
            p.demo_video_url || '',
            p.thumbnail_url || '',
            p.cover_image_url || '',
            p.start_date || null,
            p.end_date || null,
            p.project_status,
            p.show_status,
            p.challenges || '',
            p.solutions || '',
            p.responsibilities || '',
            p.future_improvements || '',
            p.is_featured,
            p.is_visible,
            p.show_on_homepage,
            p.show_on_projects_page,
            p.is_draft,
            p.is_archived,
            p.status,
            p.display_order,
            JSON.stringify(p.technologies || []),
            JSON.stringify(p.features || []),
            JSON.stringify(p.display_settings || DEFAULT_PROJECT_DISPLAY_SETTINGS),
            p.published_at || new Date().toISOString(),
          ]
        );
        const insertedId = ins.rows[0]?.id;
        if (insertedId && p.images && p.images.length > 0) {
          for (const img of p.images) {
            await pool.query(
              `INSERT INTO public.project_images (project_id, image_url, alt_text, caption, is_cover, display_order)
               VALUES ($1, $2, $3, $4, $5, $6)`,
              [insertedId, img.image_url, img.alt_text || p.title, img.caption || '', img.is_cover, img.display_order]
            );
          }
        }
      }
    }
  } catch (err: any) {
    pgSeedAttempted = false;
    console.warn('[Projects Seed Warning]', err.message);
  }
}

async function hydratePgProjects(pool: Pool, rows: any[], includePrivateDocs = false): Promise<ProjectRecord[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);

  const [imagesRes, videosRes, docsRes, linksRes, featuresRes, catsRes] = await Promise.all([
    pool.query(`SELECT * FROM public.project_images WHERE project_id = ANY($1::uuid[]) ORDER BY display_order ASC`, [ids]),
    pool.query(`SELECT * FROM public.project_videos WHERE project_id = ANY($1::uuid[]) ORDER BY display_order ASC`, [ids]),
    pool.query(
      includePrivateDocs
        ? `SELECT * FROM public.project_documents WHERE project_id = ANY($1::uuid[]) ORDER BY display_order ASC`
        : `SELECT * FROM public.project_documents WHERE project_id = ANY($1::uuid[]) AND is_private = false AND is_visible = true ORDER BY display_order ASC`,
      [ids]
    ),
    pool.query(`SELECT * FROM public.project_links WHERE project_id = ANY($1::uuid[]) ORDER BY display_order ASC`, [ids]),
    pool.query(`SELECT * FROM public.project_features WHERE project_id = ANY($1::uuid[]) ORDER BY display_order ASC`, [ids]),
    pool.query(`SELECT id, name, slug FROM public.project_categories`),
  ]);

  const catLookup = new Map(catsRes.rows.map((c) => [c.id, c]));

  return rows.map((row) => {
    const imgs = imagesRes.rows.filter((i) => i.project_id === row.id);
    const vids = videosRes.rows.filter((v) => v.project_id === row.id && (includePrivateDocs || v.is_visible));
    const docs = docsRes.rows.filter((d) => d.project_id === row.id);
    const lnks = linksRes.rows.filter((l) => l.project_id === row.id);
    const featRows = featuresRes.rows.filter((f) => f.project_id === row.id).map((f) => f.feature_text);
    const jsonFeatures = Array.isArray(row.features) ? row.features : [];
    const technologies = Array.isArray(row.technologies) ? row.technologies : [];
    const cat = row.category_id ? catLookup.get(row.category_id) : null;

    return {
      ...row,
      category: row.category || cat?.name || 'Uncategorized',
      category_slug: cat?.slug,
      githubUrl: row.github_url || '',
      liveUrl: row.live_url || '',
      show_on_homepage: row.show_on_homepage !== false,
      show_on_projects_page: row.show_on_projects_page !== false,
      display_settings: { ...DEFAULT_PROJECT_DISPLAY_SETTINGS, ...(row.display_settings || {}) },
      technologies,
      tech: technologies,
      features: jsonFeatures.length > 0 ? jsonFeatures : featRows,
      images: imgs,
      videos: vids,
      documents: docs,
      links: lnks,
      start_date: row.start_date ? new Date(row.start_date).toISOString().slice(0, 10) : null,
      end_date: row.end_date ? new Date(row.end_date).toISOString().slice(0, 10) : null,
    };
  });
}

async function resolveCategoryId(pool: Pool, categoryId?: string | null, categoryName?: string | null): Promise<{ id: string | null; name: string }> {
  if (categoryId && isUuid(categoryId)) {
    const res = await pool.query(`SELECT id, name FROM public.project_categories WHERE id = $1`, [categoryId]);
    if (res.rows[0]) return { id: res.rows[0].id, name: res.rows[0].name };
  }
  if (categoryId || categoryName) {
    const res = await pool.query(
      `SELECT id, name FROM public.project_categories WHERE LOWER(name) = LOWER($1) OR LOWER(slug) = LOWER($2) LIMIT 1`,
      [categoryName || categoryId || '', (categoryId || '').replace(/^cat-/, '')]
    );
    if (res.rows[0]) return { id: res.rows[0].id, name: res.rows[0].name };
  }
  return { id: null, name: categoryName || 'Full-Stack Web' };
}

export const projectsController = {
  getProjects: async (req: Request, res: Response): Promise<void> => {
    try {
      const { category, search, featured, placement } = req.query;
      const pool = getActivePgPool();

      if (pool) {
        await ensurePgBaselineProjects(pool);
        const resPg = await pool.query(
          `SELECT * FROM public.projects
           WHERE is_visible = true AND is_archived = false AND is_draft = false AND status = 'published'
           ORDER BY display_order ASC`
        );
        let result = await hydratePgProjects(pool, resPg.rows, false);

        if (placement === 'homepage') {
          result = result.filter((p) => p.show_on_homepage !== false);
        } else if (placement === 'projects') {
          result = result.filter((p) => p.show_on_projects_page !== false);
        }
        if (featured === 'true') result = result.filter((p) => p.is_featured);
        if (category && category !== 'all') {
          result = result.filter(
            (p: any) =>
              p.category?.toLowerCase() === String(category).toLowerCase() ||
              p.category_slug === category
          );
        }
        if (search) {
          const s = String(search).toLowerCase();
          result = result.filter(
            (p) =>
              p.title.toLowerCase().includes(s) ||
              p.description.toLowerCase().includes(s) ||
              p.technologies.some((t) => t.toLowerCase().includes(s))
          );
        }
        sendSuccess(res, result, 'Projects showcase retrieved successfully');
        return;
      }

      let result = localProjects.filter(
        (p) => !p.is_archived && p.is_visible && (p.status === 'published' || !p.is_draft)
      );
      if (placement === 'homepage') result = result.filter((p) => p.show_on_homepage !== false);
      else if (placement === 'projects') result = result.filter((p) => p.show_on_projects_page !== false);

      if (category && category !== 'all') {
        const catObj = localCategories.find(
          (c) => c.slug === category || c.name.toLowerCase() === String(category).toLowerCase()
        );
        const catName = catObj ? catObj.name : String(category);
        result = result.filter(
          (p) => p.category?.toLowerCase() === catName.toLowerCase() || p.category_id === category
        );
      }
      if (featured === 'true') result = result.filter((p) => p.is_featured);
      if (search) {
        const s = String(search).toLowerCase();
        result = result.filter(
          (p) =>
            p.title.toLowerCase().includes(s) ||
            p.description.toLowerCase().includes(s) ||
            p.technologies.some((t) => t.toLowerCase().includes(s))
        );
      }
      result.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, result, 'Projects showcase retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch projects', 'FETCH_PROJECTS_ERROR', 500);
    }
  },

  getProjectBySlug: async (req: Request, res: Response): Promise<void> => {
    try {
      const { slugOrId } = req.params;
      const pool = getActivePgPool();
      if (pool) {
        await ensurePgBaselineProjects(pool);
        const resPg = isUuid(slugOrId)
          ? await pool.query(`SELECT * FROM public.projects WHERE id = $1 OR slug = $1 LIMIT 1`, [slugOrId])
          : await pool.query(`SELECT * FROM public.projects WHERE slug = $1 LIMIT 1`, [slugOrId]);

        if (resPg.rows[0]) {
          const [hydrated] = await hydratePgProjects(pool, [resPg.rows[0]], false);
          sendSuccess(res, hydrated, 'Project details retrieved successfully');
          return;
        }
        sendError(res, `Project with slug or ID "${slugOrId}" not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }

      const found = localProjects.find((p) => p.slug === slugOrId || p.id === slugOrId);
      if (!found) {
        sendError(res, `Project with slug or ID "${slugOrId}" not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }
      sendSuccess(res, found, 'Project details retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch project detail', 'FETCH_PROJECT_ERROR', 500);
    }
  },

  getAllProjectsAdmin: async (_req: Request, res: Response): Promise<void> => {
    try {
      const pool = getActivePgPool();
      if (pool) {
        await ensurePgBaselineProjects(pool);
        const resPg = await pool.query(`SELECT * FROM public.projects ORDER BY display_order ASC`);
        const hydrated = await hydratePgProjects(pool, resPg.rows, true);
        sendSuccess(res, hydrated, 'Admin projects retrieved successfully');
        return;
      }
      localProjects.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localProjects, 'Admin projects retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch admin projects', 'FETCH_ADMIN_PROJECTS_ERROR', 500);
    }
  },

  createProject: async (req: Request, res: Response): Promise<void> => {
    try {
      const body = req.body;
      if (!body.title || !body.description) {
        sendError(res, 'Title and description are required fields', 'VALIDATION_ERROR', 400);
        return;
      }

      const generatedSlug =
        body.slug ||
        `${body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')}-${Date.now().toString().slice(-4)}`;

      const pool = getActivePgPool();
      const technologies = Array.isArray(body.technologies) ? body.technologies : body.tech || [];
      const features = Array.isArray(body.features) ? body.features : [];
      const displaySettings = { ...DEFAULT_PROJECT_DISPLAY_SETTINGS, ...(body.display_settings || {}) };

      if (pool) {
        const countRes = await pool.query(`SELECT COALESCE(MAX(display_order), 0)::int + 1 AS next_order FROM public.projects`);
        const displayOrder = typeof body.display_order === 'number' ? body.display_order : Number(countRes.rows[0]?.next_order || 1);
        const cat = await resolveCategoryId(pool, body.category_id, body.category);
        const statusVal = body.status || (body.is_draft ? 'draft' : 'published');
        const isDraft = statusVal === 'draft' ? true : Boolean(body.is_draft);

        const ins = await pool.query(
          `INSERT INTO public.projects (
             category_id, category, title, slug, tagline, description, detailed_description,
             github_url, live_url, demo_video_url, thumbnail_url, cover_image_url,
             start_date, end_date, project_status, show_status, challenges, solutions,
             responsibilities, future_improvements, is_featured, is_visible,
             show_on_homepage, show_on_projects_page, is_draft, is_archived, status,
             display_order, technologies, features, display_settings, published_at
           ) VALUES (
             $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27::content_status,$28,$29::jsonb,$30::jsonb,$31::jsonb,$32
           ) RETURNING *`,
          [
            cat.id,
            cat.name,
            body.title,
            generatedSlug,
            body.tagline || '',
            body.description,
            body.detailed_description || '',
            body.github_url || body.githubUrl || '',
            body.live_url || body.liveUrl || '',
            body.demo_video_url || '',
            body.thumbnail_url || '',
            body.cover_image_url || '',
            body.start_date || null,
            body.end_date || null,
            body.project_status || 'completed',
            body.show_status !== undefined ? Boolean(body.show_status) : true,
            body.challenges || '',
            body.solutions || '',
            body.responsibilities || '',
            body.future_improvements || '',
            Boolean(body.is_featured),
            body.is_visible !== undefined ? Boolean(body.is_visible) : true,
            body.show_on_homepage !== undefined ? Boolean(body.show_on_homepage) : true,
            body.show_on_projects_page !== undefined ? Boolean(body.show_on_projects_page) : true,
            isDraft,
            Boolean(body.is_archived),
            statusVal,
            displayOrder,
            JSON.stringify(technologies),
            JSON.stringify(features),
            JSON.stringify(displaySettings),
            statusVal === 'published' ? new Date().toISOString() : null,
          ]
        );

        const createdRow = ins.rows[0];
        if (Array.isArray(body.images)) {
          for (let i = 0; i < body.images.length; i++) {
            const img = body.images[i];
            if (!img?.image_url) continue;
            await pool.query(
              `INSERT INTO public.project_images (project_id, image_url, original_image_url, alt_text, caption, is_cover, display_order)
               VALUES ($1,$2,$3,$4,$5,$6,$7)`,
              [createdRow.id, img.image_url, img.original_image_url || null, img.alt_text || createdRow.title, img.caption || '', Boolean(img.is_cover), i + 1]
            );
          }
        }
        const [hydrated] = await hydratePgProjects(pool, [createdRow], true);
        sendSuccess(res, hydrated, 'Project created successfully', 201);
        return;
      }

      const newId = `proj-${Date.now()}`;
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
        show_on_homepage: body.show_on_homepage !== undefined ? Boolean(body.show_on_homepage) : true,
        show_on_projects_page: body.show_on_projects_page !== undefined ? Boolean(body.show_on_projects_page) : true,
        is_draft: body.is_draft !== undefined ? Boolean(body.is_draft) : false,
        is_archived: Boolean(body.is_archived),
        status: body.status || (body.is_draft ? 'draft' : 'published'),
        display_order: typeof body.display_order === 'number' ? body.display_order : localProjects.length + 1,
        technologies,
        tech: technologies,
        display_settings: displaySettings,
        features,
        images: Array.isArray(body.images) ? body.images : [],
        videos: [],
        documents: [],
        links: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        published_at: body.status === 'published' ? new Date().toISOString() : undefined,
      };
      localProjects.push(newProject);
      sendSuccess(res, newProject, 'Project created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create project', 'CREATE_PROJECT_ERROR', 500);
    }
  },

  updateProject: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const body = req.body;
      const pool = getActivePgPool();

      if (pool) {
        if (!isUuid(id)) {
          sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
          return;
        }
        const existingRes = await pool.query(`SELECT * FROM public.projects WHERE id = $1`, [id]);
        if (!existingRes.rows[0]) {
          sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
          return;
        }
        const ex = existingRes.rows[0];
        const cat = await resolveCategoryId(
          pool,
          body.category_id !== undefined ? body.category_id : ex.category_id,
          body.category !== undefined ? body.category : ex.category
        );
        const statusVal = body.status || ex.status;
        const isDraft =
          body.status === 'published' ? false : body.status === 'draft' ? true : body.is_draft !== undefined ? Boolean(body.is_draft) : ex.is_draft;
        const technologies = body.technologies || body.tech || ex.technologies || [];
        const features = body.features || ex.features || [];
        const displaySettings = body.display_settings
          ? { ...DEFAULT_PROJECT_DISPLAY_SETTINGS, ...(ex.display_settings || {}), ...body.display_settings }
          : ex.display_settings || DEFAULT_PROJECT_DISPLAY_SETTINGS;

        const upd = await pool.query(
          `UPDATE public.projects SET
             category_id = $1,
             category = $2,
             title = $3,
             slug = $4,
             tagline = $5,
             description = $6,
             detailed_description = $7,
             thumbnail_url = $8,
             cover_image_url = $9,
             github_url = $10,
             live_url = $11,
             demo_video_url = $12,
             start_date = $13,
             end_date = $14,
             project_status = $15,
             show_status = $16,
             challenges = $17,
             solutions = $18,
             responsibilities = $19,
             future_improvements = $20,
             is_featured = $21,
             is_visible = $22,
             show_on_homepage = $23,
             show_on_projects_page = $24,
             is_draft = $25,
             is_archived = $26,
             status = $27::content_status,
             display_order = $28,
             technologies = $29::jsonb,
             features = $30::jsonb,
             display_settings = $31::jsonb,
             published_at = CASE WHEN $27 = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END,
             updated_at = NOW()
           WHERE id = $32
           RETURNING *`,
          [
            cat.id,
            cat.name,
            body.title ?? ex.title,
            body.slug ?? ex.slug,
            body.tagline ?? ex.tagline,
            body.description ?? ex.description,
            body.detailed_description ?? ex.detailed_description,
            body.thumbnail_url ?? ex.thumbnail_url,
            body.cover_image_url ?? ex.cover_image_url,
            body.github_url ?? body.githubUrl ?? ex.github_url ?? '',
            body.live_url ?? body.liveUrl ?? ex.live_url ?? '',
            body.demo_video_url ?? ex.demo_video_url,
            body.start_date !== undefined ? body.start_date : ex.start_date,
            body.end_date !== undefined ? body.end_date : ex.end_date,
            body.project_status ?? ex.project_status,
            body.show_status !== undefined ? Boolean(body.show_status) : ex.show_status,
            body.challenges ?? ex.challenges,
            body.solutions ?? ex.solutions,
            body.responsibilities ?? ex.responsibilities,
            body.future_improvements ?? ex.future_improvements,
            body.is_featured !== undefined ? Boolean(body.is_featured) : ex.is_featured,
            body.is_visible !== undefined ? Boolean(body.is_visible) : ex.is_visible,
            body.show_on_homepage !== undefined ? Boolean(body.show_on_homepage) : ex.show_on_homepage !== false,
            body.show_on_projects_page !== undefined ? Boolean(body.show_on_projects_page) : ex.show_on_projects_page !== false,
            isDraft,
            body.is_archived !== undefined ? Boolean(body.is_archived) : ex.is_archived,
            statusVal,
            body.display_order !== undefined ? Number(body.display_order) : ex.display_order,
            JSON.stringify(technologies),
            JSON.stringify(features),
            JSON.stringify(displaySettings),
            id,
          ]
        );
        const [hydrated] = await hydratePgProjects(pool, [upd.rows[0]], true);
        sendSuccess(res, hydrated, 'Project updated successfully');
        return;
      }

      const index = localProjects.findIndex((p) => p.id === id);
      if (index === -1) {
        sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }

      const existing = localProjects[index];
      const updated: ProjectRecord = {
        ...existing,
        ...body,
        githubUrl: body.github_url !== undefined ? body.github_url : body.githubUrl !== undefined ? body.githubUrl : existing.githubUrl,
        github_url: body.github_url !== undefined ? body.github_url : body.githubUrl !== undefined ? body.githubUrl : existing.github_url,
        liveUrl: body.live_url !== undefined ? body.live_url : body.liveUrl !== undefined ? body.liveUrl : existing.liveUrl,
        live_url: body.live_url !== undefined ? body.live_url : body.liveUrl !== undefined ? body.liveUrl : existing.live_url,
        technologies: body.technologies ? body.technologies : body.tech ? body.tech : existing.technologies,
        tech: body.technologies ? body.technologies : body.tech ? body.tech : existing.tech,
        updated_at: new Date().toISOString(),
      };

      if (body.status === 'published' && existing.status !== 'published') {
        updated.published_at = new Date().toISOString();
        updated.is_draft = false;
      } else if (body.status === 'draft') {
        updated.is_draft = true;
      }

      localProjects[index] = updated;
      sendSuccess(res, updated, 'Project updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update project', 'UPDATE_PROJECT_ERROR', 500);
    }
  },

  deleteProject: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool) {
        if (!isUuid(id)) {
          sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
          return;
        }
        const del = await pool.query(`DELETE FROM public.projects WHERE id = $1 RETURNING *`, [id]);
        if (!del.rows[0]) {
          sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, del.rows[0], 'Project deleted successfully');
        return;
      }

      const index = localProjects.findIndex((p) => p.id === id);
      if (index === -1) {
        sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }
      const deleted = localProjects.splice(index, 1)[0];
      sendSuccess(res, deleted, 'Project deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete project', 'DELETE_PROJECT_ERROR', 500);
    }
  },

  duplicateProject: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const pool = getActivePgPool();
      if (pool) {
        if (!isUuid(id)) {
          sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
          return;
        }
        const srcRes = await pool.query(`SELECT * FROM public.projects WHERE id = $1`, [id]);
        const src = srcRes.rows[0];
        if (!src) {
          sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
          return;
        }
        const countRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS next_order FROM public.projects`);
        const dup = await pool.query(
          `INSERT INTO public.projects (
             category_id, category, title, slug, tagline, description, detailed_description,
             github_url, live_url, demo_video_url, thumbnail_url, cover_image_url,
             start_date, end_date, project_status, show_status, challenges, solutions,
             responsibilities, future_improvements, is_featured, is_visible,
             show_on_homepage, show_on_projects_page, is_draft, is_archived, status,
             display_order, technologies, features, display_settings
           ) VALUES (
             $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,false,false,true,true,true,false,'draft'::content_status,$21,$22::jsonb,$23::jsonb,$24::jsonb
           ) RETURNING *`,
          [
            src.category_id,
            src.category,
            `${src.title} (Copy)`,
            `${src.slug}-copy-${Date.now().toString().slice(-4)}`,
            src.tagline,
            src.description,
            src.detailed_description,
            src.github_url || '',
            src.live_url || '',
            src.demo_video_url || '',
            src.thumbnail_url || '',
            src.cover_image_url || '',
            src.start_date,
            src.end_date,
            src.project_status,
            src.show_status,
            src.challenges,
            src.solutions,
            src.responsibilities,
            src.future_improvements,
            Number(countRes.rows[0]?.next_order || 1),
            JSON.stringify(src.technologies || []),
            JSON.stringify(src.features || []),
            JSON.stringify(src.display_settings || DEFAULT_PROJECT_DISPLAY_SETTINGS),
          ]
        );
        const [hydrated] = await hydratePgProjects(pool, [dup.rows[0]], true);
        sendSuccess(res, hydrated, 'Project duplicated successfully as draft', 201);
        return;
      }

      const source = localProjects.find((p) => p.id === id);
      if (!source) {
        sendError(res, `Project with ID ${id} not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }
      const timestamp = Date.now();
      const duplicated: ProjectRecord = {
        ...JSON.parse(JSON.stringify(source)),
        id: `proj-${timestamp}`,
        title: `${source.title} (Copy)`,
        slug: `${source.slug}-copy-${timestamp.toString().slice(-4)}`,
        is_draft: true,
        status: 'draft',
        is_visible: false,
        display_order: localProjects.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        published_at: undefined,
      };
      localProjects.push(duplicated);
      sendSuccess(res, duplicated, 'Project duplicated successfully as draft', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to duplicate project', 'DUPLICATE_PROJECT_ERROR', 500);
    }
  },

  reorderProjects: async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderedIds } = req.body;
      if (!Array.isArray(orderedIds)) {
        sendError(res, 'orderedIds must be an array of project IDs', 'VALIDATION_ERROR', 400);
        return;
      }
      const pool = getActivePgPool();
      if (pool) {
        for (let i = 0; i < orderedIds.length; i++) {
          if (isUuid(orderedIds[i])) {
            await pool.query(`UPDATE public.projects SET display_order = $1 WHERE id = $2`, [i + 1, orderedIds[i]]);
          }
        }
        const rowsRes = await pool.query(`SELECT * FROM public.projects ORDER BY display_order ASC`);
        const hydrated = await hydratePgProjects(pool, rowsRes.rows, true);
        sendSuccess(res, hydrated, 'Projects reordered successfully');
        return;
      }

      orderedIds.forEach((id: string, index: number) => {
        const p = localProjects.find((item) => item.id === id);
        if (p) p.display_order = index + 1;
      });
      localProjects.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localProjects, 'Projects reordered successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to reorder projects', 'REORDER_PROJECTS_ERROR', 500);
    }
  },

  getCategories: async (_req: Request, res: Response): Promise<void> => {
    try {
      const pool = getActivePgPool();
      if (pool) {
        await ensurePgBaselineProjects(pool);
        const catRes = await pool.query(`SELECT * FROM public.project_categories ORDER BY display_order ASC`);
        sendSuccess(res, catRes.rows, 'Project categories retrieved successfully');
        return;
      }
      localCategories.sort((a, b) => a.display_order - b.display_order);
      sendSuccess(res, localCategories, 'Project categories retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch categories', 'FETCH_CATEGORIES_ERROR', 500);
    }
  },

  createCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, description } = req.body;
      if (!name) {
        sendError(res, 'Category name is required', 'VALIDATION_ERROR', 400);
        return;
      }
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const pool = getActivePgPool();
      if (pool) {
        const countRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS next_order FROM public.project_categories`);
        const ins = await pool.query(
          `INSERT INTO public.project_categories (name, slug, description, display_order, is_visible)
           VALUES ($1,$2,$3,$4,true) RETURNING *`,
          [name, slug, description || '', Number(countRes.rows[0]?.next_order || 1)]
        );
        sendSuccess(res, ins.rows[0], 'Category created successfully', 201);
        return;
      }
      const newCat: ProjectCategory = {
        id: `cat-${Date.now()}`,
        name,
        slug,
        description: description || '',
        display_order: localCategories.length + 1,
        is_visible: true,
      };
      localCategories.push(newCat);
      sendSuccess(res, newCat, 'Category created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create category', 'CREATE_CATEGORY_ERROR', 500);
    }
  },

  updateCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { name, description, is_visible, display_order } = req.body;
      const pool = getActivePgPool();
      if (pool) {
        if (!isUuid(id)) {
          sendError(res, `Category with ID ${id} not found`, 'CATEGORY_NOT_FOUND', 404);
          return;
        }
        const exRes = await pool.query(`SELECT * FROM public.project_categories WHERE id = $1`, [id]);
        if (!exRes.rows[0]) {
          sendError(res, `Category with ID ${id} not found`, 'CATEGORY_NOT_FOUND', 404);
          return;
        }
        const ex = exRes.rows[0];
        const nextName = name || ex.name;
        const nextSlug = name ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : ex.slug;
        const upd = await pool.query(
          `UPDATE public.project_categories SET name=$1, slug=$2, description=$3, is_visible=$4, display_order=$5 WHERE id=$6 RETURNING *`,
          [nextName, nextSlug, description ?? ex.description, is_visible ?? ex.is_visible, display_order ?? ex.display_order, id]
        );
        sendSuccess(res, upd.rows[0], 'Category updated successfully');
        return;
      }

      const cat = localCategories.find((c) => c.id === id);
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
      sendSuccess(res, cat, 'Category updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update category', 'UPDATE_CATEGORY_ERROR', 500);
    }
  },

  deleteCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { reassignToId } = req.body || {};
      const pool = getActivePgPool();
      if (pool) {
        if (!isUuid(id)) {
          sendError(res, `Category with ID ${id} not found`, 'CATEGORY_NOT_FOUND', 404);
          return;
        }
        const targetId = isUuid(reassignToId) ? reassignToId : null;
        await pool.query(`UPDATE public.projects SET category_id = $1 WHERE category_id = $2`, [targetId, id]);
        const del = await pool.query(`DELETE FROM public.project_categories WHERE id = $1 RETURNING *`, [id]);
        if (!del.rows[0]) {
          sendError(res, `Category with ID ${id} not found`, 'CATEGORY_NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, { deleted: del.rows[0], reassignedTo: targetId }, 'Category deleted and projects safely reassigned');
        return;
      }

      const catIndex = localCategories.findIndex((c) => c.id === id);
      if (catIndex === -1) {
        sendError(res, `Category with ID ${id} not found`, 'CATEGORY_NOT_FOUND', 404);
        return;
      }
      const targetCatId = reassignToId || localCategories.find((c) => c.id !== id)?.id || 'cat-fullstack';
      const targetCat = localCategories.find((c) => c.id === targetCatId);
      localProjects.forEach((p) => {
        if (p.category_id === id) {
          p.category_id = targetCatId;
          p.category = targetCat?.name || 'Full-Stack Web';
        }
      });
      const deleted = localCategories.splice(catIndex, 1)[0];
      sendSuccess(res, { deleted, reassignedTo: targetCatId }, 'Category deleted and projects safely reassigned');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete category', 'DELETE_CATEGORY_ERROR', 500);
    }
  },

  // =========================================================================
  // PROJECT IMAGES (Gallery + Crop Original + Cover Selection)
  // =========================================================================
  uploadProjectImage: async (req: Request, res: Response): Promise<void> => {
    try {
      const { projectId } = req.params;
      const { imageUrl, originalImageUrl, altText, caption, isCover } = req.body;
      if (!imageUrl) {
        sendError(res, 'imageUrl is required', 'VALIDATION_ERROR', 400);
        return;
      }

      const pool = getActivePgPool();
      if (pool && isUuid(projectId)) {
        const projRes = await pool.query(`SELECT id, title FROM public.projects WHERE id = $1`, [projectId]);
        if (!projRes.rows[0]) {
          sendError(res, `Project with ID ${projectId} not found`, 'PROJECT_NOT_FOUND', 404);
          return;
        }
        if (isCover) {
          await pool.query(`UPDATE public.project_images SET is_cover = false WHERE project_id = $1`, [projectId]);
          await pool.query(`UPDATE public.projects SET cover_image_url = $1, thumbnail_url = COALESCE(NULLIF(thumbnail_url,''), $1) WHERE id = $2`, [imageUrl, projectId]);
        }
        const ordRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS o FROM public.project_images WHERE project_id=$1`, [projectId]);
        const ins = await pool.query(
          `INSERT INTO public.project_images (project_id, image_url, original_image_url, alt_text, caption, is_cover, display_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
          [projectId, imageUrl, originalImageUrl || null, altText || projRes.rows[0].title, caption || '', Boolean(isCover), Number(ordRes.rows[0]?.o || 1)]
        );
        sendSuccess(res, ins.rows[0], 'Project image added successfully', 201);
        return;
      }

      const p = localProjects.find((item) => item.id === projectId);
      if (!p) {
        sendError(res, `Project with ID ${projectId} not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }
      if (!p.images) p.images = [];
      const newImage: ProjectImage = {
        id: `img-${Date.now()}`,
        project_id: projectId,
        image_url: imageUrl,
        original_image_url: originalImageUrl,
        alt_text: altText || p.title,
        caption: caption || '',
        is_cover: Boolean(isCover),
        display_order: p.images.length + 1,
        created_at: new Date().toISOString(),
      };
      if (newImage.is_cover) {
        p.images.forEach((img) => {
          img.is_cover = false;
        });
        p.cover_image_url = newImage.image_url;
      }
      p.images.push(newImage);
      sendSuccess(res, newImage, 'Project image uploaded successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to upload project image', 'UPLOAD_IMAGE_ERROR', 500);
    }
  },

  deleteProjectImage: async (req: Request, res: Response): Promise<void> => {
    try {
      const { projectId, imageId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(projectId) && isUuid(imageId)) {
        const del = await pool.query(`DELETE FROM public.project_images WHERE id = $1 AND project_id = $2 RETURNING *`, [imageId, projectId]);
        if (!del.rows[0]) {
          sendError(res, `Image with ID ${imageId} not found`, 'IMAGE_NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, del.rows[0], 'Project image deleted successfully');
        return;
      }

      const p = localProjects.find((item) => item.id === projectId);
      if (!p || !p.images) {
        sendError(res, 'Project or project image not found', 'NOT_FOUND', 404);
        return;
      }
      const idx = p.images.findIndex((img) => img.id === imageId);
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

  // =========================================================================
  // PROJECT VIDEOS (Multi-Video / Featured Demo / External & Storage URLs)
  // =========================================================================
  addProjectVideo: async (req: Request, res: Response): Promise<void> => {
    try {
      const { projectId } = req.params;
      const { title, video_url, thumbnail_url, source_type = 'custom_url', duration_label, description, is_featured, is_visible = true } = req.body;
      if (!title || !video_url) {
        sendError(res, 'Video title and video_url are required', 'VALIDATION_ERROR', 400);
        return;
      }
      // Keep large base64 binaries out of ordinary content metadata
      if (typeof video_url === 'string' && video_url.startsWith('data:video/') && video_url.length > 2 * 1024 * 1024) {
        sendError(res, 'Large video files should be uploaded via Media Center storage or referenced via streaming URL instead of inline payload', 'PAYLOAD_TOO_LARGE', 400);
        return;
      }

      const pool = getActivePgPool();
      if (pool && isUuid(projectId)) {
        if (is_featured) {
          await pool.query(`UPDATE public.project_videos SET is_featured = false WHERE project_id = $1`, [projectId]);
        }
        const ordRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS o FROM public.project_videos WHERE project_id=$1`, [projectId]);
        const ins = await pool.query(
          `INSERT INTO public.project_videos (project_id, title, video_url, thumbnail_url, source_type, duration_label, description, is_featured, is_visible, display_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
          [projectId, title, video_url, thumbnail_url || '', source_type, duration_label || '', description || '', Boolean(is_featured), Boolean(is_visible), Number(ordRes.rows[0]?.o || 1)]
        );
        sendSuccess(res, ins.rows[0], 'Project video added successfully', 201);
        return;
      }

      const p = localProjects.find((item) => item.id === projectId);
      if (!p) {
        sendError(res, `Project with ID ${projectId} not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }
      if (!p.videos) p.videos = [];
      if (is_featured) p.videos.forEach((v) => { v.is_featured = false; });
      const newVid: ProjectVideo = {
        id: `vid-${Date.now()}`,
        project_id: projectId,
        title,
        video_url,
        thumbnail_url: thumbnail_url || '',
        source_type,
        duration_label: duration_label || '',
        description: description || '',
        is_featured: Boolean(is_featured),
        is_visible: Boolean(is_visible),
        display_order: p.videos.length + 1,
        created_at: new Date().toISOString(),
      };
      p.videos.push(newVid);
      sendSuccess(res, newVid, 'Project video added successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to add project video', 'ADD_VIDEO_ERROR', 500);
    }
  },

  deleteProjectVideo: async (req: Request, res: Response): Promise<void> => {
    try {
      const { projectId, videoId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(projectId) && isUuid(videoId)) {
        const del = await pool.query(`DELETE FROM public.project_videos WHERE id = $1 AND project_id = $2 RETURNING *`, [videoId, projectId]);
        if (!del.rows[0]) {
          sendError(res, 'Project video not found', 'NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, del.rows[0], 'Project video deleted successfully');
        return;
      }

      const p = localProjects.find((item) => item.id === projectId);
      if (!p || !p.videos) {
        sendError(res, 'Project video not found', 'NOT_FOUND', 404);
        return;
      }
      const idx = p.videos.findIndex((v) => v.id === videoId);
      if (idx === -1) {
        sendError(res, 'Project video not found', 'NOT_FOUND', 404);
        return;
      }
      const removed = p.videos.splice(idx, 1)[0];
      sendSuccess(res, removed, 'Project video deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete project video', 'DELETE_VIDEO_ERROR', 500);
    }
  },

  // =========================================================================
  // PROJECT DOCUMENTS (PDF / Specs / Case Study Docs)
  // =========================================================================
  addProjectDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { projectId } = req.params;
      const { title, file_url, file_type = 'pdf', mime_type = 'application/pdf', file_size = 0, description, is_private = false, is_visible = true } = req.body;
      if (!title || !file_url) {
        sendError(res, 'Document title and file_url are required', 'VALIDATION_ERROR', 400);
        return;
      }
      const pool = getActivePgPool();
      if (pool && isUuid(projectId)) {
        const ordRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS o FROM public.project_documents WHERE project_id=$1`, [projectId]);
        const ins = await pool.query(
          `INSERT INTO public.project_documents (project_id, title, file_url, file_type, mime_type, file_size, description, is_private, is_visible, display_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
          [projectId, title, file_url, file_type, mime_type, Number(file_size) || 0, description || '', Boolean(is_private), Boolean(is_visible), Number(ordRes.rows[0]?.o || 1)]
        );
        sendSuccess(res, ins.rows[0], 'Project document added successfully', 201);
        return;
      }

      const p = localProjects.find((item) => item.id === projectId);
      if (!p) {
        sendError(res, `Project with ID ${projectId} not found`, 'PROJECT_NOT_FOUND', 404);
        return;
      }
      if (!p.documents) p.documents = [];
      const doc: ProjectDocument = {
        id: `pdoc-${Date.now()}`,
        project_id: projectId,
        title,
        file_url,
        file_type,
        mime_type,
        file_size: Number(file_size) || 0,
        description: description || '',
        is_private: Boolean(is_private),
        is_visible: Boolean(is_visible),
        display_order: p.documents.length + 1,
        created_at: new Date().toISOString(),
      };
      p.documents.push(doc);
      sendSuccess(res, doc, 'Project document added successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to add project document', 'ADD_DOCUMENT_ERROR', 500);
    }
  },

  deleteProjectDocument: async (req: Request, res: Response): Promise<void> => {
    try {
      const { projectId, documentId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(projectId) && isUuid(documentId)) {
        const del = await pool.query(`DELETE FROM public.project_documents WHERE id = $1 AND project_id = $2 RETURNING *`, [documentId, projectId]);
        if (!del.rows[0]) {
          sendError(res, 'Project document not found', 'NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, del.rows[0], 'Project document deleted successfully');
        return;
      }
      const p = localProjects.find((item) => item.id === projectId);
      if (!p || !p.documents) {
        sendError(res, 'Project document not found', 'NOT_FOUND', 404);
        return;
      }
      const idx = p.documents.findIndex((d) => d.id === documentId);
      if (idx === -1) {
        sendError(res, 'Project document not found', 'NOT_FOUND', 404);
        return;
      }
      const removed = p.documents.splice(idx, 1)[0];
      sendSuccess(res, removed, 'Project document deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete project document', 'DELETE_DOCUMENT_ERROR', 500);
    }
  },

  // =========================================================================
  // PROJECT LINKS (Multiple per project)
  // =========================================================================
  addProjectLink: async (req: Request, res: Response): Promise<void> => {
    try {
      const { projectId } = req.params;
      const { label, url, icon_key = 'link' } = req.body;
      if (!label || !url) {
        sendError(res, 'Link label and url are required', 'VALIDATION_ERROR', 400);
        return;
      }
      const pool = getActivePgPool();
      if (pool && isUuid(projectId)) {
        const ordRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS o FROM public.project_links WHERE project_id=$1`, [projectId]);
        const ins = await pool.query(
          `INSERT INTO public.project_links (project_id, label, url, icon_key, display_order)
           VALUES ($1,$2,$3,$4,$5) RETURNING *`,
          [projectId, label, url, icon_key, Number(ordRes.rows[0]?.o || 1)]
        );
        sendSuccess(res, ins.rows[0], 'Project link added successfully', 201);
        return;
      }
      const p = localProjects.find((item) => item.id === projectId);
      if (!p) {
        sendError(res, 'Project not found', 'NOT_FOUND', 404);
        return;
      }
      if (!p.links) p.links = [];
      const lnk: ProjectLinkItem = {
        id: `plink-${Date.now()}`,
        project_id: projectId,
        label,
        url,
        icon_key,
        display_order: p.links.length + 1,
        created_at: new Date().toISOString(),
      };
      p.links.push(lnk);
      sendSuccess(res, lnk, 'Project link added successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to add project link', 'ADD_LINK_ERROR', 500);
    }
  },

  deleteProjectLink: async (req: Request, res: Response): Promise<void> => {
    try {
      const { projectId, linkId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(projectId) && isUuid(linkId)) {
        const del = await pool.query(`DELETE FROM public.project_links WHERE id = $1 AND project_id = $2 RETURNING *`, [linkId, projectId]);
        if (!del.rows[0]) {
          sendError(res, 'Project link not found', 'NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, del.rows[0], 'Project link deleted successfully');
        return;
      }
      const p = localProjects.find((item) => item.id === projectId);
      if (!p || !p.links) {
        sendError(res, 'Project link not found', 'NOT_FOUND', 404);
        return;
      }
      const idx = p.links.findIndex((l) => l.id === linkId);
      if (idx === -1) {
        sendError(res, 'Project link not found', 'NOT_FOUND', 404);
        return;
      }
      const removed = p.links.splice(idx, 1)[0];
      sendSuccess(res, removed, 'Project link deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete project link', 'DELETE_LINK_ERROR', 500);
    }
  },

  // =========================================================================
  // PROJECT IDEAS & CASE STUDY PLANNER (Private Draft Workspace)
  // =========================================================================
  listProjectIdeas: async (_req: Request, res: Response): Promise<void> => {
    try {
      const pool = getActivePgPool();
      if (pool) {
        const resPg = await pool.query(`SELECT * FROM public.project_ideas ORDER BY display_order ASC, updated_at DESC`);
        sendSuccess(res, resPg.rows, 'Project ideas retrieved successfully');
        return;
      }
      sendSuccess(res, localIdeas, 'Project ideas retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch project ideas', 'FETCH_IDEAS_ERROR', 500);
    }
  },

  createProjectIdea: async (req: Request, res: Response): Promise<void> => {
    try {
      const b = req.body;
      if (!b.title) {
        sendError(res, 'Idea title is required', 'VALIDATION_ERROR', 400);
        return;
      }
      const pool = getActivePgPool();
      if (pool) {
        const ordRes = await pool.query(`SELECT COALESCE(MAX(display_order),0)::int + 1 AS o FROM public.project_ideas`);
        const ins = await pool.query(
          `INSERT INTO public.project_ideas (
             project_id, title, problem_statement, proposed_solution, objective, target_users,
             core_features, proposed_technologies, architecture_notes, roadmap, challenges,
             future_improvements, research_references, supporting_media, status, is_private, display_order
           ) VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$11,$12,$13::jsonb,$14::jsonb,$15,$16,$17)
           RETURNING *`,
          [
            isUuid(b.project_id) ? b.project_id : null,
            b.title,
            b.problem_statement || '',
            b.proposed_solution || '',
            b.objective || '',
            b.target_users || '',
            JSON.stringify(Array.isArray(b.core_features) ? b.core_features : []),
            JSON.stringify(Array.isArray(b.proposed_technologies) ? b.proposed_technologies : []),
            b.architecture_notes || '',
            b.roadmap || '',
            b.challenges || '',
            b.future_improvements || '',
            JSON.stringify(Array.isArray(b.research_references) ? b.research_references : []),
            JSON.stringify(Array.isArray(b.supporting_media) ? b.supporting_media : []),
            b.status || 'idea',
            b.is_private !== undefined ? Boolean(b.is_private) : true,
            Number(ordRes.rows[0]?.o || 1),
          ]
        );
        sendSuccess(res, ins.rows[0], 'Project idea saved successfully', 201);
        return;
      }

      const idea: ProjectIdeaRecord = {
        id: `idea-${crypto.randomUUID().slice(0, 8)}`,
        project_id: b.project_id || null,
        title: b.title,
        problem_statement: b.problem_statement || '',
        proposed_solution: b.proposed_solution || '',
        objective: b.objective || '',
        target_users: b.target_users || '',
        core_features: Array.isArray(b.core_features) ? b.core_features : [],
        proposed_technologies: Array.isArray(b.proposed_technologies) ? b.proposed_technologies : [],
        architecture_notes: b.architecture_notes || '',
        roadmap: b.roadmap || '',
        challenges: b.challenges || '',
        future_improvements: b.future_improvements || '',
        research_references: Array.isArray(b.research_references) ? b.research_references : [],
        supporting_media: Array.isArray(b.supporting_media) ? b.supporting_media : [],
        status: b.status || 'idea',
        is_private: b.is_private !== undefined ? Boolean(b.is_private) : true,
        display_order: localIdeas.length + 1,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      localIdeas.push(idea);
      sendSuccess(res, idea, 'Project idea saved successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to save project idea', 'CREATE_IDEA_ERROR', 500);
    }
  },

  updateProjectIdea: async (req: Request, res: Response): Promise<void> => {
    try {
      const { ideaId } = req.params;
      const b = req.body;
      const pool = getActivePgPool();
      if (pool && isUuid(ideaId)) {
        const exRes = await pool.query(`SELECT * FROM public.project_ideas WHERE id = $1`, [ideaId]);
        if (!exRes.rows[0]) {
          sendError(res, 'Project idea not found', 'NOT_FOUND', 404);
          return;
        }
        const ex = exRes.rows[0];
        const upd = await pool.query(
          `UPDATE public.project_ideas SET
             project_id = $1, title = $2, problem_statement = $3, proposed_solution = $4,
             objective = $5, target_users = $6, core_features = $7::jsonb, proposed_technologies = $8::jsonb,
             architecture_notes = $9, roadmap = $10, challenges = $11, future_improvements = $12,
             research_references = $13::jsonb, supporting_media = $14::jsonb, status = $15, is_private = $16,
             updated_at = NOW()
           WHERE id = $17 RETURNING *`,
          [
            isUuid(b.project_id) ? b.project_id : ex.project_id,
            b.title ?? ex.title,
            b.problem_statement ?? ex.problem_statement,
            b.proposed_solution ?? ex.proposed_solution,
            b.objective ?? ex.objective,
            b.target_users ?? ex.target_users,
            JSON.stringify(b.core_features ?? ex.core_features ?? []),
            JSON.stringify(b.proposed_technologies ?? ex.proposed_technologies ?? []),
            b.architecture_notes ?? ex.architecture_notes,
            b.roadmap ?? ex.roadmap,
            b.challenges ?? ex.challenges,
            b.future_improvements ?? ex.future_improvements,
            JSON.stringify(b.research_references ?? ex.research_references ?? []),
            JSON.stringify(b.supporting_media ?? ex.supporting_media ?? []),
            b.status ?? ex.status,
            b.is_private !== undefined ? Boolean(b.is_private) : ex.is_private,
            ideaId,
          ]
        );
        sendSuccess(res, upd.rows[0], 'Project idea updated successfully');
        return;
      }

      const idx = localIdeas.findIndex((i) => i.id === ideaId);
      if (idx === -1) {
        sendError(res, 'Project idea not found', 'NOT_FOUND', 404);
        return;
      }
      localIdeas[idx] = { ...localIdeas[idx], ...b, id: ideaId, updated_at: new Date().toISOString() };
      sendSuccess(res, localIdeas[idx], 'Project idea updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update project idea', 'UPDATE_IDEA_ERROR', 500);
    }
  },

  deleteProjectIdea: async (req: Request, res: Response): Promise<void> => {
    try {
      const { ideaId } = req.params;
      const pool = getActivePgPool();
      if (pool && isUuid(ideaId)) {
        const del = await pool.query(`DELETE FROM public.project_ideas WHERE id = $1 RETURNING *`, [ideaId]);
        if (!del.rows[0]) {
          sendError(res, 'Project idea not found', 'NOT_FOUND', 404);
          return;
        }
        sendSuccess(res, del.rows[0], 'Project idea deleted successfully');
        return;
      }
      const idx = localIdeas.findIndex((i) => i.id === ideaId);
      if (idx === -1) {
        sendError(res, 'Project idea not found', 'NOT_FOUND', 404);
        return;
      }
      const removed = localIdeas.splice(idx, 1)[0];
      sendSuccess(res, removed, 'Project idea deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete project idea', 'DELETE_IDEA_ERROR', 500);
    }
  },

  restoreDefaults: async (_req: Request, res: Response): Promise<void> => {
    try {
      localProjects = JSON.parse(JSON.stringify(DEFAULT_PROJECTS));
      localCategories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
      const pool = getActivePgPool();
      if (pool) {
        pgSeedAttempted = false;
        await ensurePgBaselineProjects(pool);
        const resPg = await pool.query(`SELECT * FROM public.projects ORDER BY display_order ASC`);
        const hydrated = await hydratePgProjects(pool, resPg.rows, true);
        sendSuccess(res, hydrated, 'Default baseline projects restored successfully');
        return;
      }
      sendSuccess(res, localProjects, 'Default baseline projects restored successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore default projects', 'RESTORE_ERROR', 500);
    }
  },
};

export default projectsController;

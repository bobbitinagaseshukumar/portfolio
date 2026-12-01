import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { getSupabaseAdminClient, getSupabaseClient, queryPg } from '../database/client';
import { env } from '../config/env';
import { auditService } from '../auth/auditService';

function isNeonSkillsPg(): boolean {
  return env.NODE_ENV !== 'test' || Boolean(process.env.RUN_PG_TESTS);
}

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  iconKey: string;
  displayOrder: number;
  isVisible: boolean;
  createdAt?: string;
}

export interface SkillRelatedProject {
  id: string;
  title: string;
  slug?: string;
}

export interface SkillRecord {
  id: string;
  categoryId: string;
  categoryName?: string;
  name: string;
  iconKey: string;
  iconUrl?: string;
  description?: string;
  proficiencyLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  percentage?: number;
  experienceDuration?: string;
  showProficiency: boolean;
  displayOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
  isDraft: boolean;
  isArchived: boolean;
  isVisible: boolean;
  relatedProjects: SkillRelatedProject[];
  createdAt: string;
  updatedAt: string;
}

// Initial suggested categories
export const DEFAULT_SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'cat-programming',
    name: 'Programming Languages',
    slug: 'programming-languages',
    description: 'Core compiled and interpreted programming languages.',
    iconKey: 'code',
    displayOrder: 1,
    isVisible: true,
  },
  {
    id: 'cat-frontend',
    name: 'Frontend Development',
    slug: 'frontend-development',
    description: 'User interface architectures, styling frameworks, and rendering.',
    iconKey: 'layers',
    displayOrder: 2,
    isVisible: true,
  },
  {
    id: 'cat-backend',
    name: 'Backend Development',
    slug: 'backend-development',
    description: 'Server runtimes, APIs, and microservice architectures.',
    iconKey: 'terminal',
    displayOrder: 3,
    isVisible: true,
  },
  {
    id: 'cat-databases',
    name: 'Databases',
    slug: 'databases',
    description: 'Relational database systems and SQL schemas.',
    iconKey: 'database',
    displayOrder: 4,
    isVisible: true,
  },
  {
    id: 'cat-tools',
    name: 'Developer Tools',
    slug: 'developer-tools',
    description: 'Version control, repositories, and development workflow tools.',
    iconKey: 'git-branch',
    displayOrder: 5,
    isVisible: true,
  },
  {
    id: 'cat-other',
    name: 'Other Skills',
    slug: 'other-skills',
    description: 'Foundational engineering concepts and collaborative practices.',
    iconKey: 'wrench',
    displayOrder: 6,
    isVisible: true,
  },
];

// Initial confirmed skills only (Python, Java, HTML, CSS, JavaScript, React, Node.js, SQL, Git, GitHub)
// No fabricated percentages or experience durations. Proficiency hidden publicly by default.
export const DEFAULT_CONFIRMED_SKILLS: SkillRecord[] = [
  {
    id: 'skill-python',
    categoryId: 'cat-programming',
    categoryName: 'Programming Languages',
    name: 'Python',
    iconKey: 'python',
    description: 'Object-oriented programming, data structures, and algorithmic scripting.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 1,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-java',
    categoryId: 'cat-programming',
    categoryName: 'Programming Languages',
    name: 'Java',
    iconKey: 'coffee',
    description: 'Object-oriented design patterns, concurrency basics, and core data structures.',
    proficiencyLevel: 'intermediate',
    showProficiency: false,
    displayOrder: 2,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-javascript',
    categoryId: 'cat-programming',
    categoryName: 'Programming Languages',
    name: 'JavaScript',
    iconKey: 'javascript',
    description: 'Modern ES6+, asynchronous promises, event loops, and client-side logic.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 3,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-html',
    categoryId: 'cat-frontend',
    categoryName: 'Frontend Development',
    name: 'HTML',
    iconKey: 'html',
    description: 'Semantic markup, accessibility principles, and document structuring.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 4,
    isFeatured: false,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-css',
    categoryId: 'cat-frontend',
    categoryName: 'Frontend Development',
    name: 'CSS',
    iconKey: 'css',
    description: 'Responsive flexbox, grid layouts, custom variables, and modern styling.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 5,
    isFeatured: false,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-react',
    categoryId: 'cat-frontend',
    categoryName: 'Frontend Development',
    name: 'React',
    iconKey: 'react',
    description: 'Functional component architecture, custom hooks, and state management.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 6,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-nodejs',
    categoryId: 'cat-backend',
    categoryName: 'Backend Development',
    name: 'Node.js',
    iconKey: 'nodejs',
    description: 'Event-driven server runtimes, RESTful API design, and middleware architecture.',
    proficiencyLevel: 'intermediate',
    showProficiency: false,
    displayOrder: 7,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-sql',
    categoryId: 'cat-databases',
    categoryName: 'Databases',
    name: 'SQL',
    iconKey: 'database',
    description: 'Relational data modeling, querying, aggregations, and index structures.',
    proficiencyLevel: 'intermediate',
    showProficiency: false,
    displayOrder: 8,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-git',
    categoryId: 'cat-tools',
    categoryName: 'Developer Tools',
    name: 'Git',
    iconKey: 'git',
    description: 'Distributed version control, branching strategies, rebase, and merge resolution.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 9,
    isFeatured: false,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-github',
    categoryId: 'cat-tools',
    categoryName: 'Developer Tools',
    name: 'GitHub',
    iconKey: 'github',
    description: 'Remote repository management, issue tracking, and collaborative code reviews.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 10,
    isFeatured: false,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'skill-threejs',
    categoryId: 'cat-frontend',
    categoryName: 'Frontend Development',
    name: 'Three.js / WebGL',
    iconKey: 'threejs',
    description: 'Real-time 3D rendering engines, custom shaders, and scene graph architectures.',
    proficiencyLevel: 'advanced',
    showProficiency: false,
    displayOrder: 11,
    isFeatured: true,
    isPublished: true,
    isDraft: false,
    isArchived: false,
    isVisible: true,
    relatedProjects: [],
    createdAt: '2025-08-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
];

// In-memory fallback state for offline / testing
let activeCategories: SkillCategory[] = JSON.parse(JSON.stringify(DEFAULT_SKILL_CATEGORIES));
let activeSkills: SkillRecord[] = JSON.parse(JSON.stringify(DEFAULT_CONFIRMED_SKILLS));

export const skillsController = {
  /**
   * GET /api/v1/skills
   * Public: Retrieve published, visible, non-archived skills.
   * If showProficiency is false, proficiency details are omitted.
   */
  getSkills: async (_req: Request, res: Response): Promise<void> => {
    try {
      if (isNeonSkillsPg()) {
        const pgSkills = await queryPg(`
          SELECT s.*, c.name AS cat_name
          FROM public.skills s
          LEFT JOIN public.skill_categories c ON c.id = s.category_id
          WHERE s.is_published = true AND s.is_visible = true AND s.is_archived = false AND s.is_draft = false
          ORDER BY s.display_order ASC, s.created_at ASC
        `);
        if (pgSkills && pgSkills.rows.length > 0) {
          const formatted = pgSkills.rows.map((s: any) => ({
            id: s.id,
            name: s.name,
            categoryId: s.category_id,
            categoryName: s.cat_name || 'General',
            category: s.cat_name || 'General',
            iconKey: s.icon_key || 'code',
            iconUrl: s.icon_url || '',
            description: s.description || '',
            displayOrder: s.display_order ?? 0,
            isFeatured: Boolean(s.is_featured),
            isVisible: true,
            showProficiency: false,
            relatedProjects: [],
          }));
          sendSuccess(res, formatted, 'Published skills retrieved successfully');
          return;
        }
      }

      const client = getSupabaseClient();
      if (client) {
        const { data: skillsData, error } = await client
          .from('skills')
          .select(`
            *,
            category:skill_categories(*)
          `)
          .eq('is_published', true)
          .eq('is_visible', true)
          .eq('is_archived', false)
          .order('display_order', { ascending: true });

        if (!error && skillsData && skillsData.length > 0) {
          const formatted = skillsData.map((s) => ({
            id: s.id,
            name: s.name,
            categoryId: s.category_id,
            categoryName: s.category?.name || 'General',
            category: s.category?.name || 'General',
            iconKey: s.icon_key || 'code',
            iconUrl: s.icon_url || '',
            description: s.description || '',
            proficiencyLevel: s.show_proficiency ? s.proficiency_level : undefined,
            percentage: s.show_proficiency ? s.percentage : undefined,
            experienceDuration: s.show_proficiency ? s.experience_duration : undefined,
            displayOrder: s.display_order,
            isFeatured: s.is_featured,
            showProficiency: s.show_proficiency,
          }));
          sendSuccess(res, formatted, 'Published skills retrieved successfully');
          return;
        }
      }

      // Fallback memory store
      const published = activeSkills
        .filter((s) => s.isPublished && s.isVisible && !s.isArchived)
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((s) => {
          const cat = activeCategories.find((c) => c.id === s.categoryId);
          return {
            id: s.id,
            name: s.name,
            categoryId: s.categoryId,
            categoryName: cat?.name || s.categoryName || 'General',
            category: cat?.name || s.categoryName || 'General', // backward compatibility
            iconKey: s.iconKey,
            iconUrl: s.iconUrl || '',
            description: s.description || '',
            proficiencyLevel: s.showProficiency ? s.proficiencyLevel : undefined,
            level: s.showProficiency ? s.proficiencyLevel : undefined, // backward compatibility
            percentage: s.showProficiency ? s.percentage : undefined,
            proficiency: s.showProficiency ? s.percentage : undefined, // backward compatibility
            experienceDuration: s.showProficiency ? s.experienceDuration : undefined,
            displayOrder: s.displayOrder,
            isFeatured: s.isFeatured,
            isVisible: Boolean(s.isVisible),
            showProficiency: s.showProficiency,
            relatedProjects: s.relatedProjects || [],
          };
        });

      sendSuccess(res, published, 'Published skills retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve skills', 'FETCH_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/skills/categories
   * Public: Retrieve visible skill categories.
   */
  getCategories: async (_req: Request, res: Response): Promise<void> => {
    try {
      if (isNeonSkillsPg()) {
        const pgCats = await queryPg(`
          SELECT id, name, slug, description, icon_key, display_order, is_visible, created_at
          FROM public.skill_categories
          WHERE is_visible = true
          ORDER BY display_order ASC, name ASC
        `);
        if (pgCats && pgCats.rows.length > 0) {
          sendSuccess(
            res,
            pgCats.rows.map((c: any) => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
              description: c.description || '',
              iconKey: c.icon_key || 'code',
              displayOrder: c.display_order ?? 0,
              isVisible: Boolean(c.is_visible),
              createdAt: c.created_at,
            })),
            'Skill categories retrieved successfully'
          );
          return;
        }
      }

      const visible = activeCategories
        .filter((c) => c.isVisible)
        .sort((a, b) => a.displayOrder - b.displayOrder);
      sendSuccess(res, visible, 'Skill categories retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve categories', 'FETCH_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/skills/:id
   * Public: Retrieve single skill by ID.
   */
  getSkillById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const skill = activeSkills.find(
        (s) => s.id === id && s.isPublished && s.isVisible && !s.isArchived
      );

      if (!skill) {
        sendError(res, 'Skill record not found or unpublished', 'NOT_FOUND', 404);
        return;
      }

      sendSuccess(res, skill, 'Skill record retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve skill', 'FETCH_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/skills/admin/all
   * Protected: Admin retrieve all skills with full administrative fields.
   */
  getAdminSkills: async (_req: Request, res: Response): Promise<void> => {
    try {
      if (isNeonSkillsPg()) {
        const pgSkills = await queryPg(`
          SELECT s.*, c.name AS cat_name
          FROM public.skills s
          LEFT JOIN public.skill_categories c ON c.id = s.category_id
          ORDER BY s.display_order ASC, s.created_at ASC
        `);
        if (pgSkills && pgSkills.rows.length > 0) {
          sendSuccess(
            res,
            pgSkills.rows.map((s: any) => ({
              id: s.id,
              categoryId: s.category_id,
              categoryName: s.cat_name || 'General',
              name: s.name,
              iconKey: s.icon_key || 'code',
              iconUrl: s.icon_url || '',
              description: s.description || '',
              proficiencyLevel: s.proficiency_level || 'intermediate',
              percentage: s.percentage ?? undefined,
              experienceDuration: s.experience_duration || '',
              showProficiency: Boolean(s.show_proficiency),
              displayOrder: s.display_order ?? 0,
              isFeatured: Boolean(s.is_featured),
              isPublished: Boolean(s.is_published),
              isDraft: Boolean(s.is_draft),
              isArchived: Boolean(s.is_archived),
              isVisible: Boolean(s.is_visible),
              relatedProjects: [],
              createdAt: s.created_at,
              updatedAt: s.updated_at,
            })),
            'All administrative skill records retrieved'
          );
          return;
        }
      }

      const sorted = [...activeSkills].sort((a, b) => a.displayOrder - b.displayOrder);
      sendSuccess(res, sorted, 'All administrative skill records retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve admin skills', 'FETCH_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/skills/admin/:id
   * Protected: Admin retrieve single skill by ID.
   */
  getAdminSkillById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const skill = activeSkills.find((s) => s.id === id);
      if (!skill) {
        sendError(res, 'Skill not found', 'NOT_FOUND', 404);
        return;
      }
      sendSuccess(res, skill, 'Skill retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve skill', 'FETCH_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/skills
   * Protected: Create a new skill.
   */
  createSkill: async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        name,
        categoryId,
        description = '',
        iconKey = 'code',
        iconUrl = '',
        proficiencyLevel = 'intermediate',
        percentage,
        experienceDuration = '',
        showProficiency = false,
        isFeatured = false,
        isPublished = false,
        isDraft = true,
      } = req.body;

      if (!name || !categoryId) {
        sendError(res, 'Skill name and categoryId are required', 'VALIDATION_ERROR', 400);
        return;
      }

      const cat = activeCategories.find((c) => c.id === categoryId);
      const newSkill: SkillRecord = {
        id: `skill-${Date.now()}`,
        name: name.trim(),
        categoryId,
        categoryName: cat?.name || 'General',
        description: description.trim(),
        iconKey: iconKey.trim() || 'code',
        iconUrl: iconUrl.trim(),
        proficiencyLevel,
        percentage: typeof percentage === 'number' ? percentage : undefined,
        experienceDuration: experienceDuration.trim(),
        showProficiency: Boolean(showProficiency),
        displayOrder: activeSkills.length + 1,
        isFeatured: Boolean(isFeatured),
        isPublished: Boolean(isPublished),
        isDraft: Boolean(isDraft),
        isArchived: false,
        isVisible: true,
        relatedProjects: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      activeSkills.push(newSkill);

      if (isNeonSkillsPg()) {
        const pgIns = await queryPg(
          `INSERT INTO public.skills
             (category_id, name, icon_key, icon_url, description, proficiency_level, percentage,
              experience_duration, show_proficiency, display_order, is_featured, is_published, is_draft, is_archived, is_visible)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, false, true)
           RETURNING id`,
          [
            categoryId,
            newSkill.name,
            newSkill.iconKey,
            newSkill.iconUrl || null,
            newSkill.description || '',
            newSkill.proficiencyLevel || 'intermediate',
            newSkill.percentage ?? null,
            newSkill.experienceDuration || '',
            newSkill.showProficiency,
            newSkill.displayOrder,
            newSkill.isFeatured,
            newSkill.isPublished,
            newSkill.isDraft,
          ]
        );
        if (pgIns && pgIns.rows.length > 0) {
          newSkill.id = pgIns.rows[0].id;
        }
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'SKILL_CREATED',
        resourceType: 'skills',
        resourceId: newSkill.id,
        ipAddress: req.ip || '127.0.0.1',
        details: { name: newSkill.name, categoryId },
      });

      sendSuccess(res, newSkill, 'Skill created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create skill', 'SERVER_ERROR', 500);
    }
  },

  /**
   * PUT /api/v1/skills/:id
   * Protected: Update an existing skill.
   */
  updateSkill: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const index = activeSkills.findIndex((s) => s.id === id);

      if (index === -1) {
        sendError(res, 'Skill not found', 'NOT_FOUND', 404);
        return;
      }

      const current = activeSkills[index];
      const updates = req.body;

      if (updates.categoryId) {
        const cat = activeCategories.find((c) => c.id === updates.categoryId);
        if (cat) updates.categoryName = cat.name;
      }

      const updatedSkill: SkillRecord = {
        ...current,
        ...updates,
        id: current.id, // Immutable ID
        updatedAt: new Date().toISOString(),
      };

      activeSkills[index] = updatedSkill;

      if (isNeonSkillsPg()) {
        await queryPg(
          `UPDATE public.skills SET
             category_id = COALESCE($2::uuid, category_id),
             name = COALESCE($3, name),
             icon_key = COALESCE($4, icon_key),
             description = COALESCE($5, description),
             display_order = COALESCE($6, display_order),
             is_featured = COALESCE($7, is_featured),
             is_published = COALESCE($8, is_published),
             is_draft = COALESCE($9, is_draft),
             is_archived = COALESCE($10, is_archived),
             is_visible = COALESCE($11, is_visible),
             updated_at = NOW()
           WHERE id::text = $1`,
          [
            id,
            updates.categoryId || null,
            updatedSkill.name,
            updatedSkill.iconKey,
            updatedSkill.description || '',
            updatedSkill.displayOrder,
            updatedSkill.isFeatured,
            updatedSkill.isPublished,
            updatedSkill.isDraft,
            updatedSkill.isArchived,
            updatedSkill.isVisible,
          ]
        );
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'SKILL_UPDATED',
        resourceType: 'skills',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { updates: Object.keys(updates) },
      });

      sendSuccess(res, updatedSkill, 'Skill updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update skill', 'SERVER_ERROR', 500);
    }
  },

  /**
   * DELETE /api/v1/skills/:id
   * Protected: Delete a skill.
   */
  deleteSkill: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const index = activeSkills.findIndex((s) => s.id === id);

      if (index === -1) {
        sendError(res, 'Skill not found', 'NOT_FOUND', 404);
        return;
      }

      const deleted = activeSkills[index];
      activeSkills.splice(index, 1);

      if (isNeonSkillsPg()) {
        await queryPg(`DELETE FROM public.skills WHERE id::text = $1`, [id]);
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'SKILL_DELETED',
        resourceType: 'skills',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { name: deleted.name },
      });

      sendSuccess(res, { id }, 'Skill deleted successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete skill', 'SERVER_ERROR', 500);
    }
  },

  /**
   * PUT /api/v1/skills/reorder
   * Protected: Batch reorder skills.
   */
  reorderSkills: async (req: Request, res: Response): Promise<void> => {
    try {
      const { orderList } = req.body; // Array of { id: string, displayOrder: number }

      if (!Array.isArray(orderList)) {
        sendError(res, 'Expected array of { id, displayOrder }', 'VALIDATION_ERROR', 400);
        return;
      }

      for (const item of orderList) {
        const skill = activeSkills.find((s) => s.id === item.id);
        if (skill && typeof item.displayOrder === 'number') {
          skill.displayOrder = item.displayOrder;
          skill.updatedAt = new Date().toISOString();
        }
      }

      activeSkills.sort((a, b) => a.displayOrder - b.displayOrder);

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'SKILLS_REORDERED',
        resourceType: 'skills',
        ipAddress: req.ip || '127.0.0.1',
        details: { count: orderList.length },
      });

      sendSuccess(res, activeSkills, 'Skills reordered successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to reorder skills', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/skills/:id/publish
   * Protected: Publish skill.
   */
  publishSkill: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const skill = activeSkills.find((s) => s.id === id);

      if (!skill) {
        sendError(res, 'Skill not found', 'NOT_FOUND', 404);
        return;
      }

      skill.isPublished = true;
      skill.isDraft = false;
      skill.isArchived = false;
      skill.updatedAt = new Date().toISOString();

      sendSuccess(res, skill, 'Skill published to live portfolio');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to publish skill', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/skills/:id/unpublish
   * Protected: Unpublish skill.
   */
  unpublishSkill: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const skill = activeSkills.find((s) => s.id === id);

      if (!skill) {
        sendError(res, 'Skill not found', 'NOT_FOUND', 404);
        return;
      }

      skill.isPublished = false;
      skill.updatedAt = new Date().toISOString();

      sendSuccess(res, skill, 'Skill unpublished');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to unpublish skill', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/skills/:id/archive
   * Protected: Archive skill.
   */
  archiveSkill: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const skill = activeSkills.find((s) => s.id === id);

      if (!skill) {
        sendError(res, 'Skill not found', 'NOT_FOUND', 404);
        return;
      }

      skill.isArchived = true;
      skill.isPublished = false;
      skill.updatedAt = new Date().toISOString();

      sendSuccess(res, skill, 'Skill archived');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to archive skill', 'SERVER_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/skills/:id/restore
   * Protected: Restore skill.
   */
  restoreSkill: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const skill = activeSkills.find((s) => s.id === id);

      if (!skill) {
        sendError(res, 'Skill not found', 'NOT_FOUND', 404);
        return;
      }

      skill.isArchived = false;
      skill.updatedAt = new Date().toISOString();

      sendSuccess(res, skill, 'Skill restored from archive');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore skill', 'SERVER_ERROR', 500);
    }
  },

  // ==========================================
  // CATEGORIES CRUD
  // ==========================================

  /**
   * GET /api/v1/skills/admin/categories
   * Protected: Admin retrieve all categories.
   */
  getAdminCategories: async (_req: Request, res: Response): Promise<void> => {
    try {
      if (isNeonSkillsPg()) {
        const pgCats = await queryPg(`
          SELECT id, name, slug, description, icon_key, display_order, is_visible, created_at
          FROM public.skill_categories
          ORDER BY display_order ASC, name ASC
        `);
        if (pgCats && pgCats.rows.length > 0) {
          sendSuccess(
            res,
            pgCats.rows.map((c: any) => ({
              id: c.id,
              name: c.name,
              slug: c.slug,
              description: c.description || '',
              iconKey: c.icon_key || 'code',
              displayOrder: c.display_order ?? 0,
              isVisible: Boolean(c.is_visible),
              createdAt: c.created_at,
            })),
            'All categories retrieved'
          );
          return;
        }
      }

      const sorted = [...activeCategories].sort((a, b) => a.displayOrder - b.displayOrder);
      sendSuccess(res, sorted, 'All categories retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to retrieve categories', 'FETCH_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/skills/categories
   * Protected: Create a new skill category.
   */
  createCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const { name, description = '', iconKey = 'code' } = req.body;

      if (!name) {
        sendError(res, 'Category name is required', 'VALIDATION_ERROR', 400);
        return;
      }

      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const newCat: SkillCategory = {
        id: `cat-${Date.now()}`,
        name: name.trim(),
        slug,
        description: description.trim(),
        iconKey: iconKey.trim() || 'code',
        displayOrder: activeCategories.length + 1,
        isVisible: true,
        createdAt: new Date().toISOString(),
      };

      activeCategories.push(newCat);

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'SKILL_CATEGORY_CREATED',
        resourceType: 'skill_categories',
        resourceId: newCat.id,
        ipAddress: req.ip || '127.0.0.1',
        details: { name: newCat.name },
      });

      sendSuccess(res, newCat, 'Category created successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to create category', 'SERVER_ERROR', 500);
    }
  },

  /**
   * PUT /api/v1/skills/categories/:id
   * Protected: Update a skill category.
   */
  updateCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const index = activeCategories.findIndex((c) => c.id === id);

      if (index === -1) {
        sendError(res, 'Category not found', 'NOT_FOUND', 404);
        return;
      }

      const current = activeCategories[index];
      const updates = req.body;

      activeCategories[index] = {
        ...current,
        ...updates,
        id: current.id,
      };

      // Cascade category name change to skills
      if (updates.name && updates.name !== current.name) {
        activeSkills.forEach((s) => {
          if (s.categoryId === id) {
            s.categoryName = updates.name;
          }
        });
      }

      sendSuccess(res, activeCategories[index], 'Category updated successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update category', 'SERVER_ERROR', 500);
    }
  },

  /**
   * DELETE /api/v1/skills/categories/:id
   * Protected: Delete a skill category with safe reassignment.
   */
  deleteCategory: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { reassignToCategoryId } = req.body; // Optional category to reassign affected skills to

      const index = activeCategories.findIndex((c) => c.id === id);
      if (index === -1) {
        sendError(res, 'Category not found', 'NOT_FOUND', 404);
        return;
      }

      // Check affected skills
      const affectedSkills = activeSkills.filter((s) => s.categoryId === id);
      if (affectedSkills.length > 0) {
        const targetCategory = reassignToCategoryId
          ? activeCategories.find((c) => c.id === reassignToCategoryId)
          : activeCategories.find((c) => c.id !== id);

        const targetId = targetCategory ? targetCategory.id : 'cat-other';
        const targetName = targetCategory ? targetCategory.name : 'Other Skills';

        affectedSkills.forEach((s) => {
          s.categoryId = targetId;
          s.categoryName = targetName;
        });
      }

      activeCategories.splice(index, 1);

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'SKILL_CATEGORY_DELETED',
        resourceType: 'skill_categories',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { reallocatedSkillsCount: affectedSkills.length },
      });

      sendSuccess(res, { id, reallocatedSkillsCount: affectedSkills.length }, 'Category deleted safely');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to delete category', 'SERVER_ERROR', 500);
    }
  },

  // ==========================================
  // RELATED PROJECTS JUNCTION
  // ==========================================

  /**
   * POST /api/v1/skills/:id/projects
   * Protected: Associate skill with a project.
   */
  associateProject: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { projectId, projectTitle = 'Portfolio Project' } = req.body;

      if (!projectId) {
        sendError(res, 'projectId is required', 'VALIDATION_ERROR', 400);
        return;
      }

      const skill = activeSkills.find((s) => s.id === id);
      if (!skill) {
        sendError(res, 'Skill not found', 'NOT_FOUND', 404);
        return;
      }

      if (!skill.relatedProjects.some((p) => p.id === projectId)) {
        skill.relatedProjects.push({ id: projectId, title: projectTitle });
        skill.updatedAt = new Date().toISOString();
      }

      sendSuccess(res, skill.relatedProjects, 'Project associated with skill successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to associate project', 'SERVER_ERROR', 500);
    }
  },

  /**
   * DELETE /api/v1/skills/:id/projects/:projectId
   * Protected: Remove skill project association.
   */
  removeProjectAssociation: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id, projectId } = req.params;
      const skill = activeSkills.find((s) => s.id === id);

      if (!skill) {
        sendError(res, 'Skill not found', 'NOT_FOUND', 404);
        return;
      }

      skill.relatedProjects = skill.relatedProjects.filter((p) => p.id !== projectId);
      skill.updatedAt = new Date().toISOString();

      sendSuccess(res, skill.relatedProjects, 'Project association removed');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to remove project association', 'SERVER_ERROR', 500);
    }
  },

  // ==========================================
  // ICON UPLOAD & RESTORE BASELINE
  // ==========================================

  /**
   * POST /api/v1/skills/upload-icon
   * Protected: Upload custom technology icon (PNG, SVG, WEBP, JPG <= 2MB).
   */
  uploadIcon: async (req: Request, res: Response): Promise<void> => {
    try {
      const { fileData, fileName, mimeType } = req.body;

      if (!fileData || !fileName || !mimeType) {
        sendError(res, 'File data, file name, and MIME type are required', 'VALIDATION_ERROR', 400);
        return;
      }

      const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
      if (!ALLOWED_MIMES.includes(mimeType.toLowerCase())) {
        sendError(res, `Unsupported format '${mimeType}'. Allowed: PNG, SVG, WEBP, JPG`, 'INVALID_FILE_TYPE', 400);
        return;
      }

      const approxBytes = Math.ceil((fileData.length * 3) / 4);
      if (approxBytes > 2 * 1024 * 1024) {
        sendError(res, 'Icon exceeds maximum limit of 2MB', 'FILE_TOO_LARGE', 400);
        return;
      }

      const cleanFileName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
      const destinationKey = `skills/${Date.now()}-${cleanFileName}`;

      const client = getSupabaseAdminClient();
      let publicUrl = fileData; // Default: Data URI fallback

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
            const { data: publicData } = client.storage.from('portfolio-media').getPublicUrl(destinationKey);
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
        action: 'SKILL_ICON_UPLOADED',
        resourceType: 'storage',
        ipAddress: req.ip || '127.0.0.1',
        details: { fileName: cleanFileName, mimeType },
      });

      sendSuccess(res, { url: publicUrl, fileName: cleanFileName }, 'Icon uploaded successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Icon upload failed', 'UPLOAD_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/skills/restore-default
   * Protected: Resets skills and categories back to verified baseline.
   */
  restoreDefault: async (req: Request, res: Response): Promise<void> => {
    try {
      activeCategories = JSON.parse(JSON.stringify(DEFAULT_SKILL_CATEGORIES));
      activeSkills = JSON.parse(JSON.stringify(DEFAULT_CONFIRMED_SKILLS));

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'SKILLS_DEFAULT_RESTORED',
        resourceType: 'skills',
        ipAddress: req.ip || '127.0.0.1',
        details: { count: activeSkills.length },
      });

      sendSuccess(res, { skills: activeSkills, categories: activeCategories }, 'Skills restored to verified baseline');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to restore skills', 'SERVER_ERROR', 500);
    }
  },
};

export default skillsController;

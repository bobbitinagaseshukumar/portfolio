import { randomUUID } from 'crypto';
import { Pool, PoolClient } from 'pg';
import { getPgPool } from '../database/client';
import { env } from '../config/env';
import { CANONICAL_SECTION_ORDER } from '../database/websiteEditorSchema';
import { AppError, NotFoundError, ValidationError } from '../utils/errors';

function getActivePgPool(): Pool | null {
  if (env.NODE_ENV === 'test' && !process.env.RUN_PG_TESTS) {
    return null;
  }
  return getPgPool();
}

export interface EditorSectionItem {
  id: string;
  sectionKey: string;
  name: string;
  displayTitle: string;
  subtitle: string | null;
  category: string;
  iconKey: string;
  isVisible: boolean;
  isCore: boolean;
  isSystem: boolean;
  displayOrder: number;
  layoutVariant: string;
  backgroundType: string;
  alignment: string;
  paddingY: string;
  content: Record<string, any>;
  settings: Record<string, any>;
  customCss: Record<string, any>;
}

export interface WebsiteDesignConfig {
  canvasBackground: string;
  headingColor: string;
  bodyTextColor: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  highlightColor: string;
  borderRadius: string;
  containerMaxWidth: string;
  sectionSpacingY: string;
  fontHeading: string;
  fontBody: string;
  fontMono: string;
  shadowDepth: string;
  activeThemeId?: string | null;
}

export interface PublishVersionSummary {
  id: string;
  pageId: string;
  versionNumber: number;
  versionTag: string;
  isCurrent: boolean;
  changeSummary: string | null;
  publishedBy: string | null;
  publishedAt: string;
}

export interface WebsiteChangeLogItem {
  id: string;
  entityType: string;
  entityKey: string;
  action: string;
  summary: string;
  diffJson: Record<string, any>;
  createdAt: string;
}

export interface MediaAssetRecord {
  id: string;
  fileName: string;
  storagePath: string;
  publicUrl: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  category: string;
  sectionContext: string | null;
  fileDataUrl?: string | null;
  createdAt: string;
}

export interface PublishedSitePayload {
  versionNumber: number;
  versionTag: string;
  publishedAt: string;
  page: {
    id: string;
    slug: string;
    title: string;
    description: string;
  };
  design: WebsiteDesignConfig;
  sections: EditorSectionItem[];
  navigation: any[];
  socialLinks: any[];
}

export interface AdminEditorStatePayload {
  page: {
    id: string;
    slug: string;
    title: string;
    description: string;
  };
  draftDesign: WebsiteDesignConfig;
  publishedDesign: WebsiteDesignConfig;
  sections: EditorSectionItem[];
  publishedSections: EditorSectionItem[];
  themes: any[];
  fonts: any[];
  navigation: any[];
  socialLinks: any[];
  versions: PublishVersionSummary[];
  recentLogs: WebsiteChangeLogItem[];
  hasUnpublishedChanges: boolean;
  lastDraftSavedAt: string | null;
  lastPublishedAt: string | null;
}

export const DEFAULT_DESIGN_CONFIG: WebsiteDesignConfig = {
  canvasBackground: '#FFFFFF',
  headingColor: '#0F172A',
  bodyTextColor: '#475569',
  primaryColor: '#4F46E5',
  secondaryColor: '#315EFB',
  accentColor: '#0D9488',
  highlightColor: '#7C3AED',
  borderRadius: '16px',
  containerMaxWidth: '1240px',
  sectionSpacingY: '96px',
  fontHeading: 'Plus Jakarta Sans',
  fontBody: 'Inter',
  fontMono: 'JetBrains Mono',
  shadowDepth: 'soft',
  activeThemeId: null,
};

export const DEFAULT_CANONICAL_SECTIONS: EditorSectionItem[] = [
  {
    id: 'sec-header',
    sectionKey: 'header',
    name: 'Header',
    displayTitle: 'Header Navigation',
    subtitle: 'Top navigation bar & action CTA',
    category: 'chrome',
    iconKey: 'panel-top',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 0,
    layoutVariant: 'standard',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-4',
    content: {
      brandName: 'Naga Seshu Kumar',
      brandMonogram: 'NS',
      brandSubtitle: 'Full Stack & AI Developer',
      ctaLabel: 'Get in Touch',
      ctaHref: '#contact',
      stickyHeader: true,
      showAdminButton: true,
    },
    settings: { visibleMobile: true, visibleTablet: true, visibleDesktop: true, glowAccent: 'indigo' },
    customCss: {},
  },
  {
    id: 'sec-hero',
    sectionKey: 'hero',
    name: 'Hero Section',
    displayTitle: 'Hero Banner',
    subtitle: 'Main portfolio entry banner',
    category: 'content',
    iconKey: 'sparkles',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 1,
    layoutVariant: 'standard',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-24',
    content: {
      heading: 'Building digital experiences that feel different.',
      highlightedText: 'feel different.',
      nameBadge: 'Naga Seshu Kumar',
      subtitle: 'Full Stack & AI Developer · B.Tech CSM (Class of 2029)',
      availability: 'Available for Projects & Internships',
      primaryBtnText: 'Explore Projects',
      secondaryBtnText: 'Download Resume',
      collegeLine: 'Vignan Lara Institute of Technology & Science',
      showAvatarCard: true,
    },
    settings: { columns: 2, paddingY: 'py-24', layoutStyle: 'standard', glowAccent: 'indigo', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-about',
    sectionKey: 'about',
    name: 'About',
    displayTitle: 'About & Engineering Philosophy',
    subtitle: 'Personal bio & architectural journey',
    category: 'content',
    iconKey: 'user',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 2,
    layoutVariant: 'split_2col',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-24',
    content: {
      badge: '01 / Perspective & Journey',
      heading: 'Architecting the future of software with curiosity and craft.',
      college: 'Vignan Lara Institute of Technology & Science',
      summary: 'Combining deep computer science fundamentals with modern React, Node.js, PostgreSQL, and applied machine learning.',
    },
    settings: { columns: 2, paddingY: 'py-24', layoutStyle: 'split_2col', glowAccent: 'indigo', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-quick-profile',
    sectionKey: 'quick-profile',
    name: 'Coding Profiles',
    displayTitle: 'Verified Developer & Coding Profiles',
    subtitle: 'Competitive coding & open-source handles',
    category: 'content',
    iconKey: 'code',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 3,
    layoutVariant: 'grid_3col',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-20',
    content: {
      badge: '02 / Engineering Handles',
      heading: 'Verified Developer & Coding Profiles',
      subtitle: 'Direct access to algorithmic ratings, open-source repositories, and technical benchmarks.',
    },
    settings: { columns: 3, paddingY: 'py-20', layoutStyle: 'grid_3col', glowAccent: 'blue', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-skills',
    sectionKey: 'skills',
    name: 'Technical Skills',
    displayTitle: 'Technical Stack & Architectural Competencies',
    subtitle: 'Core stack grouped by engineering domain',
    category: 'content',
    iconKey: 'wrench',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 4,
    layoutVariant: 'grid_3col',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-24',
    content: {
      badge: '03 / Core Stack',
      heading: 'Technical Stack & Architectural Competencies',
      subtitle: 'Production languages, frameworks, and cloud infrastructure.',
    },
    settings: { columns: 3, paddingY: 'py-24', layoutStyle: 'grid_3col', glowAccent: 'indigo', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-projects',
    sectionKey: 'projects',
    name: 'Selected Projects',
    displayTitle: 'Selected Engineering Systems & Applications',
    subtitle: 'Production case studies & featured systems',
    category: 'content',
    iconKey: 'folder-kanban',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 5,
    layoutVariant: 'standard',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-24',
    content: {
      badge: '04 / Portfolio Works',
      heading: 'Selected Engineering Systems & Applications',
      subtitle: 'End-to-end applications built with resilient architectures and refined UX.',
    },
    settings: { columns: 2, paddingY: 'py-24', layoutStyle: 'standard', glowAccent: 'indigo', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-education',
    sectionKey: 'education',
    name: 'Academic Education',
    displayTitle: 'Academic foundation & theoretical excellence.',
    subtitle: 'Degrees & formal coursework',
    category: 'content',
    iconKey: 'graduation-cap',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 6,
    layoutVariant: 'timeline',
    backgroundType: 'surface_elevated',
    alignment: 'left',
    paddingY: 'py-24',
    content: {
      badge: '05 / Academic Qualifications',
      heading: 'Academic foundation & theoretical excellence.',
      subtitle: 'Formal undergraduate education in computer science, algorithm analysis, and artificial intelligence.',
    },
    settings: { columns: 1, paddingY: 'py-24', layoutStyle: 'timeline', glowAccent: 'indigo', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-experience',
    sectionKey: 'experience',
    name: 'Work & Learning',
    displayTitle: 'Professional Journey & Engineering Milestones',
    subtitle: 'Experience & technical leadership',
    category: 'content',
    iconKey: 'briefcase',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 7,
    layoutVariant: 'timeline',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-24',
    content: {
      badge: '06 / Engineering Experience',
      heading: 'Professional Journey & Engineering Milestones',
      subtitle: 'Systems architecture, competitive programming, and real-world software delivery.',
    },
    settings: { columns: 2, paddingY: 'py-24', layoutStyle: 'timeline', glowAccent: 'teal', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-achievements',
    sectionKey: 'achievements',
    name: 'Honors & Achievements',
    displayTitle: 'Honors, Competitions & Academic Distinctions',
    subtitle: 'Awards & competitive distinctions',
    category: 'content',
    iconKey: 'trophy',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 8,
    layoutVariant: 'grid_3col',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-24',
    content: {
      badge: '07 / Honors & Laurels',
      heading: 'Honors, Competitions & Academic Distinctions',
      subtitle: 'Verified recognitions and engineering milestones.',
    },
    settings: { columns: 2, paddingY: 'py-24', layoutStyle: 'grid_3col', glowAccent: 'amber', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-certifications',
    sectionKey: 'certifications',
    name: 'Verified Credentials',
    displayTitle: 'Professional certifications & technical credentials.',
    subtitle: 'Course completions & badges',
    category: 'content',
    iconKey: 'award',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 9,
    layoutVariant: 'grid_3col',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-24',
    content: {
      badge: '08 / Verified Credentials',
      heading: 'Professional certifications & technical credentials.',
      subtitle: 'Verified course completions, specialized credentials, and professional assessments.',
    },
    settings: { columns: 3, paddingY: 'py-24', layoutStyle: 'grid_3col', glowAccent: 'violet', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-resume',
    sectionKey: 'resume',
    name: 'Curriculum Vitae',
    displayTitle: 'Curriculum Vitae & Technical Dossier',
    subtitle: 'Official downloadable resume PDF',
    category: 'content',
    iconKey: 'file-text',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 10,
    layoutVariant: 'contained',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-24',
    content: {
      badge: '09 / Curriculum Vitae',
      heading: 'Curriculum Vitae & Technical Dossier',
      subtitle: 'Inspect or download the latest verified engineering resume.',
    },
    settings: { columns: 2, paddingY: 'py-24', layoutStyle: 'contained', glowAccent: 'indigo', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-contact',
    sectionKey: 'contact',
    name: 'Direct Contact',
    displayTitle: 'Start a Conversation or Collaboration',
    subtitle: 'Direct inquiry form & response SLA',
    category: 'content',
    iconKey: 'mail',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 11,
    layoutVariant: 'split_2col',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-24',
    content: {
      badge: '10 / Direct Contact',
      heading: 'Start a Conversation or Collaboration',
      email: 'nagaseshukumarbobbiti@gmail.com',
      responseGuarantee: 'Within 24 Hours',
      location: 'Andhra Pradesh, India',
    },
    settings: { columns: 2, paddingY: 'py-24', layoutStyle: 'split_2col', glowAccent: 'teal', visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    customCss: {},
  },
  {
    id: 'sec-footer',
    sectionKey: 'footer',
    name: 'Footer',
    displayTitle: 'Footer & Newsletter',
    subtitle: 'Newsletter signup, quick links & copyright',
    category: 'chrome',
    iconKey: 'panel-bottom',
    isVisible: true,
    isCore: true,
    isSystem: true,
    displayOrder: 12,
    layoutVariant: 'standard',
    backgroundType: 'default',
    alignment: 'left',
    paddingY: 'py-16',
    content: {
      newsletterTag: 'Engineering Insights & Case Studies',
      newsletterHeading: 'Subscribe to Architectural Case Studies',
      copyrightText: '© 2026 Naga Seshu Kumar. Engineered with precision.',
      showBackToTop: true,
    },
    settings: { visibleMobile: true, visibleTablet: true, visibleDesktop: true, glowAccent: 'indigo' },
    customCss: {},
  },
];

// Cache for fast public reads (invalidated immediately on Publish or Rollback)
let publishedCache: { slug: string; payload: PublishedSitePayload; expiresAt: number } | null = null;

// In-memory store used strictly when running without a live Postgres connection (e.g. unit tests)
interface InMemoryEditorStore {
  draftDesign: WebsiteDesignConfig;
  publishedDesign: WebsiteDesignConfig;
  draftSections: EditorSectionItem[];
  publishedSections: EditorSectionItem[];
  versions: Array<PublishVersionSummary & { snapshotJson: PublishedSitePayload }>;
  logs: WebsiteChangeLogItem[];
  media: MediaAssetRecord[];
  lastDraftSavedAt: string | null;
}

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));

let memoryStore: InMemoryEditorStore = createInitialMemoryStore();

function createInitialMemoryStore(): InMemoryEditorStore {
  const initialSections = clone(DEFAULT_CANONICAL_SECTIONS);
  const initialDesign = clone(DEFAULT_DESIGN_CONFIG);
  const now = new Date().toISOString();
  const initialSnapshot: PublishedSitePayload = {
    versionNumber: 1,
    versionTag: 'v1.0.0',
    publishedAt: now,
    page: { id: 'home', slug: 'home', title: 'Home', description: 'Main developer portfolio home page' },
    design: clone(initialDesign),
    sections: clone(initialSections),
    navigation: [],
    socialLinks: [],
  };

  return {
    draftDesign: clone(initialDesign),
    publishedDesign: clone(initialDesign),
    draftSections: clone(initialSections),
    publishedSections: clone(initialSections),
    versions: [
      {
        id: 'ver-1',
        pageId: 'home',
        versionNumber: 1,
        versionTag: 'v1.0.0',
        isCurrent: true,
        changeSummary: 'Initial published portfolio baseline',
        publishedBy: 'system',
        publishedAt: now,
        snapshotJson: initialSnapshot,
      },
    ],
    logs: [],
    media: [],
    lastDraftSavedAt: null,
  };
}

export function __resetEditorMemoryForTest(): void {
  publishedCache = null;
  memoryStore = createInitialMemoryStore();
}

export function invalidatePublishedSiteCache(): void {
  publishedCache = null;
}

function normalizeJson(val: any): Record<string, any> {
  if (!val) return {};
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return {};
    }
  }
  return typeof val === 'object' ? val : {};
}

function validateUrlField(url: any, fieldName: string): void {
  if (url === undefined || url === null || url === '') return;
  if (typeof url !== 'string') {
    throw new ValidationError(`Invalid URL value for ${fieldName}.`);
  }
  const trimmed = url.trim();
  if (!trimmed) return;
  if (
    !trimmed.startsWith('http://') &&
    !trimmed.startsWith('https://') &&
    !trimmed.startsWith('/') &&
    !trimmed.startsWith('#') &&
    !trimmed.startsWith('mailto:') &&
    !trimmed.startsWith('data:image/')
  ) {
    throw new ValidationError(
      `Invalid URL protocol in "${fieldName}". Use https://, /, #, mailto:, or an uploaded image asset.`
    );
  }
}

function validateSectionsPayload(sections: Array<Partial<EditorSectionItem>>): void {
  const visibleCount = sections.filter((s) => s.isVisible !== false).length;
  if (sections.length > 0 && visibleCount === 0) {
    throw new ValidationError('At least one homepage section must remain visible before publishing.');
  }

  for (const s of sections) {
    if (s.content) {
      validateUrlField(s.content.ctaHref, `${s.sectionKey}.ctaHref`);
      validateUrlField(s.content.mediaUrl, `${s.sectionKey}.mediaUrl`);
      validateUrlField(s.content.primaryBtnHref, `${s.sectionKey}.primaryBtnHref`);
      validateUrlField(s.content.secondaryBtnHref, `${s.sectionKey}.secondaryBtnHref`);
      if (s.content.email && typeof s.content.email === 'string' && s.content.email.trim()) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.content.email.trim())) {
          throw new ValidationError(`Invalid email address "${s.content.email}" in section "${s.sectionKey}".`);
        }
      }
    }
  }
}

async function resolveHomePage(client: PoolClient, slug = 'home') {
  const pageRes = await client.query(
    `SELECT id, slug, title, COALESCE(description, '') AS description
     FROM public.pages
     WHERE slug = $1 OR ($1 = 'home' AND is_home = true)
     ORDER BY (slug = $1) DESC, is_home DESC
     LIMIT 1`,
    [slug]
  );

  if (pageRes.rows.length > 0) {
    return pageRes.rows[0];
  }

  const inserted = await client.query(
    `INSERT INTO public.pages (slug, title, description, template, is_home, status)
     VALUES ($1, 'Home', 'Main developer portfolio home page', 'cinematic_3d', true, 'published')
     RETURNING id, slug, title, COALESCE(description, '') AS description`,
    [slug]
  );
  return inserted.rows[0];
}

function sortSectionsDeterministically(sections: EditorSectionItem[]): EditorSectionItem[] {
  return [...sections].sort((a, b) => {
    const orderA = Number.isFinite(a.displayOrder) ? a.displayOrder : (CANONICAL_SECTION_ORDER[a.sectionKey] ?? 999);
    const orderB = Number.isFinite(b.displayOrder) ? b.displayOrder : (CANONICAL_SECTION_ORDER[b.sectionKey] ?? 999);
    if (orderA !== orderB) return orderA - orderB;
    return (CANONICAL_SECTION_ORDER[a.sectionKey] ?? 999) - (CANONICAL_SECTION_ORDER[b.sectionKey] ?? 999);
  });
}

async function queryDbSections(client: PoolClient, pageId: string, mode: 'draft' | 'published'): Promise<EditorSectionItem[]> {
  const res = await client.query(
    `
    SELECT
      s.id,
      s.section_key,
      s.name,
      s.display_title,
      s.subtitle,
      COALESCE(s.category, 'content') AS category,
      COALESCE(s.icon_key, 'layout') AS icon_key,
      s.is_enabled,
      s.is_system,
      COALESCE(s.is_core, true) AS is_core,
      ps.display_order AS ps_display_order,
      ps.is_visible AS ps_is_visible,
      sc.layout_variant,
      sc.background_type,
      sc.alignment,
      sc.padding_y,
      sc.settings,
      sc.draft_settings,
      sc.draft_layout_variant,
      sc.draft_background_type,
      sc.draft_alignment,
      sc.draft_padding_y,
      sc.custom_css,
      cnt.draft_fields,
      cnt.published_fields
    FROM public.sections s
    LEFT JOIN public.page_sections ps ON ps.section_id = s.id AND ps.page_id = $1
    LEFT JOIN public.section_configurations sc ON sc.section_id = s.id
    LEFT JOIN public.section_content cnt ON cnt.section_id = s.id
    WHERE ps.page_id = $1 OR s.section_key = ANY($2::text[])
    ORDER BY COALESCE(ps.display_order, 999) ASC, s.section_key ASC
    `,
    [pageId, Object.keys(CANONICAL_SECTION_ORDER)]
  );

  const defaultByKey = new Map(DEFAULT_CANONICAL_SECTIONS.map((d) => [d.sectionKey, d]));

  const mapped: EditorSectionItem[] = res.rows
    // Filter out orphaned auto-generated test clones unless explicitly wired to page_sections
    .filter((r: any) => !r.section_key.startsWith('open_source_lab_1795'))
    .map((r: any) => {
      const def = defaultByKey.get(r.section_key);
      const pubSettings = normalizeJson(r.settings);
      const draftSettings = normalizeJson(r.draft_settings);
      const pubFields = normalizeJson(r.published_fields);
      const draftFields = normalizeJson(r.draft_fields);

      const useDraft = mode === 'draft';
      const mergedSettings = useDraft ? { ...pubSettings, ...draftSettings } : pubSettings;
      const mergedContent = useDraft
        ? { ...(def?.content || {}), ...pubFields, ...draftFields }
        : { ...(def?.content || {}), ...pubFields };

      const dbVisible = r.ps_is_visible !== null && r.ps_is_visible !== undefined ? Boolean(r.ps_is_visible) : Boolean(r.is_enabled);
      const draftVisible =
        draftSettings.isVisible !== undefined ? Boolean(draftSettings.isVisible) : dbVisible;

      const canonicalIdx = CANONICAL_SECTION_ORDER[r.section_key];
      const baseOrder =
        canonicalIdx !== undefined
          ? canonicalIdx
          : Number.isFinite(Number(r.ps_display_order))
          ? Number(r.ps_display_order)
          : 50;

      const draftOrder =
        draftSettings.displayOrder !== undefined && Number.isFinite(Number(draftSettings.displayOrder))
          ? Number(draftSettings.displayOrder)
          : pubSettings.displayOrder !== undefined && Number.isFinite(Number(pubSettings.displayOrder))
          ? Number(pubSettings.displayOrder)
          : baseOrder;

      const publishedOrder =
        pubSettings.publishedDisplayOrder !== undefined && Number.isFinite(Number(pubSettings.publishedDisplayOrder))
          ? Number(pubSettings.publishedDisplayOrder)
          : Number.isFinite(Number(r.ps_display_order)) && Number(r.ps_display_order) < 100
          ? Number(r.ps_display_order)
          : baseOrder;

      return {
        id: r.id,
        sectionKey: r.section_key,
        name: def?.name || r.name,
        displayTitle: r.display_title || def?.displayTitle || r.name,
        subtitle: r.subtitle ?? def?.subtitle ?? null,
        category: r.category || def?.category || 'content',
        iconKey: r.icon_key || def?.iconKey || 'layout',
        isVisible: useDraft ? draftVisible : dbVisible,
        isCore: r.is_core !== false,
        isSystem: Boolean(r.is_system),
        displayOrder: useDraft ? draftOrder : publishedOrder,
        layoutVariant:
          (useDraft ? r.draft_layout_variant : null) ||
          r.layout_variant ||
          def?.layoutVariant ||
          'standard',
        backgroundType:
          (useDraft ? r.draft_background_type : null) ||
          r.background_type ||
          def?.backgroundType ||
          'default',
        alignment:
          (useDraft ? r.draft_alignment : null) || r.alignment || def?.alignment || 'left',
        paddingY:
          (useDraft ? r.draft_padding_y : null) ||
          mergedSettings.paddingY ||
          r.padding_y ||
          def?.paddingY ||
          'py-24',
        content: mergedContent,
        settings: mergedSettings,
        customCss: normalizeJson(r.custom_css),
      };
    });

  // Ensure every canonical core section is represented
  const presentKeys = new Set(mapped.map((m) => m.sectionKey));
  for (const canonical of DEFAULT_CANONICAL_SECTIONS) {
    if (!presentKeys.has(canonical.sectionKey)) {
      mapped.push(clone(canonical));
    }
  }

  return sortSectionsDeterministically(mapped);
}

export const websiteEditorService = {
  /**
   * Public endpoint payload: ONLY published content & design.
   * Never reads unpublished draft overrides.
   */
  async getPublicPublishedSite(slug = 'home'): Promise<PublishedSitePayload> {
    if (publishedCache && publishedCache.slug === slug && publishedCache.expiresAt > Date.now()) {
      return publishedCache.payload;
    }

    const pool = getActivePgPool();
    if (!pool) {
      const current = memoryStore.versions.find((v) => v.isCurrent) || memoryStore.versions[0];
      const payload = current ? clone(current.snapshotJson) : {
        versionNumber: 1,
        versionTag: 'v1.0.0',
        publishedAt: new Date().toISOString(),
        page: { id: 'home', slug: 'home', title: 'Home', description: 'Portfolio Home' },
        design: clone(memoryStore.publishedDesign),
        sections: sortSectionsDeterministically(clone(memoryStore.publishedSections)),
        navigation: [],
        socialLinks: [],
      };
      publishedCache = { slug, payload, expiresAt: Date.now() + 60_000 };
      return payload;
    }

    const client = await pool.connect();
    try {
      const page = await resolveHomePage(client, slug);

      // Check current immutable publish snapshot first
      const verRes = await client.query(
        `SELECT id, version_number, version_tag, snapshot_json, published_at
         FROM public.website_publish_versions
         WHERE page_id = $1 AND is_current = true
         ORDER BY version_number DESC
         LIMIT 1`,
        [page.id]
      );

      if (verRes.rows.length > 0 && verRes.rows[0].snapshot_json) {
        const snap = normalizeJson(verRes.rows[0].snapshot_json) as PublishedSitePayload;
        if (Array.isArray(snap.sections) && snap.sections.length > 0) {
          const payload: PublishedSitePayload = {
            versionNumber: Number(verRes.rows[0].version_number),
            versionTag: verRes.rows[0].version_tag,
            publishedAt: new Date(verRes.rows[0].published_at).toISOString(),
            page: snap.page || page,
            design: { ...DEFAULT_DESIGN_CONFIG, ...(snap.design || {}) },
            sections: sortSectionsDeterministically(snap.sections),
            navigation: Array.isArray(snap.navigation) ? snap.navigation : [],
            socialLinks: Array.isArray(snap.socialLinks) ? snap.socialLinks : [],
          };
          publishedCache = { slug, payload, expiresAt: Date.now() + 60_000 };
          return payload;
        }
      }

      // Assemble baseline published configuration from normalized DB tables
      const sections = await queryDbSections(client, page.id, 'published');
      const designRes = await client.query(
        `SELECT published_config FROM public.website_design_settings WHERE page_id = $1 LIMIT 1`,
        [page.id]
      );
      const navRes = await client.query(
        `SELECT id, label, url, section_anchor, target, is_visible, is_external, display_order FROM public.navigation_items WHERE is_visible = true ORDER BY display_order ASC`
      );
      const socialRes = await client.query(
        `SELECT id, platform, url, title AS display_label FROM public.profile_social_links ORDER BY display_order ASC`
      );

      const publishedDesign: WebsiteDesignConfig = {
        ...DEFAULT_DESIGN_CONFIG,
        ...(designRes.rows[0] ? normalizeJson(designRes.rows[0].published_config) : {}),
      };

      const payload: PublishedSitePayload = {
        versionNumber: 1,
        versionTag: 'v1.0.0',
        publishedAt: new Date().toISOString(),
        page,
        design: publishedDesign,
        sections,
        navigation: navRes.rows || [],
        socialLinks: socialRes.rows || [],
      };

      // Persist baseline v1.0.0 snapshot automatically if none existed yet
      await client.query(
        `INSERT INTO public.website_publish_versions (page_id, version_number, version_tag, snapshot_json, is_current, change_summary)
         VALUES ($1, 1, 'v1.0.0', $2::jsonb, true, 'Initial baseline published snapshot')
         ON CONFLICT (page_id, version_number) DO NOTHING`,
        [page.id, JSON.stringify(payload)]
      );

      publishedCache = { slug, payload, expiresAt: Date.now() + 60_000 };
      return payload;
    } finally {
      client.release();
    }
  },

  /**
   * Admin Visual Editor initial bootstrap state (draft + published diff comparison + version history).
   */
  async getAdminEditorState(slug = 'home'): Promise<AdminEditorStatePayload> {
    const pool = getActivePgPool();
    if (!pool) {
      const current = memoryStore.versions.find((v) => v.isCurrent);
      return {
        page: { id: 'home', slug: 'home', title: 'Home', description: 'Main developer portfolio home page' },
        draftDesign: clone(memoryStore.draftDesign),
        publishedDesign: clone(memoryStore.publishedDesign),
        sections: sortSectionsDeterministically(clone(memoryStore.draftSections)),
        publishedSections: sortSectionsDeterministically(clone(memoryStore.publishedSections)),
        themes: [],
        fonts: [],
        navigation: [],
        socialLinks: [],
        versions: memoryStore.versions.map(({ snapshotJson: _s, ...v }) => clone(v)),
        recentLogs: clone(memoryStore.logs.slice(0, 20)),
        hasUnpublishedChanges:
          JSON.stringify(memoryStore.draftSections) !== JSON.stringify(memoryStore.publishedSections) ||
          JSON.stringify(memoryStore.draftDesign) !== JSON.stringify(memoryStore.publishedDesign),
        lastDraftSavedAt: memoryStore.lastDraftSavedAt,
        lastPublishedAt: current?.publishedAt || null,
      };
    }

    const client = await pool.connect();
    try {
      const page = await resolveHomePage(client, slug);
      // Ensure baseline published version exists
      const pubPayload = await this.getPublicPublishedSite(slug);

      const draftSections = await queryDbSections(client, page.id, 'draft');
      const designRes = await client.query(
        `SELECT draft_config, published_config, draft_updated_at, published_at FROM public.website_design_settings WHERE page_id = $1 LIMIT 1`,
        [page.id]
      );
      const themesRes = await client.query(
        `SELECT id, name, slug, description, is_active, colors, typography, layout FROM public.site_themes ORDER BY is_active DESC, name ASC`
      );
      const fontsRes = await client.query(
        `SELECT id, family, category, weights, source, is_active, is_default FROM public.font_library ORDER BY is_default DESC, family ASC`
      );
      const navRes = await client.query(
        `SELECT id, label, url, section_anchor, target, is_visible, is_external, display_order FROM public.navigation_items ORDER BY display_order ASC`
      );
      const socialRes = await client.query(
        `SELECT id, platform, url, title AS display_label FROM public.profile_social_links ORDER BY display_order ASC`
      );
      const versRes = await client.query(
        `SELECT id, page_id, version_number, version_tag, is_current, change_summary, published_by, published_at
         FROM public.website_publish_versions
         WHERE page_id = $1
         ORDER BY version_number DESC
         LIMIT 25`,
        [page.id]
      );
      const logsRes = await client.query(
        `SELECT id, entity_type, entity_key, action, summary, diff_json, created_at
         FROM public.website_change_logs
         WHERE page_id = $1 OR page_id IS NULL
         ORDER BY created_at DESC
         LIMIT 30`,
        [page.id]
      );
      const revRes = await client.query(
        `SELECT created_at FROM public.website_revisions WHERE page_id = $1 ORDER BY created_at DESC LIMIT 1`,
        [page.id]
      );

      const dRow = designRes.rows[0];
      const draftDesign: WebsiteDesignConfig = {
        ...DEFAULT_DESIGN_CONFIG,
        ...(dRow ? normalizeJson(dRow.draft_config) : {}),
      };
      const publishedDesign: WebsiteDesignConfig = {
        ...DEFAULT_DESIGN_CONFIG,
        ...(dRow ? normalizeJson(dRow.published_config) : {}),
      };

      const publishedSections = pubPayload.sections;
      const hasUnpublishedChanges =
        JSON.stringify(draftSections.map((s) => ({ k: s.sectionKey, o: s.displayOrder, v: s.isVisible, c: s.content, l: s.layoutVariant, p: s.paddingY, st: s.settings }))) !==
          JSON.stringify(publishedSections.map((s) => ({ k: s.sectionKey, o: s.displayOrder, v: s.isVisible, c: s.content, l: s.layoutVariant, p: s.paddingY, st: s.settings }))) ||
        JSON.stringify(draftDesign) !== JSON.stringify(publishedDesign);

      return {
        page,
        draftDesign,
        publishedDesign,
        sections: draftSections,
        publishedSections,
        themes: themesRes.rows || [],
        fonts: fontsRes.rows || [],
        navigation: navRes.rows || [],
        socialLinks: socialRes.rows || [],
        versions: (versRes.rows || []).map((v: any) => ({
          id: v.id,
          pageId: v.page_id,
          versionNumber: Number(v.version_number),
          versionTag: v.version_tag,
          isCurrent: Boolean(v.is_current),
          changeSummary: v.change_summary || null,
          publishedBy: v.published_by || null,
          publishedAt: new Date(v.published_at).toISOString(),
        })),
        recentLogs: (logsRes.rows || []).map((l: any) => ({
          id: l.id,
          entityType: l.entity_type,
          entityKey: l.entity_key,
          action: l.action,
          summary: l.summary,
          diffJson: normalizeJson(l.diff_json),
          createdAt: new Date(l.created_at).toISOString(),
        })),
        hasUnpublishedChanges,
        lastDraftSavedAt: revRes.rows[0]?.created_at
          ? new Date(revRes.rows[0].created_at).toISOString()
          : dRow?.draft_updated_at
          ? new Date(dRow.draft_updated_at).toISOString()
          : null,
        lastPublishedAt: pubPayload.publishedAt,
      };
    } finally {
      client.release();
    }
  },

  /**
   * Saves full or partial Visual Website Editor Draft to Neon DB inside a transaction.
   * NEVER mutates the active live published website state.
   */
  async saveDraft(
    payload: {
      slug?: string;
      sections?: Array<Partial<EditorSectionItem>>;
      design?: Partial<WebsiteDesignConfig>;
      changeSummary?: string;
      isAutosave?: boolean;
    },
    adminId?: string | null
  ): Promise<{ savedAt: string; revisionNumber: number; sectionsCount: number }> {
    const slug = payload.slug || 'home';
    const sections = Array.isArray(payload.sections) ? payload.sections : [];
    if (sections.length > 0) {
      validateSectionsPayload(sections);
    }

    const now = new Date().toISOString();
    const pool = getActivePgPool();

    if (!pool) {
      if (sections.length > 0) {
        const byKey = new Map(memoryStore.draftSections.map((s) => [s.sectionKey, s]));
        for (const incoming of sections) {
          if (!incoming.sectionKey) continue;
          const prev = byKey.get(incoming.sectionKey);
          if (prev) {
            byKey.set(incoming.sectionKey, {
              ...prev,
              ...incoming,
              content: { ...prev.content, ...(incoming.content || {}) },
              settings: { ...prev.settings, ...(incoming.settings || {}) },
            });
          }
        }
        memoryStore.draftSections = sortSectionsDeterministically(Array.from(byKey.values()));
      }
      if (payload.design) {
        memoryStore.draftDesign = { ...memoryStore.draftDesign, ...payload.design };
      }
      memoryStore.lastDraftSavedAt = now;
      memoryStore.logs.unshift({
        id: `log-${Date.now()}`,
        entityType: 'website_draft',
        entityKey: slug,
        action: 'draft_saved',
        summary: payload.changeSummary || 'Saved Visual Editor draft',
        diffJson: { sectionsUpdated: sections.length },
        createdAt: now,
      });
      return { savedAt: now, revisionNumber: memoryStore.logs.length, sectionsCount: memoryStore.draftSections.length };
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const page = await resolveHomePage(client, slug);
      const validAdminUuid = adminId && /^[0-9a-f-]{36}$/i.test(adminId) ? adminId : null;

      // Update each provided section's draft state ONLY (published columns untouched)
      for (const sec of sections) {
        if (!sec.sectionKey) continue;
        const secRes = await client.query(
          `SELECT id FROM public.sections WHERE section_key = $1 LIMIT 1`,
          [sec.sectionKey]
        );
        let sectionId = secRes.rows[0]?.id;
        if (!sectionId) {
          const ins = await client.query(
            `INSERT INTO public.sections (section_key, name, display_title, subtitle, category, icon_key, is_enabled, is_system, is_core)
             VALUES ($1, $2, $3, $4, $5, $6, true, false, false)
             RETURNING id`,
            [
              sec.sectionKey,
              sec.name || sec.sectionKey,
              sec.displayTitle || sec.name || sec.sectionKey,
              sec.subtitle || null,
              sec.category || 'custom',
              sec.iconKey || 'layout',
            ]
          );
          sectionId = ins.rows[0].id;
        }

        // Persist draft fields inside section_content.draft_fields (atomic jsonb merge)
        const draftContentJson = JSON.stringify(sec.content || {});
        await client.query(
          `INSERT INTO public.section_content (section_id, section_key, draft_fields, published_fields, updated_by, draft_updated_at)
           VALUES ($1, $2, $3::jsonb, $3::jsonb, $4, NOW())
           ON CONFLICT (section_key) DO UPDATE SET
             draft_fields = public.section_content.draft_fields || $3::jsonb,
             updated_by = COALESCE($4, public.section_content.updated_by),
             draft_updated_at = NOW(),
             updated_at = NOW()`,
          [sectionId, sec.sectionKey, draftContentJson, validAdminUuid]
        );

        // Persist draft layout / order / visibility inside section_configurations.draft_settings
        const mergedDraftSettings = {
          ...(sec.settings || {}),
          ...(sec.displayOrder !== undefined ? { displayOrder: sec.displayOrder } : {}),
          ...(sec.isVisible !== undefined ? { isVisible: sec.isVisible } : {}),
          ...(sec.paddingY !== undefined ? { paddingY: sec.paddingY } : {}),
        };

        await client.query(
          `INSERT INTO public.section_configurations
             (section_id, layout_variant, background_type, alignment, padding_y, draft_layout_variant, draft_background_type, draft_alignment, draft_padding_y, draft_settings, updated_at)
           VALUES ($1, 'grid', 'default', 'left', 'normal', $2, $3, $4, $5, $6::jsonb, NOW())
           ON CONFLICT (section_id) DO UPDATE SET
             draft_layout_variant = COALESCE($2, public.section_configurations.draft_layout_variant),
             draft_background_type = COALESCE($3, public.section_configurations.draft_background_type),
             draft_alignment = COALESCE($4, public.section_configurations.draft_alignment),
             draft_padding_y = COALESCE($5, public.section_configurations.draft_padding_y),
             draft_settings = public.section_configurations.draft_settings || $6::jsonb,
             updated_at = NOW()`,
          [
            sectionId,
            sec.layoutVariant || null,
            sec.backgroundType || null,
            sec.alignment || null,
            sec.paddingY || null,
            JSON.stringify(mergedDraftSettings),
          ]
        );
      }

      if (payload.design) {
        const designJson = JSON.stringify(payload.design);
        await client.query(
          `INSERT INTO public.website_design_settings (page_id, active_theme_id, draft_config, updated_by, draft_updated_at)
           VALUES ($1, $2, $3::jsonb, $4, NOW())
           ON CONFLICT (page_id) DO UPDATE SET
             active_theme_id = COALESCE($2, public.website_design_settings.active_theme_id),
             draft_config = public.website_design_settings.draft_config || $3::jsonb,
             updated_by = COALESCE($4, public.website_design_settings.updated_by),
             draft_updated_at = NOW(),
             updated_at = NOW()`,
          [
            page.id,
            payload.design.activeThemeId || null,
            designJson,
            validAdminUuid,
          ]
        );
      }

      const nextRevRes = await client.query(
        `SELECT COALESCE(MAX(revision_number), 0) + 1 AS next_rev FROM public.website_revisions WHERE page_id = $1`,
        [page.id]
      );
      const revisionNumber = Number(nextRevRes.rows[0].next_rev);

      await client.query(
        `INSERT INTO public.website_revisions (page_id, revision_number, snapshot_json, change_summary, is_autosave, created_by)
         VALUES ($1, $2, $3::jsonb, $4, $5, $6)`,
        [
          page.id,
          revisionNumber,
          JSON.stringify({ sections, design: payload.design || {} }),
          payload.changeSummary || 'Saved Visual Editor draft configuration',
          Boolean(payload.isAutosave),
          validAdminUuid,
        ]
      );

      await client.query(
        `INSERT INTO public.website_change_logs (page_id, entity_type, entity_key, action, summary, diff_json, actor_id)
         VALUES ($1, 'website_draft', $2, 'draft_saved', $3, $4::jsonb, $5)`,
        [
          page.id,
          slug,
          payload.changeSummary || `Saved draft revision #${revisionNumber}`,
          JSON.stringify({ revisionNumber, sectionsTouched: sections.map((s) => s.sectionKey).filter(Boolean) }),
          validAdminUuid,
        ]
      );

      await client.query('COMMIT');
      return { savedAt: now, revisionNumber, sectionsCount: sections.length };
    } catch (err: any) {
      await client.query('ROLLBACK').catch(() => {});
      if (err instanceof AppError) throw err;
      throw new AppError(`Failed to save draft to database: ${err.message}`, 500, 'DRAFT_SAVE_DB_ERROR');
    } finally {
      client.release();
    }
  },

  /**
   * Publishes current editor state (or supplied snapshot) live inside an atomic PostgreSQL transaction.
   * Updates public pages, increments publish version, and clears public site cache.
   */
  async publishWebsite(
    payload: {
      slug?: string;
      sections?: Array<Partial<EditorSectionItem>>;
      design?: Partial<WebsiteDesignConfig>;
      changeSummary?: string;
    },
    adminId?: string | null
  ): Promise<PublishedSitePayload & { versionId: string }> {
    const slug = payload.slug || 'home';
    const incomingSections = Array.isArray(payload.sections) ? payload.sections : [];
    if (incomingSections.length > 0) {
      validateSectionsPayload(incomingSections);
    }

    const now = new Date().toISOString();
    const pool = getActivePgPool();

    if (!pool) {
      await this.saveDraft(payload, adminId);
      memoryStore.publishedDesign = clone(memoryStore.draftDesign);
      memoryStore.publishedSections = clone(memoryStore.draftSections);
      const nextNum = (memoryStore.versions[0]?.versionNumber || 0) + 1;
      const versionTag = `v1.0.${nextNum - 1}`;
      const snapshot: PublishedSitePayload = {
        versionNumber: nextNum,
        versionTag,
        publishedAt: now,
        page: { id: 'home', slug: 'home', title: 'Home', description: 'Main developer portfolio home page' },
        design: clone(memoryStore.publishedDesign),
        sections: sortSectionsDeterministically(clone(memoryStore.publishedSections)),
        navigation: [],
        socialLinks: [],
      };
      memoryStore.versions.forEach((v) => (v.isCurrent = false));
      const versionId = `ver-${Date.now()}`;
      memoryStore.versions.unshift({
        id: versionId,
        pageId: 'home',
        versionNumber: nextNum,
        versionTag,
        isCurrent: true,
        changeSummary: payload.changeSummary || 'Published visual editor changes live',
        publishedBy: adminId || 'admin',
        publishedAt: now,
        snapshotJson: snapshot,
      });
      memoryStore.logs.unshift({
        id: `log-${Date.now()}`,
        entityType: 'website_release',
        entityKey: versionTag,
        action: 'published',
        summary: payload.changeSummary || `Published ${versionTag} live`,
        diffJson: { versionNumber: nextNum },
        createdAt: now,
      });
      invalidatePublishedSiteCache();
      return { ...snapshot, versionId };
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const page = await resolveHomePage(client, slug);
      const validAdminUuid = adminId && /^[0-9a-f-]{36}$/i.test(adminId) ? adminId : null;

      // Apply any final unsaved draft fields first inside this same transaction
      if (incomingSections.length > 0) {
        for (let idx = 0; idx < incomingSections.length; idx++) {
          const sec = incomingSections[idx];
          if (!sec.sectionKey) continue;

          const secRes = await client.query(
            `SELECT id FROM public.sections WHERE section_key = $1 LIMIT 1`,
            [sec.sectionKey]
          );
          let sectionId = secRes.rows[0]?.id;
          if (!sectionId) {
            const ins = await client.query(
              `INSERT INTO public.sections (section_key, name, display_title, subtitle, category, icon_key, is_enabled, is_system, is_core)
               VALUES ($1, $2, $3, $4, $5, $6, $7, false, false)
               RETURNING id`,
              [
                sec.sectionKey,
                sec.name || sec.sectionKey,
                sec.displayTitle || sec.name || sec.sectionKey,
                sec.subtitle || null,
                sec.category || 'custom',
                sec.iconKey || 'layout',
                sec.isVisible !== false,
              ]
            );
            sectionId = ins.rows[0].id;
          }

          const resolvedVisible = sec.isVisible !== false;
          const resolvedOrder = sec.displayOrder !== undefined ? Number(sec.displayOrder) : idx;
          const resolvedTitle = sec.content?.heading || sec.displayTitle;

          await client.query(
            `UPDATE public.sections
             SET is_enabled = $2,
                 display_title = COALESCE($3, display_title),
                 subtitle = COALESCE($4, subtitle),
                 updated_at = NOW()
             WHERE id = $1`,
            [sectionId, resolvedVisible, resolvedTitle || null, sec.content?.subtitle || null]
          );

          // Temporarily shift conflicting display_order to avoid UNIQUE(page_id, display_order) collision during reorder
          await client.query(
            `UPDATE public.page_sections
             SET display_order = display_order + 10000
             WHERE page_id = $1 AND section_id <> $2 AND display_order = $3`,
            [page.id, sectionId, resolvedOrder]
          );

          await client.query(
            `INSERT INTO public.page_sections (page_id, section_id, display_order, is_visible, anchor_tag)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (page_id, section_id) DO UPDATE SET
               display_order = $3,
               is_visible = $4`,
            [page.id, sectionId, resolvedOrder, resolvedVisible, sec.sectionKey]
          );

          const pubContentJson = JSON.stringify(sec.content || {});
          await client.query(
            `INSERT INTO public.section_content (section_id, section_key, draft_fields, published_fields, updated_by, draft_updated_at, published_at)
             VALUES ($1, $2, $3::jsonb, $3::jsonb, $4, NOW(), NOW())
             ON CONFLICT (section_key) DO UPDATE SET
               draft_fields = public.section_content.draft_fields || $3::jsonb,
               published_fields = public.section_content.draft_fields || $3::jsonb,
               updated_by = COALESCE($4, public.section_content.updated_by),
               published_at = NOW(),
               updated_at = NOW()`,
            [sectionId, sec.sectionKey, pubContentJson, validAdminUuid]
          );

          const mergedSettings = {
            ...(sec.settings || {}),
            displayOrder: resolvedOrder,
            publishedDisplayOrder: resolvedOrder,
            isVisible: resolvedVisible,
            ...(sec.paddingY ? { paddingY: sec.paddingY } : {}),
            ...(sec.layoutVariant ? { layoutStyle: sec.layoutVariant } : {}),
          };

          const safeLayout = ['grid', 'carousel', 'timeline', 'cards', 'split', 'showcase'].includes(sec.layoutVariant || '')
            ? sec.layoutVariant
            : 'grid';
          const safeBg = ['default', 'mesh_glow', 'particles_3d', 'surface_elevated', 'transparent'].includes(sec.backgroundType || '')
            ? sec.backgroundType
            : 'default';
          const safeAlign = ['left', 'center', 'right'].includes(sec.alignment || '') ? sec.alignment : 'left';
          const safePad = ['compact', 'normal', 'spacious'].includes(sec.paddingY || '') ? sec.paddingY : 'normal';

          await client.query(
            `INSERT INTO public.section_configurations
               (section_id, layout_variant, background_type, alignment, padding_y, settings, draft_settings, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6::jsonb, $6::jsonb, NOW())
             ON CONFLICT (section_id) DO UPDATE SET
               layout_variant = $2,
               background_type = $3,
               alignment = $4,
               padding_y = $5,
               settings = public.section_configurations.settings || $6::jsonb,
               draft_settings = public.section_configurations.draft_settings || $6::jsonb,
               updated_at = NOW()`,
            [sectionId, safeLayout, safeBg, safeAlign, safePad, JSON.stringify(mergedSettings)]
          );
        }
      } else {
        // Promote existing DB draft_fields -> published_fields directly
        await client.query(
          `UPDATE public.section_content
           SET published_fields = COALESCE(published_fields, '{}'::jsonb) || COALESCE(draft_fields, '{}'::jsonb),
               published_at = NOW(),
               updated_at = NOW()`
        );

        // Promote draft section configurations & elementVisibility -> published settings
        await client.query(
          `UPDATE public.section_configurations
           SET layout_variant = COALESCE(draft_layout_variant, layout_variant),
               background_type = COALESCE(draft_background_type, background_type),
               alignment = COALESCE(draft_alignment, alignment),
               padding_y = COALESCE(draft_padding_y, padding_y),
               settings = COALESCE(settings, '{}'::jsonb) || COALESCE(draft_settings, '{}'::jsonb)
                 || CASE WHEN (draft_settings ? 'displayOrder')
                         THEN jsonb_build_object('publishedDisplayOrder', draft_settings->'displayOrder')
                         ELSE '{}'::jsonb END,
               updated_at = NOW()`
        );

        // Sync section-level published visibility flags from draft_settings
        await client.query(
          `UPDATE public.sections s
           SET is_enabled = (sc.draft_settings->>'isVisible')::boolean,
               updated_at = NOW()
           FROM public.section_configurations sc
           WHERE sc.section_id = s.id
             AND sc.draft_settings ? 'isVisible'`
        );

        await client.query(
          `UPDATE public.page_sections ps
           SET is_visible = (sc.draft_settings->>'isVisible')::boolean
           FROM public.section_configurations sc
           WHERE ps.page_id = $1
             AND ps.section_id = sc.section_id
             AND sc.draft_settings ? 'isVisible'`,
          [page.id]
        );
      }

      // Promote design settings draft -> published
      if (payload.design) {
        const dJson = JSON.stringify(payload.design);
        await client.query(
          `INSERT INTO public.website_design_settings (page_id, active_theme_id, draft_config, published_config, updated_by, draft_updated_at, published_at)
           VALUES ($1, $2, $3::jsonb, $3::jsonb, $4, NOW(), NOW())
           ON CONFLICT (page_id) DO UPDATE SET
             active_theme_id = COALESCE($2, public.website_design_settings.active_theme_id),
             draft_config = public.website_design_settings.draft_config || $3::jsonb,
             published_config = public.website_design_settings.draft_config || public.website_design_settings.published_config || $3::jsonb,
             updated_by = COALESCE($4, public.website_design_settings.updated_by),
             published_at = NOW(),
             updated_at = NOW()`,
          [page.id, payload.design.activeThemeId || null, dJson, validAdminUuid]
        );
      } else {
        await client.query(
          `UPDATE public.website_design_settings
           SET published_config = published_config || draft_config,
               published_at = NOW(),
               updated_at = NOW()
           WHERE page_id = $1`,
          [page.id]
        );
      }

      // Re-read authoritative published tables to capture immutable snapshot
      const publishedSections = await queryDbSections(client, page.id, 'published');
      const designRowRes = await client.query(
        `SELECT published_config FROM public.website_design_settings WHERE page_id = $1 LIMIT 1`,
        [page.id]
      );
      const navRes = await client.query(
        `SELECT id, label, url, section_anchor, target, is_visible, is_external, display_order FROM public.navigation_items WHERE is_visible = true ORDER BY display_order ASC`
      );
      const socialRes = await client.query(
        `SELECT id, platform, url, title AS display_label FROM public.profile_social_links ORDER BY display_order ASC`
      );
      const verNumRes = await client.query(
        `SELECT COALESCE(MAX(version_number), 0) + 1 AS next_ver FROM public.website_publish_versions WHERE page_id = $1`,
        [page.id]
      );

      const versionNumber = Number(verNumRes.rows[0].next_ver);
      const versionTag = `v1.0.${versionNumber - 1}`;
      const publishedDesign: WebsiteDesignConfig = {
        ...DEFAULT_DESIGN_CONFIG,
        ...(designRowRes.rows[0] ? normalizeJson(designRowRes.rows[0].published_config) : {}),
      };

      const snapshot: PublishedSitePayload = {
        versionNumber,
        versionTag,
        publishedAt: now,
        page,
        design: publishedDesign,
        sections: publishedSections,
        navigation: navRes.rows || [],
        socialLinks: socialRes.rows || [],
      };

      await client.query(
        `UPDATE public.website_publish_versions SET is_current = false WHERE page_id = $1 AND is_current = true`,
        [page.id]
      );

      const insVer = await client.query(
        `INSERT INTO public.website_publish_versions (page_id, version_number, version_tag, snapshot_json, is_current, change_summary, published_by, published_at)
         VALUES ($1, $2, $3, $4::jsonb, true, $5, $6, NOW())
         RETURNING id`,
        [
          page.id,
          versionNumber,
          versionTag,
          JSON.stringify(snapshot),
          payload.changeSummary || `Published ${versionTag} live`,
          validAdminUuid,
        ]
      );

      await client.query(
        `INSERT INTO public.publishing_history (version_tag, published_items_count, published_by, notes, items_summary)
         VALUES ($1, $2, $3, $4, $5::jsonb)`,
        [
          versionTag,
          publishedSections.length,
          validAdminUuid,
          payload.changeSummary || `Published ${versionTag} via Visual Website Editor`,
          JSON.stringify({ pageSlug: slug, versionNumber }),
        ]
      );

      await client.query(
        `INSERT INTO public.website_change_logs (page_id, entity_type, entity_key, action, summary, diff_json, actor_id)
         VALUES ($1, 'website_release', $2, 'published', $3, $4::jsonb, $5)`,
        [
          page.id,
          versionTag,
          payload.changeSummary || `Published ${versionTag} live`,
          JSON.stringify({ versionNumber, sectionsCount: publishedSections.length }),
          validAdminUuid,
        ]
      );

      await client.query('COMMIT');
      invalidatePublishedSiteCache();
      return { ...snapshot, versionId: insVer.rows[0].id };
    } catch (err: any) {
      await client.query('ROLLBACK').catch(() => {});
      if (err instanceof AppError) throw err;
      throw new AppError(`Failed to publish website live: ${err.message}`, 500, 'PUBLISH_DB_ERROR');
    } finally {
      client.release();
    }
  },

  /**
   * Lists immutable publish versions for Rollback UI.
   */
  async getPublishVersions(slug = 'home'): Promise<PublishVersionSummary[]> {
    const pool = getActivePgPool();
    if (!pool) {
      return memoryStore.versions.map(({ snapshotJson: _s, ...v }) => clone(v));
    }

    const client = await pool.connect();
    try {
      const page = await resolveHomePage(client, slug);
      const res = await client.query(
        `SELECT id, page_id, version_number, version_tag, is_current, change_summary, published_by, published_at
         FROM public.website_publish_versions
         WHERE page_id = $1
         ORDER BY version_number DESC
         LIMIT 50`,
        [page.id]
      );
      return res.rows.map((v: any) => ({
        id: v.id,
        pageId: v.page_id,
        versionNumber: Number(v.version_number),
        versionTag: v.version_tag,
        isCurrent: Boolean(v.is_current),
        changeSummary: v.change_summary || null,
        publishedBy: v.published_by || null,
        publishedAt: new Date(v.published_at).toISOString(),
      }));
    } finally {
      client.release();
    }
  },

  /**
   * Rolls back public site + draft state to a selected historical immutable publish snapshot.
   */
  async rollbackToVersion(
    versionId: string,
    adminId?: string | null
  ): Promise<PublishedSitePayload & { versionId: string }> {
    if (!versionId) {
      throw new ValidationError('Version ID is required for rollback.');
    }

    const now = new Date().toISOString();
    const pool = getActivePgPool();

    if (!pool) {
      const target = memoryStore.versions.find((v) => v.id === versionId);
      if (!target) throw new NotFoundError(`Publish version "${versionId}" not found.`);
      memoryStore.versions.forEach((v) => (v.isCurrent = v.id === versionId));
      memoryStore.publishedDesign = clone(target.snapshotJson.design);
      memoryStore.draftDesign = clone(target.snapshotJson.design);
      memoryStore.publishedSections = clone(target.snapshotJson.sections);
      memoryStore.draftSections = clone(target.snapshotJson.sections);
      memoryStore.logs.unshift({
        id: `log-${Date.now()}`,
        entityType: 'website_release',
        entityKey: target.versionTag,
        action: 'rolled_back',
        summary: `Rolled back live website to ${target.versionTag}`,
        diffJson: { versionId, versionNumber: target.versionNumber },
        createdAt: now,
      });
      invalidatePublishedSiteCache();
      return { ...clone(target.snapshotJson), versionId };
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const vRes = await client.query(
        `SELECT id, page_id, version_number, version_tag, snapshot_json
         FROM public.website_publish_versions
         WHERE id::text = $1
         LIMIT 1`,
        [versionId]
      );
      if (vRes.rows.length === 0) {
        throw new NotFoundError(`Publish version "${versionId}" not found.`);
      }

      const row = vRes.rows[0];
      const snap = normalizeJson(row.snapshot_json) as PublishedSitePayload;
      const validAdminUuid = adminId && /^[0-9a-f-]{36}$/i.test(adminId) ? adminId : null;

      await client.query(
        `UPDATE public.website_publish_versions SET is_current = false WHERE page_id = $1`,
        [row.page_id]
      );
      await client.query(
        `UPDATE public.website_publish_versions SET is_current = true WHERE id = $1`,
        [row.id]
      );

      // Restore normalized section_content & section_configurations & design_settings from snapshot
      if (Array.isArray(snap.sections)) {
        for (const sec of snap.sections) {
          await client.query(
            `UPDATE public.section_content
             SET draft_fields = $2::jsonb,
                 published_fields = $2::jsonb,
                 updated_at = NOW()
             WHERE section_key = $1`,
            [sec.sectionKey, JSON.stringify(sec.content || {})]
          );
          const restoredSettings = {
            ...(sec.settings || {}),
            displayOrder: sec.displayOrder,
            publishedDisplayOrder: sec.displayOrder,
            isVisible: sec.isVisible,
            paddingY: sec.paddingY,
            layoutStyle: sec.layoutVariant,
          };
          await client.query(
            `UPDATE public.section_configurations sc
             SET settings = $2::jsonb,
                 draft_settings = $2::jsonb,
                 updated_at = NOW()
             FROM public.sections s
             WHERE sc.section_id = s.id AND s.section_key = $1`,
            [sec.sectionKey, JSON.stringify(restoredSettings)]
          );
          await client.query(
            `UPDATE public.sections SET is_enabled = $2, updated_at = NOW() WHERE section_key = $1`,
            [sec.sectionKey, sec.isVisible !== false]
          );
        }
      }

      if (snap.design) {
        await client.query(
          `UPDATE public.website_design_settings
           SET draft_config = $2::jsonb,
               published_config = $2::jsonb,
               updated_at = NOW()
           WHERE page_id = $1`,
          [row.page_id, JSON.stringify(snap.design)]
        );
      }

      await client.query(
        `INSERT INTO public.website_change_logs (page_id, entity_type, entity_key, action, summary, diff_json, actor_id)
         VALUES ($1, 'website_release', $2, 'rolled_back', $3, $4::jsonb, $5)`,
        [
          row.page_id,
          row.version_tag,
          `Rolled back live website to ${row.version_tag} (v${row.version_number})`,
          JSON.stringify({ versionId: row.id, versionNumber: row.version_number }),
          validAdminUuid,
        ]
      );

      await client.query('COMMIT');
      invalidatePublishedSiteCache();
      return {
        ...snap,
        versionId: row.id,
        versionNumber: Number(row.version_number),
        versionTag: row.version_tag,
      };
    } catch (err: any) {
      await client.query('ROLLBACK').catch(() => {});
      if (err instanceof AppError) throw err;
      throw new AppError(`Failed to rollback website version: ${err.message}`, 500, 'ROLLBACK_DB_ERROR');
    } finally {
      client.release();
    }
  },

  /**
   * Lists media assets from Neon PostgreSQL.
   */
  async listMediaAssets(): Promise<MediaAssetRecord[]> {
    const pool = getActivePgPool();
    if (!pool) {
      return clone(memoryStore.media);
    }

    const res = await pool.query(
      `SELECT id, file_name, storage_path, public_url, mime_type, size_bytes, width, height, alt_text, category, section_context, created_at
       FROM public.media_assets
       ORDER BY created_at DESC
       LIMIT 100`
    );

    return res.rows.map((r: any) => ({
      id: r.id,
      fileName: r.file_name,
      storagePath: r.storage_path,
      publicUrl: r.public_url || `/api/v1/media/${r.id}/file`,
      mimeType: r.mime_type,
      sizeBytes: Number(r.size_bytes),
      width: r.width !== null ? Number(r.width) : null,
      height: r.height !== null ? Number(r.height) : null,
      altText: r.alt_text || null,
      category: r.category || 'image',
      sectionContext: r.section_context || null,
      createdAt: new Date(r.created_at).toISOString(),
    }));
  },

  /**
   * Stores an uploaded media asset cleanly in Neon media_assets and returns a persistent URL.
   */
  async uploadMediaAsset(
    payload: {
      fileName: string;
      fileData: string;
      mimeType: string;
      altText?: string;
      width?: number;
      height?: number;
      category?: string;
      sectionContext?: string;
    },
    adminId?: string | null
  ): Promise<MediaAssetRecord> {
    if (!payload.fileData || typeof payload.fileData !== 'string') {
      throw new ValidationError('File data payload is required.');
    }

    const allowedMimes = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
      'image/gif',
      'image/svg+xml',
      'application/pdf',
    ];
    const mimeType = (payload.mimeType || 'image/png').toLowerCase();
    if (!allowedMimes.includes(mimeType)) {
      throw new ValidationError(`Unsupported MIME type "${mimeType}". Allowed: PNG, JPEG, WEBP, GIF, SVG, PDF.`);
    }

    const cleanName = (payload.fileName || 'asset.png').replace(/[^a-zA-Z0-9._-]/g, '_');
    const approxBytes = Math.round((payload.fileData.length * 3) / 4);
    if (approxBytes > 15 * 1024 * 1024) {
      throw new ValidationError('Uploaded asset exceeds 15MB limit.');
    }

    const id = randomUUID();
    const publicUrl = `/api/v1/media/${id}/file`;
    const storagePath = `media/${id}-${cleanName}`;
    const ext = cleanName.split('.').pop()?.toLowerCase() || 'png';
    const category = payload.category || (mimeType === 'application/pdf' ? 'document' : 'image');
    const now = new Date().toISOString();

    const record: MediaAssetRecord = {
      id,
      fileName: cleanName,
      storagePath,
      publicUrl,
      mimeType,
      sizeBytes: approxBytes,
      width: payload.width ? Number(payload.width) : null,
      height: payload.height ? Number(payload.height) : null,
      altText: payload.altText || cleanName,
      category,
      sectionContext: payload.sectionContext || null,
      fileDataUrl: payload.fileData,
      createdAt: now,
    };

    const pool = getActivePgPool();
    if (!pool) {
      memoryStore.media.unshift(record);
      return record;
    }

    const validAdminUuid = adminId && /^[0-9a-f-]{36}$/i.test(adminId) ? adminId : null;
    await pool.query(
      `INSERT INTO public.media_assets
         (id, file_name, storage_path, public_url, mime_type, size_bytes, width, height, alt_text, category, file_extension, section_context, file_data_url, uploaded_by, title)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [
        id,
        cleanName,
        storagePath,
        publicUrl,
        mimeType,
        approxBytes,
        record.width,
        record.height,
        record.altText,
        category,
        ext,
        record.sectionContext,
        payload.fileData,
        validAdminUuid,
        cleanName,
      ]
    );

    await pool.query(
      `INSERT INTO public.website_change_logs (entity_type, entity_key, action, summary, diff_json, actor_id)
       VALUES ('media_asset', $1, 'media_uploaded', $2, $3::jsonb, $4)`,
      [id, `Uploaded asset ${cleanName}`, JSON.stringify({ mimeType, sizeBytes: approxBytes }), validAdminUuid]
    );

    return record;
  },

  /**
   * Streams persisted media bytes for `/api/v1/media/:id/file`.
   */
  async getMediaBinary(id: string): Promise<{ buffer: Buffer; mimeType: string; fileName: string } | null> {
    const pool = getActivePgPool();
    let dataUrl: string | null = null;
    let mimeType = 'image/png';
    let fileName = 'asset.png';

    if (!pool) {
      const m = memoryStore.media.find((x) => x.id === id);
      if (m && m.fileDataUrl) {
        dataUrl = m.fileDataUrl;
        mimeType = m.mimeType;
        fileName = m.fileName;
      } else {
        const { persistentObjectStorage } = await import('../storage/index.js');
        return persistentObjectStorage.getObjectBinary(id);
      }
    } else {
      const res = await pool.query(
        `SELECT file_data_url, mime_type, file_name FROM public.media_assets WHERE id::text = $1 LIMIT 1`,
        [id]
      );
      if (res.rows.length === 0 || !res.rows[0].file_data_url) return null;
      dataUrl = res.rows[0].file_data_url;
      mimeType = res.rows[0].mime_type || 'image/png';
      fileName = res.rows[0].file_name || 'asset.png';
    }

    if (!dataUrl) return null;

    const base64Match = dataUrl.match(/^data:([^;]+);base64,(.+)$/s);
    if (base64Match) {
      return {
        buffer: Buffer.from(base64Match[2], 'base64'),
        mimeType: base64Match[1] || mimeType,
        fileName,
      };
    }

    return {
      buffer: Buffer.from(dataUrl, 'utf8'),
      mimeType,
      fileName,
    };
  },
};

export default websiteEditorService;

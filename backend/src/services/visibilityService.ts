import { Pool } from 'pg';
import { getPgPool } from '../database/client';
import { env } from '../config/env';
import { websiteEditorService } from './websiteEditorService';

function getActivePgPool(): Pool | null {
  if (env.NODE_ENV === 'test' && !process.env.RUN_PG_TESTS) {
    return null;
  }
  return getPgPool();
}

export interface ElementDefinition {
  elementKey: string;
  label: string;
  elementType: string;
  defaultVisible: boolean;
}

export interface SectionVisibilityCatalogEntry {
  sectionKey: string;
  label: string;
  description: string;
  elements: ElementDefinition[];
}

export const SECTION_ELEMENTS_CATALOG: SectionVisibilityCatalogEntry[] = [
  {
    sectionKey: 'header',
    label: 'Header & Navbar',
    description: 'Top navigation bar, monogram brand, links, and quick search trigger.',
    elements: [
      { elementKey: 'brandLogo', label: 'Brand Logo & Monogram', elementType: 'brand', defaultVisible: true },
      { elementKey: 'navLinks', label: 'Navigation Menu Links', elementType: 'navigation', defaultVisible: true },
      { elementKey: 'actionButton', label: 'Primary Navbar CTA', elementType: 'button', defaultVisible: true },
      { elementKey: 'stickyHeader', label: 'Sticky Scroll Header', elementType: 'behavior', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'hero',
    label: 'Hero Section',
    description: 'Main homepage banner, headline, CTAs, social bar, and developer illustration.',
    elements: [
      { elementKey: 'badge', label: 'Role & Identity Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'headline', label: 'Main Hero Headline', elementType: 'text', defaultVisible: true },
      { elementKey: 'subtitle', label: 'Role & Specialization Subtitle', elementType: 'text', defaultVisible: true },
      { elementKey: 'introDescription', label: 'Intro Description Paragraph', elementType: 'text', defaultVisible: true },
      { elementKey: 'exploreButton', label: 'Explore Projects Button', elementType: 'button', defaultVisible: true },
      { elementKey: 'resumeButton', label: 'Download Resume Button', elementType: 'button', defaultVisible: true },
      { elementKey: 'contactButton', label: 'Contact Me Button', elementType: 'button', defaultVisible: true },
      { elementKey: 'socialLinks', label: 'Hero Social Links Row', elementType: 'links', defaultVisible: true },
      { elementKey: 'illustrationCard', label: 'Developer Illustration / Card', elementType: 'media', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'about',
    label: 'About Section',
    description: 'Engineering bio, career story, philosophy, stats, and highlights.',
    elements: [
      { elementKey: 'badge', label: 'Section Index Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'heading', label: 'Section Heading', elementType: 'text', defaultVisible: true },
      { elementKey: 'biography', label: 'About Me Summary & Story', elementType: 'text', defaultVisible: true },
      { elementKey: 'philosophy', label: 'Engineering Philosophy Cards', elementType: 'cards', defaultVisible: true },
      { elementKey: 'stats', label: 'Focus & Career Metrics', elementType: 'stats', defaultVisible: true },
      { elementKey: 'profilePhoto', label: 'Profile Photo / Card', elementType: 'media', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'quick-profile',
    label: 'Coding Profiles',
    description: 'External competitive programming and GitHub profile cards.',
    elements: [
      { elementKey: 'badge', label: 'Section Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'heading', label: 'Section Heading', elementType: 'text', defaultVisible: true },
      { elementKey: 'subtitle', label: 'Section Subtitle', elementType: 'text', defaultVisible: true },
      { elementKey: 'profileCards', label: 'Developer Handle Cards', elementType: 'cards', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'skills',
    label: 'Technical Skills',
    description: 'Categorized skills matrix, proficiency bars, and filter tabs.',
    elements: [
      { elementKey: 'badge', label: 'Section Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'heading', label: 'Section Heading', elementType: 'text', defaultVisible: true },
      { elementKey: 'subtitle', label: 'Section Subtitle', elementType: 'text', defaultVisible: true },
      { elementKey: 'categoryFilters', label: 'Skill Category Tabs', elementType: 'filter', defaultVisible: true },
      { elementKey: 'skillBadges', label: 'Skill Items & Tags', elementType: 'list', defaultVisible: true },
      { elementKey: 'proficiencyBars', label: 'Proficiency Level Indicators', elementType: 'meter', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'projects',
    label: 'Projects Showcase',
    description: 'Featured project cards, thumbnails, tech tags, links, and case study drawers.',
    elements: [
      { elementKey: 'badge', label: 'Section Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'heading', label: 'Section Heading', elementType: 'text', defaultVisible: true },
      { elementKey: 'subtitle', label: 'Section Subtitle', elementType: 'text', defaultVisible: true },
      { elementKey: 'categoryFilters', label: 'Category Filter Tabs', elementType: 'filter', defaultVisible: true },
      { elementKey: 'projectThumbnails', label: 'Project Cover / Thumbnails', elementType: 'media', defaultVisible: true },
      { elementKey: 'projectVideos', label: 'Video Demo Badges & Players', elementType: 'media', defaultVisible: true },
      { elementKey: 'projectDocuments', label: 'Case Study & Document Links', elementType: 'document', defaultVisible: true },
      { elementKey: 'techStackTags', label: 'Technology Tags', elementType: 'tags', defaultVisible: true },
      { elementKey: 'projectLinks', label: 'GitHub & Live Demo Links', elementType: 'links', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'education',
    label: 'Education & Academics',
    description: 'Academic institutions, CGPA, semester marks, subject tables, and media.',
    elements: [
      { elementKey: 'badge', label: 'Section Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'heading', label: 'Section Heading', elementType: 'text', defaultVisible: true },
      { elementKey: 'subtitle', label: 'Section Subtitle', elementType: 'text', defaultVisible: true },
      { elementKey: 'institutionDetails', label: 'Institution & Degree Cards', elementType: 'cards', defaultVisible: true },
      { elementKey: 'cgpaBadge', label: 'CGPA / Percentage Score Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'semesterMarks', label: 'Semester Performance Records', elementType: 'table', defaultVisible: true },
      { elementKey: 'subjectMarks', label: 'Subject-wise Marks Breakdown', elementType: 'table', defaultVisible: true },
      { elementKey: 'marksheets', label: 'Public Marksheet Downloads', elementType: 'document', defaultVisible: false },
      { elementKey: 'achievements', label: 'Academic Honors & Awards', elementType: 'list', defaultVisible: true },
      { elementKey: 'galleryImages', label: 'Campus & Event Images', elementType: 'media', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'experience',
    label: 'Work & Experience',
    description: 'Engineering milestones, roles, durations, and achievements.',
    elements: [
      { elementKey: 'badge', label: 'Section Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'heading', label: 'Section Heading', elementType: 'text', defaultVisible: true },
      { elementKey: 'subtitle', label: 'Section Subtitle', elementType: 'text', defaultVisible: true },
      { elementKey: 'experienceCards', label: 'Timeline & Role Cards', elementType: 'cards', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'achievements',
    label: 'Honors & Achievements',
    description: 'Awards, competitions, rankings, and verification links.',
    elements: [
      { elementKey: 'badge', label: 'Section Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'heading', label: 'Section Heading', elementType: 'text', defaultVisible: true },
      { elementKey: 'subtitle', label: 'Section Subtitle', elementType: 'text', defaultVisible: true },
      { elementKey: 'achievementCards', label: 'Achievement Cards', elementType: 'cards', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'certifications',
    label: 'Certificates & Credentials',
    description: 'Verified certificates, preview images, PDFs, and credential verification URLs.',
    elements: [
      { elementKey: 'badge', label: 'Section Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'heading', label: 'Section Heading', elementType: 'text', defaultVisible: true },
      { elementKey: 'subtitle', label: 'Section Subtitle', elementType: 'text', defaultVisible: true },
      { elementKey: 'certificateImages', label: 'Certificate Preview Images', elementType: 'media', defaultVisible: true },
      { elementKey: 'certificatePdfs', label: 'Certificate PDF Download / Viewer', elementType: 'document', defaultVisible: true },
      { elementKey: 'verificationLinks', label: 'Verification ID & URL Links', elementType: 'links', defaultVisible: true },
      { elementKey: 'issueDates', label: 'Issue & Expiry Dates', elementType: 'meta', defaultVisible: true },
      { elementKey: 'issuerLogos', label: 'Issuing Organization Details', elementType: 'meta', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'resume',
    label: 'Resume Section',
    description: 'Interactive curriculum vitae preview and official PDF download.',
    elements: [
      { elementKey: 'badge', label: 'Section Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'heading', label: 'Section Heading', elementType: 'text', defaultVisible: true },
      { elementKey: 'subtitle', label: 'Section Subtitle', elementType: 'text', defaultVisible: true },
      { elementKey: 'previewCard', label: 'Resume Preview Panel', elementType: 'media', defaultVisible: true },
      { elementKey: 'downloadButton', label: 'Official PDF Download CTA', elementType: 'button', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'contact',
    label: 'Contact Section',
    description: 'Direct contact card, location, inquiry form, and social links.',
    elements: [
      { elementKey: 'badge', label: 'Section Badge', elementType: 'badge', defaultVisible: true },
      { elementKey: 'heading', label: 'Section Heading', elementType: 'text', defaultVisible: true },
      { elementKey: 'directEmail', label: 'Direct Email Card', elementType: 'info', defaultVisible: true },
      { elementKey: 'location', label: 'Location & Response SLA', elementType: 'info', defaultVisible: true },
      { elementKey: 'contactForm', label: 'Interactive Inquiry Form', elementType: 'form', defaultVisible: true },
      { elementKey: 'socialLinks', label: 'Social Profiles Strip', elementType: 'links', defaultVisible: true },
    ],
  },
  {
    sectionKey: 'footer',
    label: 'Footer & Newsletter',
    description: 'Bottom brand bar, quick navigation, newsletter signup, and copyright.',
    elements: [
      { elementKey: 'brandSummary', label: 'Footer Brand & Summary', elementType: 'brand', defaultVisible: true },
      { elementKey: 'quickLinks', label: 'Quick Links Column', elementType: 'links', defaultVisible: true },
      { elementKey: 'newsletterBox', label: 'Newsletter Subscription Card', elementType: 'form', defaultVisible: true },
      { elementKey: 'socialLinks', label: 'Social Icons Row', elementType: 'links', defaultVisible: true },
      { elementKey: 'copyrightText', label: 'Copyright Bar', elementType: 'text', defaultVisible: true },
      { elementKey: 'backToTop', label: 'Back to Top Button', elementType: 'button', defaultVisible: true },
    ],
  },
];

export function buildDefaultElementVisibility(sectionKey: string): Record<string, boolean> {
  const entry = SECTION_ELEMENTS_CATALOG.find((s) => s.sectionKey === sectionKey);
  if (!entry) return {};
  const map: Record<string, boolean> = {};
  for (const el of entry.elements) {
    map[el.elementKey] = el.defaultVisible;
  }
  return map;
}

export interface SectionVisibilityStateItem {
  sectionKey: string;
  label: string;
  description: string;
  draftSectionVisible: boolean;
  publishedSectionVisible: boolean;
  displayOrder: number;
  elements: Array<
    ElementDefinition & {
      draftVisible: boolean;
      publishedVisible: boolean;
      displayOrder: number;
    }
  >;
}

export const visibilityService = {
  async getVisibilityState(slug: string = 'home'): Promise<{
    sections: SectionVisibilityStateItem[];
    catalog: SectionVisibilityCatalogEntry[];
    hasUnpublishedChanges: boolean;
  }> {
    const editorState = await websiteEditorService.getAdminEditorState(slug);
    const pool = getActivePgPool();

    const dbRowsMap = new Map<string, { draftVisible: boolean; publishedVisible: boolean; displayOrder: number }>();
    if (pool) {
      try {
        const res = await pool.query(
          `SELECT section_key, element_key, draft_visible, published_visible, display_order
           FROM public.section_element_visibility`
        );
        for (const r of res.rows) {
          dbRowsMap.set(`${r.section_key}:${r.element_key}`, {
            draftVisible: r.draft_visible !== false,
            publishedVisible: r.published_visible !== false,
            displayOrder: Number(r.display_order || 0),
          });
        }
      } catch {}
    }

    const sections: SectionVisibilityStateItem[] = editorState.sections
      .slice()
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((sec) => {
        const pubSec = editorState.publishedSections.find((p) => p.sectionKey === sec.sectionKey);
        const catalogEntry = SECTION_ELEMENTS_CATALOG.find((c) => c.sectionKey === sec.sectionKey);
        const draftElVis: Record<string, boolean> = {
          ...buildDefaultElementVisibility(sec.sectionKey),
          ...(sec.settings?.elementVisibility || {}),
        };
        const pubElVis: Record<string, boolean> = {
          ...buildDefaultElementVisibility(sec.sectionKey),
          ...(pubSec?.settings?.elementVisibility || {}),
        };

        const elements = (catalogEntry?.elements || []).map((el, idx) => {
          const row = dbRowsMap.get(`${sec.sectionKey}:${el.elementKey}`);
          const dVis =
            sec.settings?.elementVisibility && el.elementKey in sec.settings.elementVisibility
              ? Boolean(sec.settings.elementVisibility[el.elementKey])
              : row
                ? row.draftVisible
                : draftElVis[el.elementKey];
          const pVis =
            pubSec?.settings?.elementVisibility && el.elementKey in pubSec.settings.elementVisibility
              ? Boolean(pubSec.settings.elementVisibility[el.elementKey])
              : row
                ? row.publishedVisible
                : pubElVis[el.elementKey];

          return {
            ...el,
            draftVisible: dVis,
            publishedVisible: pVis,
            displayOrder: row ? row.displayOrder : idx,
          };
        });

        return {
          sectionKey: sec.sectionKey,
          label: catalogEntry?.label || sec.displayTitle || sec.name,
          description: catalogEntry?.description || sec.subtitle || '',
          draftSectionVisible: sec.isVisible !== false,
          publishedSectionVisible: pubSec ? pubSec.isVisible !== false : sec.isVisible !== false,
          displayOrder: sec.displayOrder,
          elements,
        };
      });

    const hasUnpublishedChanges = sections.some(
      (s) =>
        s.draftSectionVisible !== s.publishedSectionVisible ||
        s.elements.some((el) => el.draftVisible !== el.publishedVisible)
    );

    return { sections, catalog: SECTION_ELEMENTS_CATALOG, hasUnpublishedChanges };
  },

  async saveDraftVisibility(
    payload: {
      sections: Array<{
        sectionKey: string;
        draftSectionVisible?: boolean;
        displayOrder?: number;
        elementVisibility?: Record<string, boolean>;
      }>;
    },
    actorId: string | null
  ): Promise<any> {
    const editorState = await websiteEditorService.getAdminEditorState('home');
    const updatesByKey = new Map(
      (payload.sections || []).map((s) => [s.sectionKey, s])
    );

    const updatedSections = editorState.sections
      .filter((sec) => updatesByKey.has(sec.sectionKey))
      .map((sec) => {
        const incoming = updatesByKey.get(sec.sectionKey)!;
        const mergedElementVisibility = {
          ...buildDefaultElementVisibility(sec.sectionKey),
          ...(sec.settings?.elementVisibility || {}),
          ...(incoming.elementVisibility || {}),
        };
        return {
          ...sec,
          isVisible: incoming.draftSectionVisible !== undefined ? incoming.draftSectionVisible : sec.isVisible,
          displayOrder: incoming.displayOrder !== undefined ? incoming.displayOrder : sec.displayOrder,
          settings: {
            ...sec.settings,
            elementVisibility: mergedElementVisibility,
          },
        };
      });

    const pool = getActivePgPool();
    if (pool) {
      for (const s of payload.sections || []) {
        const catalogEntry = SECTION_ELEMENTS_CATALOG.find((c) => c.sectionKey === s.sectionKey);
        if (!catalogEntry || !s.elementVisibility) continue;
        for (let idx = 0; idx < catalogEntry.elements.length; idx++) {
          const el = catalogEntry.elements[idx];
          if (!(el.elementKey in s.elementVisibility)) continue;
          await pool.query(
            `INSERT INTO public.section_element_visibility
               (section_key, element_key, element_label, element_type, draft_visible, display_order, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, NOW())
             ON CONFLICT (section_key, element_key) DO UPDATE
               SET draft_visible = EXCLUDED.draft_visible,
                   element_label = EXCLUDED.element_label,
                   updated_at = NOW()`,
            [s.sectionKey, el.elementKey, el.label, el.elementType, Boolean(s.elementVisibility[el.elementKey]), idx]
          );
        }
      }
    }

    await websiteEditorService.saveDraft(
      {
        slug: 'home',
        sections: updatedSections,
        changeSummary: 'Updated homepage section & element visibility settings',
      },
      actorId
    );

    return this.getVisibilityState('home');
  },

  async publishVisibility(actorId: string | null, summary?: string): Promise<any> {
    const pool = getActivePgPool();
    if (pool) {
      await pool.query(
        `UPDATE public.section_element_visibility SET published_visible = draft_visible, updated_at = NOW()`
      );
    }
    const pub = await websiteEditorService.publishWebsite(
      {
        slug: 'home',
        changeSummary: summary || 'Published homepage section & element visibility controls live',
      },
      actorId
    );
    const state = await this.getVisibilityState('home');
    return { ...state, publishResult: pub };
  },

  async restoreDefaults(actorId: string | null): Promise<any> {
    const defaultPayload = {
      sections: SECTION_ELEMENTS_CATALOG.map((cat, idx) => ({
        sectionKey: cat.sectionKey,
        draftSectionVisible: true,
        displayOrder: idx,
        elementVisibility: buildDefaultElementVisibility(cat.sectionKey),
      })),
    };
    return this.saveDraftVisibility(defaultPayload, actorId);
  },
};

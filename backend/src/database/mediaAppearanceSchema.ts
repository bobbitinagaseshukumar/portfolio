import { Pool } from 'pg';

export const DEFAULT_MEDIA_CATEGORIES = [
  { name: 'Profile Images', slug: 'profile-images', description: 'Avatar and profile headshots (suggested 1:1)' },
  { name: 'Hero Images', slug: 'hero-images', description: 'Primary hero showcase visuals (suggested 16:9)' },
  { name: 'About Images', slug: 'about-images', description: 'About section portrait and workspace imagery (suggested 4:5)' },
  { name: 'Project Thumbnails', slug: 'project-thumbnails', description: 'Featured project card cover thumbnails (suggested 16:9)' },
  { name: 'Project Gallery Images', slug: 'project-gallery-images', description: 'Case study screenshots and architectural diagrams' },
  { name: 'Certificate Images', slug: 'certificate-images', description: 'Credential and certification scans (suggested 4:3)' },
  { name: 'Achievement Images', slug: 'achievement-images', description: 'Award ceremonies and hackathon distinctions (suggested 4:3)' },
  { name: 'Education Images', slug: 'education-images', description: 'University campus, transcripts, and academic visuals' },
  { name: 'Background Images', slug: 'background-images', description: 'Section backdrops and textures (suggested 16:9 or 21:9)' },
  { name: 'Custom Images', slug: 'custom-images', description: 'Custom uploaded visual assets' },
];

export const DEFAULT_LINK_CATEGORIES = [
  { name: 'Social Profiles', slug: 'social-profiles', description: 'GitHub, LinkedIn, Instagram, X, and social networks', displayOrder: 1 },
  { name: 'Coding Profiles', slug: 'coding-profiles', description: 'LeetCode, CodeChef, HackerRank, GeeksforGeeks', displayOrder: 2 },
  { name: 'Project Links', slug: 'project-links', description: 'GitHub Repositories, Live Demos, Documentation, Case Studies', displayOrder: 3 },
  { name: 'Contact Links', slug: 'contact-links', description: 'Email (mailto:), Phone (tel:), Booking / Contact URLs', displayOrder: 4 },
  { name: 'Custom Links', slug: 'custom-links', description: 'Custom external links and resources', displayOrder: 5 },
];

export const DEFAULT_COLOR_TOKENS: Record<string, string> = {
  primary: '#315EFB',
  secondary: '#4F46E5',
  accent: '#06B6D4',
  heading: '#0F172A',
  body: '#334155',
  muted: '#64748B',
  background: '#FFFFFF',
  section_background: '#F8FAFC',
  card_background: '#FFFFFF',
  border: '#E2E8F0',
  button_bg: '#315EFB',
  button_text: '#FFFFFF',
  link: '#315EFB',
  hover: '#2249D4',
  selection: '#EBF0FF',
  gradient_start: '#315EFB',
  gradient_end: '#7C3AED',
};

export const PRESET_THEMES_SEED = [
  {
    name: 'Clean Professional',
    slug: 'clean-professional',
    description: 'Crisp white developer canvas with electric azure accents and high-contrast slate typography.',
    isActive: true,
    colors: {
      ...DEFAULT_COLOR_TOKENS,
      main_bg: '#FFFFFF',
      secondary_bg: '#F8FAFC',
      card_bg: '#FFFFFF',
      primary_text: '#0F172A',
      secondary_text: '#334155',
      muted_text: '#64748B',
      accent: '#315EFB',
      accent_hover: '#2249D4',
      accent_light: '#EBF0FF',
      primary_button_bg: '#315EFB',
      primary_button_text: '#FFFFFF',
      link_color: '#315EFB',
    },
    typography: {
      brand_name: 'Plus Jakarta Sans',
      main_heading: 'Plus Jakarta Sans',
      hero_headline: 'Plus Jakarta Sans',
      body: 'Inter',
      navigation: 'Inter',
      button: 'Plus Jakarta Sans',
      section_heading: 'Plus Jakarta Sans',
      project_title: 'Space Grotesk',
      footer: 'Inter',
    },
    layout: {
      max_width: '1240px',
      section_spacing: '96px',
      card_radius: '16px',
      button_radius: '10px',
      container_radius: '20px',
      shadow_preset: 'soft',
    },
  },
  {
    name: 'Modern Indigo',
    slug: 'modern-indigo',
    description: 'Deep indigo-violet product palette built for modern SaaS and AI systems portfolios.',
    isActive: false,
    colors: {
      ...DEFAULT_COLOR_TOKENS,
      primary: '#4F46E5',
      secondary: '#6366F1',
      accent: '#8B5CF6',
      background: '#FFFFFF',
      section_background: '#F5F3FF',
      button_bg: '#4F46E5',
      link: '#4F46E5',
      hover: '#4338CA',
      selection: '#EEF2FF',
      gradient_start: '#4F46E5',
      gradient_end: '#8B5CF6',
      main_bg: '#FFFFFF',
      secondary_bg: '#F5F3FF',
      card_bg: '#FFFFFF',
      primary_text: '#0F172A',
      secondary_text: '#334155',
      muted_text: '#64748B',
      accent_hover: '#4338CA',
      accent_light: '#EEF2FF',
      primary_button_bg: '#4F46E5',
      primary_button_text: '#FFFFFF',
      link_color: '#4F46E5',
    },
    typography: {
      brand_name: 'Outfit',
      main_heading: 'Outfit',
      hero_headline: 'Plus Jakarta Sans',
      body: 'DM Sans',
      navigation: 'DM Sans',
      button: 'Outfit',
      section_heading: 'Outfit',
      project_title: 'Outfit',
      footer: 'DM Sans',
    },
    layout: {
      max_width: '1240px',
      section_spacing: '96px',
      card_radius: '18px',
      button_radius: '12px',
      container_radius: '22px',
      shadow_preset: 'elevated',
    },
  },
  {
    name: 'Ocean Blue',
    slug: 'ocean-blue',
    description: 'Cool sky and cerulean tones paired with clean geometric sans headings.',
    isActive: false,
    colors: {
      ...DEFAULT_COLOR_TOKENS,
      primary: '#0284C7',
      secondary: '#0369A1',
      accent: '#06B6D4',
      background: '#FFFFFF',
      section_background: '#F0F9FF',
      button_bg: '#0284C7',
      link: '#0284C7',
      hover: '#0369A1',
      selection: '#E0F2FE',
      gradient_start: '#0284C7',
      gradient_end: '#06B6D4',
      main_bg: '#FFFFFF',
      secondary_bg: '#F0F9FF',
      card_bg: '#FFFFFF',
      primary_text: '#0F172A',
      secondary_text: '#334155',
      muted_text: '#64748B',
      accent_hover: '#0369A1',
      accent_light: '#E0F2FE',
      primary_button_bg: '#0284C7',
      primary_button_text: '#FFFFFF',
      link_color: '#0284C7',
    },
    typography: {
      brand_name: 'Manrope',
      main_heading: 'Manrope',
      hero_headline: 'Manrope',
      body: 'Inter',
      navigation: 'Inter',
      button: 'Manrope',
      section_heading: 'Manrope',
      project_title: 'Manrope',
      footer: 'Inter',
    },
    layout: {
      max_width: '1240px',
      section_spacing: '96px',
      card_radius: '16px',
      button_radius: '10px',
      container_radius: '20px',
      shadow_preset: 'soft',
    },
  },
  {
    name: 'Violet Gradient',
    slug: 'violet-gradient',
    description: 'Creative amethyst and magenta accents designed for expressive engineering showcases.',
    isActive: false,
    colors: {
      ...DEFAULT_COLOR_TOKENS,
      primary: '#7C3AED',
      secondary: '#A855F7',
      accent: '#EC4899',
      background: '#FFFFFF',
      section_background: '#FAF5FF',
      button_bg: '#7C3AED',
      link: '#7C3AED',
      hover: '#6D28D9',
      selection: '#F3E8FF',
      gradient_start: '#7C3AED',
      gradient_end: '#EC4899',
      main_bg: '#FFFFFF',
      secondary_bg: '#FAF5FF',
      card_bg: '#FFFFFF',
      primary_text: '#111827',
      secondary_text: '#374151',
      muted_text: '#6B7280',
      accent_hover: '#6D28D9',
      accent_light: '#F3E8FF',
      primary_button_bg: '#7C3AED',
      primary_button_text: '#FFFFFF',
      link_color: '#7C3AED',
    },
    typography: {
      brand_name: 'Space Grotesk',
      main_heading: 'Space Grotesk',
      hero_headline: 'Space Grotesk',
      body: 'Plus Jakarta Sans',
      navigation: 'Plus Jakarta Sans',
      button: 'Space Grotesk',
      section_heading: 'Space Grotesk',
      project_title: 'Space Grotesk',
      footer: 'Plus Jakarta Sans',
    },
    layout: {
      max_width: '1240px',
      section_spacing: '96px',
      card_radius: '20px',
      button_radius: '12px',
      container_radius: '24px',
      shadow_preset: 'elevated',
    },
  },
  {
    name: 'Emerald Minimal',
    slug: 'emerald-minimal',
    description: 'Balanced emerald and teal palette with crisp borders and editorial clarity.',
    isActive: false,
    colors: {
      ...DEFAULT_COLOR_TOKENS,
      primary: '#059669',
      secondary: '#0D9488',
      accent: '#10B981',
      background: '#FFFFFF',
      section_background: '#ECFDF5',
      button_bg: '#059669',
      link: '#059669',
      hover: '#047857',
      selection: '#D1FAE5',
      gradient_start: '#059669',
      gradient_end: '#0D9488',
      main_bg: '#FFFFFF',
      secondary_bg: '#ECFDF5',
      card_bg: '#FFFFFF',
      primary_text: '#0F172A',
      secondary_text: '#334155',
      muted_text: '#64748B',
      accent_hover: '#047857',
      accent_light: '#D1FAE5',
      primary_button_bg: '#059669',
      primary_button_text: '#FFFFFF',
      link_color: '#059669',
    },
    typography: {
      brand_name: 'Poppins',
      main_heading: 'Poppins',
      hero_headline: 'Poppins',
      body: 'Open Sans',
      navigation: 'Inter',
      button: 'Poppins',
      section_heading: 'Poppins',
      project_title: 'Poppins',
      footer: 'Open Sans',
    },
    layout: {
      max_width: '1200px',
      section_spacing: '92px',
      card_radius: '14px',
      button_radius: '10px',
      container_radius: '18px',
      shadow_preset: 'subtle',
    },
  },
  {
    name: 'Warm Creative',
    slug: 'warm-creative',
    description: 'Energizing amber and coral tones on warm alabaster surfaces.',
    isActive: false,
    colors: {
      ...DEFAULT_COLOR_TOKENS,
      primary: '#D97706',
      secondary: '#EA580C',
      accent: '#F59E0B',
      background: '#FFFDF9',
      section_background: '#FFFBEB',
      card_background: '#FFFFFF',
      border: '#FDE68A',
      button_bg: '#D97706',
      link: '#D97706',
      hover: '#B45309',
      selection: '#FEF3C7',
      gradient_start: '#D97706',
      gradient_end: '#EA580C',
      main_bg: '#FFFDF9',
      secondary_bg: '#FFFBEB',
      card_bg: '#FFFFFF',
      primary_text: '#1C1917',
      secondary_text: '#44403C',
      muted_text: '#78716C',
      accent_hover: '#B45309',
      accent_light: '#FEF3C7',
      primary_button_bg: '#D97706',
      primary_button_text: '#FFFFFF',
      link_color: '#D97706',
    },
    typography: {
      brand_name: 'Plus Jakarta Sans',
      main_heading: 'Outfit',
      hero_headline: 'Outfit',
      body: 'Roboto',
      navigation: 'DM Sans',
      button: 'Plus Jakarta Sans',
      section_heading: 'Outfit',
      project_title: 'Outfit',
      footer: 'Roboto',
    },
    layout: {
      max_width: '1240px',
      section_spacing: '96px',
      card_radius: '16px',
      button_radius: '12px',
      container_radius: '20px',
      shadow_preset: 'soft',
    },
  },
];

const CURATED_FONTS_SEED = [
  { family: 'Inter', category: 'sans-serif', weights: [400, 500, 600, 700, 800], isDefault: true },
  { family: 'Plus Jakarta Sans', category: 'sans-serif', weights: [400, 500, 600, 700, 800], isDefault: false },
  { family: 'Poppins', category: 'sans-serif', weights: [400, 500, 600, 700, 800], isDefault: false },
  { family: 'Manrope', category: 'sans-serif', weights: [400, 500, 600, 700, 800], isDefault: false },
  { family: 'DM Sans', category: 'sans-serif', weights: [400, 500, 700], isDefault: false },
  { family: 'Space Grotesk', category: 'display', weights: [400, 500, 600, 700], isDefault: false },
  { family: 'Outfit', category: 'display', weights: [400, 500, 600, 700, 800], isDefault: false },
  { family: 'Roboto', category: 'sans-serif', weights: [400, 500, 700], isDefault: false },
  { family: 'Open Sans', category: 'sans-serif', weights: [400, 600, 700], isDefault: false },
  { family: 'JetBrains Mono', category: 'monospace', weights: [400, 500, 600, 700], isDefault: false },
];

export const DEFAULT_FONT_ASSIGNMENTS: Record<
  string,
  {
    fontFamily: string;
    fontWeight: number;
    fontSize: string;
    lineHeight: string;
    letterSpacing: string;
    textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
    textColor: string;
  }
> = {
  brand_name: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 800,
    fontSize: '18px',
    lineHeight: '1.2',
    letterSpacing: '-0.02em',
    textTransform: 'none',
    textColor: '#0F172A',
  },
  main_heading: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 800,
    fontSize: '40px',
    lineHeight: '1.15',
    letterSpacing: '-0.03em',
    textTransform: 'none',
    textColor: '#0F172A',
  },
  hero_headline: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 800,
    fontSize: '56px',
    lineHeight: '1.08',
    letterSpacing: '-0.035em',
    textTransform: 'none',
    textColor: '#0F172A',
  },
  body: {
    fontFamily: 'Inter',
    fontWeight: 400,
    fontSize: '16px',
    lineHeight: '1.65',
    letterSpacing: '0em',
    textTransform: 'none',
    textColor: '#334155',
  },
  navigation: {
    fontFamily: 'Inter',
    fontWeight: 600,
    fontSize: '13px',
    lineHeight: '1.4',
    letterSpacing: '0em',
    textTransform: 'none',
    textColor: '#475569',
  },
  button: {
    fontFamily: 'Inter',
    fontWeight: 600,
    fontSize: '14px',
    lineHeight: '1.2',
    letterSpacing: '0em',
    textTransform: 'none',
    textColor: '#FFFFFF',
  },
  section_heading: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 800,
    fontSize: '36px',
    lineHeight: '1.2',
    letterSpacing: '-0.025em',
    textTransform: 'none',
    textColor: '#0F172A',
  },
  project_title: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 700,
    fontSize: '22px',
    lineHeight: '1.3',
    letterSpacing: '-0.015em',
    textTransform: 'none',
    textColor: '#0F172A',
  },
  footer: {
    fontFamily: 'Inter',
    fontWeight: 500,
    fontSize: '14px',
    lineHeight: '1.6',
    letterSpacing: '0em',
    textTransform: 'none',
    textColor: '#475569',
  },
};

/**
 * Ensures dedicated Media Categories, Asset metadata, Upload Logs, Document Versions,
 * Link categories/drafts, Website Color Settings, Themes, and Font Library exist in Neon.
 */
export async function ensureMediaAndAppearanceSchema(pool: Pool): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.media_categories (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      category_name VARCHAR(120) NOT NULL,
      category_slug VARCHAR(120) NOT NULL UNIQUE,
      description TEXT,
      is_system BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE IF EXISTS public.media_assets
      ADD COLUMN IF NOT EXISTS original_file_name VARCHAR(255),
      ADD COLUMN IF NOT EXISTS file_type VARCHAR(40) NOT NULL DEFAULT 'image',
      ADD COLUMN IF NOT EXISTS storage_provider VARCHAR(60) NOT NULL DEFAULT 'neon_object_store',
      ADD COLUMN IF NOT EXISTS original_asset_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS crop_metadata JSONB DEFAULT '{}'::jsonb,
      ADD COLUMN IF NOT EXISTS is_failed BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS error_message TEXT;

    CREATE TABLE IF NOT EXISTS public.media_upload_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      media_asset_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
      file_name VARCHAR(255) NOT NULL,
      mime_type VARCHAR(120),
      file_size BIGINT NOT NULL DEFAULT 0,
      media_type VARCHAR(40) NOT NULL DEFAULT 'image',
      status VARCHAR(30) NOT NULL DEFAULT 'completed',
      error_message TEXT,
      created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS public.document_versions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
      version_number INTEGER NOT NULL DEFAULT 1,
      media_asset_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
      file_url TEXT NOT NULL,
      file_name VARCHAR(255) NOT NULL,
      file_size_bytes BIGINT NOT NULL DEFAULT 0,
      description TEXT,
      is_active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE IF EXISTS public.profile_social_links
      ADD COLUMN IF NOT EXISTS is_draft BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
      ADD COLUMN IF NOT EXISTS draft_payload JSONB DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

    CREATE TABLE IF NOT EXISTS public.website_color_settings (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      setting_key VARCHAR(80) NOT NULL UNIQUE,
      setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
      draft_value JSONB NOT NULL DEFAULT '{}'::jsonb,
      is_published BOOLEAN NOT NULL DEFAULT true,
      updated_by VARCHAR(255),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    ALTER TABLE IF EXISTS public.site_typography_settings
      ADD COLUMN IF NOT EXISTS assignments JSONB NOT NULL DEFAULT '{}'::jsonb,
      ADD COLUMN IF NOT EXISTS draft_config JSONB DEFAULT NULL,
      ADD COLUMN IF NOT EXISTS published_config JSONB DEFAULT NULL;

    CREATE INDEX IF NOT EXISTS idx_media_assets_file_type ON public.media_assets(file_type, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_media_assets_original ON public.media_assets(original_asset_id);
    CREATE INDEX IF NOT EXISTS idx_media_upload_logs_created ON public.media_upload_logs(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_document_versions_doc ON public.document_versions(document_id, version_number DESC);
  `);

  // Seed default media categories
  for (const cat of DEFAULT_MEDIA_CATEGORIES) {
    await pool.query(
      `INSERT INTO public.media_categories (category_name, category_slug, description, is_system)
       VALUES ($1, $2, $3, true)
       ON CONFLICT (category_slug) DO NOTHING`,
      [cat.name, cat.slug, cat.description]
    );
  }

  // Seed default link categories cleanly
  for (const lc of DEFAULT_LINK_CATEGORIES) {
    await pool.query(
      `INSERT INTO public.social_link_categories (name, slug, description, display_order, is_visible)
       VALUES ($1, $2, $3, $4, true)
       ON CONFLICT (slug) DO NOTHING`,
      [lc.name, lc.slug, lc.description, lc.displayOrder]
    );
  }

  // Seed initial website color settings if absent
  await pool.query(
    `INSERT INTO public.website_color_settings (setting_key, setting_value, draft_value, is_published, updated_by)
     VALUES ('global_colors', $1::jsonb, $1::jsonb, true, 'system')
     ON CONFLICT (setting_key) DO NOTHING`,
    [JSON.stringify(DEFAULT_COLOR_TOKENS)]
  );

  // Seed curated Google fonts if missing
  for (const f of CURATED_FONTS_SEED) {
    await pool.query(
      `INSERT INTO public.font_library (family, category, weights, source, license, is_active, is_default, preview_text)
       VALUES ($1, $2, $3, 'google', 'SIL Open Font License', true, $4, 'Naga Seshu Kumar — Building digital experiences that feel different.')
       ON CONFLICT (family) DO NOTHING`,
      [f.family, f.category, f.weights, f.isDefault]
    );
  }

  // Seed 6 editable theme presets if missing
  const existingActive = await pool.query(`SELECT COUNT(*) AS cnt FROM public.site_themes WHERE is_active = true`);
  const hasActiveTheme = Number(existingActive.rows[0]?.cnt || 0) > 0;
  for (const t of PRESET_THEMES_SEED) {
    await pool.query(
      `INSERT INTO public.site_themes (name, slug, description, is_active, is_preset, status, version, colors, layout, visual_effects, typography, components)
       VALUES ($1, $2, $3, $4, true, 'published', 1, $5::jsonb, $6::jsonb, '{}'::jsonb, $7::jsonb, '{}'::jsonb)
       ON CONFLICT (slug) DO NOTHING`,
      [
        t.name,
        t.slug,
        t.description,
        !hasActiveTheme && t.isActive,
        JSON.stringify(t.colors),
        JSON.stringify(t.layout),
        JSON.stringify(t.typography),
      ]
    );
  }

  // Ensure at least one default row exists in site_typography_settings & populate assignments if empty
  await pool.query(
    `INSERT INTO public.site_typography_settings (
      global_font_family, font_family_heading, font_family_body, font_family_mono,
      button_font_family, assignments, is_published, version
    )
    SELECT 'Inter', 'Plus Jakarta Sans', 'Inter', 'JetBrains Mono', 'Plus Jakarta Sans', $1::jsonb, true, 1
    WHERE NOT EXISTS (SELECT 1 FROM public.site_typography_settings)`,
    [JSON.stringify(DEFAULT_FONT_ASSIGNMENTS)]
  );

  const typoRows = await pool.query(`SELECT id, assignments FROM public.site_typography_settings ORDER BY updated_at DESC LIMIT 1`);
  if (typoRows.rows.length > 0) {
    const row = typoRows.rows[0];
    if (!row.assignments || Object.keys(row.assignments).length === 0) {
      await pool.query(
        `UPDATE public.site_typography_settings SET assignments = $1::jsonb WHERE id = $2`,
        [JSON.stringify(DEFAULT_FONT_ASSIGNMENTS), row.id]
      );
    }
  }
}

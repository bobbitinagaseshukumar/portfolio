import { Pool } from 'pg';

export const CANONICAL_SECTION_ORDER: Record<string, number> = {
  header: 0,
  hero: 1,
  about: 2,
  'quick-profile': 3,
  skills: 4,
  projects: 5,
  education: 6,
  experience: 7,
  achievements: 8,
  certifications: 9,
  resume: 10,
  contact: 11,
  footer: 12,
};

/**
 * Ensures the normalized Visual Website Editor schema and baseline v1 snapshot
 * exist in Neon PostgreSQL without destroying any existing data.
 */
export async function ensureWebsiteEditorSchema(pool: Pool): Promise<void> {
  await pool.query(`
    ALTER TABLE IF EXISTS public.sections
      ADD COLUMN IF NOT EXISTS category VARCHAR(50) NOT NULL DEFAULT 'content',
      ADD COLUMN IF NOT EXISTS icon_key VARCHAR(50) DEFAULT 'layout',
      ADD COLUMN IF NOT EXISTS is_core BOOLEAN NOT NULL DEFAULT true;

    ALTER TABLE IF EXISTS public.section_configurations
      ADD COLUMN IF NOT EXISTS draft_settings JSONB NOT NULL DEFAULT '{}'::JSONB,
      ADD COLUMN IF NOT EXISTS draft_layout_variant VARCHAR(50),
      ADD COLUMN IF NOT EXISTS draft_background_type VARCHAR(50),
      ADD COLUMN IF NOT EXISTS draft_alignment VARCHAR(20),
      ADD COLUMN IF NOT EXISTS draft_padding_y VARCHAR(20),
      ADD COLUMN IF NOT EXISTS custom_css JSONB NOT NULL DEFAULT '{}'::JSONB;

    ALTER TABLE IF EXISTS public.media_assets
      ADD COLUMN IF NOT EXISTS alt_text VARCHAR(255),
      ADD COLUMN IF NOT EXISTS file_extension VARCHAR(20),
      ADD COLUMN IF NOT EXISTS section_context VARCHAR(80),
      ADD COLUMN IF NOT EXISTS file_data_url TEXT;

    CREATE TABLE IF NOT EXISTS public.section_content (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE UNIQUE,
      section_key VARCHAR(80) NOT NULL UNIQUE,
      draft_fields JSONB NOT NULL DEFAULT '{}'::JSONB,
      published_fields JSONB NOT NULL DEFAULT '{}'::JSONB,
      media_asset_id UUID REFERENCES public.media_assets(id) ON DELETE SET NULL,
      updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
      draft_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      published_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS public.website_design_settings (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE UNIQUE,
      active_theme_id UUID REFERENCES public.site_themes(id) ON DELETE SET NULL,
      draft_config JSONB NOT NULL DEFAULT '{}'::JSONB,
      published_config JSONB NOT NULL DEFAULT '{}'::JSONB,
      updated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
      draft_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      published_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS public.website_revisions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
      revision_number INTEGER NOT NULL,
      snapshot_json JSONB NOT NULL DEFAULT '{}'::JSONB,
      change_summary TEXT,
      is_autosave BOOLEAN NOT NULL DEFAULT false,
      created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS public.website_publish_versions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
      version_number INTEGER NOT NULL,
      version_tag VARCHAR(60) NOT NULL,
      snapshot_json JSONB NOT NULL DEFAULT '{}'::JSONB,
      is_current BOOLEAN NOT NULL DEFAULT false,
      change_summary TEXT,
      published_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
      published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(page_id, version_number)
    );

    CREATE TABLE IF NOT EXISTS public.website_change_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      page_id UUID REFERENCES public.pages(id) ON DELETE CASCADE,
      entity_type VARCHAR(60) NOT NULL,
      entity_key VARCHAR(120) NOT NULL,
      action VARCHAR(60) NOT NULL,
      summary TEXT NOT NULL,
      diff_json JSONB NOT NULL DEFAULT '{}'::JSONB,
      actor_id UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_section_content_key ON public.section_content(section_key);
    CREATE INDEX IF NOT EXISTS idx_website_design_page ON public.website_design_settings(page_id);
    CREATE INDEX IF NOT EXISTS idx_website_revisions_page_created ON public.website_revisions(page_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_website_publish_versions_current ON public.website_publish_versions(page_id, is_current, version_number DESC);
    CREATE INDEX IF NOT EXISTS idx_website_change_logs_created ON public.website_change_logs(created_at DESC);
  `);
}

-- ==============================================================================
-- MIGRATION: 20261201_website_editor_persistence.sql
-- Purpose: Complete normalized persistence layer for the Visual Website Editor,
-- separating Draft staging state from Published Live immutable snapshots while
-- reusing existing Neon PostgreSQL tables (pages, sections, page_sections,
-- section_configurations, site_themes, font_library, navigation_items,
-- profile_social_links, media_assets, content_drafts, content_revisions,
-- publishing_history).
-- ==============================================================================

-- 1. Extend existing sections & section_configurations tables cleanly (non-destructive)
ALTER TABLE public.sections
  ADD COLUMN IF NOT EXISTS category VARCHAR(50) NOT NULL DEFAULT 'content',
  ADD COLUMN IF NOT EXISTS icon_key VARCHAR(50) DEFAULT 'layout',
  ADD COLUMN IF NOT EXISTS is_core BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE public.section_configurations
  ADD COLUMN IF NOT EXISTS draft_settings JSONB NOT NULL DEFAULT '{}'::JSONB,
  ADD COLUMN IF NOT EXISTS draft_layout_variant VARCHAR(50),
  ADD COLUMN IF NOT EXISTS draft_background_type VARCHAR(50),
  ADD COLUMN IF NOT EXISTS draft_alignment VARCHAR(20),
  ADD COLUMN IF NOT EXISTS draft_padding_y VARCHAR(20),
  ADD COLUMN IF NOT EXISTS custom_css JSONB NOT NULL DEFAULT '{}'::JSONB;

-- 2. Extend existing media_assets table cleanly for persistent URL & byte fallback
ALTER TABLE public.media_assets
  ADD COLUMN IF NOT EXISTS alt_text VARCHAR(255),
  ADD COLUMN IF NOT EXISTS file_extension VARCHAR(20),
  ADD COLUMN IF NOT EXISTS section_context VARCHAR(80),
  ADD COLUMN IF NOT EXISTS file_data_url TEXT;

CREATE INDEX IF NOT EXISTS idx_media_assets_created_at ON public.media_assets(created_at DESC);

-- 3. Granular per-section Draft & Published Content fields (section_content)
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

CREATE INDEX IF NOT EXISTS idx_section_content_key ON public.section_content(section_key);
CREATE INDEX IF NOT EXISTS idx_section_content_media ON public.section_content(media_asset_id);

-- 4. Global Website Design Settings (Draft vs Published separation)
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

CREATE INDEX IF NOT EXISTS idx_website_design_page ON public.website_design_settings(page_id);

-- 5. Draft & Auto-Save Revisions (website_revisions)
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

CREATE INDEX IF NOT EXISTS idx_website_revisions_page_created ON public.website_revisions(page_id, created_at DESC);

-- 6. Immutable Published Website Snapshots & Rollback History (website_publish_versions)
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

CREATE INDEX IF NOT EXISTS idx_website_publish_versions_current ON public.website_publish_versions(page_id, is_current, version_number DESC);

-- 7. Editor Audit & Activity Change Logs (website_change_logs)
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

CREATE INDEX IF NOT EXISTS idx_website_change_logs_created ON public.website_change_logs(created_at DESC);

-- 8. Seed missing structural sections (header, quick-profile, footer) non-destructively
INSERT INTO public.sections (section_key, name, display_title, subtitle, category, icon_key, is_enabled, is_system, is_core)
VALUES
  ('header', 'Header Navigation', 'Naga Seshu Kumar', 'Top sticky navigation bar & primary CTA', 'chrome', 'panel-top', true, true, true),
  ('quick-profile', 'Coding Profiles', 'Verified Engineering Platforms', 'Live coding judge profiles and developer handles', 'content', 'code', true, true, true),
  ('footer', 'Footer', 'Footer & Newsletter', 'Site-wide links, newsletter opt-in & copyright', 'chrome', 'panel-bottom', true, true, true)
ON CONFLICT (section_key) DO NOTHING;

-- Update display_order & ensure home page_sections includes core sections without removing user-added ones
DO $$
DECLARE
  v_home_id UUID;
BEGIN
  SELECT id INTO v_home_id FROM public.pages WHERE is_home = true OR slug = 'home' ORDER BY is_home DESC LIMIT 1;
  IF v_home_id IS NOT NULL THEN
    -- Remove display_order constraint conflict temporarily by inserting any missing core page_sections with safe high offsets if needed
    INSERT INTO public.page_sections (page_id, section_id, display_order, is_visible, anchor_tag)
    SELECT v_home_id, s.id, COALESCE((SELECT MAX(display_order) FROM public.page_sections WHERE page_id = v_home_id), 0) + 100 + ROW_NUMBER() OVER (ORDER BY s.section_key), true, s.section_key
    FROM public.sections s
    WHERE s.section_key IN ('header', 'quick-profile', 'footer')
      AND NOT EXISTS (
        SELECT 1 FROM public.page_sections ps WHERE ps.page_id = v_home_id AND ps.section_id = s.id
      );
  END IF;
END $$;

-- 9. Seed default section_configurations & section_content for all sections that lack rows
INSERT INTO public.section_configurations (section_id, layout_variant, background_type, alignment, padding_y, settings, draft_settings)
SELECT
  s.id,
  'grid',
  'default',
  'left',
  'normal',
  jsonb_build_object(
    'displayOrder', COALESCE(ps.display_order, 99),
    'layoutStyle', 'standard',
    'paddingY', 'py-24',
    'columns', 3,
    'glowAccent', 'indigo',
    'visibleMobile', true,
    'visibleTablet', true,
    'visibleDesktop', true
  ),
  jsonb_build_object(
    'displayOrder', COALESCE(ps.display_order, 99),
    'layoutStyle', 'standard',
    'paddingY', 'py-24',
    'columns', 3,
    'glowAccent', 'indigo',
    'visibleMobile', true,
    'visibleTablet', true,
    'visibleDesktop', true
  )
FROM public.sections s
LEFT JOIN public.page_sections ps ON ps.section_id = s.id
WHERE NOT EXISTS (
  SELECT 1 FROM public.section_configurations sc WHERE sc.section_id = s.id
);

INSERT INTO public.section_content (section_id, section_key, draft_fields, published_fields, published_at)
SELECT
  s.id,
  s.section_key,
  CASE s.section_key
    WHEN 'header' THEN jsonb_build_object(
      'brandName', 'Naga Seshu Kumar',
      'brandMonogram', 'NS',
      'brandSubtitle', 'Full Stack & AI Developer',
      'ctaLabel', 'Get in Touch',
      'ctaHref', '#contact',
      'stickyHeader', true,
      'showAdminButton', true
    )
    WHEN 'hero' THEN jsonb_build_object(
      'heading', 'Building digital experiences that feel different.',
      'highlightedText', 'feel different.',
      'nameBadge', 'Naga Seshu Kumar',
      'subtitle', 'Full Stack & AI Developer · B.Tech CSM (Class of 2029)',
      'availability', 'Available for Projects & Internships',
      'primaryBtnText', 'Explore Projects',
      'secondaryBtnText', 'Download Resume',
      'collegeLine', 'Vignan Lara Institute of Technology & Science',
      'showAvatarCard', true
    )
    WHEN 'about' THEN jsonb_build_object(
      'badge', '01 / Perspective & Journey',
      'heading', 'Architecting the future of software with curiosity and craft.',
      'college', 'Vignan Lara Institute of Technology & Science',
      'summary', 'Combining deep computer science fundamentals with modern React, Node.js, PostgreSQL, and applied machine learning.'
    )
    WHEN 'quick-profile' THEN jsonb_build_object(
      'badge', '02 / Engineering Handles',
      'heading', 'Verified Developer & Coding Profiles',
      'subtitle', 'Direct access to algorithmic ratings, open-source repositories, and technical benchmarks.'
    )
    WHEN 'skills' THEN jsonb_build_object(
      'badge', '03 / Core Stack',
      'heading', 'Technical Stack & Architectural Competencies',
      'subtitle', 'Production languages, frameworks, and cloud infrastructure.'
    )
    WHEN 'projects' THEN jsonb_build_object(
      'badge', '04 / Portfolio Works',
      'heading', 'Selected Engineering Systems & Applications',
      'subtitle', 'End-to-end applications built with resilient architectures and refined UX.'
    )
    WHEN 'education' THEN jsonb_build_object(
      'badge', '05 / Academic Qualifications',
      'heading', 'Academic foundation & theoretical excellence.',
      'subtitle', 'Formal undergraduate education in computer science, algorithm analysis, and artificial intelligence.'
    )
    WHEN 'experience' THEN jsonb_build_object(
      'badge', '06 / Engineering Experience',
      'heading', 'Professional Journey & Engineering Milestones',
      'subtitle', 'Systems architecture, competitive programming, and real-world software delivery.'
    )
    WHEN 'achievements' THEN jsonb_build_object(
      'badge', '07 / Honors & Laurels',
      'heading', 'Honors, Competitions & Academic Distinctions',
      'subtitle', 'Verified recognitions and engineering milestones.'
    )
    WHEN 'certifications' THEN jsonb_build_object(
      'badge', '08 / Verified Credentials',
      'heading', 'Professional certifications & technical credentials.',
      'subtitle', 'Verified course completions, specialized credentials, and professional assessments.'
    )
    WHEN 'resume' THEN jsonb_build_object(
      'badge', '09 / Curriculum Vitae',
      'heading', 'Curriculum Vitae & Technical Dossier',
      'subtitle', 'Inspect or download the latest verified engineering resume.'
    )
    WHEN 'contact' THEN jsonb_build_object(
      'badge', '10 / Direct Contact',
      'heading', 'Start a Conversation or Collaboration',
      'email', 'nagaseshukumarbobbiti@gmail.com',
      'responseGuarantee', 'Within 24 Hours',
      'location', 'Andhra Pradesh, India'
    )
    WHEN 'footer' THEN jsonb_build_object(
      'newsletterTag', 'Engineering Insights & Case Studies',
      'newsletterHeading', 'Subscribe to Architectural Case Studies',
      'copyrightText', '© 2026 Naga Seshu Kumar. Engineered with precision.',
      'showBackToTop', true
    )
    ELSE jsonb_build_object(
      'heading', s.display_title,
      'subtitle', COALESCE(s.subtitle, ''),
      'badge', UPPER(REPLACE(s.section_key, '-', ' '))
    )
  END,
  CASE s.section_key
    WHEN 'header' THEN jsonb_build_object(
      'brandName', 'Naga Seshu Kumar',
      'brandMonogram', 'NS',
      'brandSubtitle', 'Full Stack & AI Developer',
      'ctaLabel', 'Get in Touch',
      'ctaHref', '#contact',
      'stickyHeader', true,
      'showAdminButton', true
    )
    WHEN 'hero' THEN jsonb_build_object(
      'heading', 'Building digital experiences that feel different.',
      'highlightedText', 'feel different.',
      'nameBadge', 'Naga Seshu Kumar',
      'subtitle', 'Full Stack & AI Developer · B.Tech CSM (Class of 2029)',
      'availability', 'Available for Projects & Internships',
      'primaryBtnText', 'Explore Projects',
      'secondaryBtnText', 'Download Resume',
      'collegeLine', 'Vignan Lara Institute of Technology & Science',
      'showAvatarCard', true
    )
    WHEN 'about' THEN jsonb_build_object(
      'badge', '01 / Perspective & Journey',
      'heading', 'Architecting the future of software with curiosity and craft.',
      'college', 'Vignan Lara Institute of Technology & Science',
      'summary', 'Combining deep computer science fundamentals with modern React, Node.js, PostgreSQL, and applied machine learning.'
    )
    WHEN 'quick-profile' THEN jsonb_build_object(
      'badge', '02 / Engineering Handles',
      'heading', 'Verified Developer & Coding Profiles',
      'subtitle', 'Direct access to algorithmic ratings, open-source repositories, and technical benchmarks.'
    )
    WHEN 'skills' THEN jsonb_build_object(
      'badge', '03 / Core Stack',
      'heading', 'Technical Stack & Architectural Competencies',
      'subtitle', 'Production languages, frameworks, and cloud infrastructure.'
    )
    WHEN 'projects' THEN jsonb_build_object(
      'badge', '04 / Portfolio Works',
      'heading', 'Selected Engineering Systems & Applications',
      'subtitle', 'End-to-end applications built with resilient architectures and refined UX.'
    )
    WHEN 'education' THEN jsonb_build_object(
      'badge', '05 / Academic Qualifications',
      'heading', 'Academic foundation & theoretical excellence.',
      'subtitle', 'Formal undergraduate education in computer science, algorithm analysis, and artificial intelligence.'
    )
    WHEN 'experience' THEN jsonb_build_object(
      'badge', '06 / Engineering Experience',
      'heading', 'Professional Journey & Engineering Milestones',
      'subtitle', 'Systems architecture, competitive programming, and real-world software delivery.'
    )
    WHEN 'achievements' THEN jsonb_build_object(
      'badge', '07 / Honors & Laurels',
      'heading', 'Honors, Competitions & Academic Distinctions',
      'subtitle', 'Verified recognitions and engineering milestones.'
    )
    WHEN 'certifications' THEN jsonb_build_object(
      'badge', '08 / Verified Credentials',
      'heading', 'Professional certifications & technical credentials.',
      'subtitle', 'Verified course completions, specialized credentials, and professional assessments.'
    )
    WHEN 'resume' THEN jsonb_build_object(
      'badge', '09 / Curriculum Vitae',
      'heading', 'Curriculum Vitae & Technical Dossier',
      'subtitle', 'Inspect or download the latest verified engineering resume.'
    )
    WHEN 'contact' THEN jsonb_build_object(
      'badge', '10 / Direct Contact',
      'heading', 'Start a Conversation or Collaboration',
      'email', 'nagaseshukumarbobbiti@gmail.com',
      'responseGuarantee', 'Within 24 Hours',
      'location', 'Andhra Pradesh, India'
    )
    WHEN 'footer' THEN jsonb_build_object(
      'newsletterTag', 'Engineering Insights & Case Studies',
      'newsletterHeading', 'Subscribe to Architectural Case Studies',
      'copyrightText', '© 2026 Naga Seshu Kumar. Engineered with precision.',
      'showBackToTop', true
    )
    ELSE jsonb_build_object(
      'heading', s.display_title,
      'subtitle', COALESCE(s.subtitle, ''),
      'badge', UPPER(REPLACE(s.section_key, '-', ' '))
    )
  END,
  NOW()
FROM public.sections s
WHERE NOT EXISTS (
  SELECT 1 FROM public.section_content sc WHERE sc.section_id = s.id
);

-- 10. Seed initial website_design_settings for the Home page
INSERT INTO public.website_design_settings (page_id, active_theme_id, draft_config, published_config, published_at)
SELECT
  p.id,
  (SELECT id FROM public.site_themes WHERE is_active = true LIMIT 1),
  jsonb_build_object(
    'canvasBackground', '#FFFFFF',
    'headingColor', '#0F172A',
    'bodyTextColor', '#475569',
    'primaryColor', '#4F46E5',
    'secondaryColor', '#315EFB',
    'accentColor', '#0D9488',
    'highlightColor', '#7C3AED',
    'borderRadius', '16px',
    'containerMaxWidth', '1240px',
    'sectionSpacingY', '96px',
    'fontHeading', 'Plus Jakarta Sans',
    'fontBody', 'Inter',
    'fontMono', 'JetBrains Mono',
    'shadowDepth', 'soft'
  ),
  jsonb_build_object(
    'canvasBackground', '#FFFFFF',
    'headingColor', '#0F172A',
    'bodyTextColor', '#475569',
    'primaryColor', '#4F46E5',
    'secondaryColor', '#315EFB',
    'accentColor', '#0D9488',
    'highlightColor', '#7C3AED',
    'borderRadius', '16px',
    'containerMaxWidth', '1240px',
    'sectionSpacingY', '96px',
    'fontHeading', 'Plus Jakarta Sans',
    'fontBody', 'Inter',
    'fontMono', 'JetBrains Mono',
    'shadowDepth', 'soft'
  ),
  NOW()
FROM public.pages p
WHERE p.is_home = true OR p.slug = 'home'
ORDER BY p.is_home DESC
LIMIT 1
ON CONFLICT (page_id) DO NOTHING;

-- ==============================================================================
-- MODULE 21: MODULAR DATABASE ARCHITECTURE & COMPREHENSIVE DATA SEPARATION
-- Migration: 20261129000021_modular_database_architecture.sql
-- Description: Establishes normalized, single-responsibility configuration tables,
-- dynamic page & section hierarchy, media library folders, navigation structures,
-- content revision tracking, and relationship junction tables.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. GROUP A: WEBSITE CONFIGURATION TABLES (Normalized Separation)
-- ------------------------------------------------------------------------------

-- 1.1 Global Website General Settings
CREATE TABLE IF NOT EXISTS public.site_general_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title VARCHAR(150) NOT NULL DEFAULT 'Naga Seshu Kumar | Cinematic Developer Portfolio',
  tagline VARCHAR(255) NOT NULL DEFAULT 'Senior Full-Stack & Creative 3D Engineer',
  contact_email VARCHAR(255) NOT NULL DEFAULT 'bobbitinagaseshukumar@gmail.com',
  default_locale VARCHAR(10) NOT NULL DEFAULT 'en',
  timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Kolkata',
  copyright_notice VARCHAR(255) NOT NULL DEFAULT '© 2026 Naga Seshu Kumar. All rights reserved.',
  is_maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  maintenance_message TEXT DEFAULT 'The portfolio is currently undergoing scheduled performance enhancements. Please check back shortly.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.2 Site Branding & Identity Assets
CREATE TABLE IF NOT EXISTS public.site_branding (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name VARCHAR(100) NOT NULL DEFAULT 'Naga Seshu Kumar',
  brand_monogram VARCHAR(10) NOT NULL DEFAULT 'NSK',
  logo_dark_url TEXT,
  logo_light_url TEXT,
  favicon_url TEXT,
  badge_icon_url TEXT,
  brand_alt_text VARCHAR(255) DEFAULT 'Naga Seshu Kumar Portfolio Emblem',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.3 Site Theme Settings
CREATE TABLE IF NOT EXISTS public.site_theme_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  active_theme VARCHAR(50) NOT NULL DEFAULT 'emerald',
  color_scheme VARCHAR(20) NOT NULL DEFAULT 'dark_only' CHECK (color_scheme IN ('dark_only', 'system', 'light_dark')),
  primary_color_hex VARCHAR(10) NOT NULL DEFAULT '#10b981',
  accent_color_hex VARCHAR(10) NOT NULL DEFAULT '#06b6d4',
  surface_dark_hex VARCHAR(10) NOT NULL DEFAULT '#040706',
  surface_card_hex VARCHAR(10) NOT NULL DEFAULT '#090e0b',
  border_color_hex VARCHAR(10) NOT NULL DEFAULT '#1f2923',
  glassmorphism_blur_px INTEGER NOT NULL DEFAULT 16 CHECK (glassmorphism_blur_px >= 0 AND glassmorphism_blur_px <= 48),
  border_radius_mode VARCHAR(20) NOT NULL DEFAULT 'rounded-2xl' CHECK (border_radius_mode IN ('rounded-lg', 'rounded-xl', 'rounded-2xl', 'rounded-3xl', 'none')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.4 Site Typography Settings
CREATE TABLE IF NOT EXISTS public.site_typography_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  font_family_heading VARCHAR(100) NOT NULL DEFAULT 'Plus Jakarta Sans, sans-serif',
  font_family_body VARCHAR(100) NOT NULL DEFAULT 'Inter, sans-serif',
  font_family_mono VARCHAR(100) NOT NULL DEFAULT 'JetBrains Mono, monospace',
  base_font_size_px INTEGER NOT NULL DEFAULT 16 CHECK (base_font_size_px >= 12 AND base_font_size_px <= 24),
  type_scale_ratio NUMERIC(4, 3) NOT NULL DEFAULT 1.250,
  heading_line_height NUMERIC(3, 2) NOT NULL DEFAULT 1.20,
  body_line_height NUMERIC(3, 2) NOT NULL DEFAULT 1.60,
  heading_letter_spacing VARCHAR(20) NOT NULL DEFAULT '-0.02em',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.5 Site Layout Settings
CREATE TABLE IF NOT EXISTS public.site_layout_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  max_container_width_px INTEGER NOT NULL DEFAULT 1280 CHECK (max_container_width_px >= 960 AND max_container_width_px <= 1920),
  navbar_style VARCHAR(30) NOT NULL DEFAULT 'floating_glass' CHECK (navbar_style IN ('floating_glass', 'sticky_solid', 'minimal_top', 'hidden')),
  footer_style VARCHAR(30) NOT NULL DEFAULT 'multi_column_minimal' CHECK (footer_style IN ('multi_column_minimal', 'compact_single_row', 'cards_grid')),
  section_spacing_y_px INTEGER NOT NULL DEFAULT 96 CHECK (section_spacing_y_px >= 40 AND section_spacing_y_px <= 160),
  grid_gap_px INTEGER NOT NULL DEFAULT 24 CHECK (grid_gap_px >= 12 AND grid_gap_px <= 48),
  enable_back_to_top BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.6 Site 3D Engine & Animation Settings
CREATE TABLE IF NOT EXISTS public.site_animation_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enable_3d_engine BOOLEAN NOT NULL DEFAULT true,
  particle_density VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (particle_density IN ('low', 'medium', 'high', 'ultra')),
  camera_shake_intensity INTEGER NOT NULL DEFAULT 100 CHECK (camera_shake_intensity >= 0 AND camera_shake_intensity <= 200),
  scroll_smoothness NUMERIC(3, 2) NOT NULL DEFAULT 0.85,
  enable_cinematic_intro BOOLEAN NOT NULL DEFAULT true,
  audio_default_on BOOLEAN NOT NULL DEFAULT false,
  enable_reduced_motion_override BOOLEAN NOT NULL DEFAULT true,
  fps_cap INTEGER NOT NULL DEFAULT 60 CHECK (fps_cap IN (30, 60, 120, 144)),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.7 Site Search Engine Optimization (SEO) Settings
CREATE TABLE IF NOT EXISTS public.site_seo_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meta_title_template VARCHAR(150) NOT NULL DEFAULT '%s | Naga Seshu Kumar',
  default_meta_description TEXT NOT NULL DEFAULT 'Personal developer portfolio of Naga Seshu Kumar. Featuring real-time 3D WebGL scenes, full-stack architecture, machine learning systems, and engineering achievements.',
  default_keywords TEXT[] DEFAULT ARRAY['Naga Seshu Kumar', 'Portfolio', 'Full-Stack Developer', 'Three.js', 'React', 'Node.js', 'TypeScript', 'Machine Learning', 'PostgreSQL', 'WebGL'],
  og_image_url TEXT,
  twitter_card_type VARCHAR(30) NOT NULL DEFAULT 'summary_large_image' CHECK (twitter_card_type IN ('summary', 'summary_large_image', 'app', 'player')),
  twitter_handle VARCHAR(50) DEFAULT '@seshukumar',
  canonical_base_url VARCHAR(255) NOT NULL DEFAULT 'https://portfolio-nine-psi-36jgt5k3h9.vercel.app',
  robots_policy VARCHAR(100) NOT NULL DEFAULT 'index, follow',
  schema_type VARCHAR(50) NOT NULL DEFAULT 'Person',
  google_analytics_id VARCHAR(50) DEFAULT 'G-LF989C18M2',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. GROUP B: PAGE MANAGEMENT TABLES (Dynamic Page Hierarchy)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  template VARCHAR(50) NOT NULL DEFAULT 'default' CHECK (template IN ('default', 'full_width', 'cinematic_3d', 'blank')),
  is_home BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pages_slug ON public.pages(slug);
CREATE INDEX IF NOT EXISTS idx_pages_status ON public.pages(status);

CREATE TABLE IF NOT EXISTS public.page_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE UNIQUE,
  meta_title VARCHAR(150),
  meta_description TEXT,
  og_image_url TEXT,
  canonical_url TEXT,
  no_index BOOLEAN NOT NULL DEFAULT false,
  keywords TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.page_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot JSONB NOT NULL,
  change_summary TEXT,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(page_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_page_versions_page ON public.page_versions(page_id);

-- ------------------------------------------------------------------------------
-- 3. GROUP C: SECTION MANAGEMENT TABLES (Modular Page Composition)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  display_title VARCHAR(150) NOT NULL,
  subtitle VARCHAR(255),
  description TEXT,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  is_system BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sections_key ON public.sections(section_key);

CREATE TABLE IF NOT EXISTS public.page_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  anchor_tag VARCHAR(50),
  custom_classes VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(page_id, section_id),
  UNIQUE(page_id, display_order)
);

CREATE INDEX IF NOT EXISTS idx_page_sections_page_order ON public.page_sections(page_id, display_order);

CREATE TABLE IF NOT EXISTS public.section_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE UNIQUE,
  layout_variant VARCHAR(50) NOT NULL DEFAULT 'grid' CHECK (layout_variant IN ('grid', 'carousel', 'timeline', 'cards', 'split', 'showcase')),
  background_type VARCHAR(50) NOT NULL DEFAULT 'default' CHECK (background_type IN ('default', 'mesh_glow', 'particles_3d', 'surface_elevated', 'transparent')),
  alignment VARCHAR(20) NOT NULL DEFAULT 'left' CHECK (alignment IN ('left', 'center', 'right')),
  padding_y VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (padding_y IN ('compact', 'normal', 'spacious')),
  settings JSONB NOT NULL DEFAULT '{}'::JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.section_content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
  item_key VARCHAR(100) NOT NULL,
  item_type VARCHAR(50) NOT NULL DEFAULT 'card' CHECK (item_type IN ('card', 'stat', 'badge', 'callout', 'faq', 'cta', 'quote')),
  title VARCHAR(200) NOT NULL,
  subtitle VARCHAR(255),
  content_text TEXT,
  media_id UUID,
  link_url TEXT,
  link_label VARCHAR(100),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_section_content_items_section ON public.section_content_items(section_id, display_order);

-- ------------------------------------------------------------------------------
-- 4. GROUP D: MEDIA MANAGEMENT (Asset Library & Folders)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.media_folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  parent_id UUID REFERENCES public.media_folders(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_folders_parent ON public.media_folders(parent_id);

-- Add modular enhancements to existing media_assets table safely
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'folder_id') THEN
    ALTER TABLE public.media_assets ADD COLUMN folder_id UUID REFERENCES public.media_folders(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'storage_bucket') THEN
    ALTER TABLE public.media_assets ADD COLUMN storage_bucket VARCHAR(100) NOT NULL DEFAULT 'portfolio-media';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'public_url') THEN
    ALTER TABLE public.media_assets ADD COLUMN public_url TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'title') THEN
    ALTER TABLE public.media_assets ADD COLUMN title VARCHAR(200);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'caption') THEN
    ALTER TABLE public.media_assets ADD COLUMN caption TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'category') THEN
    ALTER TABLE public.media_assets ADD COLUMN category VARCHAR(50) NOT NULL DEFAULT 'image';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'width') THEN
    ALTER TABLE public.media_assets ADD COLUMN width INTEGER;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'height') THEN
    ALTER TABLE public.media_assets ADD COLUMN height INTEGER;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'is_optimized') THEN
    ALTER TABLE public.media_assets ADD COLUMN is_optimized BOOLEAN NOT NULL DEFAULT true;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'updated_at') THEN
    ALTER TABLE public.media_assets ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_media_assets_category ON public.media_assets(category);
CREATE INDEX IF NOT EXISTS idx_media_assets_folder ON public.media_assets(folder_id);

-- ------------------------------------------------------------------------------
-- 5. GROUP E: CONTENT RELATIONSHIP JUNCTION TABLES (Normalized Relationships)
-- ------------------------------------------------------------------------------

-- 5.1 Project <-> Skills Junction Table
CREATE TABLE IF NOT EXISTS public.project_skills (
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (project_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_project_skills_skill ON public.project_skills(skill_id);

-- 5.2 Experience <-> Skills Junction Table
CREATE TABLE IF NOT EXISTS public.experience_skills (
  experience_id UUID NOT NULL REFERENCES public.experiences(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (experience_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_experience_skills_skill ON public.experience_skills(skill_id);

-- ------------------------------------------------------------------------------
-- 6. GROUP F: NAVIGATION & WEBSITE STRUCTURE TABLES
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.navigation_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_key VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(50) NOT NULL DEFAULT 'header',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.navigation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id UUID NOT NULL REFERENCES public.navigation_menus(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.navigation_items(id) ON DELETE CASCADE,
  label VARCHAR(100) NOT NULL,
  url VARCHAR(255) NOT NULL,
  route_path VARCHAR(100),
  section_anchor VARCHAR(50),
  target VARCHAR(20) NOT NULL DEFAULT '_self' CHECK (target IN ('_self', '_blank')),
  icon_name VARCHAR(50),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  is_external BOOLEAN NOT NULL DEFAULT false,
  badge_text VARCHAR(30),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_navigation_items_menu_order ON public.navigation_items(menu_id, display_order);

CREATE TABLE IF NOT EXISTS public.site_footer_columns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  column_title VARCHAR(100) NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.site_footer_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  column_id UUID NOT NULL REFERENCES public.site_footer_columns(id) ON DELETE CASCADE,
  label VARCHAR(100) NOT NULL,
  url VARCHAR(255) NOT NULL,
  is_external BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_footer_links_col_order ON public.site_footer_links(column_id, display_order);

-- ------------------------------------------------------------------------------
-- 7. GROUP G: PUBLISHING & AUDIT REVISIONS TABLES
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.content_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(100) NOT NULL,
  entity_id UUID NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  previous_state JSONB,
  new_state JSONB NOT NULL,
  revision_summary TEXT,
  changed_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  ip_address VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_revisions_entity ON public.content_revisions(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_content_revisions_created ON public.content_revisions(created_at DESC);

-- Ensure items_summary column exists on publishing_history
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'publishing_history' AND column_name = 'items_summary') THEN
    ALTER TABLE public.publishing_history ADD COLUMN items_summary JSONB DEFAULT '{}'::JSONB;
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

ALTER TABLE public.site_general_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_branding ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_theme_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_typography_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_layout_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_animation_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.section_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.section_content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_footer_columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_footer_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_revisions ENABLE ROW LEVEL SECURITY;

-- 8.1 Public Read Policies (Allow anonymous reads on published / active settings)
DO $$
BEGIN
  -- General settings
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view site general settings' AND tablename = 'site_general_settings') THEN
    CREATE POLICY "Public can view site general settings" ON public.site_general_settings FOR SELECT USING (true);
  END IF;

  -- Branding
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view site branding' AND tablename = 'site_branding') THEN
    CREATE POLICY "Public can view site branding" ON public.site_branding FOR SELECT USING (true);
  END IF;

  -- Theme
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view theme settings' AND tablename = 'site_theme_settings') THEN
    CREATE POLICY "Public can view theme settings" ON public.site_theme_settings FOR SELECT USING (true);
  END IF;

  -- Typography
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view typography settings' AND tablename = 'site_typography_settings') THEN
    CREATE POLICY "Public can view typography settings" ON public.site_typography_settings FOR SELECT USING (true);
  END IF;

  -- Layout
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view layout settings' AND tablename = 'site_layout_settings') THEN
    CREATE POLICY "Public can view layout settings" ON public.site_layout_settings FOR SELECT USING (true);
  END IF;

  -- Animation
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view animation settings' AND tablename = 'site_animation_settings') THEN
    CREATE POLICY "Public can view animation settings" ON public.site_animation_settings FOR SELECT USING (true);
  END IF;

  -- SEO
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view seo settings' AND tablename = 'site_seo_settings') THEN
    CREATE POLICY "Public can view seo settings" ON public.site_seo_settings FOR SELECT USING (true);
  END IF;

  -- Pages (published only)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view published pages' AND tablename = 'pages') THEN
    CREATE POLICY "Public can view published pages" ON public.pages FOR SELECT USING (status = 'published');
  END IF;

  -- Page Metadata
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view page metadata' AND tablename = 'page_metadata') THEN
    CREATE POLICY "Public can view page metadata" ON public.page_metadata FOR SELECT USING (true);
  END IF;

  -- Sections (enabled only)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view enabled sections' AND tablename = 'sections') THEN
    CREATE POLICY "Public can view enabled sections" ON public.sections FOR SELECT USING (is_enabled = true);
  END IF;

  -- Page Sections
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view page sections' AND tablename = 'page_sections') THEN
    CREATE POLICY "Public can view page sections" ON public.page_sections FOR SELECT USING (is_visible = true);
  END IF;

  -- Section Configurations
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view section configurations' AND tablename = 'section_configurations') THEN
    CREATE POLICY "Public can view section configurations" ON public.section_configurations FOR SELECT USING (true);
  END IF;

  -- Section Content Items (published only)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view published content items' AND tablename = 'section_content_items') THEN
    CREATE POLICY "Public can view published content items" ON public.section_content_items FOR SELECT USING (is_published = true);
  END IF;

  -- Junction tables
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view project skills' AND tablename = 'project_skills') THEN
    CREATE POLICY "Public can view project skills" ON public.project_skills FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view experience skills' AND tablename = 'experience_skills') THEN
    CREATE POLICY "Public can view experience skills" ON public.experience_skills FOR SELECT USING (true);
  END IF;

  -- Navigation
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view active menus' AND tablename = 'navigation_menus') THEN
    CREATE POLICY "Public can view active menus" ON public.navigation_menus FOR SELECT USING (is_active = true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view visible navigation items' AND tablename = 'navigation_items') THEN
    CREATE POLICY "Public can view visible navigation items" ON public.navigation_items FOR SELECT USING (is_visible = true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view visible footer columns' AND tablename = 'site_footer_columns') THEN
    CREATE POLICY "Public can view visible footer columns" ON public.site_footer_columns FOR SELECT USING (is_visible = true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view visible footer links' AND tablename = 'site_footer_links') THEN
    CREATE POLICY "Public can view visible footer links" ON public.site_footer_links FOR SELECT USING (is_visible = true);
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 9. SEED INITIAL DATA (Idempotent Default Records)
-- ------------------------------------------------------------------------------

INSERT INTO public.site_general_settings (id, site_title, tagline, contact_email, default_locale, timezone, copyright_notice)
VALUES (
  '10000000-0000-0000-0000-000000000001',
  'Naga Seshu Kumar | Cinematic Developer Portfolio',
  'Senior Full-Stack & Creative 3D Engineer',
  'bobbitinagaseshukumar@gmail.com',
  'en',
  'Asia/Kolkata',
  '© 2026 Naga Seshu Kumar. All rights reserved.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_branding (id, brand_name, brand_monogram, brand_alt_text)
VALUES (
  '20000000-0000-0000-0000-000000000001',
  'Naga Seshu Kumar',
  'NSK',
  'Naga Seshu Kumar Portfolio Emblem'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_theme_settings (id, active_theme, color_scheme, primary_color_hex, accent_color_hex)
VALUES (
  '30000000-0000-0000-0000-000000000001',
  'emerald',
  'dark_only',
  '#10b981',
  '#06b6d4'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_typography_settings (id, font_family_heading, font_family_body, font_family_mono)
VALUES (
  '40000000-0000-0000-0000-000000000001',
  'Plus Jakarta Sans, sans-serif',
  'Inter, sans-serif',
  'JetBrains Mono, monospace'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_layout_settings (id, max_container_width_px, navbar_style, footer_style, section_spacing_y_px)
VALUES (
  '50000000-0000-0000-0000-000000000001',
  1280,
  'floating_glass',
  'multi_column_minimal',
  96
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_animation_settings (id, enable_3d_engine, particle_density, camera_shake_intensity, enable_cinematic_intro)
VALUES (
  '60000000-0000-0000-0000-000000000001',
  true,
  'medium',
  100,
  true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_seo_settings (id, meta_title_template, canonical_base_url)
VALUES (
  '70000000-0000-0000-0000-000000000001',
  '%s | Naga Seshu Kumar',
  'https://portfolio-nine-psi-36jgt5k3h9.vercel.app'
) ON CONFLICT (id) DO NOTHING;

-- Seed Default Pages
INSERT INTO public.pages (id, slug, title, description, template, is_home, status)
VALUES 
  ('80000000-0000-0000-0000-000000000001', 'home', 'Home', 'Main developer portfolio home page', 'cinematic_3d', true, 'published'),
  ('80000000-0000-0000-0000-000000000002', 'projects', 'Projects & Lab Case Studies', 'Full catalog of machine learning, web, and systems projects', 'default', false, 'published'),
  ('80000000-0000-0000-0000-000000000003', 'engine-test', '3D Engine Diagnostics', 'Diagnostic WebGL scene for 3D engine benchmarking', 'full_width', false, 'published')
ON CONFLICT (slug) DO NOTHING;

-- Seed Default Sections
INSERT INTO public.sections (id, section_key, name, display_title, is_enabled, is_system)
VALUES
  ('90000000-0000-0000-0000-000000000001', 'hero', 'Hero Section', 'Architecting Next-Generation Systems & 3D Experiences', true, true),
  ('90000000-0000-0000-0000-000000000002', 'about', 'About Section', 'Engineering Rigor Meets Modern Aesthetics', true, true),
  ('90000000-0000-0000-0000-000000000003', 'skills', 'Technical Skills Section', 'Core Competencies & Technology Stack', true, true),
  ('90000000-0000-0000-0000-000000000004', 'projects', 'Projects Showcase', 'Featured Projects & Production Systems', true, true),
  ('90000000-0000-0000-0000-000000000005', 'experience', 'Experience Section', 'Professional Journey & Milestones', true, true),
  ('90000000-0000-0000-0000-000000000006', 'education', 'Academic Education Section', 'Formal Studies & Scholastic Background', true, true),
  ('90000000-0000-0000-0000-000000000007', 'learning-journey', 'Continuous Learning Section', 'Active Explorations & Emerging Tech', true, true),
  ('90000000-0000-0000-0000-000000000008', 'achievements', 'Honors & Achievements', 'Recognitions & Academic Laurels', true, true),
  ('90000000-0000-0000-0000-000000000009', 'certifications', 'Professional Certifications', 'Verified Credentials & Badges', true, true),
  ('90000000-0000-0000-0000-000000000010', 'resume', 'Curriculum Vitae Section', 'Executive Summary & Official Resumes', true, true),
  ('90000000-0000-0000-0000-000000000011', 'contact', 'Direct Contact Section', 'Initiate Collaboration & Direct Inquiries', true, true)
ON CONFLICT (section_key) DO NOTHING;

-- Seed Default Page Sections (for Home page)
INSERT INTO public.page_sections (page_id, section_id, display_order, is_visible, anchor_tag)
SELECT 
  '80000000-0000-0000-0000-000000000001',
  s.id,
  CASE s.section_key
    WHEN 'hero' THEN 1
    WHEN 'about' THEN 2
    WHEN 'skills' THEN 3
    WHEN 'projects' THEN 4
    WHEN 'experience' THEN 5
    WHEN 'education' THEN 6
    WHEN 'learning-journey' THEN 7
    WHEN 'achievements' THEN 8
    WHEN 'certifications' THEN 9
    WHEN 'resume' THEN 10
    WHEN 'contact' THEN 11
  END,
  true,
  s.section_key
FROM public.sections s
WHERE s.section_key IN ('hero', 'about', 'skills', 'projects', 'experience', 'education', 'learning-journey', 'achievements', 'certifications', 'resume', 'contact')
ON CONFLICT (page_id, section_id) DO NOTHING;

-- Seed Navigation Menus
INSERT INTO public.navigation_menus (id, menu_key, name, location, is_active)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'primary_header', 'Main Header Navigation', 'header', true),
  ('a0000000-0000-0000-0000-000000000002', 'footer_quick_links', 'Footer Quick Links', 'footer', true)
ON CONFLICT (menu_key) DO NOTHING;

-- Seed Navigation Items (Header)
INSERT INTO public.navigation_items (menu_id, label, url, route_path, section_anchor, display_order, is_visible)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'About', '/#about', '/', 'about', 1, true),
  ('a0000000-0000-0000-0000-000000000001', 'Skills', '/#skills', '/', 'skills', 2, true),
  ('a0000000-0000-0000-0000-000000000001', 'Projects', '/#projects', '/', 'projects', 3, true),
  ('a0000000-0000-0000-0000-000000000001', 'Experience', '/#experience', '/', 'experience', 4, true),
  ('a0000000-0000-0000-0000-000000000001', 'Resume', '/#resume', '/', 'resume', 5, true),
  ('a0000000-0000-0000-0000-000000000001', 'Contact', '/#contact', '/', 'contact', 6, true)
ON CONFLICT DO NOTHING;

-- Seed Footer Columns
INSERT INTO public.site_footer_columns (id, column_title, display_order, is_visible)
VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Navigation', 1, true),
  ('b0000000-0000-0000-0000-000000000002', 'Connect', 2, true),
  ('b0000000-0000-0000-0000-000000000003', 'Architecture', 3, true)
ON CONFLICT DO NOTHING;

-- Seed Footer Links
INSERT INTO public.site_footer_links (column_id, label, url, is_external, display_order)
VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Home', '/', false, 1),
  ('b0000000-0000-0000-0000-000000000001', 'Projects Archive', '/#projects', false, 2),
  ('b0000000-0000-0000-0000-000000000001', '3D Diagnostic Engine', '/engine-test', false, 3),
  ('b0000000-0000-0000-0000-000000000002', 'GitHub', 'https://github.com/bobbitinagaseshukumar', true, 1),
  ('b0000000-0000-0000-0000-000000000002', 'LinkedIn', 'https://linkedin.com/in/seshukumar', true, 2),
  ('b0000000-0000-0000-0000-000000000002', 'Email Direct', 'mailto:bobbitinagaseshukumar@gmail.com', true, 3),
  ('b0000000-0000-0000-0000-000000000003', 'Admin Control Portal', '/admin/login', false, 1),
  ('b0000000-0000-0000-0000-000000000003', 'System Health & Metrics', '/api/v1/health', false, 2)
ON CONFLICT DO NOTHING;

-- ==============================================================================
-- 10. WEBSITE CONFIGURATION, MEDIA & PUBLISHING TABLES
-- Migration: 20261128000010_site_config_publishing_tables.sql
-- ==============================================================================

-- 1. Site Settings Table
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title VARCHAR(150) NOT NULL DEFAULT 'Naga Seshu Kumar | Cinematic Developer Portfolio',
  meta_description TEXT NOT NULL DEFAULT 'Personal developer portfolio featuring real-time 3D WebGL scenes, interactive chapters, and modern full-stack architecture.',
  keywords TEXT[] DEFAULT ARRAY['Naga Seshu Kumar', '3D Portfolio', 'Full-Stack Developer', 'Three.js', 'React', 'Node.js', 'Machine Learning'],
  theme_color VARCHAR(20) NOT NULL DEFAULT '#050807',
  active_theme VARCHAR(50) NOT NULL DEFAULT 'emerald',
  enable_cinematic_intro BOOLEAN NOT NULL DEFAULT true,
  audio_default_on BOOLEAN NOT NULL DEFAULT true,
  camera_shake_intensity INTEGER NOT NULL DEFAULT 100 CHECK (camera_shake_intensity >= 0 AND camera_shake_intensity <= 200),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Site Sections Table
CREATE TABLE IF NOT EXISTS public.site_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  display_title VARCHAR(150) NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_sections_order ON public.site_sections(display_order);

-- 3. Site Navigation Table
CREATE TABLE IF NOT EXISTS public.site_navigation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label VARCHAR(50) NOT NULL,
  path VARCHAR(100) NOT NULL,
  section_anchor VARCHAR(50),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Site Content (Key-Value CMS Elements) Table
CREATE TABLE IF NOT EXISTS public.site_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID REFERENCES public.site_sections(id) ON DELETE CASCADE,
  content_key VARCHAR(100) NOT NULL UNIQUE,
  content_type VARCHAR(50) NOT NULL DEFAULT 'text',
  content_value TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Media Assets Table
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name VARCHAR(255) NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  mime_type VARCHAR(100) NOT NULL,
  size_bytes BIGINT NOT NULL,
  alt_text VARCHAR(255),
  uploaded_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Content Versions (Audit History) Table
CREATE TABLE IF NOT EXISTS public.content_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name VARCHAR(100) NOT NULL,
  record_id UUID NOT NULL,
  previous_data JSONB NOT NULL,
  changed_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_versions_record ON public.content_versions(table_name, record_id);

-- 7. Publishing History Table
CREATE TABLE IF NOT EXISTS public.publishing_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_tag VARCHAR(50) NOT NULL,
  published_items_count INTEGER NOT NULL DEFAULT 0,
  published_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT
);

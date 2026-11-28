-- ==============================================================================
-- 03. PORTFOLIO PROFILE TABLES
-- Migration: 20261128000003_profile_tables.sql
-- ==============================================================================

-- 1. Main Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL DEFAULT 'Naga Seshu Kumar',
  title VARCHAR(150) NOT NULL DEFAULT 'Future Full-Stack Software Engineer & AI/ML Enthusiast',
  tagline TEXT NOT NULL DEFAULT 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
  bio TEXT NOT NULL DEFAULT 'Computer Science and Machine Learning undergraduate at Vignan Lara Institute of Technology & Science (Batch of 2029, CGPA: 9.2).',
  avatar_url TEXT,
  email VARCHAR(255) NOT NULL DEFAULT 'nagaseshukumarbobbiti@gmail.com',
  phone VARCHAR(50),
  location VARCHAR(100) NOT NULL DEFAULT 'Andhra Pradesh, India',
  college VARCHAR(255) NOT NULL DEFAULT 'Vignan Lara Institute of Technology & Science',
  degree VARCHAR(255) NOT NULL DEFAULT 'B.Tech — CSM (Computer Science & Machine Learning)',
  cgpa NUMERIC(3,2) NOT NULL DEFAULT 9.20 CHECK (cgpa >= 0.00 AND cgpa <= 10.00),
  graduation_year INTEGER NOT NULL DEFAULT 2029 CHECK (graduation_year >= 2020),
  github_url TEXT NOT NULL DEFAULT 'https://github.com/bobbitinagaseshukumar',
  linkedin_url TEXT DEFAULT 'https://linkedin.com',
  resume_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_profiles
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 2. Profile Social Links Table
CREATE TABLE IF NOT EXISTS public.profile_social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL,
  url TEXT NOT NULL,
  icon_key VARCHAR(50) NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_social_links_profile_id ON public.profile_social_links(profile_id);

-- 3. Profile Contact Details Table
CREATE TABLE IF NOT EXISTS public.profile_contact_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  contact_type VARCHAR(50) NOT NULL,
  value TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Profile Statistics Table
CREATE TABLE IF NOT EXISTS public.profile_statistics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  metric_key VARCHAR(50) NOT NULL,
  metric_value VARCHAR(50) NOT NULL,
  metric_label VARCHAR(100) NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Profile Settings Table
CREATE TABLE IF NOT EXISTS public.profile_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  enable_hire_me_badge BOOLEAN NOT NULL DEFAULT true,
  enable_contact_form BOOLEAN NOT NULL DEFAULT true,
  default_theme VARCHAR(50) NOT NULL DEFAULT 'emerald',
  custom_css TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 07. ACHIEVEMENTS & CERTIFICATIONS TABLES
-- Migration: 20261128000007_achievements_certifications_tables.sql
-- ==============================================================================

-- 1. Certification Organizations Table
CREATE TABLE IF NOT EXISTS public.certification_organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL UNIQUE,
  website_url TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Certifications Table
CREATE TABLE IF NOT EXISTS public.certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.certification_organizations(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  credential_id VARCHAR(100),
  credential_url TEXT,
  issue_date DATE NOT NULL,
  expiration_date DATE,
  does_not_expire BOOLEAN NOT NULL DEFAULT true,
  description TEXT,
  status content_status NOT NULL DEFAULT 'published',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_certifications
BEFORE UPDATE ON public.certifications
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 3. Achievements Table
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(50) DEFAULT 'Academic',
  award_date DATE,
  description TEXT NOT NULL,
  issuer VARCHAR(150) NOT NULL DEFAULT 'Vignan Lara Institute of Technology & Science',
  credential_url TEXT,
  status content_status NOT NULL DEFAULT 'published',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_achievements
BEFORE UPDATE ON public.achievements
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 4. Achievement Media Table
CREATE TABLE IF NOT EXISTS public.achievement_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  media_url TEXT NOT NULL,
  media_type VARCHAR(50) DEFAULT 'image',
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- 04. EDUCATION & SKILLS TABLES
-- Migration: 20261128000004_education_skills_tables.sql
-- ==============================================================================

-- 1. Education Table
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  institution VARCHAR(255) NOT NULL DEFAULT 'Vignan Lara Institute of Technology & Science',
  degree VARCHAR(255) NOT NULL DEFAULT 'B.Tech',
  field_of_study VARCHAR(255) NOT NULL DEFAULT 'Computer Science and Machine Learning (CSM)',
  start_date DATE NOT NULL DEFAULT '2025-08-01',
  end_date DATE DEFAULT '2029-06-30',
  is_current BOOLEAN NOT NULL DEFAULT true,
  grade_score VARCHAR(50) NOT NULL DEFAULT 'CGPA: 9.2',
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_education
BEFORE UPDATE ON public.education
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE INDEX IF NOT EXISTS idx_education_display_order ON public.education(display_order);

-- 2. Education Achievements Table
CREATE TABLE IF NOT EXISTS public.education_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  education_id UUID NOT NULL REFERENCES public.education(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  date_awarded DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Education Documents Table
CREATE TABLE IF NOT EXISTS public.education_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  education_id UUID NOT NULL REFERENCES public.education(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50) NOT NULL DEFAULT 'pdf',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Skill Categories Table
CREATE TABLE IF NOT EXISTS public.skill_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skill_categories_display_order ON public.skill_categories(display_order);

-- 5. Skills Table
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.skill_categories(id) ON DELETE SET NULL,
  name VARCHAR(100) NOT NULL,
  icon_key VARCHAR(50) NOT NULL DEFAULT 'code',
  description TEXT,
  proficiency_level proficiency_level NOT NULL DEFAULT 'advanced',
  percentage INTEGER CHECK (percentage >= 0 AND percentage <= 100),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_skills
BEFORE UPDATE ON public.skills
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE INDEX IF NOT EXISTS idx_skills_category_id ON public.skills(category_id);
CREATE INDEX IF NOT EXISTS idx_skills_is_published ON public.skills(is_published);

-- 6. Skill Proficiency Table
CREATE TABLE IF NOT EXISTS public.skill_proficiency (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id UUID NOT NULL UNIQUE REFERENCES public.skills(id) ON DELETE CASCADE,
  years_of_experience NUMERIC(3,1) DEFAULT 1.0,
  self_rating INTEGER CHECK (self_rating >= 1 AND self_rating <= 5),
  verified_by_assessment BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Skill Related Projects (Junction Table)
CREATE TABLE IF NOT EXISTS public.skill_related_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  project_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_skill_project UNIQUE (skill_id, project_id)
);

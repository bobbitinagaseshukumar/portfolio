-- ==============================================================================
-- 15. SKILLS ENHANCEMENTS, CATEGORIES, PROFICIENCY & PROJECT RELATIONS
-- Migration: 20261128000015_skills_enhancements.sql
-- Description: Extends skill categories, proficiency management, technology icons,
--              project junction relationships, lifecycle states, and RLS policies.
-- ==============================================================================

-- 1. Extend skill_categories
ALTER TABLE public.skill_categories
  ADD COLUMN IF NOT EXISTS icon_key VARCHAR(50) DEFAULT 'code',
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT true;

-- 2. Extend skills
ALTER TABLE public.skills
  ADD COLUMN IF NOT EXISTS experience_duration VARCHAR(100),
  ADD COLUMN IF NOT EXISTS show_proficiency BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_draft BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS icon_url TEXT;

-- 3. Indexes for rapid querying
CREATE INDEX IF NOT EXISTS idx_skills_is_visible ON public.skills(is_visible);
CREATE INDEX IF NOT EXISTS idx_skills_is_draft ON public.skills(is_draft);
CREATE INDEX IF NOT EXISTS idx_skills_is_archived ON public.skills(is_archived);
CREATE INDEX IF NOT EXISTS idx_skill_categories_is_visible ON public.skill_categories(is_visible);

-- 4. Strict Row Level Security Policies
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_proficiency ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_related_projects ENABLE ROW LEVEL SECURITY;

-- Drop legacy broad read policies
DROP POLICY IF EXISTS "Public skills read" ON public.skills;
DROP POLICY IF EXISTS "Public skill categories read" ON public.skill_categories;
DROP POLICY IF EXISTS "Public skill related projects read" ON public.skill_related_projects;

-- Public read policies: only published, visible, non-archived skills
CREATE POLICY "Public skills read" ON public.skills
  FOR SELECT USING (is_published = true AND is_visible = true AND is_archived = false);

CREATE POLICY "Public skill categories read" ON public.skill_categories
  FOR SELECT USING (is_visible = true);

CREATE POLICY "Public skill related projects read" ON public.skill_related_projects
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.skills s 
      WHERE s.id = skill_related_projects.skill_id 
        AND s.is_published = true 
        AND s.is_visible = true 
        AND s.is_archived = false
    )
  );

-- Admin full access policies
DROP POLICY IF EXISTS "Admin full access skills" ON public.skills;
CREATE POLICY "Admin full access skills" ON public.skills
  FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Admin full access skill_categories" ON public.skill_categories;
CREATE POLICY "Admin full access skill_categories" ON public.skill_categories
  FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Admin full access skill_related_projects" ON public.skill_related_projects;
CREATE POLICY "Admin full access skill_related_projects" ON public.skill_related_projects
  FOR ALL TO authenticated USING (true);

-- 5. Seed Suggested Initial Categories & Confirmed Skills
INSERT INTO public.skill_categories (name, slug, description, icon_key, display_order)
VALUES 
  ('Programming Languages', 'programming-languages', 'Core compiled and interpreted programming languages.', 'code', 1),
  ('Frontend Development', 'frontend-development', 'User interface architectures, styling frameworks, and client rendering engines.', 'layers', 2),
  ('Backend Development', 'backend-development', 'Server-side runtimes, APIs, and microservice architectures.', 'terminal', 3),
  ('Databases', 'databases', 'Relational database systems, SQL schemas, and distributed data stores.', 'database', 4),
  ('Developer Tools', 'developer-tools', 'Version control systems, repositories, build tools, and terminal workflows.', 'git-branch', 5),
  ('Other Skills', 'other-skills', 'Foundational software engineering principles and collaborative practices.', 'wrench', 6)
ON CONFLICT (slug) DO NOTHING;

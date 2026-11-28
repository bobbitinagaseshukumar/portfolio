-- ==============================================================================
-- 14. EDUCATION ENHANCEMENTS AND RELATIONS
-- Migration: 20261128000014_education_enhancements.sql
-- Description: Extends education records with logos, grading systems, subjects,
--              achievements, documents, archiving, draft states, and RLS policies.
-- ==============================================================================

-- 1. Extend public.education table
ALTER TABLE public.education 
  ADD COLUMN IF NOT EXISTS institution_logo_url TEXT,
  ADD COLUMN IF NOT EXISTS education_level VARCHAR(50) DEFAULT 'undergraduate',
  ADD COLUMN IF NOT EXISTS grading_system VARCHAR(50) DEFAULT 'CGPA',
  ADD COLUMN IF NOT EXISTS location VARCHAR(255) DEFAULT 'Guntur, Andhra Pradesh, India',
  ADD COLUMN IF NOT EXISTS relevant_subjects TEXT[] DEFAULT ARRAY['Data Structures & Algorithms', 'Machine Learning Foundations', 'Database Management Systems', 'Full-Stack Software Engineering', 'Discrete Mathematics'],
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_draft BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT false;

-- 2. Extend public.education_achievements table
ALTER TABLE public.education_achievements
  ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'Academic Distinction',
  ADD COLUMN IF NOT EXISTS document_url TEXT,
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT true;

-- 3. Extend public.education_documents table
ALTER TABLE public.education_documents
  ADD COLUMN IF NOT EXISTS file_size BIGINT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_private BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100) DEFAULT 'application/pdf';

-- 4. Additional Indexes
CREATE INDEX IF NOT EXISTS idx_education_is_published ON public.education(is_published);
CREATE INDEX IF NOT EXISTS idx_education_is_visible ON public.education(is_visible);
CREATE INDEX IF NOT EXISTS idx_education_is_archived ON public.education(is_archived);
CREATE INDEX IF NOT EXISTS idx_education_achievements_education_id ON public.education_achievements(education_id);
CREATE INDEX IF NOT EXISTS idx_education_documents_education_id ON public.education_documents(education_id);

-- 5. Strict Row Level Security Policies
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_documents ENABLE ROW LEVEL SECURITY;

-- Drop legacy broad read policies
DROP POLICY IF EXISTS "Public education read" ON public.education;
DROP POLICY IF EXISTS "Allow public read access to education" ON public.education;

-- Public can only read published, visible, non-archived academic records
CREATE POLICY "Public education read" ON public.education 
  FOR SELECT USING (is_published = true AND is_visible = true AND is_archived = false);

-- Public can only read achievements for visible and published education records
DROP POLICY IF EXISTS "Public education achievements read" ON public.education_achievements;
CREATE POLICY "Public education achievements read" ON public.education_achievements
  FOR SELECT USING (
    is_visible = true AND 
    EXISTS (
      SELECT 1 FROM public.education e 
      WHERE e.id = education_achievements.education_id 
        AND e.is_published = true 
        AND e.is_visible = true 
        AND e.is_archived = false
    )
  );

-- Public can only read non-private documents associated with visible, published education
DROP POLICY IF EXISTS "Public education documents read" ON public.education_documents;
CREATE POLICY "Public education documents read" ON public.education_documents
  FOR SELECT USING (
    is_private = false AND 
    EXISTS (
      SELECT 1 FROM public.education e 
      WHERE e.id = education_documents.education_id 
        AND e.is_published = true 
        AND e.is_visible = true 
        AND e.is_archived = false
    )
  );

-- Admin full access policies
DROP POLICY IF EXISTS "Admin full access education" ON public.education;
DROP POLICY IF EXISTS "Admin education all" ON public.education;
CREATE POLICY "Admin full access education" ON public.education 
  FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Admin full access education_achievements" ON public.education_achievements;
CREATE POLICY "Admin full access education_achievements" ON public.education_achievements 
  FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Admin full access education_documents" ON public.education_documents;
CREATE POLICY "Admin full access education_documents" ON public.education_documents 
  FOR ALL TO authenticated USING (true);

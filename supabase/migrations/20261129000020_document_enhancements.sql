-- ==============================================================================
-- 20. DOCUMENT ENHANCEMENTS & CENTRALIZED FILE LIBRARY
-- Migration: 20261129000020_document_enhancements.sql
-- ==============================================================================

-- 1. Populate Standard Document Categories
INSERT INTO public.document_categories (name, slug, description)
VALUES 
  ('Academic Documents', 'academic-documents', 'Transcripts, grade sheets, university credentials, and coursework reports'),
  ('Certificates', 'certificates', 'Verified licenses, course completion, and technical certifications'),
  ('Achievements', 'achievements', 'Awards, hackathon acknowledgments, honors, and recognition letters'),
  ('Project Documentation', 'project-documentation', 'Software architecture specifications, project guides, and technical whitepapers'),
  ('Technical Documents', 'technical-documents', 'System design sheets, algorithm proofs, and engineering notes'),
  ('Resume-related Documents', 'resume-related', 'Curriculum vitae attachments, references, and dossiers'),
  ('Workshop Documents', 'workshops', 'Workshop training packets and seminar completion certificates'),
  ('Competition Documents', 'competitions', 'Coding contest submissions, rankings, and certificates'),
  ('Internship Documents', 'internships', 'Experience letters, offer documents, and evaluation certificates'),
  ('Training Documents', 'training', 'Specialized industrial bootcamps and workshop materials'),
  ('General Documents', 'general', 'General documents, letters, and miscellaneous records')
ON CONFLICT (slug) DO NOTHING;

-- 2. Enhance public.documents table
ALTER TABLE public.documents
  ADD COLUMN IF NOT EXISTS file_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS file_path TEXT,
  ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100) DEFAULT 'application/pdf',
  ADD COLUMN IF NOT EXISTS file_extension VARCHAR(20) DEFAULT 'pdf',
  ADD COLUMN IF NOT EXISTS category_name VARCHAR(100) DEFAULT 'General Documents',
  ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS display_order INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS download_count INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS related_section VARCHAR(50),
  ADD COLUMN IF NOT EXISTS related_project_id VARCHAR(100),
  ADD COLUMN IF NOT EXISTS related_education_id VARCHAR(100),
  ADD COLUMN IF NOT EXISTS related_experience_id VARCHAR(100),
  ADD COLUMN IF NOT EXISTS related_achievement_id VARCHAR(100),
  ADD COLUMN IF NOT EXISTS related_certification_id VARCHAR(100),
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- 3. Indexes for high-speed queries and relationships
CREATE INDEX IF NOT EXISTS idx_documents_category_name ON public.documents(category_name);
CREATE INDEX IF NOT EXISTS idx_documents_display_order ON public.documents(display_order ASC);
CREATE INDEX IF NOT EXISTS idx_documents_is_featured ON public.documents(is_featured);
CREATE INDEX IF NOT EXISTS idx_documents_related_project ON public.documents(related_project_id);
CREATE INDEX IF NOT EXISTS idx_documents_related_education ON public.documents(related_education_id);
CREATE INDEX IF NOT EXISTS idx_documents_related_experience ON public.documents(related_experience_id);
CREATE INDEX IF NOT EXISTS idx_documents_related_cert ON public.documents(related_certification_id);
CREATE INDEX IF NOT EXISTS idx_documents_related_achievement ON public.documents(related_achievement_id);

-- 4. Row Level Security Policies
-- Enable RLS
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- Drop previous policies to ensure clean state
DROP POLICY IF EXISTS "Public documents read" ON public.documents;
DROP POLICY IF EXISTS "Admin full access documents" ON public.documents;

-- Public can read only published and public documents
CREATE POLICY "Public documents read" ON public.documents
FOR SELECT USING (
  status = 'published' AND visibility = 'public'
);

-- Admin has full read/write access
CREATE POLICY "Admin full access documents" ON public.documents
FOR ALL TO authenticated
USING (true)
WITH CHECK (true);

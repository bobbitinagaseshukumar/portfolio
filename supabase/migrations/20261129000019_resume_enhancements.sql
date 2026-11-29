-- ==============================================================================
-- 19. RESUME ENHANCEMENTS & MULTI-VERSION MANAGEMENT
-- Migration: 20261129000019_resume_enhancements.sql
-- ==============================================================================

-- 1. Enhance public.resume_versions table
ALTER TABLE public.resume_versions
  ADD COLUMN IF NOT EXISTS title VARCHAR(200),
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'Full-Stack Developer',
  ADD COLUMN IF NOT EXISTS file_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS file_path TEXT,
  ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100) DEFAULT 'application/pdf',
  ADD COLUMN IF NOT EXISTS version_label VARCHAR(100),
  ADD COLUMN IF NOT EXISTS version_number VARCHAR(50),
  ADD COLUMN IF NOT EXISTS is_default BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_draft BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS status VARCHAR(50) NOT NULL DEFAULT 'published',
  ADD COLUMN IF NOT EXISTS display_order INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS download_count INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Synchronize existing is_active column with is_default if null or unpopulated
UPDATE public.resume_versions
SET 
  title = COALESCE(title, version_name, 'Official Technical Resume'),
  is_default = COALESCE(is_active, false),
  version_label = COALESCE(version_label, version_name, 'v2.1')
WHERE title IS NULL;

-- 2. Indexes for performance and sorting
CREATE INDEX IF NOT EXISTS idx_resumes_is_default ON public.resume_versions(is_default);
CREATE INDEX IF NOT EXISTS idx_resumes_status ON public.resume_versions(status);
CREATE INDEX IF NOT EXISTS idx_resumes_category ON public.resume_versions(category);
CREATE INDEX IF NOT EXISTS idx_resumes_display_order ON public.resume_versions(display_order ASC);
CREATE INDEX IF NOT EXISTS idx_resumes_is_visible ON public.resume_versions(is_visible);

-- 3. Trigger for updated_at timestamp
DROP TRIGGER IF EXISTS set_timestamp_resume_versions ON public.resume_versions;
CREATE TRIGGER set_timestamp_resume_versions
BEFORE UPDATE ON public.resume_versions
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 4. Function & Trigger to enforce atomic single default resume
CREATE OR REPLACE FUNCTION public.handle_single_default_resume()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_default = true THEN
    UPDATE public.resume_versions
    SET is_default = false, is_active = false
    WHERE id != NEW.id;
    NEW.is_active := true;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_single_default_resume ON public.resume_versions;
CREATE TRIGGER trigger_single_default_resume
BEFORE INSERT OR UPDATE OF is_default ON public.resume_versions
FOR EACH ROW
WHEN (NEW.is_default = true)
EXECUTE FUNCTION public.handle_single_default_resume();

-- 5. Resume Download Tracking Table
CREATE TABLE IF NOT EXISTS public.resume_download_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_id UUID NOT NULL REFERENCES public.resume_versions(id) ON DELETE CASCADE,
  visitor_ip INET,
  user_agent TEXT,
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resume_download_logs_resume ON public.resume_download_logs(resume_id);
CREATE INDEX IF NOT EXISTS idx_resume_download_logs_date ON public.resume_download_logs(downloaded_at DESC);

-- Enable RLS on download logs
ALTER TABLE public.resume_download_logs ENABLE ROW LEVEL SECURITY;

-- 6. Row Level Security Policies
-- Drop previous basic policy if exists
DROP POLICY IF EXISTS "Public resume read" ON public.resume_versions;

-- Public can view published, visible, non-archived resumes
CREATE POLICY "Public resume read" ON public.resume_versions
FOR SELECT USING (
  status = 'published' AND is_visible = true AND is_archived = false AND is_draft = false
);

-- Admin has full access to resume versions
DROP POLICY IF EXISTS "Admin full access resumes" ON public.resume_versions;
CREATE POLICY "Admin full access resumes" ON public.resume_versions
FOR ALL TO authenticated
USING (true)
WITH CHECK (true);

-- Admin can view download logs
DROP POLICY IF EXISTS "Admin view download logs" ON public.resume_download_logs;
CREATE POLICY "Admin view download logs" ON public.resume_download_logs
FOR SELECT TO authenticated
USING (true);

-- Anyone can insert a download log (for tracking public downloads)
DROP POLICY IF EXISTS "Public record download log" ON public.resume_download_logs;
CREATE POLICY "Public record download log" ON public.resume_download_logs
FOR INSERT
WITH CHECK (true);

-- 7. Ensure Storage bucket for portfolio documents & resumes exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('portfolio-documents', 'portfolio-documents', true)
ON CONFLICT (id) DO NOTHING;

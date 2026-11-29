-- ==============================================================================
-- MODULE 22: ADMIN FILE & DOCUMENT MANAGEMENT SYSTEM ENHANCEMENTS
-- Migration: 20261129000022_file_management_enhancements.sql
-- Description: Adds file versioning, dimension metadata, page counts, original file
-- backup for crop operations, and archival flags to public.documents.
-- ==============================================================================

DO $$
BEGIN
  -- 1. Add file_versions for version history tracking and rollbacks
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'file_versions') THEN
    ALTER TABLE public.documents ADD COLUMN file_versions JSONB DEFAULT '[]'::JSONB;
  END IF;

  -- 2. Add dimensions for image resolution tracking (width, height)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'dimensions') THEN
    ALTER TABLE public.documents ADD COLUMN dimensions JSONB;
  END IF;

  -- 3. Add page_count for PDF documents
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'page_count') THEN
    ALTER TABLE public.documents ADD COLUMN page_count INTEGER;
  END IF;

  -- 4. Add original_file_url for restoring uncropped original assets
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'original_file_url') THEN
    ALTER TABLE public.documents ADD COLUMN original_file_url TEXT;
  END IF;

  -- 5. Add is_archived flag for soft archival and quick filtering
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'is_archived') THEN
    ALTER TABLE public.documents ADD COLUMN is_archived BOOLEAN NOT NULL DEFAULT false;
  END IF;
END $$;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_documents_is_archived ON public.documents(is_archived);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_at ON public.documents(uploaded_at DESC);

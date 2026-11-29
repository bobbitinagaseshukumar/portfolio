-- ==============================================================================
-- MODULE 23: ADMIN CONTENT VALIDATION, PREVIEW, DRAFTS & PUBLISHING WORKFLOW
-- Migration: 20261129000023_publishing_workflow.sql
-- Description: Establishes draft staging tables, scheduled publishing queues,
-- maintenance access rules, and indexes for safe release workflows.
-- ==============================================================================

-- 1. Content Drafts Staging Table
CREATE TABLE IF NOT EXISTS public.content_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(100) NOT NULL,
  title VARCHAR(200) NOT NULL DEFAULT 'Untitled Draft',
  draft_data JSONB NOT NULL DEFAULT '{}'::JSONB,
  published_snapshot JSONB,
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'approved', 'published', 'scheduled', 'archived')),
  validation_status VARCHAR(20) NOT NULL DEFAULT 'valid' CHECK (validation_status IN ('valid', 'has_warnings', 'has_errors')),
  validation_errors JSONB DEFAULT '[]'::JSONB,
  is_autosaved BOOLEAN NOT NULL DEFAULT false,
  change_summary TEXT,
  last_saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(entity_type, entity_id)
);

CREATE INDEX IF NOT EXISTS idx_content_drafts_entity ON public.content_drafts(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_content_drafts_status ON public.content_drafts(status);
CREATE INDEX IF NOT EXISTS idx_content_drafts_updated ON public.content_drafts(updated_at DESC);

-- 2. Scheduled Publications Queue
CREATE TABLE IF NOT EXISTS public.scheduled_publications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(100),
  title VARCHAR(200) NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'published', 'cancelled', 'failed')),
  error_message TEXT,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scheduled_pub_time ON public.scheduled_publications(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_scheduled_pub_status ON public.scheduled_publications(status);

-- 3. Maintenance Configuration on site_general_settings
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_general_settings' AND column_name = 'maintenance_allowed_ips') THEN
    ALTER TABLE public.site_general_settings ADD COLUMN maintenance_allowed_ips TEXT[] DEFAULT ARRAY[]::TEXT[];
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'site_general_settings' AND column_name = 'maintenance_bypass_routes') THEN
    ALTER TABLE public.site_general_settings ADD COLUMN maintenance_bypass_routes TEXT[] DEFAULT ARRAY['/admin', '/api/v1/auth', '/api/v1/health']::TEXT[];
  END IF;
END $$;

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.content_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheduled_publications ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin full access content drafts' AND tablename = 'content_drafts') THEN
    CREATE POLICY "Admin full access content drafts" ON public.content_drafts FOR ALL TO authenticated USING (true) WITH CHECK (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin full access scheduled publications' AND tablename = 'scheduled_publications') THEN
    CREATE POLICY "Admin full access scheduled publications" ON public.scheduled_publications FOR ALL TO authenticated USING (true) WITH CHECK (true);
  END IF;
END $$;

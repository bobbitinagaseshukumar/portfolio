-- 20261129000017_experience_enhancements.sql
-- Prompt 11: Complete Experience Management Enhancements

-- 1. Enhance experiences table with all required portfolio metadata
ALTER TABLE public.experiences
    ADD COLUMN IF NOT EXISTS slug VARCHAR(150),
    ADD COLUMN IF NOT EXISTS organization_logo_url TEXT,
    ADD COLUMN IF NOT EXISTS organization_website_url TEXT,
    ADD COLUMN IF NOT EXISTS organization_description TEXT,
    ADD COLUMN IF NOT EXISTS category VARCHAR(100) NOT NULL DEFAULT 'Professional',
    ADD COLUMN IF NOT EXISTS experience_type VARCHAR(100) NOT NULL DEFAULT 'Full-time',
    ADD COLUMN IF NOT EXISTS responsibilities TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS achievements TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS related_skills TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS related_projects TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS is_draft BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- 2. Create index on slug, display_order, and status for fast lookups
CREATE INDEX IF NOT EXISTS idx_experiences_slug ON public.experiences(slug);
CREATE INDEX IF NOT EXISTS idx_experiences_display_order ON public.experiences(display_order);
CREATE INDEX IF NOT EXISTS idx_experiences_visibility ON public.experiences(status, is_visible, is_archived);

-- 20261129000018_certifications_enhancements.sql
-- Prompt 13: Complete Certifications Management Enhancements

-- 1. Enhance certifications table with required fields
ALTER TABLE public.certifications
    ADD COLUMN IF NOT EXISTS issuer_name VARCHAR(150),
    ADD COLUMN IF NOT EXISTS issuer_logo_url TEXT,
    ADD COLUMN IF NOT EXISTS category VARCHAR(100) NOT NULL DEFAULT 'Software Engineering',
    ADD COLUMN IF NOT EXISTS certificate_image_url TEXT,
    ADD COLUMN IF NOT EXISTS certificate_pdf_url TEXT,
    ADD COLUMN IF NOT EXISTS related_skills TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS related_projects TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS related_education TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS related_experience TEXT[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS is_draft BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- 2. Create index on status, category, is_featured, and display_order
CREATE INDEX IF NOT EXISTS idx_certifications_display_order ON public.certifications(display_order);
CREATE INDEX IF NOT EXISTS idx_certifications_category ON public.certifications(category);
CREATE INDEX IF NOT EXISTS idx_certifications_status ON public.certifications(status, is_visible, is_archived);

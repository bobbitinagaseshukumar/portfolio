-- Migration: 20261129000025_quality_control.sql
-- Description: Website Quality Control, Responsive Testing, Accessibility, Typography & Design Consistency

-- 1. Quality Inspections Runs Table
CREATE TABLE IF NOT EXISTS public.quality_inspections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status VARCHAR(32) NOT NULL DEFAULT 'completed', -- running, completed, failed
  overall_score INT NOT NULL DEFAULT 100, -- 0 to 100 score
  accessibility_score INT DEFAULT 100,
  responsive_score INT DEFAULT 100,
  typography_score INT DEFAULT 100,
  media_score INT DEFAULT 100,
  links_score INT DEFAULT 100,
  performance_score INT DEFAULT 100,
  total_checks INT DEFAULT 0,
  passed_checks INT DEFAULT 0,
  issue_count INT DEFAULT 0,
  critical_count INT DEFAULT 0,
  warning_count INT DEFAULT 0,
  info_count INT DEFAULT 0,
  summary JSONB DEFAULT '{}'::jsonb,
  inspected_pages TEXT[] DEFAULT ARRAY['/', '/projects', '/admin']::TEXT[],
  inspected_sections TEXT[] DEFAULT ARRAY['hero', 'about', 'skills', 'projects', 'experience', 'education', 'certifications', 'resume', 'contact']::TEXT[],
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quality_insp_created ON public.quality_inspections(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quality_insp_status ON public.quality_inspections(status);

-- 2. Quality Issues Table
CREATE TABLE IF NOT EXISTS public.quality_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inspection_id UUID REFERENCES public.quality_inspections(id) ON DELETE CASCADE,
  category VARCHAR(64) NOT NULL, -- ACCESSIBILITY, RESPONSIVE, TYPOGRAPHY, MEDIA, LINKS, DESIGN_CONSISTENCY, PERFORMANCE
  severity VARCHAR(32) NOT NULL, -- critical, warning, info
  rule_id VARCHAR(128) NOT NULL, -- e.g., WCAG_1_1_1_IMAGE_ALT, RESPONSIVE_OVERFLOW_X, LINK_BROKEN_HREF
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  affected_page VARCHAR(255) NOT NULL DEFAULT '/',
  affected_section VARCHAR(128) DEFAULT NULL,
  element_selector VARCHAR(255) DEFAULT NULL,
  suggested_fix TEXT DEFAULT NULL,
  can_auto_fix BOOLEAN DEFAULT false,
  auto_fix_payload JSONB DEFAULT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'unresolved', -- unresolved, in_progress, resolved, ignored
  resolved_at TIMESTAMPTZ DEFAULT NULL,
  resolved_by VARCHAR(255) DEFAULT NULL,
  resolution_notes TEXT DEFAULT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quality_issues_insp ON public.quality_issues(inspection_id);
CREATE INDEX IF NOT EXISTS idx_quality_issues_cat ON public.quality_issues(category);
CREATE INDEX IF NOT EXISTS idx_quality_issues_sev ON public.quality_issues(severity);
CREATE INDEX IF NOT EXISTS idx_quality_issues_status ON public.quality_issues(status);
CREATE INDEX IF NOT EXISTS idx_quality_issues_page ON public.quality_issues(affected_page);

-- 3. Quality Control Settings
CREATE TABLE IF NOT EXISTS public.quality_settings (
  id VARCHAR(64) PRIMARY KEY DEFAULT 'primary_settings',
  auto_scan_on_publish BOOLEAN DEFAULT true,
  min_acceptable_score INT DEFAULT 85,
  enforce_wcag_22_aa BOOLEAN DEFAULT true,
  check_external_links BOOLEAN DEFAULT true,
  check_responsive_viewports BOOLEAN DEFAULT true,
  test_viewports INT[] DEFAULT ARRAY[375, 414, 768, 1024, 1280, 1440, 1920]::INT[],
  ignored_rules TEXT[] DEFAULT ARRAY[]::TEXT[],
  excluded_pages TEXT[] DEFAULT ARRAY[]::TEXT[],
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.quality_settings (
  id, auto_scan_on_publish, min_acceptable_score, enforce_wcag_22_aa,
  check_external_links, check_responsive_viewports, test_viewports,
  ignored_rules, excluded_pages
) VALUES (
  'primary_settings', true, 85, true,
  true, true, ARRAY[375, 414, 768, 1024, 1280, 1440, 1920],
  ARRAY[]::TEXT[], ARRAY[]::TEXT[]
) ON CONFLICT (id) DO NOTHING;

-- 4. Enable RLS
ALTER TABLE public.quality_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quality_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quality_settings ENABLE ROW LEVEL SECURITY;

-- 5. Policies
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin access quality inspections' AND tablename = 'quality_inspections') THEN
    CREATE POLICY "Admin access quality inspections" ON public.quality_inspections FOR ALL USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin access quality issues' AND tablename = 'quality_issues') THEN
    CREATE POLICY "Admin access quality issues" ON public.quality_issues FOR ALL USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admin access quality settings' AND tablename = 'quality_settings') THEN
    CREATE POLICY "Admin access quality settings" ON public.quality_settings FOR ALL USING (true);
  END IF;
END $$;

import { Pool } from 'pg';

/**
 * Ensures normalized Neon PostgreSQL schemas exist for:
 * - Advanced Projects (videos, documents, ideas, multi-placement visibility)
 * - Complete Education (semesters, subject marks, marksheets metadata, media gallery)
 * - Certificates enhancements (original crop image, PDF version history, display settings)
 * - Homepage Element Visibility persistence
 * - Traffic & Events SQL performance indexes + daily aggregates table
 */
export async function ensureAdvancedModulesSchema(pool: Pool): Promise<void> {
  await pool.query(`
    -- =====================================================================
    -- 1. PROJECTS EXTENSIONS (Multi-Media, Videos, Docs, Ideas & Placement)
    -- =====================================================================
    ALTER TABLE IF EXISTS public.projects
      ADD COLUMN IF NOT EXISTS category VARCHAR(120),
      ADD COLUMN IF NOT EXISTS technologies JSONB NOT NULL DEFAULT '[]'::JSONB,
      ADD COLUMN IF NOT EXISTS features JSONB NOT NULL DEFAULT '[]'::JSONB,
      ADD COLUMN IF NOT EXISTS show_on_homepage BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS show_on_projects_page BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS display_settings JSONB NOT NULL DEFAULT '{"showThumbnail":true,"showGallery":true,"showVideos":true,"showDocuments":true,"showTechStack":true,"showStatusBadge":true,"showLinks":true,"showCaseStudy":true}'::JSONB;

    ALTER TABLE IF EXISTS public.project_images
      ADD COLUMN IF NOT EXISTS original_image_url TEXT;

    CREATE TABLE IF NOT EXISTS public.project_videos (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      video_url TEXT NOT NULL,
      thumbnail_url TEXT,
      source_type VARCHAR(40) NOT NULL DEFAULT 'custom_url',
      duration_label VARCHAR(40),
      description TEXT,
      is_featured BOOLEAN NOT NULL DEFAULT false,
      is_visible BOOLEAN NOT NULL DEFAULT true,
      display_order INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_project_videos_project ON public.project_videos(project_id, display_order);

    CREATE TABLE IF NOT EXISTS public.project_documents (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
      title VARCHAR(255) NOT NULL,
      file_url TEXT NOT NULL,
      file_type VARCHAR(40) NOT NULL DEFAULT 'pdf',
      mime_type VARCHAR(120) DEFAULT 'application/pdf',
      file_size BIGINT DEFAULT 0,
      description TEXT,
      is_private BOOLEAN NOT NULL DEFAULT false,
      is_visible BOOLEAN NOT NULL DEFAULT true,
      display_order INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_project_documents_project ON public.project_documents(project_id, display_order);

    CREATE TABLE IF NOT EXISTS public.project_ideas (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
      title VARCHAR(255) NOT NULL,
      problem_statement TEXT,
      proposed_solution TEXT,
      objective TEXT,
      target_users TEXT,
      core_features JSONB NOT NULL DEFAULT '[]'::JSONB,
      proposed_technologies JSONB NOT NULL DEFAULT '[]'::JSONB,
      architecture_notes TEXT,
      roadmap TEXT,
      challenges TEXT,
      future_improvements TEXT,
      research_references JSONB NOT NULL DEFAULT '[]'::JSONB,
      supporting_media JSONB NOT NULL DEFAULT '[]'::JSONB,
      status VARCHAR(40) NOT NULL DEFAULT 'idea',
      is_private BOOLEAN NOT NULL DEFAULT true,
      display_order INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_project_ideas_status ON public.project_ideas(status, display_order);
    CREATE INDEX IF NOT EXISTS idx_project_ideas_project ON public.project_ideas(project_id);

    -- =====================================================================
    -- 2. EDUCATION, SEMESTERS, SUBJECT MARKS, MARKSHEETS & GALLERY
    -- =====================================================================
    ALTER TABLE IF EXISTS public.education
      ADD COLUMN IF NOT EXISTS show_on_homepage BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS show_on_about BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS display_settings JSONB NOT NULL DEFAULT '{"showSection":true,"showInstitution":true,"showCgpa":true,"showSemesterMarks":true,"showSubjectMarks":true,"showMarksheets":false,"showCertificates":true,"showImages":true,"showTimeline":true}'::JSONB;

    ALTER TABLE IF EXISTS public.education_documents
      ADD COLUMN IF NOT EXISTS semester_id UUID,
      ADD COLUMN IF NOT EXISTS exam_type VARCHAR(60) DEFAULT 'Regular',
      ADD COLUMN IF NOT EXISTS academic_year VARCHAR(40),
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS original_image_url TEXT,
      ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS versions JSONB NOT NULL DEFAULT '[]'::JSONB;

    ALTER TABLE IF EXISTS public.education_documents
      ALTER COLUMN is_private SET DEFAULT true;

    CREATE TABLE IF NOT EXISTS public.academic_semesters (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      education_id UUID NOT NULL REFERENCES public.education(id) ON DELETE CASCADE,
      semester_number INTEGER NOT NULL DEFAULT 1,
      title VARCHAR(160) NOT NULL,
      academic_year VARCHAR(40),
      exam_type VARCHAR(60) NOT NULL DEFAULT 'Regular',
      total_subjects INTEGER NOT NULL DEFAULT 0,
      maximum_marks NUMERIC(10,2) NOT NULL DEFAULT 0,
      obtained_marks NUMERIC(10,2) NOT NULL DEFAULT 0,
      percentage NUMERIC(6,2) NOT NULL DEFAULT 0,
      gpa_sgpa NUMERIC(5,2) NOT NULL DEFAULT 0,
      result_status VARCHAR(40) NOT NULL DEFAULT 'Pass',
      exam_date VARCHAR(40),
      notes TEXT,
      is_visible BOOLEAN NOT NULL DEFAULT true,
      display_order INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_academic_semesters_edu ON public.academic_semesters(education_id, display_order);

    CREATE TABLE IF NOT EXISTS public.semester_subjects (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      semester_id UUID NOT NULL REFERENCES public.academic_semesters(id) ON DELETE CASCADE,
      education_id UUID NOT NULL REFERENCES public.education(id) ON DELETE CASCADE,
      subject_name VARCHAR(200) NOT NULL,
      subject_code VARCHAR(60),
      internal_marks NUMERIC(8,2) NOT NULL DEFAULT 0,
      external_marks NUMERIC(8,2) NOT NULL DEFAULT 0,
      max_marks NUMERIC(8,2) NOT NULL DEFAULT 100,
      obtained_marks NUMERIC(8,2) NOT NULL DEFAULT 0,
      credits NUMERIC(4,1) DEFAULT 0,
      grade VARCHAR(20),
      status VARCHAR(30) NOT NULL DEFAULT 'Pass',
      display_order INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_semester_subjects_sem ON public.semester_subjects(semester_id, display_order);

    CREATE TABLE IF NOT EXISTS public.education_media (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      education_id UUID NOT NULL REFERENCES public.education(id) ON DELETE CASCADE,
      title VARCHAR(200),
      caption TEXT,
      image_url TEXT NOT NULL,
      original_image_url TEXT,
      is_visible BOOLEAN NOT NULL DEFAULT true,
      display_order INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_education_media_edu ON public.education_media(education_id, display_order);

    -- =====================================================================
    -- 3. CERTIFICATES ENHANCEMENTS
    -- =====================================================================
    ALTER TABLE IF EXISTS public.certifications
      ADD COLUMN IF NOT EXISTS original_image_url TEXT,
      ADD COLUMN IF NOT EXISTS pdf_versions JSONB NOT NULL DEFAULT '[]'::JSONB,
      ADD COLUMN IF NOT EXISTS show_on_homepage BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS show_in_section BOOLEAN NOT NULL DEFAULT true,
      ADD COLUMN IF NOT EXISTS display_settings JSONB NOT NULL DEFAULT '{"showOnHomepage":true,"showInSection":true,"showImage":true,"showPdf":true,"showVerification":true,"showDate":true,"showIssuer":true}'::JSONB;

    -- =====================================================================
    -- 4. HOMEPAGE ELEMENT VISIBILITY STORE
    -- =====================================================================
    CREATE TABLE IF NOT EXISTS public.section_element_visibility (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      section_key VARCHAR(80) NOT NULL,
      element_key VARCHAR(120) NOT NULL,
      element_label VARCHAR(160) NOT NULL,
      element_type VARCHAR(60) NOT NULL DEFAULT 'element',
      draft_visible BOOLEAN NOT NULL DEFAULT true,
      published_visible BOOLEAN NOT NULL DEFAULT true,
      display_order INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(section_key, element_key)
    );
    CREATE INDEX IF NOT EXISTS idx_section_element_vis_sec ON public.section_element_visibility(section_key, display_order);

    -- =====================================================================
    -- 5. TRAFFIC & EVENTS INDEXES + DAILY AGGREGATES (FAST NEON SQL)
    -- =====================================================================
    CREATE TABLE IF NOT EXISTS public.analytics_events (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      session_id VARCHAR(120) NOT NULL,
      visitor_id VARCHAR(120) NOT NULL,
      event_type VARCHAR(80) NOT NULL,
      entity_type VARCHAR(80),
      entity_id VARCHAR(160),
      entity_title VARCHAR(255),
      path VARCHAR(512) NOT NULL,
      referrer VARCHAR(1024),
      traffic_source VARCHAR(40) DEFAULT 'direct',
      device_type VARCHAR(40) DEFAULT 'desktop',
      browser VARCHAR(60) DEFAULT 'Other',
      os VARCHAR(60) DEFAULT 'Other',
      duration_seconds INTEGER DEFAULT 0,
      metadata JSONB DEFAULT '{}'::JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS public.analytics_settings (
      id VARCHAR(64) PRIMARY KEY,
      is_enabled BOOLEAN DEFAULT true,
      anonymize_ip BOOLEAN DEFAULT true,
      exclude_admin_traffic BOOLEAN DEFAULT true,
      retention_days INTEGER DEFAULT 90,
      excluded_routes TEXT[] DEFAULT ARRAY['/admin/*'],
      excluded_events TEXT[] DEFAULT ARRAY[]::TEXT[],
      alert_repeated_api_failures_threshold INTEGER DEFAULT 5,
      alert_slow_api_threshold_ms INTEGER DEFAULT 2000,
      alert_high_error_frequency_threshold INTEGER DEFAULT 10,
      alert_failed_publishing_threshold INTEGER DEFAULT 3,
      alert_storage_upload_threshold INTEGER DEFAULT 5,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );

    INSERT INTO public.analytics_settings (id)
    SELECT 'primary_settings'
    WHERE NOT EXISTS (SELECT 1 FROM public.analytics_settings WHERE id = 'primary_settings');

    CREATE TABLE IF NOT EXISTS public.analytics_daily_aggregates (
      bucket_date DATE NOT NULL,
      event_type VARCHAR(80) NOT NULL,
      device_type VARCHAR(40) NOT NULL DEFAULT 'all',
      traffic_source VARCHAR(40) NOT NULL DEFAULT 'all',
      total_events INTEGER NOT NULL DEFAULT 0,
      unique_visitors INTEGER NOT NULL DEFAULT 0,
      total_sessions INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY(bucket_date, event_type, device_type, traffic_source)
    );

    CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON public.analytics_events(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_analytics_events_event_type_created ON public.analytics_events(event_type, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_analytics_events_device_created ON public.analytics_events(device_type, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_analytics_events_source_created ON public.analytics_events(traffic_source, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_analytics_events_visitor_created ON public.analytics_events(visitor_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_analytics_events_session_created ON public.analytics_events(session_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_performance_metrics_created ON public.performance_metrics(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_system_errors_status_updated ON public.system_errors(status, updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_monitoring_alerts_created ON public.monitoring_alerts(created_at DESC);
  `);
}

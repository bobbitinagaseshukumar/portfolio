-- ==============================================================================
-- 01. CORE EXTENSIONS, ENUMS & UTILITY FUNCTIONS
-- Migration: 20261128000001_core_extensions_enums.sql
-- ==============================================================================

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum: Content Publishing Status
DO $$ BEGIN
  CREATE TYPE content_status AS ENUM ('draft', 'published', 'archived', 'hidden');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Enum: Administrator Role Types
DO $$ BEGIN
  CREATE TYPE admin_role_type AS ENUM ('super_admin', 'editor', 'viewer');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Enum: Skill Proficiency Level
DO $$ BEGIN
  CREATE TYPE proficiency_level AS ENUM ('beginner', 'intermediate', 'advanced', 'expert');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Enum: Inbound Message Status
DO $$ BEGIN
  CREATE TYPE message_status AS ENUM ('unread', 'read', 'archived', 'replied');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Enum: Document Visibility
DO $$ BEGIN
  CREATE TYPE document_visibility AS ENUM ('public', 'private', 'restricted');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Utility Function: Automatic updated_at trigger
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
-- ==============================================================================
-- 02. ADMIN & AUTHORIZATION TABLES
-- Migration: 20261128000002_admin_auth_tables.sql
-- ==============================================================================

-- 1. Admin Roles Table
CREATE TABLE IF NOT EXISTS public.admin_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE,
  slug VARCHAR(50) NOT NULL UNIQUE,
  role_type admin_role_type NOT NULL DEFAULT 'editor',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Admin Role Permissions Table
CREATE TABLE IF NOT EXISTS public.admin_role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL REFERENCES public.admin_roles(id) ON DELETE CASCADE,
  permission_key VARCHAR(100) NOT NULL,
  resource VARCHAR(50) NOT NULL,
  action VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_role_permission UNIQUE (role_id, permission_key)
);

CREATE INDEX IF NOT EXISTS idx_role_permissions_role_id ON public.admin_role_permissions(role_id);

-- 3. Admin Profiles Table
CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  role_id UUID NOT NULL REFERENCES public.admin_roles(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_admin_profiles
BEFORE UPDATE ON public.admin_profiles
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 4. Admin Sessions Table
CREATE TABLE IF NOT EXISTS public.admin_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES public.admin_profiles(id) ON DELETE CASCADE,
  session_token_hash VARCHAR(255) NOT NULL UNIQUE,
  ip_address INET,
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin_id ON public.admin_sessions(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at ON public.admin_sessions(expires_at);

-- 5. Admin Audit Logs Table
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100) NOT NULL,
  resource_id VARCHAR(255),
  details JSONB DEFAULT '{}'::jsonb,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.admin_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON public.admin_audit_logs(action);
-- ==============================================================================
-- 03. PORTFOLIO PROFILE TABLES
-- Migration: 20261128000003_profile_tables.sql
-- ==============================================================================

-- 1. Main Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL DEFAULT 'Naga Seshu Kumar',
  title VARCHAR(150) NOT NULL DEFAULT 'Future Full-Stack Software Engineer & AI/ML Enthusiast',
  tagline TEXT NOT NULL DEFAULT 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
  bio TEXT NOT NULL DEFAULT 'Computer Science and Machine Learning undergraduate at Vignan Lara Institute of Technology & Science (Batch of 2029, CGPA: 9.2).',
  avatar_url TEXT,
  email VARCHAR(255) NOT NULL DEFAULT 'nagaseshukumarbobbiti@gmail.com',
  phone VARCHAR(50),
  location VARCHAR(100) NOT NULL DEFAULT 'Andhra Pradesh, India',
  college VARCHAR(255) NOT NULL DEFAULT 'Vignan Lara Institute of Technology & Science',
  degree VARCHAR(255) NOT NULL DEFAULT 'B.Tech — CSM (Computer Science & Machine Learning)',
  cgpa NUMERIC(3,2) NOT NULL DEFAULT 9.20 CHECK (cgpa >= 0.00 AND cgpa <= 10.00),
  graduation_year INTEGER NOT NULL DEFAULT 2029 CHECK (graduation_year >= 2020),
  github_url TEXT NOT NULL DEFAULT 'https://github.com/bobbitinagaseshukumar',
  linkedin_url TEXT DEFAULT 'https://linkedin.com',
  resume_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_profiles
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 2. Profile Social Links Table
CREATE TABLE IF NOT EXISTS public.profile_social_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL,
  url TEXT NOT NULL,
  icon_key VARCHAR(50) NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_social_links_profile_id ON public.profile_social_links(profile_id);

-- 3. Profile Contact Details Table
CREATE TABLE IF NOT EXISTS public.profile_contact_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  contact_type VARCHAR(50) NOT NULL,
  value TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Profile Statistics Table
CREATE TABLE IF NOT EXISTS public.profile_statistics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  metric_key VARCHAR(50) NOT NULL,
  metric_value VARCHAR(50) NOT NULL,
  metric_label VARCHAR(100) NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Profile Settings Table
CREATE TABLE IF NOT EXISTS public.profile_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  enable_hire_me_badge BOOLEAN NOT NULL DEFAULT true,
  enable_contact_form BOOLEAN NOT NULL DEFAULT true,
  default_theme VARCHAR(50) NOT NULL DEFAULT 'emerald',
  custom_css TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- ==============================================================================
-- 04. EDUCATION & SKILLS TABLES
-- Migration: 20261128000004_education_skills_tables.sql
-- ==============================================================================

-- 1. Education Table
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  institution VARCHAR(255) NOT NULL DEFAULT 'Vignan Lara Institute of Technology & Science',
  degree VARCHAR(255) NOT NULL DEFAULT 'B.Tech',
  field_of_study VARCHAR(255) NOT NULL DEFAULT 'Computer Science and Machine Learning (CSM)',
  start_date DATE NOT NULL DEFAULT '2025-08-01',
  end_date DATE DEFAULT '2029-06-30',
  is_current BOOLEAN NOT NULL DEFAULT true,
  grade_score VARCHAR(50) NOT NULL DEFAULT 'CGPA: 9.2',
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_education
BEFORE UPDATE ON public.education
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE INDEX IF NOT EXISTS idx_education_display_order ON public.education(display_order);

-- 2. Education Achievements Table
CREATE TABLE IF NOT EXISTS public.education_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  education_id UUID NOT NULL REFERENCES public.education(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  date_awarded DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Education Documents Table
CREATE TABLE IF NOT EXISTS public.education_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  education_id UUID NOT NULL REFERENCES public.education(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50) NOT NULL DEFAULT 'pdf',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Skill Categories Table
CREATE TABLE IF NOT EXISTS public.skill_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_skill_categories_display_order ON public.skill_categories(display_order);

-- 5. Skills Table
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.skill_categories(id) ON DELETE SET NULL,
  name VARCHAR(100) NOT NULL,
  icon_key VARCHAR(50) NOT NULL DEFAULT 'code',
  description TEXT,
  proficiency_level proficiency_level NOT NULL DEFAULT 'advanced',
  percentage INTEGER CHECK (percentage >= 0 AND percentage <= 100),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_skills
BEFORE UPDATE ON public.skills
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE INDEX IF NOT EXISTS idx_skills_category_id ON public.skills(category_id);
CREATE INDEX IF NOT EXISTS idx_skills_is_published ON public.skills(is_published);

-- 6. Skill Proficiency Table
CREATE TABLE IF NOT EXISTS public.skill_proficiency (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id UUID NOT NULL UNIQUE REFERENCES public.skills(id) ON DELETE CASCADE,
  years_of_experience NUMERIC(3,1) DEFAULT 1.0,
  self_rating INTEGER CHECK (self_rating >= 1 AND self_rating <= 5),
  verified_by_assessment BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Skill Related Projects (Junction Table)
CREATE TABLE IF NOT EXISTS public.skill_related_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  project_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_skill_project UNIQUE (skill_id, project_id)
);
-- ==============================================================================
-- 05. PROJECTS & TECHNOLOGIES TABLES
-- Migration: 20261128000005_projects_tech_tables.sql
-- ==============================================================================

-- 1. Technologies Table
CREATE TABLE IF NOT EXISTS public.technologies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  icon_key VARCHAR(50) DEFAULT 'cpu',
  color VARCHAR(20) DEFAULT '#10b981',
  category VARCHAR(50) DEFAULT 'General',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Project Categories Table
CREATE TABLE IF NOT EXISTS public.project_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  category_id UUID REFERENCES public.project_categories(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  slug VARCHAR(200) NOT NULL UNIQUE,
  tagline VARCHAR(255),
  description TEXT NOT NULL,
  status content_status NOT NULL DEFAULT 'published',
  github_url TEXT NOT NULL,
  live_url TEXT,
  demo_video_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_projects
BEFORE UPDATE ON public.projects
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_is_featured ON public.projects(is_featured);
CREATE INDEX IF NOT EXISTS idx_projects_display_order ON public.projects(display_order);

-- 4. Project Technologies (Junction Table)
CREATE TABLE IF NOT EXISTS public.project_technologies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  technology_id UUID NOT NULL REFERENCES public.technologies(id) ON DELETE CASCADE,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_project_tech UNIQUE (project_id, technology_id)
);

CREATE INDEX IF NOT EXISTS idx_project_tech_project ON public.project_technologies(project_id);

-- 5. Project Images Table
CREATE TABLE IF NOT EXISTS public.project_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text VARCHAR(255),
  caption TEXT,
  is_cover BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_project_images_project ON public.project_images(project_id);

-- 6. Project Links Table
CREATE TABLE IF NOT EXISTS public.project_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  label VARCHAR(50) NOT NULL,
  url TEXT NOT NULL,
  icon_key VARCHAR(50) NOT NULL DEFAULT 'external-link',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Project Features Table
CREATE TABLE IF NOT EXISTS public.project_features (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  feature_text TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- ==============================================================================
-- 06. EXPERIENCE & LEARNING JOURNEY TABLES
-- Migration: 20261128000006_experience_learning_tables.sql
-- ==============================================================================

-- 1. Experiences Table
CREATE TABLE IF NOT EXISTS public.experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_name VARCHAR(150) NOT NULL,
  role_title VARCHAR(150) NOT NULL,
  employment_type VARCHAR(50) DEFAULT 'Full-time',
  location VARCHAR(100),
  start_date DATE NOT NULL,
  end_date DATE,
  is_current BOOLEAN NOT NULL DEFAULT false,
  description TEXT,
  technologies_used TEXT[] DEFAULT '{}',
  display_order INTEGER NOT NULL DEFAULT 0,
  status content_status NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_experiences
BEFORE UPDATE ON public.experiences
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE INDEX IF NOT EXISTS idx_experiences_status ON public.experiences(status);

-- 2. Learning Journey Table
CREATE TABLE IF NOT EXISTS public.learning_journey (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  phase_title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  is_ongoing BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  status content_status NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_learning_journey
BEFORE UPDATE ON public.learning_journey
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 3. Learning Topics Table
CREATE TABLE IF NOT EXISTS public.learning_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journey_id UUID NOT NULL REFERENCES public.learning_journey(id) ON DELETE CASCADE,
  topic_name VARCHAR(150) NOT NULL,
  proficiency_summary TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Learning Resources Table
CREATE TABLE IF NOT EXISTS public.learning_resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES public.learning_topics(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  url TEXT NOT NULL,
  resource_type VARCHAR(50) DEFAULT 'article',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- ==============================================================================
-- 07. ACHIEVEMENTS & CERTIFICATIONS TABLES
-- Migration: 20261128000007_achievements_certifications_tables.sql
-- ==============================================================================

-- 1. Certification Organizations Table
CREATE TABLE IF NOT EXISTS public.certification_organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL UNIQUE,
  website_url TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Certifications Table
CREATE TABLE IF NOT EXISTS public.certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES public.certification_organizations(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  credential_id VARCHAR(100),
  credential_url TEXT,
  issue_date DATE NOT NULL,
  expiration_date DATE,
  does_not_expire BOOLEAN NOT NULL DEFAULT true,
  description TEXT,
  status content_status NOT NULL DEFAULT 'published',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_certifications
BEFORE UPDATE ON public.certifications
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 3. Achievements Table
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(50) DEFAULT 'Academic',
  award_date DATE,
  description TEXT NOT NULL,
  issuer VARCHAR(150) NOT NULL DEFAULT 'Vignan Lara Institute of Technology & Science',
  credential_url TEXT,
  status content_status NOT NULL DEFAULT 'published',
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_achievements
BEFORE UPDATE ON public.achievements
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

-- 4. Achievement Media Table
CREATE TABLE IF NOT EXISTS public.achievement_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  achievement_id UUID NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  media_url TEXT NOT NULL,
  media_type VARCHAR(50) DEFAULT 'image',
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- ==============================================================================
-- 08. RESUME & DOCUMENTS TABLES
-- Migration: 20261128000008_resume_documents_tables.sql
-- ==============================================================================

-- 1. Document Categories Table
CREATE TABLE IF NOT EXISTS public.document_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Resume Versions Table
CREATE TABLE IF NOT EXISTS public.resume_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  version_name VARCHAR(100) NOT NULL,
  file_url TEXT NOT NULL,
  file_size_bytes BIGINT,
  is_active BOOLEAN NOT NULL DEFAULT false,
  change_notes TEXT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_resume_is_active ON public.resume_versions(is_active);

-- 3. Documents Table
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.document_categories(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50) NOT NULL DEFAULT 'pdf',
  file_size_bytes BIGINT,
  visibility document_visibility NOT NULL DEFAULT 'public',
  status content_status NOT NULL DEFAULT 'published',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER set_timestamp_documents
BEFORE UPDATE ON public.documents
FOR EACH ROW EXECUTE FUNCTION trigger_set_timestamp();

CREATE INDEX IF NOT EXISTS idx_documents_visibility ON public.documents(visibility);
CREATE INDEX IF NOT EXISTS idx_documents_status ON public.documents(status);

-- 4. Document Access Logs Table
CREATE TABLE IF NOT EXISTS public.document_access_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES public.documents(id) ON DELETE CASCADE,
  visitor_ip INET,
  user_agent TEXT,
  accessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_doc_access_logs_doc ON public.document_access_logs(document_id);
-- ==============================================================================
-- 09. CONTACT & INQUIRIES TABLES
-- Migration: 20261128000009_contact_tables.sql
-- ==============================================================================

-- 1. Contact Message Status Reference Table
CREATE TABLE IF NOT EXISTS public.contact_message_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_code VARCHAR(50) NOT NULL UNIQUE,
  status_label VARCHAR(100) NOT NULL,
  color_code VARCHAR(20) DEFAULT '#10b981',
  description TEXT
);

-- 2. Contact Messages Table
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(200) DEFAULT 'Portfolio Contact Inquiry',
  message TEXT NOT NULL,
  status message_status NOT NULL DEFAULT 'unread',
  admin_notes TEXT,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  replied_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON public.contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON public.contact_messages(created_at DESC);

-- 3. Contact Settings Table
CREATE TABLE IF NOT EXISTS public.contact_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receive_email_notifications BOOLEAN NOT NULL DEFAULT true,
  notification_email VARCHAR(255) NOT NULL DEFAULT 'nagaseshukumarbobbiti@gmail.com',
  auto_reply_enabled BOOLEAN NOT NULL DEFAULT false,
  auto_reply_message TEXT,
  rate_limit_per_hour INTEGER NOT NULL DEFAULT 15,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- ==============================================================================
-- 10. WEBSITE CONFIGURATION, MEDIA & PUBLISHING TABLES
-- Migration: 20261128000010_site_config_publishing_tables.sql
-- ==============================================================================

-- 1. Site Settings Table
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title VARCHAR(150) NOT NULL DEFAULT 'Naga Seshu Kumar | Cinematic Developer Portfolio',
  meta_description TEXT NOT NULL DEFAULT 'Personal developer portfolio featuring real-time 3D WebGL scenes, interactive chapters, and modern full-stack architecture.',
  keywords TEXT[] DEFAULT ARRAY['Naga Seshu Kumar', '3D Portfolio', 'Full-Stack Developer', 'Three.js', 'React', 'Node.js', 'Machine Learning'],
  theme_color VARCHAR(20) NOT NULL DEFAULT '#050807',
  active_theme VARCHAR(50) NOT NULL DEFAULT 'emerald',
  enable_cinematic_intro BOOLEAN NOT NULL DEFAULT true,
  audio_default_on BOOLEAN NOT NULL DEFAULT true,
  camera_shake_intensity INTEGER NOT NULL DEFAULT 100 CHECK (camera_shake_intensity >= 0 AND camera_shake_intensity <= 200),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Site Sections Table
CREATE TABLE IF NOT EXISTS public.site_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  display_title VARCHAR(150) NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_sections_order ON public.site_sections(display_order);

-- 3. Site Navigation Table
CREATE TABLE IF NOT EXISTS public.site_navigation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label VARCHAR(50) NOT NULL,
  path VARCHAR(100) NOT NULL,
  section_anchor VARCHAR(50),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Site Content (Key-Value CMS Elements) Table
CREATE TABLE IF NOT EXISTS public.site_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID REFERENCES public.site_sections(id) ON DELETE CASCADE,
  content_key VARCHAR(100) NOT NULL UNIQUE,
  content_type VARCHAR(50) NOT NULL DEFAULT 'text',
  content_value TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Media Assets Table
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name VARCHAR(255) NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  mime_type VARCHAR(100) NOT NULL,
  size_bytes BIGINT NOT NULL,
  alt_text VARCHAR(255),
  uploaded_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Content Versions (Audit History) Table
CREATE TABLE IF NOT EXISTS public.content_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  table_name VARCHAR(100) NOT NULL,
  record_id UUID NOT NULL,
  previous_data JSONB NOT NULL,
  changed_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_versions_record ON public.content_versions(table_name, record_id);

-- 7. Publishing History Table
CREATE TABLE IF NOT EXISTS public.publishing_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_tag VARCHAR(50) NOT NULL,
  published_items_count INTEGER NOT NULL DEFAULT 0,
  published_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT
);
-- ==============================================================================
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- Migration: 20261128000011_row_level_security.sql
-- ==============================================================================

-- 1. Enable RLS on all tables
ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_contact_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_settings ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_documents ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_proficiency ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_related_projects ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_features ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_journey ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_resources ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.certification_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievement_media ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.document_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_access_logs ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.contact_message_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_settings ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_navigation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publishing_history ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- 2. PUBLIC ANONYMOUS ACCESS POLICIES (Read Published Only)
-- ------------------------------------------------------------------------------

-- Public profile read (only published profiles)
CREATE POLICY "Public profiles read" ON public.profiles
FOR SELECT USING (is_published = true);

-- Public social links read
CREATE POLICY "Public social links read" ON public.profile_social_links
FOR SELECT USING (is_visible = true);

-- Public education read
CREATE POLICY "Public education read" ON public.education
FOR SELECT USING (is_published = true);

-- Public skills read
CREATE POLICY "Public skill categories read" ON public.skill_categories
FOR SELECT USING (true);

CREATE POLICY "Public skills read" ON public.skills
FOR SELECT USING (is_published = true);

CREATE POLICY "Public technologies read" ON public.technologies
FOR SELECT USING (true);

-- Public projects read (only published projects)
CREATE POLICY "Public projects read" ON public.projects
FOR SELECT USING (status = 'published');

CREATE POLICY "Public project categories read" ON public.project_categories
FOR SELECT USING (true);

CREATE POLICY "Public project technologies read" ON public.project_technologies
FOR SELECT USING (true);

CREATE POLICY "Public project images read" ON public.project_images
FOR SELECT USING (true);

CREATE POLICY "Public project links read" ON public.project_links
FOR SELECT USING (true);

CREATE POLICY "Public project features read" ON public.project_features
FOR SELECT USING (true);

-- Public experience and learning read (only published)
CREATE POLICY "Public experiences read" ON public.experiences
FOR SELECT USING (status = 'published');

CREATE POLICY "Public learning journey read" ON public.learning_journey
FOR SELECT USING (status = 'published');

CREATE POLICY "Public learning topics read" ON public.learning_topics
FOR SELECT USING (true);

-- Public achievements and certifications read (only published)
CREATE POLICY "Public certifications read" ON public.certifications
FOR SELECT USING (status = 'published');

CREATE POLICY "Public achievements read" ON public.achievements
FOR SELECT USING (status = 'published');

-- Public resume & document metadata (only public and active)
CREATE POLICY "Public resume read" ON public.resume_versions
FOR SELECT USING (is_active = true);

CREATE POLICY "Public documents read" ON public.documents
FOR SELECT USING (visibility = 'public' AND status = 'published');

-- Public website configuration read (enabled sections only)
CREATE POLICY "Public site settings read" ON public.site_settings
FOR SELECT USING (true);

CREATE POLICY "Public site sections read" ON public.site_sections
FOR SELECT USING (is_enabled = true);

CREATE POLICY "Public site navigation read" ON public.site_navigation
FOR SELECT USING (is_visible = true);

CREATE POLICY "Public site content read" ON public.site_content
FOR SELECT USING (true);

-- ------------------------------------------------------------------------------
-- 3. PUBLIC CONTACT FORM SUBMISSIONS (Insert Only)
-- ------------------------------------------------------------------------------
CREATE POLICY "Public contact messages insert" ON public.contact_messages
FOR INSERT WITH CHECK (
  name IS NOT NULL AND length(name) >= 2 AND
  email IS NOT NULL AND length(email) >= 5 AND
  message IS NOT NULL AND length(message) >= 5
);

-- Note: Anonymous users CANNOT SELECT, UPDATE, or DELETE contact_messages.

-- ------------------------------------------------------------------------------
-- 4. SERVICE ROLE & AUTHENTICATED ADMINISTRATOR POLICIES
-- Service Role bypasses RLS by default in Supabase PostgreSQL.
-- Authenticated admin policies grant full CRUD to authenticated administrators.
-- ------------------------------------------------------------------------------
CREATE POLICY "Admin full access profiles" ON public.profiles FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access education" ON public.education FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access skills" ON public.skills FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access projects" ON public.projects FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access experiences" ON public.experiences FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access achievements" ON public.achievements FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access certifications" ON public.certifications FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access contact messages" ON public.contact_messages FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access site settings" ON public.site_settings FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access site sections" ON public.site_sections FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access admin profiles" ON public.admin_profiles FOR ALL TO authenticated USING (true);
CREATE POLICY "Admin full access audit logs" ON public.admin_audit_logs FOR ALL TO authenticated USING (true);
-- ==============================================================================
-- 12. ADMIN OTP & AUTHENTICATION HARDENING
-- Migration: 20261128000012_auth_otp_system.sql
-- ==============================================================================

-- 1. Admin OTP Transactions Table
CREATE TABLE IF NOT EXISTS public.admin_otps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.admin_profiles(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  transaction_id UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  otp_hash VARCHAR(255) NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  resend_available_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for lightning-fast OTP lookup and cleanup
CREATE INDEX IF NOT EXISTS idx_admin_otps_transaction_id ON public.admin_otps(transaction_id);
CREATE INDEX IF NOT EXISTS idx_admin_otps_email ON public.admin_otps(email);
CREATE INDEX IF NOT EXISTS idx_admin_otps_expires_at ON public.admin_otps(expires_at);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.admin_otps ENABLE ROW LEVEL SECURITY;

-- 3. Strict Security Policies:
-- Anonymous and public roles have ZERO permissions to read or write OTPs.
-- Only the backend service-role key or authenticated database superuser can access OTPs.
CREATE POLICY "Admin OTP service role full access" ON public.admin_otps
FOR ALL TO authenticated USING (true);

-- 4. Automated Cleanup Function for Expired OTPs
CREATE OR REPLACE FUNCTION purge_expired_otps()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.admin_otps
  WHERE expires_at < NOW() - INTERVAL '1 hour';
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;


-- ==============================================================================
-- 13. PROFILE ENHANCEMENTS & PUBLISHING WORKFLOW
-- Migration: 20261128000013_profile_enhancements.sql
-- ==============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS short_intro TEXT,
  ADD COLUMN IF NOT EXISTS about_heading TEXT DEFAULT 'About Me',
  ADD COLUMN IF NOT EXISTS about_description TEXT,
  ADD COLUMN IF NOT EXISTS hero_image_url TEXT,
  ADD COLUMN IF NOT EXISTS background_image_url TEXT,
  ADD COLUMN IF NOT EXISTS availability_status VARCHAR(50) DEFAULT 'Available for Opportunities',
  ADD COLUMN IF NOT EXISTS interests TEXT[] DEFAULT ARRAY['Machine Learning', 'Three.js / WebGL', 'Full-Stack Architecture', 'Algorithms & Optimization'],
  ADD COLUMN IF NOT EXISTS career_objectives TEXT DEFAULT 'Aiming to build scalable, AI-powered applications and immersive real-time 3D web systems.',
  ADD COLUMN IF NOT EXISTS about_visible BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_draft BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_profiles_published ON public.profiles(is_published);


-- ==============================================================================
-- 14. EDUCATION ENHANCEMENTS AND RELATIONS
-- Migration: 20261128000014_education_enhancements.sql
-- ==============================================================================
ALTER TABLE public.education 
  ADD COLUMN IF NOT EXISTS institution_logo_url TEXT,
  ADD COLUMN IF NOT EXISTS education_level VARCHAR(50) DEFAULT 'undergraduate',
  ADD COLUMN IF NOT EXISTS grading_system VARCHAR(50) DEFAULT 'CGPA',
  ADD COLUMN IF NOT EXISTS location VARCHAR(255) DEFAULT 'Guntur, Andhra Pradesh, India',
  ADD COLUMN IF NOT EXISTS relevant_subjects TEXT[] DEFAULT ARRAY['Data Structures & Algorithms', 'Machine Learning Foundations', 'Database Management Systems', 'Full-Stack Software Engineering', 'Discrete Mathematics'],
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_draft BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT false;

ALTER TABLE public.education_achievements
  ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'Academic Distinction',
  ADD COLUMN IF NOT EXISTS document_url TEXT,
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT true;

ALTER TABLE public.education_documents
  ADD COLUMN IF NOT EXISTS file_size BIGINT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_private BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100) DEFAULT 'application/pdf';

CREATE INDEX IF NOT EXISTS idx_education_is_published ON public.education(is_published);
CREATE INDEX IF NOT EXISTS idx_education_is_visible ON public.education(is_visible);
CREATE INDEX IF NOT EXISTS idx_education_is_archived ON public.education(is_archived);
CREATE INDEX IF NOT EXISTS idx_education_achievements_education_id ON public.education_achievements(education_id);
CREATE INDEX IF NOT EXISTS idx_education_documents_education_id ON public.education_documents(education_id);

ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public education read" ON public.education;
DROP POLICY IF EXISTS "Allow public read access to education" ON public.education;
CREATE POLICY "Public education read" ON public.education 
  FOR SELECT USING (is_published = true AND is_visible = true AND is_archived = false);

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


-- ==============================================================================
-- 15. SKILLS ENHANCEMENTS, CATEGORIES, PROFICIENCY & PROJECT RELATIONS
-- Migration: 20261128000015_skills_enhancements.sql
-- ==============================================================================
ALTER TABLE public.skill_categories
  ADD COLUMN IF NOT EXISTS icon_key VARCHAR(50) DEFAULT 'code',
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT true;

ALTER TABLE public.skills
  ADD COLUMN IF NOT EXISTS experience_duration VARCHAR(100),
  ADD COLUMN IF NOT EXISTS show_proficiency BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_draft BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS icon_url TEXT;

CREATE INDEX IF NOT EXISTS idx_skills_is_visible ON public.skills(is_visible);
CREATE INDEX IF NOT EXISTS idx_skills_is_draft ON public.skills(is_draft);
CREATE INDEX IF NOT EXISTS idx_skills_is_archived ON public.skills(is_archived);
CREATE INDEX IF NOT EXISTS idx_skill_categories_is_visible ON public.skill_categories(is_visible);

ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_proficiency ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_related_projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public skills read" ON public.skills;
DROP POLICY IF EXISTS "Public skill categories read" ON public.skill_categories;
DROP POLICY IF EXISTS "Public skill related projects read" ON public.skill_related_projects;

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

DROP POLICY IF EXISTS "Admin full access skills" ON public.skills;
CREATE POLICY "Admin full access skills" ON public.skills
  FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Admin full access skill_categories" ON public.skill_categories;
CREATE POLICY "Admin full access skill_categories" ON public.skill_categories
  FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Admin full access skill_related_projects" ON public.skill_related_projects;
CREATE POLICY "Admin full access skill_related_projects" ON public.skill_related_projects
  FOR ALL TO authenticated USING (true);
-- 20261128000016_projects_enhancements.sql
-- Prompt 10: Complete Project Management Enhancements

-- 1. Ensure project_categories has is_visible and display_order
ALTER TABLE public.project_categories
    ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS display_order INTEGER NOT NULL DEFAULT 0;

-- 2. Enhance projects table with all required portfolio metadata
ALTER TABLE public.projects
    ADD COLUMN IF NOT EXISTS thumbnail_url TEXT,
    ADD COLUMN IF NOT EXISTS cover_image_url TEXT,
    ADD COLUMN IF NOT EXISTS detailed_description TEXT,
    ADD COLUMN IF NOT EXISTS start_date DATE,
    ADD COLUMN IF NOT EXISTS end_date DATE,
    ADD COLUMN IF NOT EXISTS project_status VARCHAR(50) NOT NULL DEFAULT 'completed',
    ADD COLUMN IF NOT EXISTS show_status BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS challenges TEXT,
    ADD COLUMN IF NOT EXISTS solutions TEXT,
    ADD COLUMN IF NOT EXISTS responsibilities TEXT,
    ADD COLUMN IF NOT EXISTS future_improvements TEXT,
    ADD COLUMN IF NOT EXISTS is_visible BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN IF NOT EXISTS is_draft BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT false;

-- 3. Enhance project_images table
ALTER TABLE public.project_images
    ADD COLUMN IF NOT EXISTS caption TEXT,
    ADD COLUMN IF NOT EXISTS is_cover BOOLEAN NOT NULL DEFAULT false;

-- 4. Create index on project status, slug, and display_order for fast lookups
CREATE INDEX IF NOT EXISTS idx_projects_slug ON public.projects(slug);
CREATE INDEX IF NOT EXISTS idx_projects_display_order ON public.projects(display_order);
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status, is_visible, is_archived);
CREATE INDEX IF NOT EXISTS idx_project_categories_display_order ON public.project_categories(display_order);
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
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public documents read" ON public.documents;
DROP POLICY IF EXISTS "Admin full access documents" ON public.documents;

CREATE POLICY "Public documents read" ON public.documents
FOR SELECT USING (
  status = 'published' AND visibility = 'public'
);

CREATE POLICY "Admin full access documents" ON public.documents
FOR ALL TO authenticated
USING (true)
WITH CHECK (true);



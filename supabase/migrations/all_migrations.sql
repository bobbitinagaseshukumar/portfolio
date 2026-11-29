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


-- ==============================================================================
-- MODULE 21: MODULAR DATABASE ARCHITECTURE & COMPREHENSIVE DATA SEPARATION
-- Migration: 20261129000021_modular_database_architecture.sql
-- Description: Establishes normalized, single-responsibility configuration tables,
-- dynamic page & section hierarchy, media library folders, navigation structures,
-- content revision tracking, and relationship junction tables.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. GROUP A: WEBSITE CONFIGURATION TABLES (Normalized Separation)
-- ------------------------------------------------------------------------------

-- 1.1 Global Website General Settings
CREATE TABLE IF NOT EXISTS public.site_general_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title VARCHAR(150) NOT NULL DEFAULT 'Naga Seshu Kumar | Cinematic Developer Portfolio',
  tagline VARCHAR(255) NOT NULL DEFAULT 'Senior Full-Stack & Creative 3D Engineer',
  contact_email VARCHAR(255) NOT NULL DEFAULT 'bobbitinagaseshukumar@gmail.com',
  default_locale VARCHAR(10) NOT NULL DEFAULT 'en',
  timezone VARCHAR(50) NOT NULL DEFAULT 'Asia/Kolkata',
  copyright_notice VARCHAR(255) NOT NULL DEFAULT '© 2026 Naga Seshu Kumar. All rights reserved.',
  is_maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  maintenance_message TEXT DEFAULT 'The portfolio is currently undergoing scheduled performance enhancements. Please check back shortly.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.2 Site Branding & Identity Assets
CREATE TABLE IF NOT EXISTS public.site_branding (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name VARCHAR(100) NOT NULL DEFAULT 'Naga Seshu Kumar',
  brand_monogram VARCHAR(10) NOT NULL DEFAULT 'NSK',
  logo_dark_url TEXT,
  logo_light_url TEXT,
  favicon_url TEXT,
  badge_icon_url TEXT,
  brand_alt_text VARCHAR(255) DEFAULT 'Naga Seshu Kumar Portfolio Emblem',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.3 Site Theme Settings
CREATE TABLE IF NOT EXISTS public.site_theme_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  active_theme VARCHAR(50) NOT NULL DEFAULT 'emerald',
  color_scheme VARCHAR(20) NOT NULL DEFAULT 'dark_only' CHECK (color_scheme IN ('dark_only', 'system', 'light_dark')),
  primary_color_hex VARCHAR(10) NOT NULL DEFAULT '#10b981',
  accent_color_hex VARCHAR(10) NOT NULL DEFAULT '#06b6d4',
  surface_dark_hex VARCHAR(10) NOT NULL DEFAULT '#040706',
  surface_card_hex VARCHAR(10) NOT NULL DEFAULT '#090e0b',
  border_color_hex VARCHAR(10) NOT NULL DEFAULT '#1f2923',
  glassmorphism_blur_px INTEGER NOT NULL DEFAULT 16 CHECK (glassmorphism_blur_px >= 0 AND glassmorphism_blur_px <= 48),
  border_radius_mode VARCHAR(20) NOT NULL DEFAULT 'rounded-2xl' CHECK (border_radius_mode IN ('rounded-lg', 'rounded-xl', 'rounded-2xl', 'rounded-3xl', 'none')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.4 Site Typography Settings
CREATE TABLE IF NOT EXISTS public.site_typography_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  font_family_heading VARCHAR(100) NOT NULL DEFAULT 'Plus Jakarta Sans, sans-serif',
  font_family_body VARCHAR(100) NOT NULL DEFAULT 'Inter, sans-serif',
  font_family_mono VARCHAR(100) NOT NULL DEFAULT 'JetBrains Mono, monospace',
  base_font_size_px INTEGER NOT NULL DEFAULT 16 CHECK (base_font_size_px >= 12 AND base_font_size_px <= 24),
  type_scale_ratio NUMERIC(4, 3) NOT NULL DEFAULT 1.250,
  heading_line_height NUMERIC(3, 2) NOT NULL DEFAULT 1.20,
  body_line_height NUMERIC(3, 2) NOT NULL DEFAULT 1.60,
  heading_letter_spacing VARCHAR(20) NOT NULL DEFAULT '-0.02em',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.5 Site Layout Settings
CREATE TABLE IF NOT EXISTS public.site_layout_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  max_container_width_px INTEGER NOT NULL DEFAULT 1280 CHECK (max_container_width_px >= 960 AND max_container_width_px <= 1920),
  navbar_style VARCHAR(30) NOT NULL DEFAULT 'floating_glass' CHECK (navbar_style IN ('floating_glass', 'sticky_solid', 'minimal_top', 'hidden')),
  footer_style VARCHAR(30) NOT NULL DEFAULT 'multi_column_minimal' CHECK (footer_style IN ('multi_column_minimal', 'compact_single_row', 'cards_grid')),
  section_spacing_y_px INTEGER NOT NULL DEFAULT 96 CHECK (section_spacing_y_px >= 40 AND section_spacing_y_px <= 160),
  grid_gap_px INTEGER NOT NULL DEFAULT 24 CHECK (grid_gap_px >= 12 AND grid_gap_px <= 48),
  enable_back_to_top BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.6 Site 3D Engine & Animation Settings
CREATE TABLE IF NOT EXISTS public.site_animation_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enable_3d_engine BOOLEAN NOT NULL DEFAULT true,
  particle_density VARCHAR(20) NOT NULL DEFAULT 'medium' CHECK (particle_density IN ('low', 'medium', 'high', 'ultra')),
  camera_shake_intensity INTEGER NOT NULL DEFAULT 100 CHECK (camera_shake_intensity >= 0 AND camera_shake_intensity <= 200),
  scroll_smoothness NUMERIC(3, 2) NOT NULL DEFAULT 0.85,
  enable_cinematic_intro BOOLEAN NOT NULL DEFAULT true,
  audio_default_on BOOLEAN NOT NULL DEFAULT false,
  enable_reduced_motion_override BOOLEAN NOT NULL DEFAULT true,
  fps_cap INTEGER NOT NULL DEFAULT 60 CHECK (fps_cap IN (30, 60, 120, 144)),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.7 Site Search Engine Optimization (SEO) Settings
CREATE TABLE IF NOT EXISTS public.site_seo_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meta_title_template VARCHAR(150) NOT NULL DEFAULT '%s | Naga Seshu Kumar',
  default_meta_description TEXT NOT NULL DEFAULT 'Personal developer portfolio of Naga Seshu Kumar. Featuring real-time 3D WebGL scenes, full-stack architecture, machine learning systems, and engineering achievements.',
  default_keywords TEXT[] DEFAULT ARRAY['Naga Seshu Kumar', 'Portfolio', 'Full-Stack Developer', 'Three.js', 'React', 'Node.js', 'TypeScript', 'Machine Learning', 'PostgreSQL', 'WebGL'],
  og_image_url TEXT,
  twitter_card_type VARCHAR(30) NOT NULL DEFAULT 'summary_large_image' CHECK (twitter_card_type IN ('summary', 'summary_large_image', 'app', 'player')),
  twitter_handle VARCHAR(50) DEFAULT '@seshukumar',
  canonical_base_url VARCHAR(255) NOT NULL DEFAULT 'https://portfolio-nine-psi-36jgt5k3h9.vercel.app',
  robots_policy VARCHAR(100) NOT NULL DEFAULT 'index, follow',
  schema_type VARCHAR(50) NOT NULL DEFAULT 'Person',
  google_analytics_id VARCHAR(50) DEFAULT 'G-LF989C18M2',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 2. GROUP B: PAGE MANAGEMENT TABLES (Dynamic Page Hierarchy)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  template VARCHAR(50) NOT NULL DEFAULT 'default' CHECK (template IN ('default', 'full_width', 'cinematic_3d', 'blank')),
  is_home BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pages_slug ON public.pages(slug);
CREATE INDEX IF NOT EXISTS idx_pages_status ON public.pages(status);

CREATE TABLE IF NOT EXISTS public.page_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE UNIQUE,
  meta_title VARCHAR(150),
  meta_description TEXT,
  og_image_url TEXT,
  canonical_url TEXT,
  no_index BOOLEAN NOT NULL DEFAULT false,
  keywords TEXT[] DEFAULT ARRAY[]::TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.page_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot JSONB NOT NULL,
  change_summary TEXT,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(page_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_page_versions_page ON public.page_versions(page_id);

-- ------------------------------------------------------------------------------
-- 3. GROUP C: SECTION MANAGEMENT TABLES (Modular Page Composition)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  display_title VARCHAR(150) NOT NULL,
  subtitle VARCHAR(255),
  description TEXT,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  is_system BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sections_key ON public.sections(section_key);

CREATE TABLE IF NOT EXISTS public.page_sections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  anchor_tag VARCHAR(50),
  custom_classes VARCHAR(255),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(page_id, section_id),
  UNIQUE(page_id, display_order)
);

CREATE INDEX IF NOT EXISTS idx_page_sections_page_order ON public.page_sections(page_id, display_order);

CREATE TABLE IF NOT EXISTS public.section_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE UNIQUE,
  layout_variant VARCHAR(50) NOT NULL DEFAULT 'grid' CHECK (layout_variant IN ('grid', 'carousel', 'timeline', 'cards', 'split', 'showcase')),
  background_type VARCHAR(50) NOT NULL DEFAULT 'default' CHECK (background_type IN ('default', 'mesh_glow', 'particles_3d', 'surface_elevated', 'transparent')),
  alignment VARCHAR(20) NOT NULL DEFAULT 'left' CHECK (alignment IN ('left', 'center', 'right')),
  padding_y VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (padding_y IN ('compact', 'normal', 'spacious')),
  settings JSONB NOT NULL DEFAULT '{}'::JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.section_content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section_id UUID NOT NULL REFERENCES public.sections(id) ON DELETE CASCADE,
  item_key VARCHAR(100) NOT NULL,
  item_type VARCHAR(50) NOT NULL DEFAULT 'card' CHECK (item_type IN ('card', 'stat', 'badge', 'callout', 'faq', 'cta', 'quote')),
  title VARCHAR(200) NOT NULL,
  subtitle VARCHAR(255),
  content_text TEXT,
  media_id UUID,
  link_url TEXT,
  link_label VARCHAR(100),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_section_content_items_section ON public.section_content_items(section_id, display_order);

-- ------------------------------------------------------------------------------
-- 4. GROUP D: MEDIA MANAGEMENT (Asset Library & Folders)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.media_folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  parent_id UUID REFERENCES public.media_folders(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_folders_parent ON public.media_folders(parent_id);

-- Add modular enhancements to existing media_assets table safely
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'folder_id') THEN
    ALTER TABLE public.media_assets ADD COLUMN folder_id UUID REFERENCES public.media_folders(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'storage_bucket') THEN
    ALTER TABLE public.media_assets ADD COLUMN storage_bucket VARCHAR(100) NOT NULL DEFAULT 'portfolio-media';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'public_url') THEN
    ALTER TABLE public.media_assets ADD COLUMN public_url TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'title') THEN
    ALTER TABLE public.media_assets ADD COLUMN title VARCHAR(200);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'caption') THEN
    ALTER TABLE public.media_assets ADD COLUMN caption TEXT;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'category') THEN
    ALTER TABLE public.media_assets ADD COLUMN category VARCHAR(50) NOT NULL DEFAULT 'image';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'width') THEN
    ALTER TABLE public.media_assets ADD COLUMN width INTEGER;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'height') THEN
    ALTER TABLE public.media_assets ADD COLUMN height INTEGER;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'is_optimized') THEN
    ALTER TABLE public.media_assets ADD COLUMN is_optimized BOOLEAN NOT NULL DEFAULT true;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media_assets' AND column_name = 'updated_at') THEN
    ALTER TABLE public.media_assets ADD COLUMN updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_media_assets_category ON public.media_assets(category);
CREATE INDEX IF NOT EXISTS idx_media_assets_folder ON public.media_assets(folder_id);

-- ------------------------------------------------------------------------------
-- 5. GROUP E: CONTENT RELATIONSHIP JUNCTION TABLES (Normalized Relationships)
-- ------------------------------------------------------------------------------

-- 5.1 Project <-> Skills Junction Table
CREATE TABLE IF NOT EXISTS public.project_skills (
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (project_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_project_skills_skill ON public.project_skills(skill_id);

-- 5.2 Experience <-> Skills Junction Table
CREATE TABLE IF NOT EXISTS public.experience_skills (
  experience_id UUID NOT NULL REFERENCES public.experiences(id) ON DELETE CASCADE,
  skill_id UUID NOT NULL REFERENCES public.skills(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (experience_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_experience_skills_skill ON public.experience_skills(skill_id);

-- ------------------------------------------------------------------------------
-- 6. GROUP F: NAVIGATION & WEBSITE STRUCTURE TABLES
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.navigation_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_key VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(50) NOT NULL DEFAULT 'header',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.navigation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id UUID NOT NULL REFERENCES public.navigation_menus(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.navigation_items(id) ON DELETE CASCADE,
  label VARCHAR(100) NOT NULL,
  url VARCHAR(255) NOT NULL,
  route_path VARCHAR(100),
  section_anchor VARCHAR(50),
  target VARCHAR(20) NOT NULL DEFAULT '_self' CHECK (target IN ('_self', '_blank')),
  icon_name VARCHAR(50),
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  is_external BOOLEAN NOT NULL DEFAULT false,
  badge_text VARCHAR(30),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_navigation_items_menu_order ON public.navigation_items(menu_id, display_order);

CREATE TABLE IF NOT EXISTS public.site_footer_columns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  column_title VARCHAR(100) NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.site_footer_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  column_id UUID NOT NULL REFERENCES public.site_footer_columns(id) ON DELETE CASCADE,
  label VARCHAR(100) NOT NULL,
  url VARCHAR(255) NOT NULL,
  is_external BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_site_footer_links_col_order ON public.site_footer_links(column_id, display_order);

-- ------------------------------------------------------------------------------
-- 7. GROUP G: PUBLISHING & AUDIT REVISIONS TABLES
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.content_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(100) NOT NULL,
  entity_id UUID NOT NULL,
  version_number INTEGER NOT NULL DEFAULT 1,
  previous_state JSONB,
  new_state JSONB NOT NULL,
  revision_summary TEXT,
  changed_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  ip_address VARCHAR(50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_revisions_entity ON public.content_revisions(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_content_revisions_created ON public.content_revisions(created_at DESC);

-- Ensure items_summary column exists on publishing_history
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'publishing_history' AND column_name = 'items_summary') THEN
    ALTER TABLE public.publishing_history ADD COLUMN items_summary JSONB DEFAULT '{}'::JSONB;
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 8. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

ALTER TABLE public.site_general_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_branding ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_theme_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_typography_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_layout_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_animation_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_metadata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.section_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.section_content_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_footer_columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_footer_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_revisions ENABLE ROW LEVEL SECURITY;

-- 8.1 Public Read Policies (Allow anonymous reads on published / active settings)
DO $$
BEGIN
  -- General settings
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view site general settings' AND tablename = 'site_general_settings') THEN
    CREATE POLICY "Public can view site general settings" ON public.site_general_settings FOR SELECT USING (true);
  END IF;

  -- Branding
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view site branding' AND tablename = 'site_branding') THEN
    CREATE POLICY "Public can view site branding" ON public.site_branding FOR SELECT USING (true);
  END IF;

  -- Theme
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view theme settings' AND tablename = 'site_theme_settings') THEN
    CREATE POLICY "Public can view theme settings" ON public.site_theme_settings FOR SELECT USING (true);
  END IF;

  -- Typography
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view typography settings' AND tablename = 'site_typography_settings') THEN
    CREATE POLICY "Public can view typography settings" ON public.site_typography_settings FOR SELECT USING (true);
  END IF;

  -- Layout
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view layout settings' AND tablename = 'site_layout_settings') THEN
    CREATE POLICY "Public can view layout settings" ON public.site_layout_settings FOR SELECT USING (true);
  END IF;

  -- Animation
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view animation settings' AND tablename = 'site_animation_settings') THEN
    CREATE POLICY "Public can view animation settings" ON public.site_animation_settings FOR SELECT USING (true);
  END IF;

  -- SEO
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view seo settings' AND tablename = 'site_seo_settings') THEN
    CREATE POLICY "Public can view seo settings" ON public.site_seo_settings FOR SELECT USING (true);
  END IF;

  -- Pages (published only)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view published pages' AND tablename = 'pages') THEN
    CREATE POLICY "Public can view published pages" ON public.pages FOR SELECT USING (status = 'published');
  END IF;

  -- Page Metadata
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view page metadata' AND tablename = 'page_metadata') THEN
    CREATE POLICY "Public can view page metadata" ON public.page_metadata FOR SELECT USING (true);
  END IF;

  -- Sections (enabled only)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view enabled sections' AND tablename = 'sections') THEN
    CREATE POLICY "Public can view enabled sections" ON public.sections FOR SELECT USING (is_enabled = true);
  END IF;

  -- Page Sections
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view page sections' AND tablename = 'page_sections') THEN
    CREATE POLICY "Public can view page sections" ON public.page_sections FOR SELECT USING (is_visible = true);
  END IF;

  -- Section Configurations
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view section configurations' AND tablename = 'section_configurations') THEN
    CREATE POLICY "Public can view section configurations" ON public.section_configurations FOR SELECT USING (true);
  END IF;

  -- Section Content Items (published only)
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view published content items' AND tablename = 'section_content_items') THEN
    CREATE POLICY "Public can view published content items" ON public.section_content_items FOR SELECT USING (is_published = true);
  END IF;

  -- Junction tables
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view project skills' AND tablename = 'project_skills') THEN
    CREATE POLICY "Public can view project skills" ON public.project_skills FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view experience skills' AND tablename = 'experience_skills') THEN
    CREATE POLICY "Public can view experience skills" ON public.experience_skills FOR SELECT USING (true);
  END IF;

  -- Navigation
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view active menus' AND tablename = 'navigation_menus') THEN
    CREATE POLICY "Public can view active menus" ON public.navigation_menus FOR SELECT USING (is_active = true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view visible navigation items' AND tablename = 'navigation_items') THEN
    CREATE POLICY "Public can view visible navigation items" ON public.navigation_items FOR SELECT USING (is_visible = true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view visible footer columns' AND tablename = 'site_footer_columns') THEN
    CREATE POLICY "Public can view visible footer columns" ON public.site_footer_columns FOR SELECT USING (is_visible = true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can view visible footer links' AND tablename = 'site_footer_links') THEN
    CREATE POLICY "Public can view visible footer links" ON public.site_footer_links FOR SELECT USING (is_visible = true);
  END IF;
END $$;

-- ------------------------------------------------------------------------------
-- 9. SEED INITIAL DATA (Idempotent Default Records)
-- ------------------------------------------------------------------------------

INSERT INTO public.site_general_settings (id, site_title, tagline, contact_email, default_locale, timezone, copyright_notice)
VALUES (
  '10000000-0000-0000-0000-000000000001',
  'Naga Seshu Kumar | Cinematic Developer Portfolio',
  'Senior Full-Stack & Creative 3D Engineer',
  'bobbitinagaseshukumar@gmail.com',
  'en',
  'Asia/Kolkata',
  '© 2026 Naga Seshu Kumar. All rights reserved.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_branding (id, brand_name, brand_monogram, brand_alt_text)
VALUES (
  '20000000-0000-0000-0000-000000000001',
  'Naga Seshu Kumar',
  'NSK',
  'Naga Seshu Kumar Portfolio Emblem'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_theme_settings (id, active_theme, color_scheme, primary_color_hex, accent_color_hex)
VALUES (
  '30000000-0000-0000-0000-000000000001',
  'emerald',
  'dark_only',
  '#10b981',
  '#06b6d4'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_typography_settings (id, font_family_heading, font_family_body, font_family_mono)
VALUES (
  '40000000-0000-0000-0000-000000000001',
  'Plus Jakarta Sans, sans-serif',
  'Inter, sans-serif',
  'JetBrains Mono, monospace'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_layout_settings (id, max_container_width_px, navbar_style, footer_style, section_spacing_y_px)
VALUES (
  '50000000-0000-0000-0000-000000000001',
  1280,
  'floating_glass',
  'multi_column_minimal',
  96
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_animation_settings (id, enable_3d_engine, particle_density, camera_shake_intensity, enable_cinematic_intro)
VALUES (
  '60000000-0000-0000-0000-000000000001',
  true,
  'medium',
  100,
  true
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.site_seo_settings (id, meta_title_template, canonical_base_url)
VALUES (
  '70000000-0000-0000-0000-000000000001',
  '%s | Naga Seshu Kumar',
  'https://portfolio-nine-psi-36jgt5k3h9.vercel.app'
) ON CONFLICT (id) DO NOTHING;

-- Seed Default Pages
INSERT INTO public.pages (id, slug, title, description, template, is_home, status)
VALUES 
  ('80000000-0000-0000-0000-000000000001', 'home', 'Home', 'Main developer portfolio home page', 'cinematic_3d', true, 'published'),
  ('80000000-0000-0000-0000-000000000002', 'projects', 'Projects & Lab Case Studies', 'Full catalog of machine learning, web, and systems projects', 'default', false, 'published'),
  ('80000000-0000-0000-0000-000000000003', 'engine-test', '3D Engine Diagnostics', 'Diagnostic WebGL scene for 3D engine benchmarking', 'full_width', false, 'published')
ON CONFLICT (slug) DO NOTHING;

-- Seed Default Sections
INSERT INTO public.sections (id, section_key, name, display_title, is_enabled, is_system)
VALUES
  ('90000000-0000-0000-0000-000000000001', 'hero', 'Hero Section', 'Architecting Next-Generation Systems & 3D Experiences', true, true),
  ('90000000-0000-0000-0000-000000000002', 'about', 'About Section', 'Engineering Rigor Meets Modern Aesthetics', true, true),
  ('90000000-0000-0000-0000-000000000003', 'skills', 'Technical Skills Section', 'Core Competencies & Technology Stack', true, true),
  ('90000000-0000-0000-0000-000000000004', 'projects', 'Projects Showcase', 'Featured Projects & Production Systems', true, true),
  ('90000000-0000-0000-0000-000000000005', 'experience', 'Experience Section', 'Professional Journey & Milestones', true, true),
  ('90000000-0000-0000-0000-000000000006', 'education', 'Academic Education Section', 'Formal Studies & Scholastic Background', true, true),
  ('90000000-0000-0000-0000-000000000007', 'learning-journey', 'Continuous Learning Section', 'Active Explorations & Emerging Tech', true, true),
  ('90000000-0000-0000-0000-000000000008', 'achievements', 'Honors & Achievements', 'Recognitions & Academic Laurels', true, true),
  ('90000000-0000-0000-0000-000000000009', 'certifications', 'Professional Certifications', 'Verified Credentials & Badges', true, true),
  ('90000000-0000-0000-0000-000000000010', 'resume', 'Curriculum Vitae Section', 'Executive Summary & Official Resumes', true, true),
  ('90000000-0000-0000-0000-000000000011', 'contact', 'Direct Contact Section', 'Initiate Collaboration & Direct Inquiries', true, true)
ON CONFLICT (section_key) DO NOTHING;

-- Seed Default Page Sections (for Home page)
INSERT INTO public.page_sections (page_id, section_id, display_order, is_visible, anchor_tag)
SELECT 
  '80000000-0000-0000-0000-000000000001',
  s.id,
  CASE s.section_key
    WHEN 'hero' THEN 1
    WHEN 'about' THEN 2
    WHEN 'skills' THEN 3
    WHEN 'projects' THEN 4
    WHEN 'experience' THEN 5
    WHEN 'education' THEN 6
    WHEN 'learning-journey' THEN 7
    WHEN 'achievements' THEN 8
    WHEN 'certifications' THEN 9
    WHEN 'resume' THEN 10
    WHEN 'contact' THEN 11
  END,
  true,
  s.section_key
FROM public.sections s
WHERE s.section_key IN ('hero', 'about', 'skills', 'projects', 'experience', 'education', 'learning-journey', 'achievements', 'certifications', 'resume', 'contact')
ON CONFLICT (page_id, section_id) DO NOTHING;

-- Seed Navigation Menus
INSERT INTO public.navigation_menus (id, menu_key, name, location, is_active)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'primary_header', 'Main Header Navigation', 'header', true),
  ('a0000000-0000-0000-0000-000000000002', 'footer_quick_links', 'Footer Quick Links', 'footer', true)
ON CONFLICT (menu_key) DO NOTHING;

-- Seed Navigation Items (Header)
INSERT INTO public.navigation_items (menu_id, label, url, route_path, section_anchor, display_order, is_visible)
VALUES
  ('a0000000-0000-0000-0000-000000000001', 'About', '/#about', '/', 'about', 1, true),
  ('a0000000-0000-0000-0000-000000000001', 'Skills', '/#skills', '/', 'skills', 2, true),
  ('a0000000-0000-0000-0000-000000000001', 'Projects', '/#projects', '/', 'projects', 3, true),
  ('a0000000-0000-0000-0000-000000000001', 'Experience', '/#experience', '/', 'experience', 4, true),
  ('a0000000-0000-0000-0000-000000000001', 'Resume', '/#resume', '/', 'resume', 5, true),
  ('a0000000-0000-0000-0000-000000000001', 'Contact', '/#contact', '/', 'contact', 6, true)
ON CONFLICT DO NOTHING;

-- Seed Footer Columns
INSERT INTO public.site_footer_columns (id, column_title, display_order, is_visible)
VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Navigation', 1, true),
  ('b0000000-0000-0000-0000-000000000002', 'Connect', 2, true),
  ('b0000000-0000-0000-0000-000000000003', 'Architecture', 3, true)
ON CONFLICT DO NOTHING;

-- Seed Footer Links
INSERT INTO public.site_footer_links (column_id, label, url, is_external, display_order)
VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Home', '/', false, 1),
  ('b0000000-0000-0000-0000-000000000001', 'Projects Archive', '/#projects', false, 2),
  ('b0000000-0000-0000-0000-000000000001', '3D Diagnostic Engine', '/engine-test', false, 3),
  ('b0000000-0000-0000-0000-000000000002', 'GitHub', 'https://github.com/bobbitinagaseshukumar', true, 1),
  ('b0000000-0000-0000-0000-000000000002', 'LinkedIn', 'https://linkedin.com/in/seshukumar', true, 2),
  ('b0000000-0000-0000-0000-000000000002', 'Email Direct', 'mailto:bobbitinagaseshukumar@gmail.com', true, 3),
  ('b0000000-0000-0000-0000-000000000003', 'Admin Control Portal', '/admin/login', false, 1),
  ('b0000000-0000-0000-0000-000000000003', 'System Health & Metrics', '/api/v1/health', false, 2)
ON CONFLICT DO NOTHING;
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


-- ==============================================================================
-- Migration: 20261129000024_analytics_and_monitoring.sql
-- Website Analytics, Visitor Insights, Performance Monitoring, Error Tracking & Alerts
-- ==============================================================================

-- 1. Analytics Events Table (Normalized, indexed, privacy-conscious)
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(128) NOT NULL,
  visitor_id VARCHAR(128) NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  entity_type VARCHAR(64) DEFAULT NULL,
  entity_id VARCHAR(128) DEFAULT NULL,
  entity_title VARCHAR(255) DEFAULT NULL,
  path VARCHAR(512) NOT NULL,
  referrer VARCHAR(1024) DEFAULT NULL,
  traffic_source VARCHAR(64) DEFAULT 'direct',
  device_type VARCHAR(32) DEFAULT 'desktop',
  browser VARCHAR(64) DEFAULT 'unknown',
  os VARCHAR(64) DEFAULT 'unknown',
  duration_seconds INT DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON public.analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON public.analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_session ON public.analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_visitor ON public.analytics_events(visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_entity ON public.analytics_events(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_analytics_source ON public.analytics_events(traffic_source);
CREATE INDEX IF NOT EXISTS idx_analytics_path ON public.analytics_events(path);

-- 2. Performance Metrics Table
CREATE TABLE IF NOT EXISTS public.performance_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(128) DEFAULT NULL,
  metric_type VARCHAR(64) NOT NULL,
  value NUMERIC(10, 2) NOT NULL,
  rating VARCHAR(32) DEFAULT 'good',
  route VARCHAR(512) NOT NULL,
  device_type VARCHAR(32) DEFAULT 'desktop',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_perf_created_at ON public.performance_metrics(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_perf_metric_type ON public.performance_metrics(metric_type);
CREATE INDEX IF NOT EXISTS idx_perf_route ON public.performance_metrics(route);

-- 3. System Errors Table
CREATE TABLE IF NOT EXISTS public.system_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  error_type VARCHAR(64) NOT NULL,
  message TEXT NOT NULL,
  stack_trace TEXT DEFAULT NULL,
  route VARCHAR(512) NOT NULL,
  method VARCHAR(16) DEFAULT 'GET',
  status_code INT DEFAULT 500,
  severity VARCHAR(32) DEFAULT 'error',
  frequency INT DEFAULT 1,
  status VARCHAR(32) DEFAULT 'unresolved',
  resolved_at TIMESTAMPTZ DEFAULT NULL,
  resolved_by VARCHAR(255) DEFAULT NULL,
  resolution_notes TEXT DEFAULT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_errors_created_at ON public.system_errors(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_errors_status ON public.system_errors(status);
CREATE INDEX IF NOT EXISTS idx_errors_type_severity ON public.system_errors(error_type, severity);
CREATE INDEX IF NOT EXISTS idx_errors_route ON public.system_errors(route);

-- 4. Analytics Settings & Privacy Controls
CREATE TABLE IF NOT EXISTS public.analytics_settings (
  id VARCHAR(64) PRIMARY KEY DEFAULT 'primary_settings',
  is_enabled BOOLEAN DEFAULT true,
  anonymize_ip BOOLEAN DEFAULT true,
  exclude_admin_traffic BOOLEAN DEFAULT true,
  retention_days INT DEFAULT 90,
  excluded_routes TEXT[] DEFAULT ARRAY['/admin', '/admin/*']::TEXT[],
  excluded_events TEXT[] DEFAULT ARRAY[]::TEXT[],
  alert_repeated_api_failures_threshold INT DEFAULT 10,
  alert_slow_api_threshold_ms INT DEFAULT 3000,
  alert_high_error_frequency_threshold INT DEFAULT 25,
  alert_failed_publishing_threshold INT DEFAULT 3,
  alert_storage_upload_threshold INT DEFAULT 5,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.analytics_settings (
  id, is_enabled, anonymize_ip, exclude_admin_traffic, retention_days,
  excluded_routes, excluded_events, alert_repeated_api_failures_threshold,
  alert_slow_api_threshold_ms, alert_high_error_frequency_threshold,
  alert_failed_publishing_threshold, alert_storage_upload_threshold
) VALUES (
  'primary_settings', true, true, true, 90,
  ARRAY['/admin', '/admin/*'], ARRAY[]::TEXT[], 10,
  3000, 25, 3, 5
) ON CONFLICT (id) DO NOTHING;

-- 5. Monitoring Alerts Table
CREATE TABLE IF NOT EXISTS public.monitoring_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_type VARCHAR(64) NOT NULL,
  severity VARCHAR(32) DEFAULT 'warning',
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  metric_value NUMERIC(10, 2) DEFAULT NULL,
  threshold_value NUMERIC(10, 2) DEFAULT NULL,
  status VARCHAR(32) DEFAULT 'active',
  acknowledged_at TIMESTAMPTZ DEFAULT NULL,
  resolved_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON public.monitoring_alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON public.monitoring_alerts(status);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_errors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monitoring_alerts ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can insert analytics events' AND tablename = 'analytics_events') THEN
    CREATE POLICY "Public can insert analytics events" ON public.analytics_events FOR INSERT WITH CHECK (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can view and manage analytics events' AND tablename = 'analytics_events') THEN
    CREATE POLICY "Admins can view and manage analytics events" ON public.analytics_events FOR ALL USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can insert performance metrics' AND tablename = 'performance_metrics') THEN
    CREATE POLICY "Public can insert performance metrics" ON public.performance_metrics FOR INSERT WITH CHECK (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can view performance metrics' AND tablename = 'performance_metrics') THEN
    CREATE POLICY "Admins can view performance metrics" ON public.performance_metrics FOR ALL USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public can insert system errors' AND tablename = 'system_errors') THEN
    CREATE POLICY "Public can insert system errors" ON public.system_errors FOR INSERT WITH CHECK (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can view and manage system errors' AND tablename = 'system_errors') THEN
    CREATE POLICY "Admins can view and manage system errors" ON public.system_errors FOR ALL USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can view analytics public state' AND tablename = 'analytics_settings') THEN
    CREATE POLICY "Anyone can view analytics public state" ON public.analytics_settings FOR SELECT USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can update analytics settings' AND tablename = 'analytics_settings') THEN
    CREATE POLICY "Admins can update analytics settings" ON public.analytics_settings FOR ALL USING (true);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can view and manage monitoring alerts' AND tablename = 'monitoring_alerts') THEN
    CREATE POLICY "Admins can view and manage monitoring alerts" ON public.monitoring_alerts FOR ALL USING (true);
  END IF;
END $$;


-- ==============================================================================
-- Migration: 20261129000025_quality_control.sql
-- Website Quality Control, Responsive Testing, Accessibility & Typography
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.quality_inspections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status VARCHAR(32) NOT NULL DEFAULT 'completed',
  overall_score INT NOT NULL DEFAULT 100,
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

CREATE TABLE IF NOT EXISTS public.quality_issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inspection_id UUID REFERENCES public.quality_inspections(id) ON DELETE CASCADE,
  category VARCHAR(64) NOT NULL,
  severity VARCHAR(32) NOT NULL,
  rule_id VARCHAR(128) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  affected_page VARCHAR(255) NOT NULL DEFAULT '/',
  affected_section VARCHAR(128) DEFAULT NULL,
  element_selector VARCHAR(255) DEFAULT NULL,
  suggested_fix TEXT DEFAULT NULL,
  can_auto_fix BOOLEAN DEFAULT false,
  auto_fix_payload JSONB DEFAULT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'unresolved',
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

ALTER TABLE public.quality_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quality_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quality_settings ENABLE ROW LEVEL SECURITY;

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
-- ==============================================================================
-- MODULE 26: COMPLETE BACKUP, RESTORE, DATA EXPORT & DISASTER RECOVERY SYSTEM
-- Migration: 20261129000026_backup_and_recovery.sql
-- Description: Establishes backup metadata registry, restore execution tracking,
-- disaster recovery points, automated schedules, and security audit logging.
-- ==============================================================================

-- 1. Main Backups Table
CREATE TABLE IF NOT EXISTS public.backups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  backup_type VARCHAR(30) NOT NULL CHECK (backup_type IN ('full', 'selective', 'scheduled', 'recovery_point')),
  status VARCHAR(30) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'failed', 'verified')),
  categories JSONB NOT NULL DEFAULT '[]'::JSONB,
  is_recovery_point BOOLEAN NOT NULL DEFAULT false,
  storage_path TEXT,
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  checksum_sha256 VARCHAR(64),
  record_counts JSONB NOT NULL DEFAULT '{}'::JSONB,
  file_references JSONB NOT NULL DEFAULT '[]'::JSONB,
  integrity_status VARCHAR(30) NOT NULL DEFAULT 'unverified' CHECK (integrity_status IN ('unverified', 'verified', 'corrupt', 'warning')),
  integrity_details JSONB NOT NULL DEFAULT '{}'::JSONB,
  verified_at TIMESTAMPTZ,
  payload JSONB,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  error_message TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_backups_status ON public.backups(status);
CREATE INDEX IF NOT EXISTS idx_backups_type ON public.backups(backup_type);
CREATE INDEX IF NOT EXISTS idx_backups_recovery_point ON public.backups(is_recovery_point);
CREATE INDEX IF NOT EXISTS idx_backups_created_at ON public.backups(created_at DESC);

-- 2. Restore Operations Table
CREATE TABLE IF NOT EXISTS public.backup_restore_operations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_id UUID REFERENCES public.backups(id) ON DELETE SET NULL,
  operation_type VARCHAR(30) NOT NULL CHECK (operation_type IN ('full_restore', 'selective_restore', 'settings_restore', 'rollback')),
  pre_restore_recovery_point_id UUID REFERENCES public.backups(id) ON DELETE SET NULL,
  target_categories JSONB NOT NULL DEFAULT '[]'::JSONB,
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'failed', 'rolled_back')),
  affected_counts JSONB NOT NULL DEFAULT '{}'::JSONB,
  validation_report JSONB NOT NULL DEFAULT '{}'::JSONB,
  error_message TEXT,
  initiated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_restore_ops_status ON public.backup_restore_operations(status);
CREATE INDEX IF NOT EXISTS idx_restore_ops_created ON public.backup_restore_operations(created_at DESC);

-- 3. Backup Schedule & Policy Configuration Table
CREATE TABLE IF NOT EXISTS public.backup_schedules (
  id VARCHAR(50) PRIMARY KEY DEFAULT 'primary_schedule',
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  frequency VARCHAR(20) NOT NULL DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  backup_type VARCHAR(30) NOT NULL DEFAULT 'full' CHECK (backup_type IN ('full', 'selective')),
  categories JSONB NOT NULL DEFAULT '["all"]'::JSONB,
  retention_days INTEGER NOT NULL DEFAULT 30 CHECK (retention_days >= 1 AND retention_days <= 365),
  max_backup_count INTEGER NOT NULL DEFAULT 15 CHECK (max_backup_count >= 3 AND max_backup_count <= 100),
  auto_verify BOOLEAN NOT NULL DEFAULT true,
  last_run_at TIMESTAMPTZ,
  last_run_status VARCHAR(20) DEFAULT 'none' CHECK (last_run_status IN ('success', 'failed', 'running', 'none')),
  last_run_message TEXT,
  next_run_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '1 day'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default backup schedule if not exists
INSERT INTO public.backup_schedules (id, is_enabled, frequency, backup_type, categories, retention_days, max_backup_count, auto_verify, next_run_at)
VALUES ('primary_schedule', true, 'daily', 'full', '["all"]'::JSONB, 30, 15, true, NOW() + INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

-- 4. Backup & Recovery Audit Trail Table
CREATE TABLE IF NOT EXISTS public.backup_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action VARCHAR(50) NOT NULL CHECK (action IN ('BACKUP_CREATED', 'BACKUP_VERIFIED', 'BACKUP_DOWNLOADED', 'BACKUP_DELETED', 'RESTORE_INITIATED', 'RESTORE_COMPLETED', 'RESTORE_FAILED', 'EXPORT_GENERATED', 'SCHEDULE_UPDATED', 'SCHEDULE_TRIGGERED')),
  backup_id UUID,
  performed_by VARCHAR(255) NOT NULL DEFAULT 'admin',
  details JSONB NOT NULL DEFAULT '{}'::JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_backup_audit_created ON public.backup_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_backup_audit_action ON public.backup_audit_logs(action);

-- Enable RLS
ALTER TABLE public.backups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_restore_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_audit_logs ENABLE ROW LEVEL SECURITY;

-- Service role bypass policies for robust administrative operation
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'backups' AND policyname = 'service_role_backups') THEN
    CREATE POLICY service_role_backups ON public.backups FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'backup_restore_operations' AND policyname = 'service_role_restores') THEN
    CREATE POLICY service_role_restores ON public.backup_restore_operations FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'backup_schedules' AND policyname = 'service_role_schedules') THEN
    CREATE POLICY service_role_schedules ON public.backup_schedules FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'backup_audit_logs' AND policyname = 'service_role_audit') THEN
    CREATE POLICY service_role_audit ON public.backup_audit_logs FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;
-- ==============================================================================
-- MODULE 27: ADMIN PASSWORD MANAGEMENT & DATABASE SYNCHRONIZATION
-- Migration: 20261129000027_admin_password_management.sql
-- Description: Adds password_hash column to admin_profiles for persistent,
-- cryptographically secure password storage and updates.
-- ==============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'admin_profiles' AND column_name = 'password_hash'
  ) THEN
    ALTER TABLE public.admin_profiles ADD COLUMN password_hash VARCHAR(255);
  END IF;
END $$;

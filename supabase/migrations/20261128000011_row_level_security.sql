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

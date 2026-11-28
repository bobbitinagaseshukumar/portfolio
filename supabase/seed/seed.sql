-- ==============================================================================
-- NAGA SESHU KUMAR PORTFOLIO — IDEMPOTENT DEVELOPMENT SEED DATA
-- Seed File: supabase/seed/seed.sql
-- ==============================================================================

-- 1. Admin Roles Seed
INSERT INTO public.admin_roles (name, slug, role_type, description)
VALUES
  ('Super Administrator', 'super-admin', 'super_admin', 'Full platform authority'),
  ('Content Editor', 'content-editor', 'editor', 'Can modify portfolio content and sections')
ON CONFLICT (slug) DO NOTHING;

-- 2. Core Profile Seed (Verified Naga Seshu Kumar details)
INSERT INTO public.profiles (
  id, name, title, tagline, bio, email, location, college, degree, cgpa, graduation_year, github_url, is_published
)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Naga Seshu Kumar',
  'Future Full-Stack Software Engineer & AI/ML Enthusiast',
  'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
  'Computer Science and Machine Learning undergraduate at Vignan Lara Institute of Technology & Science (Batch of 2029, CGPA: 9.2). Specializing in modern web applications, scalable architectures, and 3D web technologies.',
  'nagaseshukumarbobbiti@gmail.com',
  'Andhra Pradesh, India',
  'Vignan Lara Institute of Technology & Science',
  'B.Tech — CSM (Computer Science & Machine Learning)',
  9.20,
  2029,
  'https://github.com/bobbitinagaseshukumar',
  true
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  college = EXCLUDED.college,
  degree = EXCLUDED.degree,
  cgpa = EXCLUDED.cgpa,
  graduation_year = EXCLUDED.graduation_year;

-- 3. Profile Social Links Seed
INSERT INTO public.profile_social_links (profile_id, platform, url, icon_key, display_order)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'GitHub', 'https://github.com/bobbitinagaseshukumar', 'github', 1),
  ('00000000-0000-0000-0000-000000000001', 'LinkedIn', 'https://linkedin.com', 'linkedin', 2),
  ('00000000-0000-0000-0000-000000000001', 'Email', 'mailto:nagaseshukumarbobbiti@gmail.com', 'mail', 3)
ON CONFLICT DO NOTHING;

-- 4. Education Seed (Verified Academic History)
INSERT INTO public.education (
  profile_id, institution, degree, field_of_study, start_date, end_date, is_current, grade_score, description, display_order, is_published
)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Vignan Lara Institute of Technology & Science',
  'B.Tech',
  'Computer Science and Machine Learning (CSM)',
  '2025-08-01',
  '2029-06-30',
  true,
  'CGPA: 9.2',
  'Specializing in Data Structures, Machine Learning algorithms, Modern Web Architecture, and Scalable Software Systems.',
  1,
  true
)
ON CONFLICT DO NOTHING;

-- 5. Skill Categories Seed
INSERT INTO public.skill_categories (id, name, slug, display_order)
VALUES
  ('10000000-0000-0000-0000-000000000001', 'Programming Languages', 'languages', 1),
  ('10000000-0000-0000-0000-000000000002', 'Frontend Engineering', 'frontend', 2),
  ('10000000-0000-0000-0000-000000000003', 'Backend & Cloud', 'backend', 3),
  ('10000000-0000-0000-0000-000000000004', 'Databases', 'database', 4),
  ('10000000-0000-0000-0000-000000000005', 'Creative 3D Tech', 'creative-tech', 5)
ON CONFLICT (slug) DO NOTHING;

-- 6. Skills Seed
INSERT INTO public.skills (category_id, name, icon_key, proficiency_level, percentage, display_order, is_featured, is_published)
VALUES
  ('10000000-0000-0000-0000-000000000001', 'Python', 'code', 'advanced', 90, 1, true, true),
  ('10000000-0000-0000-0000-000000000001', 'Java', 'coffee', 'advanced', 85, 2, true, true),
  ('10000000-0000-0000-0000-000000000001', 'JavaScript (ES6+)', 'file-code', 'advanced', 90, 3, true, true),
  ('10000000-0000-0000-0000-000000000002', 'React', 'layers', 'advanced', 92, 1, true, true),
  ('10000000-0000-0000-0000-000000000002', 'Tailwind CSS', 'layout', 'expert', 95, 2, true, true),
  ('10000000-0000-0000-0000-000000000003', 'Node.js & Express', 'server', 'advanced', 85, 1, true, true),
  ('10000000-0000-0000-0000-000000000004', 'PostgreSQL / Supabase', 'database', 'advanced', 88, 1, true, true),
  ('10000000-0000-0000-0000-000000000005', 'Three.js / WebGL', 'box', 'advanced', 86, 1, true, true)
ON CONFLICT DO NOTHING;

-- 7. Technologies Seed
INSERT INTO public.technologies (name, slug, icon_key, color, category)
VALUES
  ('Three.js', 'threejs', 'box', '#049ef4', '3D'),
  ('React', 'react', 'layers', '#61dafb', 'Frontend'),
  ('TypeScript', 'typescript', 'code', '#3178c6', 'Languages'),
  ('Node.js', 'nodejs', 'server', '#339933', 'Backend'),
  ('Supabase', 'supabase', 'database', '#3ecf8e', 'Database'),
  ('Tailwind CSS', 'tailwindcss', 'layout', '#38bdf8', 'Frontend'),
  ('GSAP', 'gsap', 'sparkles', '#88ce02', 'Animation')
ON CONFLICT (slug) DO NOTHING;

-- 8. Project Categories Seed
INSERT INTO public.project_categories (name, slug, description, display_order)
VALUES
  ('Creative Engineering', 'creative-engineering', 'Real-time 3D and interactive WebGL experiences', 1),
  ('Full-Stack Web', 'full-stack-web', 'Scalable modern web applications and developer tools', 2)
ON CONFLICT (slug) DO NOTHING;

-- 9. Projects Seed
INSERT INTO public.projects (
  id, profile_id, title, slug, tagline, description, status, github_url, is_featured, display_order
)
VALUES
  (
    '20000000-0000-0000-0000-000000000001',
    '00000000-0000-0000-0000-000000000001',
    'Real-Time 3D Hulk Ground Smash Cinematic Portfolio',
    'real-time-3d-hulk-ground-smash',
    'Full-screen 3D WebGL ground smash intro with procedural physics debris and camera trauma.',
    'A real-time 3D superhero introduction built with Three.js, procedural mesh rigging, custom GLSL lighting shaders, procedural Web Audio synthesizers, and GSAP camera trauma shake effects.',
    'published',
    'https://github.com/bobbitinagaseshukumar/portfolio',
    true,
    1
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    '00000000-0000-0000-0000-000000000001',
    'Full-Stack Developer CMS & Admin Portal',
    'full-stack-developer-cms-admin-portal',
    'Multi-tier content management system with Supabase backend and interactive 3D effects.',
    'An enterprise-grade portfolio CMS featuring Node.js Express REST API, Row Level Security in Supabase PostgreSQL, real-time cybernetic 3D background, and multi-theme customization.',
    'published',
    'https://github.com/bobbitinagaseshukumar',
    true,
    2
  )
ON CONFLICT (slug) DO NOTHING;

-- 10. Site Settings Seed
INSERT INTO public.site_settings (
  id, site_title, meta_description, active_theme, enable_cinematic_intro, audio_default_on
)
VALUES (
  '30000000-0000-0000-0000-000000000001',
  'Naga Seshu Kumar | Cinematic Developer Portfolio',
  'Personal developer portfolio of Naga Seshu Kumar (B.Tech CSM at Vignan Lara Institute). Real-time 3D graphics, scroll synchronized chapters, and full-stack architecture.',
  'emerald',
  true,
  true
)
ON CONFLICT (id) DO NOTHING;

-- 11. Site Sections Seed
INSERT INTO public.site_sections (section_key, name, display_title, is_enabled, display_order)
VALUES
  ('hero', 'Hero Banner', 'Seshu Kumar', true, 1),
  ('about', 'About Me', 'About My Journey', true, 2),
  ('skills', 'Skills & Tech', 'Skills & Technologies', true, 3),
  ('projects', 'Projects', 'Featured Case Studies', true, 4),
  ('education', 'Education', 'Academic Background', true, 5),
  ('learning', 'Learning Journey', 'Continuous Growth', true, 6),
  ('achievements', 'Achievements', 'Academic Honors', true, 7),
  ('certifications', 'Certifications', 'Verified Credentials', true, 8),
  ('resume', 'Resume', 'Curriculum Vitae', true, 9),
  ('contact', 'Contact', 'Get In Touch', true, 10)
ON CONFLICT (section_key) DO NOTHING;

-- 12. Site Navigation Seed
INSERT INTO public.site_navigation (label, path, section_anchor, display_order, is_visible)
VALUES
  ('About', '/#about', 'about', 1, true),
  ('Skills', '/#skills', 'skills', 2, true),
  ('Projects', '/#projects', 'projects', 3, true),
  ('Education', '/#education', 'education', 4, true),
  ('Journey', '/#learning', 'learning', 5, true),
  ('Achievements', '/#achievements', 'achievements', 6, true),
  ('Contact', '/#contact', 'contact', 7, true)
ON CONFLICT DO NOTHING;

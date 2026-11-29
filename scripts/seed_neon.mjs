import dotenv from 'dotenv';
import pg from 'pg';
dotenv.config();

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ Error: DATABASE_URL is not set in environment or .env file');
  process.exit(1);
}

async function seedData() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    console.log('Connected to database for baseline seeding...');

    // 1. Seed Profile
    const profileId = '00000000-0000-0000-0000-000000000001';
    await client.query(`
      INSERT INTO public.profiles (
        id, name, title, tagline, bio, short_intro, about_heading, about_description,
        college, degree, cgpa, graduation_year, email, phone, location,
        availability_status, interests, career_objectives, is_published, is_draft
      ) VALUES (
        $1,
        'Naga Seshu Kumar',
        'Full-Stack Developer & AI Systems Engineer',
        'B.Tech CSM Student at Vignan Lara Institute of Technology & Science',
        'Passionate computer science student specializing in Machine Learning, modern web engineering with React & Node.js, and scalable cloud architectures.',
        'Building modern web architectures, neural AI engines, and responsive user experiences.',
        'Academic Foundation & Vision',
        'Undergraduate in Computer Science & Machine Learning maintaining a verified 9.2 CGPA at Vignan Lara Institute. Focused on full-stack application development, distributed backend systems, and applied artificial intelligence.',
        'Vignan Lara Institute of Technology & Science',
        'B.Tech — CSM',
        '9.2',
        '2029',
        'nagaseshukumarbobbiti@gmail.com',
        '+91 93902 49195',
        'Guntur, Andhra Pradesh, India',
        'Available for Internships & Projects',
        ARRAY['Full-Stack Development', 'Machine Learning', 'Systems Architecture', 'Cloud Infrastructure', 'Interactive 3D UI'],
        ARRAY['Build high-impact scalable software systems', 'Advance applied AI reasoning architectures', 'Deliver production full-stack platforms'],
        true,
        false
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        cgpa = EXCLUDED.cgpa,
        college = EXCLUDED.college,
        degree = EXCLUDED.degree;
    `, [profileId]);
    console.log('✅ Profile seeded.');

    // 2. Seed Admin Role and Profile
    const roleRes = await client.query(`
      SELECT id FROM public.admin_roles WHERE name = 'super_admin' LIMIT 1;
    `);
    let roleId = roleRes.rows[0]?.id;

    if (!roleId) {
      const newRole = await client.query(`
        INSERT INTO public.admin_roles (name, slug, description)
        VALUES ('super_admin', 'super-admin', 'Full administrator privileges')
        RETURNING id;
      `);
      roleId = newRole.rows[0].id;
    }

    await client.query(`
      INSERT INTO public.admin_profiles (
        id, email, full_name, role_id, is_active
      ) VALUES (
        $1,
        'nagaseshukumarbobbiti@gmail.com',
        'Naga Seshu Kumar',
        $2,
        true
      )
      ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        role_id = EXCLUDED.role_id;
    `, [profileId, roleId]);
    console.log('✅ Admin Profile seeded.');

    // 3. Seed Document Categories
    await client.query(`
      INSERT INTO public.document_categories (name, slug, description)
      VALUES 
        ('Academic Documents', 'academic-documents', 'Transcripts, grade sheets, university credentials, and coursework reports'),
        ('Certificates', 'certificates', 'Verified licenses, course completion, and technical certifications'),
        ('Achievements', 'achievements', 'Awards, hackathon acknowledgments, honors, and recognition letters'),
        ('Project Documentation', 'project-documentation', 'Software architecture specifications, project guides, and technical whitepapers'),
        ('Technical Documents', 'technical-documents', 'System design sheets, algorithm proofs, and engineering notes'),
        ('Resume-related Documents', 'resume-related', 'Curriculum vitae attachments, references, and dossiers'),
        ('General Documents', 'general', 'General documents, letters, and miscellaneous records')
      ON CONFLICT (slug) DO NOTHING;
    `);
    console.log('✅ Document categories verified.');

    // 4. Seed Resume Versions
    await client.query(`
      INSERT INTO public.resume_versions (
        id, profile_id, version_name, title, description, category,
        file_url, file_name, file_size_bytes, mime_type, version_label, version_number,
        is_default, is_active, is_visible, is_draft, is_archived, status, display_order, download_count
      ) VALUES 
      (
        '11111111-0000-0000-0000-000000000001',
        $1,
        'v2.4 — Production Edition',
        'Full-Stack Developer Resume (Primary Dossier)',
        'Comprehensive software engineering resume emphasizing React, TypeScript, Node.js/Express, PostgreSQL, REST APIs, and production deployments.',
        'Full-Stack Developer',
        '/assets/resume.pdf',
        'Naga_Seshu_Kumar_FullStack_Resume_v2.4.pdf',
        245760,
        'application/pdf',
        'v2.4 — Production Edition',
        '2.4',
        true,
        true,
        true,
        false,
        false,
        'published',
        1,
        42
      ),
      (
        '11111111-0000-0000-0000-000000000002',
        $1,
        'v2.1 — Specialization Edition',
        'AI & Machine Learning Engineering Resume',
        'Focused curriculum resume highlighting Python, data structures, machine learning reasoning algorithms, and Computer Science & Machine Learning (CSM) coursework.',
        'AI/ML Developer',
        '/assets/resume.pdf',
        'Naga_Seshu_Kumar_AIML_Resume_v2.1.pdf',
        218112,
        'application/pdf',
        'v2.1 — Specialization Edition',
        '2.1',
        false,
        false,
        true,
        false,
        false,
        'published',
        2,
        19
      ),
      (
        '11111111-0000-0000-0000-000000000003',
        $1,
        'v1.8 — Academic Dossier',
        'Undergraduate Academic Curriculum & Coursework Vitae',
        'Official academic dossier detailing Vignan Lara Institute B.Tech CSM coursework, verified CGPA of 9.2, core computer science foundations, and 2029 graduation target.',
        'Academic',
        '/assets/resume.pdf',
        'Naga_Seshu_Kumar_Academic_CV_v1.8.pdf',
        184320,
        'application/pdf',
        'v1.8 — Academic Dossier',
        '1.8',
        false,
        false,
        true,
        false,
        false,
        'published',
        3,
        14
      )
      ON CONFLICT (id) DO NOTHING;
    `, [profileId]);
    console.log('✅ Resumes seeded.');

    // 5. Seed Documents
    await client.query(`
      INSERT INTO public.documents (
        id, title, description, category_name, file_url, file_name, file_type, file_extension,
        file_size_bytes, mime_type, visibility, status, is_featured, display_order, download_count,
        related_section, tags
      ) VALUES
      (
        '22222222-0000-0000-0000-000000000001',
        'B.Tech Computer Science & Machine Learning — Semester Grade Sheet',
        'Verified first-year academic grade sheet from Vignan Lara Institute of Technology & Science confirming 9.2 CGPA in CSM.',
        'Academic Documents',
        '/assets/resume.pdf',
        'Naga_Seshu_Kumar_Semester_GradeSheet_VLITS.pdf',
        'pdf',
        'pdf',
        345088,
        'application/pdf',
        'public',
        'published',
        true,
        1,
        28,
        'education',
        ARRAY['Academics', 'CGPA 9.2', 'VLITS', 'CSM']
      ),
      (
        '22222222-0000-0000-0000-000000000002',
        'Neural Decision Engine — System Architecture Whitepaper',
        'Technical design paper illustrating multi-agent reasoning graphs, neural fallback pipelines, and subagent state machines.',
        'Project Documentation',
        '/assets/resume.pdf',
        'Neural_Decision_Engine_Architecture_Spec.pdf',
        'pdf',
        'pdf',
        524288,
        'application/pdf',
        'public',
        'published',
        true,
        2,
        17,
        'projects',
        ARRAY['Architecture', 'Machine Learning', 'System Design', 'AI']
      ),
      (
        '22222222-0000-0000-0000-000000000003',
        'Python Algorithmic Mastery & Problem Solving Credential',
        'Official credential verification acknowledging comprehensive mastery of algorithmic complexity, data structures, and Python paradigms.',
        'Certificates',
        'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
        'Python_Algorithms_Certificate_Verified.png',
        'image',
        'png',
        419430,
        'image/png',
        'public',
        'published',
        false,
        3,
        11,
        'certifications',
        ARRAY['Python', 'Certificate', 'Data Structures']
      )
      ON CONFLICT (id) DO NOTHING;
    `);
    console.log('✅ Documents seeded.');

    console.log('\n🎉 Database successfully seeded with baseline data!');
  } catch (err) {
    console.error('❌ Seeding error:', err);
  } finally {
    await client.end();
  }
}

seedData();

import dotenv from 'dotenv';
import pg from 'pg';
dotenv.config();

const { Client } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('❌ Error: DATABASE_URL is not set');
  process.exit(1);
}

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

async function runMigration() {
  await client.connect();
  console.log('🚀 Connected to Neon PostgreSQL. Running Master Customization Migration...');

  await client.query('BEGIN');

  try {
    // 1. Enhance site_general_settings with SEO, Branding & Accessibility
    await client.query(`
      ALTER TABLE public.site_general_settings
      ADD COLUMN IF NOT EXISTS logo_url TEXT,
      ADD COLUMN IF NOT EXISTS favicon_url TEXT,
      ADD COLUMN IF NOT EXISTS browser_title VARCHAR(200) DEFAULT 'Naga Seshu Kumar | Full Stack Developer & AI/ML Enthusiast',
      ADD COLUMN IF NOT EXISTS default_seo_description TEXT DEFAULT 'Personal developer portfolio of Naga Seshu Kumar showcasing full-stack engineering, machine learning projects, academic achievements, and certifications.',
      ADD COLUMN IF NOT EXISTS website_url TEXT DEFAULT 'https://nagaseshukumar.dev',
      ADD COLUMN IF NOT EXISTS social_share_image_url TEXT,
      ADD COLUMN IF NOT EXISTS og_title VARCHAR(200) DEFAULT 'Naga Seshu Kumar — Full Stack Developer Portfolio',
      ADD COLUMN IF NOT EXISTS og_description TEXT DEFAULT 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
      ADD COLUMN IF NOT EXISTS canonical_url TEXT DEFAULT 'https://nagaseshukumar.dev',
      ADD COLUMN IF NOT EXISTS robots_settings VARCHAR(100) DEFAULT 'index, follow',
      ADD COLUMN IF NOT EXISTS sitemap_url TEXT DEFAULT 'https://nagaseshukumar.dev/sitemap.xml',
      ADD COLUMN IF NOT EXISTS robots_txt TEXT DEFAULT E'User-agent: *\\nAllow: /\\nSitemap: https://nagaseshukumar.dev/sitemap.xml',
      ADD COLUMN IF NOT EXISTS accessibility_settings JSONB DEFAULT '{"fontSizeScale": 100, "reducedMotion": false, "highContrast": false, "visibleFocusRing": true}'::jsonb;
    `);
    console.log('✅ site_general_settings enhanced.');

    // Ensure a default record in site_general_settings
    const genCheck = await client.query('SELECT COUNT(*) FROM public.site_general_settings');
    if (Number(genCheck.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO public.site_general_settings (
          site_title, tagline, contact_email, default_locale, timezone, copyright_notice,
          is_maintenance_mode, maintenance_message, browser_title, default_seo_description,
          website_url, og_title, og_description, canonical_url, robots_settings
        ) VALUES (
          'Naga Seshu Kumar Portfolio',
          'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
          'nagaseshukumarbobbiti@gmail.com',
          'en-US',
          'Asia/Kolkata',
          '© 2026 Naga Seshu Kumar. All rights reserved.',
          false,
          'Portfolio is currently undergoing scheduled performance enhancements. Please check back shortly.',
          'Naga Seshu Kumar | Full Stack Developer & AI/ML Enthusiast',
          'Personal developer portfolio of Naga Seshu Kumar showcasing full-stack engineering, machine learning projects, academic achievements, and certifications.',
          'https://nagaseshukumar.dev',
          'Naga Seshu Kumar — Full Stack Developer Portfolio',
          'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
          'https://nagaseshukumar.dev',
          'index, follow'
        )
      `);
      console.log('✅ Seeded default site_general_settings.');
    }

    // 2. Navigation items seed
    const navCheck = await client.query('SELECT COUNT(*) FROM public.navigation_items');
    if (Number(navCheck.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO public.navigation_items (label, url, route_path, section_anchor, display_order, is_visible, is_external, badge_text)
        VALUES
          ('Home', '#hero', '/', 'hero', 1, true, false, NULL),
          ('About', '#about', '/', 'about', 2, true, false, NULL),
          ('Skills', '#skills', '/', 'skills', 3, true, false, NULL),
          ('Projects', '#projects', '/', 'projects', 4, true, false, 'Showcase'),
          ('Education', '#education', '/', 'education', 5, true, false, NULL),
          ('Experience', '#experience', '/', 'experience', 6, true, false, NULL),
          ('Achievements', '#achievements', '/', 'achievements', 7, true, false, NULL),
          ('Certifications', '#certifications', '/', 'certifications', 8, true, false, NULL),
          ('Resume', '#resume', '/', 'resume', 9, true, false, 'CV'),
          ('Contact', '#contact', '/', 'contact', 10, true, false, NULL)
      `);
      console.log('✅ Seeded default navigation items.');
    }

    // 3. Sections & Section Configurations seed
    const secCheck = await client.query('SELECT COUNT(*) FROM public.sections');
    if (Number(secCheck.rows[0].count) === 0) {
      const defaultSections = [
        { key: 'hero', name: 'Hero Banner', title: 'Hi, I’m Naga Seshu Kumar', subtitle: 'Full Stack Developer · Student Developer', order: 1 },
        { key: 'about', name: 'About & Academic Bio', title: 'Background & Mission', subtitle: 'Computer Science & Machine Learning (Batch of 2029)', order: 2 },
        { key: 'skills', name: 'Technical Skills Matrix', title: 'Core Competencies & Stack', subtitle: 'Languages, Frameworks, AI/ML, and Cloud Architecture', order: 3 },
        { key: 'projects', name: 'Featured Projects Showcase', title: 'Engineering & AI Deployments', subtitle: 'Production Web Apps, Machine Learning Models, and Systems', order: 4 },
        { key: 'education', name: 'Education & Academics', title: 'Academic Foundation', subtitle: 'Vignan Lara Institute of Technology & Science (CGPA: 9.2)', order: 5 },
        { key: 'experience', name: 'Work Experience & Internships', title: 'Industry & Research Experience', subtitle: 'Practical engineering and real-world project contributions', order: 6 },
        { key: 'achievements', name: 'Honors & Achievements', title: 'Academic Honors & Contests', subtitle: 'Competitive programming ranks and hackathon achievements', order: 7 },
        { key: 'certifications', name: 'Licenses & Certifications', title: 'Verified Professional Credentials', subtitle: 'Industry-standard cloud, security, and developer credentials', order: 8 },
        { key: 'resume', name: 'Resume & Curriculum Vitae', title: 'Curriculum Vitae', subtitle: 'Comprehensive technical background and career credentials', order: 9 },
        { key: 'contact', name: 'Contact & Collaboration', title: 'Get In Touch', subtitle: 'Direct inquiries, mentorship, and engineering collaborations', order: 10 }
      ];

      for (const s of defaultSections) {
        const secRes = await client.query(
          `INSERT INTO public.sections (section_key, name, display_title, subtitle, is_enabled, is_system)
           VALUES ($1, $2, $3, $4, true, true)
           RETURNING id`,
          [s.key, s.name, s.title, s.subtitle]
        );
        const secId = secRes.rows[0].id;

        await client.query(
          `INSERT INTO public.section_configurations (section_id, layout_variant, background_type, alignment, padding_y, settings)
           VALUES ($1, 'default', 'white', 'center', '96px', $2)`,
          [secId, JSON.stringify({ displayOrder: s.order, showHeader: true, animationVariant: 'fade-up' })]
        );
      }
      console.log('✅ Seeded default sections and configurations.');
    }

    await client.query('COMMIT');
    console.log('🎉 MASTER CUSTOMIZATION MIGRATION COMPLETED SUCCESSFULLY!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runMigration().catch(console.error);

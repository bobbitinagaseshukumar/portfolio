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
  console.log('🚀 Connected to Neon PostgreSQL. Running Appearance & Customization Migration...');

  await client.query('BEGIN');

  try {
    // 1. Font Library Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.font_library (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        family VARCHAR(100) NOT NULL UNIQUE,
        category VARCHAR(50) NOT NULL DEFAULT 'sans-serif',
        weights INTEGER[] NOT NULL DEFAULT '{300, 400, 500, 600, 700}',
        source VARCHAR(50) NOT NULL DEFAULT 'google',
        file_url TEXT,
        file_format VARCHAR(20),
        license TEXT DEFAULT 'SIL Open Font License',
        is_active BOOLEAN NOT NULL DEFAULT true,
        is_default BOOLEAN NOT NULL DEFAULT false,
        preview_text TEXT DEFAULT 'The quick brown fox jumps over the lazy dog',
        usage_count INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_font_library_category ON public.font_library(category);
      CREATE INDEX IF NOT EXISTS idx_font_library_is_active ON public.font_library(is_active);
    `);
    console.log('✅ font_library table ready.');

    // 2. Font Presets Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.font_presets (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        category VARCHAR(50) DEFAULT 'modern',
        config JSONB NOT NULL,
        is_ai_generated BOOLEAN NOT NULL DEFAULT false,
        ai_prompt TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_font_presets_slug ON public.font_presets(slug);
    `);
    console.log('✅ font_presets table ready.');

    // 3. Enhance site_typography_settings
    await client.query(`
      ALTER TABLE public.site_typography_settings
      ADD COLUMN IF NOT EXISTS global_font_family VARCHAR(100) DEFAULT 'Inter',
      ADD COLUMN IF NOT EXISTS global_font_weight INTEGER DEFAULT 400,
      ADD COLUMN IF NOT EXISTS global_font_size_px INTEGER DEFAULT 16,
      ADD COLUMN IF NOT EXISTS global_line_height NUMERIC DEFAULT 1.6,
      ADD COLUMN IF NOT EXISTS global_letter_spacing VARCHAR(20) DEFAULT 'normal',
      ADD COLUMN IF NOT EXISTS heading_font_weight INTEGER DEFAULT 700,
      ADD COLUMN IF NOT EXISTS subheading_font_weight INTEGER DEFAULT 600,
      ADD COLUMN IF NOT EXISTS body_font_weight INTEGER DEFAULT 400,
      ADD COLUMN IF NOT EXISTS button_font_family VARCHAR(100) DEFAULT 'Inter',
      ADD COLUMN IF NOT EXISTS button_font_weight INTEGER DEFAULT 600,
      ADD COLUMN IF NOT EXISTS section_overrides JSONB DEFAULT '{}'::jsonb,
      ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1;
    `);
    console.log('✅ site_typography_settings columns enhanced.');

    // 4. Site Themes Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.site_themes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        preview_image_url TEXT,
        is_active BOOLEAN NOT NULL DEFAULT false,
        is_preset BOOLEAN NOT NULL DEFAULT false,
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        version INTEGER NOT NULL DEFAULT 1,
        colors JSONB NOT NULL,
        layout JSONB NOT NULL,
        visual_effects JSONB NOT NULL,
        typography JSONB NOT NULL,
        components JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_site_themes_slug ON public.site_themes(slug);
      CREATE INDEX IF NOT EXISTS idx_site_themes_is_active ON public.site_themes(is_active);
      CREATE INDEX IF NOT EXISTS idx_site_themes_status ON public.site_themes(status);
    `);
    console.log('✅ site_themes table ready.');

    // 5. Theme History Table (Versioning & Rollback)
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.theme_history (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        theme_id UUID REFERENCES public.site_themes(id) ON DELETE CASCADE,
        version INTEGER NOT NULL,
        action VARCHAR(50) NOT NULL,
        snapshot JSONB NOT NULL,
        created_by VARCHAR(255) DEFAULT 'System Admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_theme_history_theme_id ON public.theme_history(theme_id);
    `);
    console.log('✅ theme_history table ready.');

    // 6. Social Link Categories Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.social_link_categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        display_order INTEGER NOT NULL DEFAULT 0,
        is_visible BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_social_link_categories_slug ON public.social_link_categories(slug);
    `);
    console.log('✅ social_link_categories table ready.');

    // 7. Enhance profile_social_links Table
    await client.query(`
      ALTER TABLE public.profile_social_links
      ALTER COLUMN profile_id DROP NOT NULL,
      ALTER COLUMN profile_id SET DEFAULT '00000000-0000-0000-0000-000000000001',
      ADD COLUMN IF NOT EXISTS category_slug VARCHAR(100) DEFAULT 'developer-profiles',
      ADD COLUMN IF NOT EXISTS title VARCHAR(150),
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS custom_icon_url TEXT,
      ADD COLUMN IF NOT EXISTS custom_svg TEXT,
      ADD COLUMN IF NOT EXISTS display_locations TEXT[] DEFAULT ARRAY['footer', 'contact'],
      ADD COLUMN IF NOT EXISTS appearance_mode VARCHAR(50) DEFAULT 'icon_text',
      ADD COLUMN IF NOT EXISTS appearance_custom JSONB DEFAULT '{}'::jsonb,
      ADD COLUMN IF NOT EXISTS open_in_new_tab BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS tooltip_text VARCHAR(200),
      ADD COLUMN IF NOT EXISTS badge_text VARCHAR(100),
      ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active',
      ADD COLUMN IF NOT EXISTS verification_status VARCHAR(50) DEFAULT 'verified',
      ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS verification_error TEXT,
      ADD COLUMN IF NOT EXISTS click_count INTEGER DEFAULT 0,
      ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

      CREATE INDEX IF NOT EXISTS idx_profile_social_links_category ON public.profile_social_links(category_slug);
      CREATE INDEX IF NOT EXISTS idx_profile_social_links_status ON public.profile_social_links(status);
    `);
    console.log('✅ profile_social_links enhanced.');

    // 8. Seed Default Categories
    await client.query(`
      INSERT INTO public.social_link_categories (name, slug, description, display_order, is_visible)
      VALUES 
        ('Developer Profiles', 'developer-profiles', 'GitHub, GitLab, Bitbucket, and source control platforms', 1, true),
        ('Coding & Competitive Platforms', 'coding-platforms', 'LeetCode, CodeChef, HackerRank, Codeforces, GeeksforGeeks', 2, true),
        ('Professional Networks', 'professional-networks', 'LinkedIn, Polywork, ReadCV, and work credentials', 3, true),
        ('Direct Contact & Chat', 'direct-contact', 'Email, Telephone, WhatsApp, Telegram, and instant messaging', 4, true),
        ('Social Media', 'social-media', 'X (Twitter), YouTube, Instagram, Facebook, and creative channels', 5, true),
        ('Personal Projects & Blogs', 'personal-projects', 'Personal portfolio, technical blogs, Substack, Medium, Dev.to', 6, true),
        ('Research & Publications', 'research-publications', 'Google Scholar, ResearchGate, arXiv, and whitepapers', 7, true),
        ('Design & Creative Portfolios', 'design-creative', 'Figma, Behance, Dribbble, and interactive prototypes', 8, true)
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description;
    `);
    console.log('✅ Seeded social link categories.');

    // 9. Seed Curated Font Library
    await client.query(`
      INSERT INTO public.font_library (family, category, weights, source, license, is_active, is_default)
      VALUES 
        ('Inter', 'sans-serif', '{300, 400, 500, 600, 700, 800}', 'google', 'SIL Open Font License', true, true),
        ('Plus Jakarta Sans', 'sans-serif', '{400, 500, 600, 700, 800}', 'google', 'SIL Open Font License', true, false),
        ('Outfit', 'sans-serif', '{300, 400, 500, 600, 700, 800}', 'google', 'SIL Open Font License', true, false),
        ('Space Grotesk', 'display', '{400, 500, 600, 700}', 'google', 'SIL Open Font License', true, false),
        ('Syne', 'display', '{500, 600, 700, 800}', 'google', 'SIL Open Font License', true, false),
        ('Fira Code', 'monospace', '{400, 500, 600, 700}', 'google', 'SIL Open Font License', true, false),
        ('JetBrains Mono', 'monospace', '{400, 500, 600, 700}', 'google', 'Apache 2.0', true, false),
        ('Playfair Display', 'serif', '{400, 500, 600, 700}', 'google', 'SIL Open Font License', true, false),
        ('Lora', 'serif', '{400, 500, 600}', 'google', 'SIL Open Font License', true, false),
        ('Cinzel', 'serif', '{500, 600, 700}', 'google', 'SIL Open Font License', true, false),
        ('Caveat', 'handwriting', '{400, 600, 700}', 'google', 'SIL Open Font License', true, false),
        ('Dancing Script', 'handwriting', '{500, 600, 700}', 'google', 'SIL Open Font License', true, false),
        ('Orbitron', 'display', '{500, 600, 700, 800}', 'google', 'SIL Open Font License', true, false),
        ('Montserrat', 'sans-serif', '{400, 500, 600, 700}', 'google', 'SIL Open Font License', true, false),
        ('Geist', 'sans-serif', '{300, 400, 500, 600, 700}', 'google', 'SIL Open Font License', true, false),
        ('Geist Mono', 'monospace', '{400, 500, 600}', 'google', 'SIL Open Font License', true, false),
        ('Roboto Slab', 'serif', '{400, 500, 600, 700}', 'google', 'Apache 2.0', true, false)
      ON CONFLICT (family) DO NOTHING;
    `);
    console.log('✅ Seeded font library.');

    // 10. Seed Default Curated Themes
    const pureWhiteTheme = {
      colors: {
        main_bg: '#FFFFFF',
        secondary_bg: '#F7F8FA',
        hover_bg: '#F1F3F6',
        primary_text: '#111111',
        secondary_text: '#606060',
        muted_text: '#8A8A8A',
        border: '#E8E8E8',
        border_subtle: '#EEEEEE',
        accent: '#315EFB',
        accent_hover: '#2249D4',
        accent_light: '#EBF0FF',
        card_bg: '#FFFFFF',
        navbar_bg: 'rgba(255, 255, 255, 0.95)',
        footer_bg: '#FFFFFF',
        primary_button_bg: '#315EFB',
        primary_button_text: '#FFFFFF',
        secondary_button_bg: '#F1F3F6',
        secondary_button_text: '#111111',
        link_color: '#315EFB',
        selection_bg: 'rgba(49, 94, 251, 0.15)',
        selection_text: '#315EFB'
      },
      layout: {
        max_width: '1280px',
        section_spacing: '96px',
        card_radius: '16px',
        button_radius: '10px',
        container_radius: '20px',
        navbar_height: '72px',
        section_alignment: 'center',
        grid_spacing: '24px'
      },
      visual_effects: {
        shadow: '0 1px 3px 0 rgba(0, 0, 0, 0.04)',
        card_shadow: '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        hover_effect: 'translateY(-2px)',
        border_style: 'solid',
        blur: '12px',
        transparency: 0.98,
        transition_duration: '200ms',
        animation_intensity: 'subtle',
        background_pattern: 'none'
      },
      typography: {
        global_font: 'Inter',
        heading_font: 'Inter',
        body_font: 'Inter',
        scale: 1.25,
        section_overrides: {}
      },
      components: {
        navbar: 'minimal-sticky',
        card_style: 'bordered-clean',
        button_style: 'subtle-rounded'
      }
    };

    const electricBlueTheme = {
      colors: {
        main_bg: '#FFFFFF',
        secondary_bg: '#F0F5FF',
        hover_bg: '#E5EDFF',
        primary_text: '#0B1528',
        secondary_text: '#475569',
        muted_text: '#94A3B8',
        border: '#DCE6FC',
        border_subtle: '#EDF2FE',
        accent: '#2563EB',
        accent_hover: '#1D4ED8',
        accent_light: '#DBEAFE',
        card_bg: '#FFFFFF',
        navbar_bg: 'rgba(255, 255, 255, 0.92)',
        footer_bg: '#F8FAFC',
        primary_button_bg: '#2563EB',
        primary_button_text: '#FFFFFF',
        secondary_button_bg: '#EFF6FF',
        secondary_button_text: '#1E40AF',
        link_color: '#2563EB',
        selection_bg: 'rgba(37, 99, 235, 0.2)',
        selection_text: '#1D4ED8'
      },
      layout: {
        max_width: '1280px',
        section_spacing: '96px',
        card_radius: '14px',
        button_radius: '8px',
        container_radius: '16px',
        navbar_height: '70px',
        section_alignment: 'center',
        grid_spacing: '24px'
      },
      visual_effects: {
        shadow: '0 1px 3px 0 rgba(37, 99, 235, 0.08)',
        card_shadow: '0 10px 25px -5px rgba(37, 99, 235, 0.08)',
        hover_effect: 'scale(1.01)',
        border_style: 'solid',
        blur: '14px',
        transparency: 0.95,
        transition_duration: '220ms',
        animation_intensity: 'medium',
        background_pattern: 'subtle-grid'
      },
      typography: {
        global_font: 'Plus Jakarta Sans',
        heading_font: 'Space Grotesk',
        body_font: 'Plus Jakarta Sans',
        scale: 1.25,
        section_overrides: {}
      },
      components: {
        navbar: 'glass-header',
        card_style: 'glowing-border',
        button_style: 'sharp-modern'
      }
    };

    const editorialSerifTheme = {
      colors: {
        main_bg: '#FAF9F6',
        secondary_bg: '#F3F0EA',
        hover_bg: '#EAE5DB',
        primary_text: '#1F1E1D',
        secondary_text: '#58534E',
        muted_text: '#8A847C',
        border: '#E2DCD3',
        border_subtle: '#EBE5DC',
        accent: '#9A3412',
        accent_hover: '#7C2D12',
        accent_light: '#FFEDD5',
        card_bg: '#FFFFFF',
        navbar_bg: 'rgba(250, 249, 246, 0.94)',
        footer_bg: '#F3F0EA',
        primary_button_bg: '#1F1E1D',
        primary_button_text: '#FAF9F6',
        secondary_button_bg: '#EAE5DB',
        secondary_button_text: '#1F1E1D',
        link_color: '#9A3412',
        selection_bg: 'rgba(154, 52, 18, 0.15)',
        selection_text: '#7C2D12'
      },
      layout: {
        max_width: '1200px',
        section_spacing: '104px',
        card_radius: '10px',
        button_radius: '6px',
        container_radius: '12px',
        navbar_height: '76px',
        section_alignment: 'center',
        grid_spacing: '28px'
      },
      visual_effects: {
        shadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
        card_shadow: '0 6px 16px -2px rgba(88, 83, 78, 0.06)',
        hover_effect: 'translateY(-3px)',
        border_style: 'solid',
        blur: '10px',
        transparency: 0.96,
        transition_duration: '250ms',
        animation_intensity: 'gentle',
        background_pattern: 'none'
      },
      typography: {
        global_font: 'Lora',
        heading_font: 'Playfair Display',
        body_font: 'Lora',
        scale: 1.33,
        section_overrides: {}
      },
      components: {
        navbar: 'classic-editorial',
        card_style: 'paper-lift',
        button_style: 'classic-square'
      }
    };

    await client.query(`
      INSERT INTO public.site_themes (name, slug, description, is_active, is_preset, status, version, colors, layout, visual_effects, typography, components)
      VALUES 
        ('Pure White Minimal', 'pure-white-minimal', 'Clean, bright, hyper-readable minimal developer portfolio aesthetic with restrained blue accent.', true, true, 'published', 1, $1, $2, $3, $4, $5),
        ('Futuristic Blue', 'futuristic-blue', 'Modern high-tech developer aesthetic with Space Grotesk headers and electric blue energy accents.', false, true, 'published', 1, $6, $7, $8, $9, $10),
        ('Editorial Ivory', 'editorial-ivory', 'Classic typographic elegance featuring Playfair Display, warm paper surfaces, and rich terracotta accents.', false, true, 'published', 1, $11, $12, $13, $14, $15)
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        description = EXCLUDED.description,
        colors = EXCLUDED.colors,
        layout = EXCLUDED.layout,
        visual_effects = EXCLUDED.visual_effects,
        typography = EXCLUDED.typography;
    `, [
      JSON.stringify(pureWhiteTheme.colors),
      JSON.stringify(pureWhiteTheme.layout),
      JSON.stringify(pureWhiteTheme.visual_effects),
      JSON.stringify(pureWhiteTheme.typography),
      JSON.stringify(pureWhiteTheme.components),

      JSON.stringify(electricBlueTheme.colors),
      JSON.stringify(electricBlueTheme.layout),
      JSON.stringify(electricBlueTheme.visual_effects),
      JSON.stringify(electricBlueTheme.typography),
      JSON.stringify(electricBlueTheme.components),

      JSON.stringify(editorialSerifTheme.colors),
      JSON.stringify(editorialSerifTheme.layout),
      JSON.stringify(editorialSerifTheme.visual_effects),
      JSON.stringify(editorialSerifTheme.typography),
      JSON.stringify(editorialSerifTheme.components),
    ]);
    console.log('✅ Seeded default themes.');

    // 11. Seed Baseline Social Links
    const profileRes = await client.query('SELECT id FROM public.profiles LIMIT 1');
    const profileId = profileRes.rows[0]?.id || '00000000-0000-0000-0000-000000000001';

    await client.query(`
      INSERT INTO public.profile_social_links (
        profile_id, platform, title, url, icon_key, category_slug, display_locations,
        display_order, is_visible, appearance_mode, open_in_new_tab, status, tooltip_text
      ) VALUES 
        ($1, 'GitHub', 'GitHub Developer Profile', 'https://github.com/bobbitinagaseshukumar', 'github', 'developer-profiles', ARRAY['navbar', 'hero', 'footer', 'contact'], 1, true, 'icon_text', true, 'active', 'Explore open-source repositories and code'),
        ($1, 'LinkedIn', 'LinkedIn Professional Network', 'https://linkedin.com/in/nagaseshukumar', 'linkedin', 'professional-networks', ARRAY['navbar', 'hero', 'footer', 'contact'], 2, true, 'icon_text', true, 'active', 'Connect professionally on LinkedIn'),
        ($1, 'LeetCode', 'LeetCode Algorithm Solving', 'https://leetcode.com/u/nagaseshukumar', 'code', 'coding-platforms', ARRAY['hero', 'footer', 'about'], 3, true, 'icon_text', true, 'active', 'Verified competitive programming and DSA solutions'),
        ($1, 'CodeChef', 'CodeChef Rating & Contests', 'https://www.codechef.com/users/nagaseshukumar', 'award', 'coding-platforms', ARRAY['footer', 'about'], 4, true, 'icon_text', true, 'active', 'Star rated competitive programming contest profile'),
        ($1, 'HackerRank', 'HackerRank Problem Solving', 'https://www.hackerrank.com/profile/nagaseshukumar', 'terminal', 'coding-platforms', ARRAY['footer', 'about'], 5, true, 'icon_text', true, 'active', 'Problem solving and skill certifications'),
        ($1, 'Email', 'Direct Email Address', 'mailto:nagaseshukumarbobbiti@gmail.com', 'mail', 'direct-contact', ARRAY['navbar', 'hero', 'footer', 'contact'], 6, true, 'icon_text', false, 'active', 'Send an email directly to my inbox'),
        ($1, 'WhatsApp', 'WhatsApp Direct Messaging', 'https://wa.me/919390249195?text=Hi%20Naga%20Seshu%20Kumar,%20I%20viewed%20your%20portfolio', 'message-circle', 'direct-contact', ARRAY['footer', 'contact'], 7, true, 'icon_text', true, 'active', 'Start a quick conversation on WhatsApp'),
        ($1, 'Phone', 'Direct Telephone', 'tel:+919390249195', 'phone', 'direct-contact', ARRAY['contact', 'footer'], 8, true, 'icon_text', false, 'active', 'Direct phone line for critical inquiries')
      ON CONFLICT DO NOTHING;
    `, [profileId]);
    console.log('✅ Seeded baseline social links.');

    // 12. Seed Curated AI Typography Presets
    await client.query(`
      INSERT INTO public.font_presets (name, slug, description, category, config, is_ai_generated, ai_prompt)
      VALUES 
        ('Modern Minimal Developer', 'modern-minimal-developer', 'Clean, hyper-readable tech developer typography featuring Inter and JetBrains Mono.', 'developer', '{
          "global_font_family": "Inter",
          "global_font_weight": 400,
          "global_font_size_px": 16,
          "global_line_height": 1.6,
          "global_letter_spacing": "normal",
          "heading_font_family": "Inter",
          "heading_font_weight": 700,
          "body_font_family": "Inter",
          "mono_font_family": "JetBrains Mono",
          "button_font_family": "Inter",
          "section_overrides": {
            "hero_heading": { "fontFamily": "Inter", "fontWeight": 800, "letterSpacing": "-0.03em" },
            "skills": { "fontFamily": "JetBrains Mono", "fontWeight": 500 },
            "footer": { "fontFamily": "Inter", "fontWeight": 400 }
          }
        }'::jsonb, true, 'Generate a modern minimal developer portfolio typography system with crisp readability'),
        ('Futuristic High-Tech', 'futuristic-high-tech', 'Cutting-edge engineering aesthetic with Space Grotesk and Fira Code.', 'futuristic', '{
          "global_font_family": "Space Grotesk",
          "global_font_weight": 400,
          "global_font_size_px": 16,
          "global_line_height": 1.55,
          "global_letter_spacing": "-0.01em",
          "heading_font_family": "Space Grotesk",
          "heading_font_weight": 700,
          "body_font_family": "Plus Jakarta Sans",
          "mono_font_family": "Fira Code",
          "button_font_family": "Space Grotesk",
          "section_overrides": {
            "hero_heading": { "fontFamily": "Space Grotesk", "fontWeight": 700, "letterSpacing": "-0.04em" },
            "projects": { "fontFamily": "Space Grotesk", "fontWeight": 600 }
          }
        }'::jsonb, true, 'Generate a futuristic technology typography system with geometric headers and monospace accents'),
        ('Editorial Executive', 'editorial-executive', 'Sophisticated serif-infused editorial typography with Playfair Display and Lora.', 'editorial', '{
          "global_font_family": "Lora",
          "global_font_weight": 400,
          "global_font_size_px": 17,
          "global_line_height": 1.65,
          "global_letter_spacing": "normal",
          "heading_font_family": "Playfair Display",
          "heading_font_weight": 700,
          "body_font_family": "Lora",
          "mono_font_family": "JetBrains Mono",
          "button_font_family": "Inter",
          "section_overrides": {
            "hero_heading": { "fontFamily": "Playfair Display", "fontWeight": 700, "fontStyle": "italic" },
            "about": { "fontFamily": "Lora", "fontWeight": 400 }
          }
        }'::jsonb, true, 'Generate an elegant editorial typography system for an academic researcher and developer')
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        config = EXCLUDED.config;
    `);
    console.log('✅ Seeded typography presets.');

    await client.query('COMMIT');
    console.log('🎉 Migration completed successfully!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Migration failed:', err);
    throw err;
  } finally {
    await client.end();
  }
}

runMigration().catch(() => process.exit(1));

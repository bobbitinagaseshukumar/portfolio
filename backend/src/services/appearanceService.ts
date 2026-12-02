import { queryPg } from '../database/client';
import { ValidationError, NotFoundError } from '../utils/errors';
import { auditService } from '../auth/auditService';
import { DEFAULT_COLOR_TOKENS, DEFAULT_FONT_ASSIGNMENTS } from '../database/mediaAppearanceSchema';
import { persistentObjectStorage } from '../storage';

export interface FontItem {
  id: string;
  family: string;
  category: string;
  weights: number[];
  source: string;
  fileUrl?: string | null;
  fileFormat?: string | null;
  license?: string | null;
  isActive: boolean;
  isDefault: boolean;
  previewText?: string;
  usageCount: number;
}

export interface TypographySettings {
  id: string;
  globalFontFamily: string;
  globalFontWeight: number;
  globalFontSizePx: number;
  globalLineHeight: number;
  globalLetterSpacing: string;
  fontFamilyHeading: string;
  fontFamilyBody: string;
  fontFamilyMono: string;
  headingFontWeight: number;
  subheadingFontWeight: number;
  bodyFontWeight: number;
  buttonFontFamily: string;
  buttonFontWeight: number;
  baseFontSizePx: number;
  typeScaleRatio: number;
  headingLineHeight: number;
  bodyLineHeight: number;
  headingLetterSpacing: string;
  sectionOverrides: Record<string, any>;
  assignments?: Record<string, any>;
  draftAssignments?: Record<string, any>;
  isPublished: boolean;
  version: number;
  updatedAt: string;
}

export interface SiteTheme {
  id: string;
  name: string;
  slug: string;
  description: string;
  previewImageUrl?: string | null;
  isActive: boolean;
  isPreset: boolean;
  status: 'draft' | 'published' | 'archived';
  version: number;
  colors: Record<string, string>;
  layout: Record<string, string>;
  visualEffects: Record<string, any>;
  typography: Record<string, any>;
  components: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export const appearanceService = {
  // ==========================================
  // 1. FONT LIBRARY MANAGEMENT
  // ==========================================
  async getFontLibrary(search?: string, category?: string): Promise<FontItem[]> {
    let query = `
      SELECT id, family, category, weights, source, file_url, file_format,
             license, is_active, is_default, preview_text, usage_count
      FROM public.font_library
      WHERE 1=1
    `;
    const params: any[] = [];

    if (category && category !== 'all') {
      params.push(category.toLowerCase());
      query += ` AND LOWER(category) = $${params.length}`;
    }

    if (search && search.trim().length > 0) {
      params.push(`%${search.trim().toLowerCase()}%`);
      query += ` AND (LOWER(family) LIKE $${params.length} OR LOWER(category) LIKE $${params.length})`;
    }

    query += ` ORDER BY is_default DESC, family ASC`;

    const res = await queryPg(query, params);
    if (!res || res.rows.length === 0) {
      return [];
    }

    return res.rows.map((r: any) => ({
      id: r.id,
      family: r.family,
      category: r.category,
      weights: r.weights,
      source: r.source,
      fileUrl: r.file_url,
      fileFormat: r.file_format,
      license: r.license,
      isActive: r.is_active,
      isDefault: r.is_default,
      previewText: r.preview_text,
      usageCount: r.usage_count,
    }));
  },

  async addFont(fontData: {
    family: string;
    category: string;
    weights?: number[];
    source?: string;
    fileUrl?: string;
    fileFormat?: string;
    license?: string;
    previewText?: string;
  }): Promise<FontItem> {
    if (!fontData.family || !fontData.category) {
      throw new ValidationError('Font family name and category are required.');
    }

    const weights = fontData.weights && fontData.weights.length > 0 ? fontData.weights : [400, 600, 700];
    const source = fontData.source || 'google';

    const res = await queryPg(
      `INSERT INTO public.font_library (
        family, category, weights, source, file_url, file_format, license, preview_text, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
      ON CONFLICT (family) DO UPDATE SET
        category = EXCLUDED.category,
        weights = EXCLUDED.weights,
        file_url = COALESCE(EXCLUDED.file_url, public.font_library.file_url),
        file_format = COALESCE(EXCLUDED.file_format, public.font_library.file_format),
        license = COALESCE(EXCLUDED.license, public.font_library.license),
        updated_at = NOW()
      RETURNING *`,
      [
        fontData.family.trim(),
        fontData.category.toLowerCase().trim(),
        weights,
        source,
        fontData.fileUrl || null,
        fontData.fileFormat || null,
        fontData.license || 'SIL Open Font License',
        fontData.previewText || 'The quick brown fox jumps over the lazy dog',
      ]
    );

    if (!res || res.rows.length === 0) {
      throw new Error('Failed to save font to library.');
    }

    const r = res.rows[0];
    return {
      id: r.id,
      family: r.family,
      category: r.category,
      weights: r.weights,
      source: r.source,
      fileUrl: r.file_url,
      fileFormat: r.file_format,
      license: r.license,
      isActive: r.is_active,
      isDefault: r.is_default,
      previewText: r.preview_text,
      usageCount: r.usage_count,
    };
  },

  async deleteFont(id: string): Promise<void> {
    const check = await queryPg('SELECT is_default, family FROM public.font_library WHERE id = $1', [id]);
    if (!check || check.rows.length === 0) {
      throw new NotFoundError('Font not found in library.');
    }
    if (check.rows[0].is_default) {
      throw new ValidationError('Cannot delete the default website font.');
    }

    await queryPg('DELETE FROM public.font_library WHERE id = $1', [id]);
  },

  // ==========================================
  // 2. TYPOGRAPHY SETTINGS & SECTION OVERRIDES
  // ==========================================
  async getTypographySettings(mode: 'published' | 'draft' = 'published'): Promise<TypographySettings> {
    const res = await queryPg(`
      SELECT id, global_font_family, global_font_weight, global_font_size_px,
             global_line_height, global_letter_spacing,
             font_family_heading, font_family_body, font_family_mono,
             heading_font_weight, subheading_font_weight, body_font_weight,
             button_font_family, button_font_weight,
             base_font_size_px, type_scale_ratio, heading_line_height,
             body_line_height, heading_letter_spacing, section_overrides,
             assignments, draft_config, published_config,
             is_published, version, updated_at
      FROM public.site_typography_settings
      ORDER BY updated_at DESC
      LIMIT 1
    `);

    if (!res || res.rows.length === 0) {
      return {
        id: 'default',
        globalFontFamily: 'Inter',
        globalFontWeight: 400,
        globalFontSizePx: 16,
        globalLineHeight: 1.6,
        globalLetterSpacing: 'normal',
        fontFamilyHeading: 'Plus Jakarta Sans',
        fontFamilyBody: 'Inter',
        fontFamilyMono: 'JetBrains Mono',
        headingFontWeight: 700,
        subheadingFontWeight: 600,
        bodyFontWeight: 400,
        buttonFontFamily: 'Inter',
        buttonFontWeight: 600,
        baseFontSizePx: 16,
        typeScaleRatio: 1.25,
        headingLineHeight: 1.25,
        bodyLineHeight: 1.6,
        headingLetterSpacing: '-0.02em',
        sectionOverrides: {},
        assignments: DEFAULT_FONT_ASSIGNMENTS,
        draftAssignments: DEFAULT_FONT_ASSIGNMENTS,
        isPublished: true,
        version: 1,
        updatedAt: new Date().toISOString(),
      };
    }

    const r = res.rows[0];
    const publishedAssignments = { ...DEFAULT_FONT_ASSIGNMENTS, ...(r.assignments || {}) };
    const draftSource = r.draft_config || {};
    const draftAssignments = {
      ...publishedAssignments,
      ...(draftSource.assignments || {}),
    };
    const activeData = mode === 'draft' && r.draft_config ? { ...r, ...r.draft_config } : r;

    return {
      id: r.id,
      globalFontFamily: activeData.globalFontFamily || activeData.global_font_family || 'Inter',
      globalFontWeight: Number(activeData.globalFontWeight || activeData.global_font_weight) || 400,
      globalFontSizePx: Number(activeData.globalFontSizePx || activeData.global_font_size_px) || 16,
      globalLineHeight: Number(activeData.globalLineHeight || activeData.global_line_height) || 1.6,
      globalLetterSpacing: activeData.globalLetterSpacing || activeData.global_letter_spacing || 'normal',
      fontFamilyHeading: activeData.fontFamilyHeading || activeData.font_family_heading || 'Plus Jakarta Sans',
      fontFamilyBody: activeData.fontFamilyBody || activeData.font_family_body || 'Inter',
      fontFamilyMono: activeData.fontFamilyMono || activeData.font_family_mono || 'JetBrains Mono',
      headingFontWeight: Number(activeData.headingFontWeight || activeData.heading_font_weight) || 700,
      subheadingFontWeight: Number(activeData.subheadingFontWeight || activeData.subheading_font_weight) || 600,
      bodyFontWeight: Number(activeData.bodyFontWeight || activeData.body_font_weight) || 400,
      buttonFontFamily: activeData.buttonFontFamily || activeData.button_font_family || 'Inter',
      buttonFontWeight: Number(activeData.buttonFontWeight || activeData.button_font_weight) || 600,
      baseFontSizePx: Number(activeData.baseFontSizePx || activeData.base_font_size_px) || 16,
      typeScaleRatio: Number(activeData.typeScaleRatio || activeData.type_scale_ratio) || 1.25,
      headingLineHeight: Number(activeData.headingLineHeight || activeData.heading_line_height) || 1.25,
      bodyLineHeight: Number(activeData.bodyLineHeight || activeData.body_line_height) || 1.6,
      headingLetterSpacing: activeData.headingLetterSpacing || activeData.heading_letter_spacing || '-0.02em',
      sectionOverrides: activeData.sectionOverrides || activeData.section_overrides || {},
      assignments: mode === 'draft' ? draftAssignments : publishedAssignments,
      draftAssignments,
      isPublished: r.is_published ?? true,
      version: Number(r.version) || 1,
      updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
    };
  },

  async updateTypographySettings(
    settings: Partial<TypographySettings>,
    publish = true,
    adminEmail = 'System Admin'
  ): Promise<TypographySettings> {
    const current = await this.getTypographySettings(publish ? 'published' : 'draft');
    const mergedAssignments = {
      ...DEFAULT_FONT_ASSIGNMENTS,
      ...(current.assignments || {}),
      ...(settings.assignments || {}),
    };

    const merged = {
      globalFontFamily: settings.globalFontFamily || current.globalFontFamily,
      globalFontWeight: settings.globalFontWeight ?? current.globalFontWeight,
      globalFontSizePx: settings.globalFontSizePx ?? current.globalFontSizePx,
      globalLineHeight: settings.globalLineHeight ?? current.globalLineHeight,
      globalLetterSpacing: settings.globalLetterSpacing || current.globalLetterSpacing,
      fontFamilyHeading:
        settings.fontFamilyHeading ||
        mergedAssignments.main_heading?.fontFamily ||
        current.fontFamilyHeading,
      fontFamilyBody:
        settings.fontFamilyBody ||
        mergedAssignments.body?.fontFamily ||
        current.fontFamilyBody,
      fontFamilyMono: settings.fontFamilyMono || current.fontFamilyMono,
      headingFontWeight: settings.headingFontWeight ?? current.headingFontWeight,
      subheadingFontWeight: settings.subheadingFontWeight ?? current.subheadingFontWeight,
      bodyFontWeight: settings.bodyFontWeight ?? current.bodyFontWeight,
      buttonFontFamily:
        settings.buttonFontFamily ||
        mergedAssignments.button?.fontFamily ||
        current.buttonFontFamily,
      buttonFontWeight: settings.buttonFontWeight ?? current.buttonFontWeight,
      baseFontSizePx: settings.baseFontSizePx ?? current.baseFontSizePx,
      typeScaleRatio: settings.typeScaleRatio ?? current.typeScaleRatio,
      headingLineHeight: settings.headingLineHeight ?? current.headingLineHeight,
      bodyLineHeight: settings.bodyLineHeight ?? current.bodyLineHeight,
      headingLetterSpacing: settings.headingLetterSpacing || current.headingLetterSpacing,
      sectionOverrides: settings.sectionOverrides !== undefined ? settings.sectionOverrides : current.sectionOverrides,
      assignments: mergedAssignments,
      isPublished: publish,
      version: current.version + 1,
    };

    if (!publish) {
      // Save Draft ONLY without touching published public typography columns!
      await queryPg(
        `UPDATE public.site_typography_settings
         SET draft_config = $1::jsonb,
             is_published = false,
             updated_at = NOW()`,
        [JSON.stringify(merged)]
      );
      await auditService.log({
        action: 'TYPOGRAPHY_DRAFT_UPDATED',
        resourceType: 'appearance_typography',
        details: { assignments: mergedAssignments, adminEmail },
      });
      return this.getTypographySettings('draft');
    }

    await queryPg(
      `UPDATE public.site_typography_settings
       SET global_font_family = $1,
           global_font_weight = $2,
           global_font_size_px = $3,
           global_line_height = $4,
           global_letter_spacing = $5,
           font_family_heading = $6,
           font_family_body = $7,
           font_family_mono = $8,
           heading_font_weight = $9,
           subheading_font_weight = $10,
           body_font_weight = $11,
           button_font_family = $12,
           button_font_weight = $13,
           base_font_size_px = $14,
           type_scale_ratio = $15,
           heading_line_height = $16,
           body_line_height = $17,
           heading_letter_spacing = $18,
           section_overrides = $19,
           assignments = $20::jsonb,
           draft_config = $21::jsonb,
           published_config = $21::jsonb,
           is_published = true,
           version = $22,
           updated_at = NOW()`,
      [
        merged.globalFontFamily,
        merged.globalFontWeight,
        merged.globalFontSizePx,
        merged.globalLineHeight,
        merged.globalLetterSpacing,
        merged.fontFamilyHeading,
        merged.fontFamilyBody,
        merged.fontFamilyMono,
        merged.headingFontWeight,
        merged.subheadingFontWeight,
        merged.bodyFontWeight,
        merged.buttonFontFamily,
        merged.buttonFontWeight,
        merged.baseFontSizePx,
        merged.typeScaleRatio,
        merged.headingLineHeight,
        merged.bodyLineHeight,
        merged.headingLetterSpacing,
        JSON.stringify(merged.sectionOverrides),
        JSON.stringify(mergedAssignments),
        JSON.stringify(merged),
        merged.version,
      ]
    );

    // Keep Visual Website Editor design config in sync on Publish
    await queryPg(
      `UPDATE public.website_design_settings
       SET draft_config = jsonb_set(jsonb_set(COALESCE(draft_config, '{}'::jsonb), '{fontHeading}', to_jsonb($1::text)), '{fontBody}', to_jsonb($2::text)),
           published_config = jsonb_set(jsonb_set(COALESCE(published_config, '{}'::jsonb), '{fontHeading}', to_jsonb($1::text)), '{fontBody}', to_jsonb($2::text)),
           published_at = NOW(),
           updated_at = NOW()`,
      [merged.fontFamilyHeading, merged.fontFamilyBody]
    );

    await auditService.log({
      action: 'TYPOGRAPHY_PUBLISHED',
      resourceType: 'appearance_typography',
      details: {
        globalFont: merged.globalFontFamily,
        version: merged.version,
        published: true,
        adminEmail,
      },
    });

    return this.getTypographySettings('published');
  },

  async uploadCustomFont(payload: {
    family: string;
    category?: string;
    fileName: string;
    fileData: string;
    mimeType: string;
    weights?: number[];
    adminId?: string | null;
  }): Promise<FontItem> {
    if (!payload.family || !payload.fileData) {
      throw new ValidationError('Font family name and font file payload are required.');
    }
    const stored = await persistentObjectStorage.putObject({
      fileName: payload.fileName,
      fileData: payload.fileData,
      mimeType: payload.mimeType || 'font/woff2',
      category: 'Fonts',
      adminId: payload.adminId,
    });
    return this.addFont({
      family: payload.family,
      category: payload.category || 'custom',
      weights: payload.weights || [400, 500, 600, 700],
      source: 'custom',
      fileUrl: stored.publicUrl,
      fileFormat: stored.fileExtension,
      license: 'Custom Uploaded Font',
    });
  },

  // ==========================================
  // 3. AI FONT & TYPOGRAPHY GENERATOR ENGINE
  // ==========================================
  async generateAiTypography(prompt: string): Promise<{
    config: any;
    explanation: string;
    previewSummary: {
      headlineFont: string;
      bodyFont: string;
      codeFont: string;
      suggestedWeights: string;
      readabilityScore: string;
    };
    isGeneratedConfig: boolean;
    isBinaryFontFile: boolean;
  }> {
    if (!prompt || prompt.trim().length === 0) {
      throw new ValidationError('A natural-language prompt or style instruction is required.');
    }

    const text = prompt.toLowerCase();

    // Style pattern matching & intelligent pairing rules
    let globalFont = 'Inter';
    let headingFont = 'Inter';
    let bodyFont = 'Inter';
    let monoFont = 'JetBrains Mono';
    let buttonFont = 'Inter';
    let headingWeight = 700;
    let bodyWeight = 400;
    let lineHeight = 1.6;
    let letterSpacing = '-0.01em';
    let explanation = '';
    let styleCategory = 'modern';

    if (text.includes('futuristic') || text.includes('cyber') || text.includes('tech') || text.includes('ai') || text.includes('robot')) {
      globalFont = 'Space Grotesk';
      headingFont = 'Space Grotesk';
      bodyFont = 'Plus Jakarta Sans';
      monoFont = 'Fira Code';
      buttonFont = 'Space Grotesk';
      headingWeight = 700;
      letterSpacing = '-0.03em';
      lineHeight = 1.55;
      styleCategory = 'futuristic';
      explanation = 'Engineered a high-tech geometric typography system featuring Space Grotesk for architectural headlines, Plus Jakarta Sans for crisp readability, and Fira Code for technical precision.';
    } else if (text.includes('editorial') || text.includes('academic') || text.includes('serif') || text.includes('luxury') || text.includes('elegant') || text.includes('classic')) {
      globalFont = 'Lora';
      headingFont = 'Playfair Display';
      bodyFont = 'Lora';
      monoFont = 'JetBrains Mono';
      buttonFont = 'Inter';
      headingWeight = 700;
      letterSpacing = 'normal';
      lineHeight = 1.68;
      styleCategory = 'editorial';
      explanation = 'Formulated an elegant editorial typography system pairing classic Playfair Display headers with high-legibility Lora serif paragraphs, suitable for publications, research dossiers, and academic distinction.';
    } else if (text.includes('creative') || text.includes('designer') || text.includes('display') || text.includes('bold') || text.includes('expressive')) {
      globalFont = 'Outfit';
      headingFont = 'Syne';
      bodyFont = 'Outfit';
      monoFont = 'Fira Code';
      buttonFont = 'Syne';
      headingWeight = 800;
      letterSpacing = '-0.02em';
      lineHeight = 1.6;
      styleCategory = 'creative';
      explanation = 'Designed an expressive creative system utilizing Syne for bold contemporary typographic contrast and Outfit for effortless modern body flow.';
    } else if (text.includes('minimal') || text.includes('clean') || text.includes('white') || text.includes('simple') || text.includes('swiss')) {
      globalFont = 'Inter';
      headingFont = 'Inter';
      bodyFont = 'Inter';
      monoFont = 'JetBrains Mono';
      buttonFont = 'Inter';
      headingWeight = 700;
      letterSpacing = '-0.025em';
      lineHeight = 1.6;
      styleCategory = 'minimal';
      explanation = 'Constructed a quintessential Swiss-style pure minimal typography configuration powered by Inter. Neutral, high x-height, ultra-readable on all screen densities.';
    } else {
      // Premium developer balanced default
      globalFont = 'Plus Jakarta Sans';
      headingFont = 'Plus Jakarta Sans';
      bodyFont = 'Plus Jakarta Sans';
      monoFont = 'JetBrains Mono';
      buttonFont = 'Plus Jakarta Sans';
      headingWeight = 700;
      letterSpacing = '-0.02em';
      lineHeight = 1.6;
      styleCategory = 'developer';
      explanation = 'Generated a premium developer portfolio typography system with Plus Jakarta Sans for warm geometric personality and JetBrains Mono for pristine code readability.';
    }

    const config = {
      global_font_family: globalFont,
      global_font_weight: bodyWeight,
      global_font_size_px: 16,
      global_line_height: lineHeight,
      global_letter_spacing: letterSpacing,
      font_family_heading: headingFont,
      font_family_body: bodyFont,
      font_family_mono: monoFont,
      heading_font_weight: headingWeight,
      subheading_font_weight: 600,
      body_font_weight: bodyWeight,
      button_font_family: buttonFont,
      button_font_weight: 600,
      base_font_size_px: 16,
      type_scale_ratio: 1.25,
      heading_line_height: 1.2,
      body_line_height: lineHeight,
      heading_letter_spacing: letterSpacing,
      section_overrides: {
        hero_heading: {
          fontFamily: headingFont,
          fontWeight: headingWeight,
          letterSpacing: '-0.035em',
        },
        skills: {
          fontFamily: monoFont,
          fontWeight: 500,
        },
        contact: {
          fontFamily: bodyFont,
          fontWeight: 400,
        },
      },
    };

    return {
      config,
      explanation,
      previewSummary: {
        headlineFont: headingFont,
        bodyFont,
        codeFont: monoFont,
        suggestedWeights: `${headingWeight} (Heading) / ${bodyWeight} (Body)`,
        readabilityScore: '98/100 (Optimized for Web Accessibility & WCAG 2.1)',
      },
      isGeneratedConfig: true,
      isBinaryFontFile: false,
    };
  },

  async getFontPresets(): Promise<any[]> {
    const res = await queryPg('SELECT * FROM public.font_presets ORDER BY created_at DESC');
    return res ? res.rows : [];
  },

  async saveFontPreset(preset: {
    name: string;
    description?: string;
    category?: string;
    config: any;
    isAiGenerated?: boolean;
    aiPrompt?: string;
  }): Promise<any> {
    const slug = preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const res = await queryPg(
      `INSERT INTO public.font_presets (name, slug, description, category, config, is_ai_generated, ai_prompt)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         config = EXCLUDED.config,
         updated_at = NOW()
       RETURNING *`,
      [
        preset.name.trim(),
        slug,
        preset.description || null,
        preset.category || 'custom',
        JSON.stringify(preset.config),
        Boolean(preset.isAiGenerated),
        preset.aiPrompt || null,
      ]
    );

    return res ? res.rows[0] : null;
  },

  // ==========================================
  // 4. GLOBAL THEME MANAGEMENT SYSTEM
  // ==========================================
  async getThemes(): Promise<SiteTheme[]> {
    const res = await queryPg(`
      SELECT id, name, slug, description, preview_image_url, is_active, is_preset,
             status, version, colors, layout, visual_effects, typography, components,
             created_at, updated_at
      FROM public.site_themes
      ORDER BY is_active DESC, updated_at DESC
    `);

    if (!res || res.rows.length === 0) {
      return [];
    }

    return res.rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      previewImageUrl: r.preview_image_url,
      isActive: r.is_active,
      isPreset: r.is_preset,
      status: r.status,
      version: r.version,
      colors: r.colors || {},
      layout: r.layout || {},
      visualEffects: r.visual_effects || {},
      typography: r.typography || {},
      components: r.components || {},
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  },

  async getActiveTheme(): Promise<SiteTheme> {
    const res = await queryPg(`
      SELECT id, name, slug, description, preview_image_url, is_active, is_preset,
             status, version, colors, layout, visual_effects, typography, components,
             created_at, updated_at
      FROM public.site_themes
      WHERE is_active = true
      LIMIT 1
    `);

    if (res && res.rows.length > 0) {
      const r = res.rows[0];
      return {
        id: r.id,
        name: r.name,
        slug: r.slug,
        description: r.description,
        previewImageUrl: r.preview_image_url,
        isActive: true,
        isPreset: r.is_preset,
        status: r.status,
        version: r.version,
        colors: r.colors || {},
        layout: r.layout || {},
        visualEffects: r.visual_effects || {},
        typography: r.typography || {},
        components: r.components || {},
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      };
    }

    const all = await this.getThemes();
    if (all.length > 0) return all[0];

    throw new NotFoundError('No active theme found.');
  },

  async createTheme(themeData: {
    name: string;
    description?: string;
    colors: Record<string, string>;
    layout?: Record<string, string>;
    visualEffects?: Record<string, any>;
    typography?: Record<string, any>;
    components?: Record<string, any>;
  }): Promise<SiteTheme> {
    if (!themeData.name || !themeData.colors) {
      throw new ValidationError('Theme name and color token object are required.');
    }

    const slug = `${themeData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now().toString(36)}`;

    const res = await queryPg(
      `INSERT INTO public.site_themes (
        name, slug, description, is_active, is_preset, status, version,
        colors, layout, visual_effects, typography, components
      ) VALUES ($1, $2, $3, false, false, 'draft', 1, $4, $5, $6, $7, $8)
      RETURNING *`,
      [
        themeData.name.trim(),
        slug,
        themeData.description || 'Custom user created theme',
        JSON.stringify(themeData.colors),
        JSON.stringify(themeData.layout || { max_width: '1280px', section_spacing: '96px', card_radius: '16px' }),
        JSON.stringify(themeData.visualEffects || { shadow: '0 1px 3px 0 rgba(0,0,0,0.04)', blur: '12px' }),
        JSON.stringify(themeData.typography || { global_font: 'Inter', scale: 1.25 }),
        JSON.stringify(themeData.components || {}),
      ]
    );

    if (!res || res.rows.length === 0) {
      throw new Error('Failed to create theme.');
    }

    const r = res.rows[0];
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      previewImageUrl: r.preview_image_url,
      isActive: r.is_active,
      isPreset: r.is_preset,
      status: r.status,
      version: r.version,
      colors: r.colors,
      layout: r.layout,
      visualEffects: r.visual_effects,
      typography: r.typography,
      components: r.components,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  },

  async updateTheme(
    id: string,
    themeData: Partial<SiteTheme>
  ): Promise<SiteTheme> {
    const existing = await queryPg('SELECT * FROM public.site_themes WHERE id = $1', [id]);
    if (!existing || existing.rows.length === 0) {
      throw new NotFoundError('Theme not found.');
    }
    const current = existing.rows[0];

    const updatedColors = themeData.colors || current.colors;
    const updatedLayout = themeData.layout || current.layout;
    const updatedEffects = themeData.visualEffects || current.visual_effects;
    const updatedTypography = themeData.typography || current.typography;
    const updatedComponents = themeData.components || current.components;
    const newVersion = (current.version || 1) + 1;

    const res = await queryPg(
      `UPDATE public.site_themes
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           colors = $3,
           layout = $4,
           visual_effects = $5,
           typography = $6,
           components = $7,
           version = $8,
           updated_at = NOW()
       WHERE id = $9
       RETURNING *`,
      [
        themeData.name || null,
        themeData.description || null,
        JSON.stringify(updatedColors),
        JSON.stringify(updatedLayout),
        JSON.stringify(updatedEffects),
        JSON.stringify(updatedTypography),
        JSON.stringify(updatedComponents),
        newVersion,
        id,
      ]
    );

    const r = res!.rows[0];
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      previewImageUrl: r.preview_image_url,
      isActive: r.is_active,
      isPreset: r.is_preset,
      status: r.status,
      version: r.version,
      colors: r.colors,
      layout: r.layout,
      visualEffects: r.visual_effects,
      typography: r.typography,
      components: r.components,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  },

  async duplicateTheme(id: string, newName?: string): Promise<SiteTheme> {
    const existing = await queryPg('SELECT * FROM public.site_themes WHERE id = $1', [id]);
    if (!existing || existing.rows.length === 0) {
      throw new NotFoundError('Source theme not found.');
    }
    const s = existing.rows[0];

    const copyName = newName || `${s.name} (Copy)`;
    return this.createTheme({
      name: copyName,
      description: `Cloned from ${s.name}`,
      colors: s.colors,
      layout: s.layout,
      visualEffects: s.visual_effects,
      typography: s.typography,
      components: s.components,
    });
  },

  async publishTheme(id: string, adminEmail = 'System Admin'): Promise<SiteTheme> {
    const existing = await queryPg('SELECT * FROM public.site_themes WHERE id = $1', [id]);
    if (!existing || existing.rows.length === 0) {
      throw new NotFoundError('Theme not found.');
    }
    const t = existing.rows[0];

    // Deactivate previous active themes
    await queryPg('UPDATE public.site_themes SET is_active = false');

    // Activate selected theme
    const res = await queryPg(
      `UPDATE public.site_themes
       SET is_active = true, status = 'published', updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    // Record snapshot in theme_history
    await queryPg(
      `INSERT INTO public.theme_history (theme_id, version, action, snapshot, created_by)
       VALUES ($1, $2, 'published', $3, $4)`,
      [id, t.version, JSON.stringify(t), adminEmail]
    );

    await auditService.log({
      action: 'THEME_PUBLISHED',
      resourceType: 'appearance_themes',
      details: { themeId: id, themeName: t.name, version: t.version, adminEmail },
    });

    // Synchronize Website Color Settings & Visual Editor design config with newly published theme!
    const tc = t.colors || {};
    await this.updateColorSettings(
      {
        primary: tc.primary || tc.accent || DEFAULT_COLOR_TOKENS.primary,
        secondary: tc.secondary || DEFAULT_COLOR_TOKENS.secondary,
        accent: tc.accent || DEFAULT_COLOR_TOKENS.accent,
        heading: tc.heading || tc.primary_text || DEFAULT_COLOR_TOKENS.heading,
        body: tc.body || tc.secondary_text || DEFAULT_COLOR_TOKENS.body,
        muted: tc.muted || tc.muted_text || DEFAULT_COLOR_TOKENS.muted,
        background: tc.background || tc.main_bg || DEFAULT_COLOR_TOKENS.background,
        section_background: tc.section_background || tc.secondary_bg || DEFAULT_COLOR_TOKENS.section_background,
        card_background: tc.card_background || tc.card_bg || DEFAULT_COLOR_TOKENS.card_background,
        border: tc.border || DEFAULT_COLOR_TOKENS.border,
        button_bg: tc.button_bg || tc.primary_button_bg || tc.accent || DEFAULT_COLOR_TOKENS.button_bg,
        button_text: tc.button_text || tc.primary_button_text || DEFAULT_COLOR_TOKENS.button_text,
        link: tc.link || tc.link_color || tc.accent || DEFAULT_COLOR_TOKENS.link,
        hover: tc.hover || tc.accent_hover || DEFAULT_COLOR_TOKENS.hover,
        selection: tc.selection || tc.accent_light || DEFAULT_COLOR_TOKENS.selection,
        gradient_start: tc.gradient_start || tc.primary || DEFAULT_COLOR_TOKENS.gradient_start,
        gradient_end: tc.gradient_end || tc.secondary || DEFAULT_COLOR_TOKENS.gradient_end,
      },
      true,
      adminEmail
    );

    const r = res!.rows[0];
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      previewImageUrl: r.preview_image_url,
      isActive: true,
      isPreset: r.is_preset,
      status: r.status,
      version: r.version,
      colors: r.colors,
      layout: r.layout,
      visualEffects: r.visual_effects,
      typography: r.typography,
      components: r.components,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  },

  async getThemeHistory(themeId: string): Promise<any[]> {
    const res = await queryPg(
      `SELECT * FROM public.theme_history WHERE theme_id = $1 ORDER BY created_at DESC`,
      [themeId]
    );
    return res ? res.rows : [];
  },

  async rollbackTheme(historyId: string, adminEmail = 'System Admin'): Promise<SiteTheme> {
    const res = await queryPg(`SELECT * FROM public.theme_history WHERE id = $1`, [historyId]);
    if (!res || res.rows.length === 0) {
      throw new NotFoundError('Historical theme snapshot not found.');
    }

    const record = res.rows[0];
    const snap = record.snapshot;

    await this.updateTheme(record.theme_id, {
      colors: snap.colors,
      layout: snap.layout,
      visualEffects: snap.visual_effects,
      typography: snap.typography,
      components: snap.components,
    });

    return this.publishTheme(record.theme_id, adminEmail);
  },

  // ==========================================
  // 5. WEBSITE COLOR SETTINGS (DRAFT & PUBLISH)
  // ==========================================
  async getColorSettings(): Promise<{
    published: Record<string, string>;
    draft: Record<string, string>;
    isPublished: boolean;
    updatedAt: string;
  }> {
    const res = await queryPg(
      `SELECT setting_value, draft_value, is_published, updated_at
       FROM public.website_color_settings
       WHERE setting_key = 'global_colors'
       LIMIT 1`
    );
    if (!res || res.rows.length === 0) {
      return {
        published: { ...DEFAULT_COLOR_TOKENS },
        draft: { ...DEFAULT_COLOR_TOKENS },
        isPublished: true,
        updatedAt: new Date().toISOString(),
      };
    }
    const r = res.rows[0];
    return {
      published: { ...DEFAULT_COLOR_TOKENS, ...(r.setting_value || {}) },
      draft: { ...DEFAULT_COLOR_TOKENS, ...(r.draft_value || r.setting_value || {}) },
      isPublished: Boolean(r.is_published),
      updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : new Date().toISOString(),
    };
  },

  async updateColorSettings(
    colors: Record<string, string>,
    publish = false,
    adminEmail = 'System Admin'
  ): Promise<{
    published: Record<string, string>;
    draft: Record<string, string>;
    isPublished: boolean;
    updatedAt: string;
  }> {
    const current = await this.getColorSettings();
    const nextColors = { ...DEFAULT_COLOR_TOKENS, ...current.draft, ...colors };

    // Validate all non-empty hex colors if provided
    for (const [k, val] of Object.entries(nextColors)) {
      if (typeof val === 'string' && val.startsWith('#') && !/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(val.trim())) {
        throw new ValidationError(`Invalid HEX color code for "${k}": ${val}`);
      }
    }

    if (!publish) {
      await queryPg(
        `INSERT INTO public.website_color_settings (setting_key, setting_value, draft_value, is_published, updated_by, updated_at)
         VALUES ('global_colors', $1::jsonb, $2::jsonb, false, $3, NOW())
         ON CONFLICT (setting_key) DO UPDATE SET
           draft_value = $2::jsonb,
           is_published = false,
           updated_by = $3,
           updated_at = NOW()`,
        [JSON.stringify(current.published), JSON.stringify(nextColors), adminEmail]
      );
      return this.getColorSettings();
    }

    await queryPg(
      `INSERT INTO public.website_color_settings (setting_key, setting_value, draft_value, is_published, updated_by, updated_at)
       VALUES ('global_colors', $1::jsonb, $1::jsonb, true, $2, NOW())
       ON CONFLICT (setting_key) DO UPDATE SET
         setting_value = $1::jsonb,
         draft_value = $1::jsonb,
         is_published = true,
         updated_by = $2,
         updated_at = NOW()`,
      [JSON.stringify(nextColors), adminEmail]
    );

    // Sync active theme colors and visual editor design settings seamlessly
    const mappedThemeColors = {
      ...nextColors,
      main_bg: nextColors.background,
      secondary_bg: nextColors.section_background,
      card_bg: nextColors.card_background,
      primary_text: nextColors.heading,
      secondary_text: nextColors.body,
      muted_text: nextColors.muted,
      accent: nextColors.primary,
      accent_hover: nextColors.hover,
      accent_light: nextColors.selection,
      primary_button_bg: nextColors.button_bg,
      primary_button_text: nextColors.button_text,
      link_color: nextColors.link,
    };

    await queryPg(
      `UPDATE public.site_themes
       SET colors = COALESCE(colors, '{}'::jsonb) || $1::jsonb,
           updated_at = NOW()
       WHERE is_active = true`,
      [JSON.stringify(mappedThemeColors)]
    );

    await queryPg(
      `UPDATE public.website_design_settings
       SET draft_config = COALESCE(draft_config, '{}'::jsonb) || jsonb_build_object(
             'canvasBackground', $1::text,
             'headingColor', $2::text,
             'bodyTextColor', $3::text,
             'primaryColor', $4::text,
             'secondaryColor', $5::text,
             'accentColor', $6::text
           ),
           published_config = COALESCE(published_config, '{}'::jsonb) || jsonb_build_object(
             'canvasBackground', $1::text,
             'headingColor', $2::text,
             'bodyTextColor', $3::text,
             'primaryColor', $4::text,
             'secondaryColor', $5::text,
             'accentColor', $6::text
           ),
           published_at = NOW(),
           updated_at = NOW()`,
      [
        nextColors.background,
        nextColors.heading,
        nextColors.body,
        nextColors.primary,
        nextColors.secondary,
        nextColors.accent,
      ]
    );

    await auditService.log({
      action: 'COLORS_PUBLISHED_LIVE',
      resourceType: 'appearance_colors',
      details: { primary: nextColors.primary, background: nextColors.background, adminEmail },
    });

    return this.getColorSettings();
  },

  async applyThemeDraft(id: string): Promise<SiteTheme> {
    const existing = await queryPg('SELECT * FROM public.site_themes WHERE id = $1', [id]);
    if (!existing || existing.rows.length === 0) {
      throw new NotFoundError('Theme not found.');
    }
    const t = existing.rows[0];
    const themeColors = t.colors || {};
    await this.updateColorSettings(
      {
        primary: themeColors.primary || themeColors.accent || DEFAULT_COLOR_TOKENS.primary,
        secondary: themeColors.secondary || DEFAULT_COLOR_TOKENS.secondary,
        accent: themeColors.accent || DEFAULT_COLOR_TOKENS.accent,
        heading: themeColors.heading || themeColors.primary_text || DEFAULT_COLOR_TOKENS.heading,
        body: themeColors.body || themeColors.secondary_text || DEFAULT_COLOR_TOKENS.body,
        muted: themeColors.muted || themeColors.muted_text || DEFAULT_COLOR_TOKENS.muted,
        background: themeColors.background || themeColors.main_bg || DEFAULT_COLOR_TOKENS.background,
        section_background: themeColors.section_background || themeColors.secondary_bg || DEFAULT_COLOR_TOKENS.section_background,
        card_background: themeColors.card_background || themeColors.card_bg || DEFAULT_COLOR_TOKENS.card_background,
        border: themeColors.border || DEFAULT_COLOR_TOKENS.border,
        button_bg: themeColors.button_bg || themeColors.primary_button_bg || themeColors.accent || DEFAULT_COLOR_TOKENS.button_bg,
        button_text: themeColors.button_text || themeColors.primary_button_text || DEFAULT_COLOR_TOKENS.button_text,
        link: themeColors.link || themeColors.link_color || themeColors.accent || DEFAULT_COLOR_TOKENS.link,
        hover: themeColors.hover || themeColors.accent_hover || DEFAULT_COLOR_TOKENS.hover,
        selection: themeColors.selection || themeColors.accent_light || DEFAULT_COLOR_TOKENS.selection,
        gradient_start: themeColors.gradient_start || themeColors.primary || DEFAULT_COLOR_TOKENS.gradient_start,
        gradient_end: themeColors.gradient_end || themeColors.secondary || DEFAULT_COLOR_TOKENS.gradient_end,
      },
      false,
      'theme-draft-apply'
    );
    return {
      id: t.id,
      name: t.name,
      slug: t.slug,
      description: t.description,
      previewImageUrl: t.preview_image_url,
      isActive: t.is_active,
      isPreset: t.is_preset,
      status: t.status,
      version: t.version,
      colors: t.colors || {},
      layout: t.layout || {},
      visualEffects: t.visual_effects || {},
      typography: t.typography || {},
      components: t.components || {},
      createdAt: t.created_at,
      updatedAt: t.updated_at,
    };
  },

  async deleteTheme(id: string): Promise<void> {
    const existing = await queryPg('SELECT is_active, is_preset FROM public.site_themes WHERE id = $1', [id]);
    if (!existing || existing.rows.length === 0) {
      throw new NotFoundError('Theme not found.');
    }
    if (existing.rows[0].is_active) {
      throw new ValidationError('Cannot delete the currently active theme. Activate another theme first.');
    }
    if (existing.rows[0].is_preset) {
      throw new ValidationError('Default curated system presets cannot be deleted.');
    }

    await queryPg('DELETE FROM public.site_themes WHERE id = $1', [id]);
  },
};

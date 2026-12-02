import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { appearanceService } from '../services/appearanceService';
import type {
  SiteTheme,
  TypographySettings,
  FontAssignmentConfig,
  SectionTypographyConfig,
} from '../services/appearanceService';
import { loadFontFamilies, registerCustomFontFace } from '../utils/fontLoader';

interface AppearanceContextValue {
  activeTheme: SiteTheme | null;
  typography: TypographySettings | null;
  colorTokens: Record<string, string>;
  assignments: Record<string, FontAssignmentConfig>;
  previewTheme: SiteTheme | null;
  previewTypography: Partial<TypographySettings> | null;
  isLoading: boolean;
  setPreviewTheme: (theme: SiteTheme | null) => void;
  setPreviewTypography: (typo: Partial<TypographySettings> | null) => void;
  clearPreview: () => void;
  refreshAppearance: () => Promise<void>;
  effectiveTheme: SiteTheme | null;
  effectiveTypography: TypographySettings | null;
  getSectionFont: (sectionKey: string) => {
    fontFamily: string;
    fontWeight: number;
    fontSize?: string;
    lineHeight?: number | string;
    letterSpacing?: string;
  };
}

const AppearanceContext = createContext<AppearanceContextValue | undefined>(undefined);

// Default fallback theme
const DEFAULT_THEME: SiteTheme = {
  id: 'default-white',
  name: 'Pure White Minimal',
  slug: 'pure-white-minimal',
  description: 'Pure white minimalist developer aesthetic',
  isActive: true,
  isPreset: true,
  status: 'published',
  version: 1,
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
  },
  layout: {
    max_width: '1280px',
    section_spacing: '96px',
    card_radius: '16px',
    button_radius: '10px',
    container_radius: '20px',
  },
  visualEffects: {
    shadow: '0 1px 3px 0 rgba(0, 0, 0, 0.04)',
    blur: '12px',
  },
  typography: {
    global_font: 'Inter',
  },
  components: {},
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// Default fallback typography
const DEFAULT_TYPOGRAPHY: TypographySettings = {
  id: 'default-typo',
  globalFontFamily: 'Inter',
  globalFontWeight: 400,
  globalFontSizePx: 16,
  globalLineHeight: 1.6,
  globalLetterSpacing: 'normal',
  fontFamilyHeading: 'Inter',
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
  isPublished: true,
  version: 1,
  updatedAt: new Date().toISOString(),
};

export const AppearanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTheme, setActiveTheme] = useState<SiteTheme | null>(null);
  const [typography, setTypography] = useState<TypographySettings | null>(null);
  const [colorTokens, setColorTokens] = useState<Record<string, string>>({});
  const [previewTheme, setPreviewTheme] = useState<SiteTheme | null>(null);
  const [previewTypography, setPreviewTypography] = useState<Partial<TypographySettings> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load published configuration from backend
  const refreshAppearance = useCallback(async () => {
    try {
      const [themeRes, typoRes, colorsRes, fontsListRes] = await Promise.allSettled([
        appearanceService.getActiveTheme(),
        appearanceService.getTypography('published'),
        appearanceService.getColors(),
        appearanceService.getFonts(),
      ]);

      if (themeRes.status === 'fulfilled' && themeRes.value) {
        setActiveTheme(themeRes.value);
      } else {
        setActiveTheme(DEFAULT_THEME);
      }

      if (typoRes.status === 'fulfilled' && typoRes.value) {
        setTypography(typoRes.value);
      } else {
        setTypography(DEFAULT_TYPOGRAPHY);
      }

      if (colorsRes.status === 'fulfilled' && colorsRes.value?.published) {
        setColorTokens(colorsRes.value.published);
      }

      if (fontsListRes.status === 'fulfilled' && Array.isArray(fontsListRes.value)) {
        fontsListRes.value.forEach((f) => {
          if (f.source === 'custom' && f.fileUrl) {
            registerCustomFontFace(f.family, f.fileUrl);
          }
        });
      }
    } catch {
      setActiveTheme(DEFAULT_THEME);
      setTypography(DEFAULT_TYPOGRAPHY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAppearance();
  }, [refreshAppearance]);

  // The effective configuration: preview takes priority over published
  const effectiveTheme = useMemo(() => {
    return previewTheme || activeTheme || DEFAULT_THEME;
  }, [previewTheme, activeTheme]);

  const effectiveTypography = useMemo(() => {
    const base = typography || DEFAULT_TYPOGRAPHY;
    if (!previewTypography) return base;
    return {
      ...base,
      ...previewTypography,
      sectionOverrides: {
        ...base.sectionOverrides,
        ...(previewTypography.sectionOverrides || {}),
      },
    };
  }, [typography, previewTypography]);

  // Synchronize CSS design tokens and font loading
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;
    const themeColors = effectiveTheme.colors || {};
    const mergedColors = previewTheme ? themeColors : { ...themeColors, ...colorTokens };
    const layout = effectiveTheme.layout || {};
    const typo = effectiveTypography;
    const assignMap = typo.assignments || {};

    // 1. Canonical Color Design Tokens (used across components & themes)
    const primary = mergedColors.primary || mergedColors.accent || '#315EFB';
    const secondary = mergedColors.secondary || '#4F46E5';
    const accent = mergedColors.accent || '#06B6D4';
    const heading = mergedColors.heading || mergedColors.primary_text || '#0F172A';
    const body = mergedColors.body || mergedColors.secondary_text || '#334155';
    const muted = mergedColors.muted || mergedColors.muted_text || '#64748B';
    const background = mergedColors.background || mergedColors.main_bg || '#FFFFFF';
    const sectionBg = mergedColors.section_background || mergedColors.secondary_bg || '#F8FAFC';
    const cardBg = mergedColors.card_background || mergedColors.card_bg || '#FFFFFF';
    const border = mergedColors.border || '#E2E8F0';
    const btnBg = mergedColors.button_bg || mergedColors.primary_button_bg || primary;
    const btnText = mergedColors.button_text || mergedColors.primary_button_text || '#FFFFFF';
    const linkColor = mergedColors.link || mergedColors.link_color || primary;
    const hoverColor = mergedColors.hover || mergedColors.accent_hover || '#2249D4';
    const selectionColor = mergedColors.selection || mergedColors.accent_light || '#EBF0FF';
    const gradStart = mergedColors.gradient_start || primary;
    const gradEnd = mergedColors.gradient_end || secondary;

    root.style.setProperty('--color-primary', primary);
    root.style.setProperty('--color-secondary', secondary);
    root.style.setProperty('--color-accent', accent);
    root.style.setProperty('--color-heading', heading);
    root.style.setProperty('--color-body', body);
    root.style.setProperty('--color-muted', muted);
    root.style.setProperty('--color-background', background);
    root.style.setProperty('--color-section-background', sectionBg);
    root.style.setProperty('--color-card', cardBg);
    root.style.setProperty('--color-border', border);
    root.style.setProperty('--color-btn-bg', btnBg);
    root.style.setProperty('--color-btn-text', btnText);
    root.style.setProperty('--color-link', linkColor);
    root.style.setProperty('--color-hover', hoverColor);
    root.style.setProperty('--color-selection', selectionColor);
    root.style.setProperty('--color-gradient-start', gradStart);
    root.style.setProperty('--color-gradient-end', gradEnd);

    // Backwards-compatible CSS token aliases
    root.style.setProperty('--color-bg-primary', background);
    root.style.setProperty('--color-bg-secondary', sectionBg);
    root.style.setProperty('--color-bg-hover', mergedColors.hover_bg || '#F1F3F6');
    root.style.setProperty('--color-text-primary', heading);
    root.style.setProperty('--color-text-secondary', body);
    root.style.setProperty('--color-text-muted', muted);
    root.style.setProperty('--color-border-subtle', mergedColors.border_subtle || '#EEEEEE');
    root.style.setProperty('--color-accent-hover', hoverColor);
    root.style.setProperty('--color-accent-light', selectionColor);

    // 2. Layout design tokens
    if (layout.card_radius) root.style.setProperty('--radius-card', layout.card_radius);
    if (layout.button_radius) root.style.setProperty('--radius-button', layout.button_radius);
    if (layout.section_spacing) root.style.setProperty('--spacing-section', layout.section_spacing);

    // 3. Centralized typography tokens + 9 independent assignments
    const globalFont = typo.globalFontFamily || 'Inter';
    const headingFont = assignMap.main_heading?.fontFamily || typo.fontFamilyHeading || globalFont;
    const bodyFont = assignMap.body?.fontFamily || typo.fontFamilyBody || globalFont;
    const monoFont = typo.fontFamilyMono || 'JetBrains Mono';
    const buttonFont = assignMap.button?.fontFamily || typo.buttonFontFamily || globalFont;
    const brandNameFont = assignMap.brand_name?.fontFamily || headingFont;
    const heroHeadlineFont = assignMap.hero_headline?.fontFamily || headingFont;
    const navAssignFont = assignMap.navigation?.fontFamily || globalFont;
    const sectionHeadingFont = assignMap.section_heading?.fontFamily || headingFont;
    const projectTitleFont = assignMap.project_title?.fontFamily || headingFont;
    const footerAssignFont = assignMap.footer?.fontFamily || bodyFont;

    root.style.setProperty('--font-global', `'${globalFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-heading', `'${headingFont}', '${globalFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-body', `'${bodyFont}', '${globalFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-mono', `'${monoFont}', monospace`);
    root.style.setProperty('--font-button', `'${buttonFont}', '${globalFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-brand-name', `'${brandNameFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-hero-headline', `'${heroHeadlineFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-section-heading', `'${sectionHeadingFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-project-title', `'${projectTitleFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-nav', `'${navAssignFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-footer', `'${footerAssignFont}', system-ui, sans-serif`);

    if (assignMap.brand_name?.fontWeight) {
      root.style.setProperty('--weight-brand-name', String(assignMap.brand_name.fontWeight));
    }
    if (assignMap.brand_name?.letterSpacing) {
      root.style.setProperty('--tracking-brand-name', assignMap.brand_name.letterSpacing);
    }
    if (assignMap.brand_name?.textTransform) {
      root.style.setProperty('--transform-brand-name', assignMap.brand_name.textTransform);
    }
    if (assignMap.brand_name?.textColor) {
      root.style.setProperty('--color-brand-name', assignMap.brand_name.textColor);
    }

    root.style.setProperty('--type-global-weight', String(typo.globalFontWeight || 400));
    root.style.setProperty('--type-heading-weight', String(typo.headingFontWeight || 700));
    root.style.setProperty('--type-body-weight', String(typo.bodyFontWeight || 400));
    root.style.setProperty('--type-heading-line-height', String(typo.headingLineHeight || 1.25));
    root.style.setProperty('--type-body-line-height', String(typo.bodyLineHeight || 1.6));
    root.style.setProperty('--type-heading-letter-spacing', typo.headingLetterSpacing || '-0.02em');
    root.style.setProperty('--type-base-size', `${typo.globalFontSizePx || 16}px`);

    // 4. Section-by-section typography overrides
    const overrides = typo.sectionOverrides || {};
    const sectionKeys = [
      'navbar',
      'hero_heading',
      'hero_desc',
      'about',
      'skills',
      'projects',
      'education',
      'experience',
      'achievements',
      'certifications',
      'resume',
      'contact',
      'footer',
    ];

    for (const key of sectionKeys) {
      const conf: SectionTypographyConfig | undefined = overrides[key];
      const font = conf?.useGlobal === false && conf?.fontFamily ? conf.fontFamily : globalFont;
      const weight = conf?.fontWeight || typo.globalFontWeight || 400;
      const cssKey = key.replace(/_/g, '-');
      root.style.setProperty(`--font-section-${cssKey}`, `'${font}', system-ui, sans-serif`);
      root.style.setProperty(`--weight-section-${cssKey}`, String(weight));
    }

    // 5. Dynamic font loading (Google Fonts)
    const fontsToLoad = [
      globalFont,
      headingFont,
      bodyFont,
      monoFont,
      buttonFont,
      brandNameFont,
      heroHeadlineFont,
      navAssignFont,
      sectionHeadingFont,
      projectTitleFont,
      footerAssignFont,
      ...Object.values(overrides).map((o) => o?.fontFamily),
    ];
    loadFontFamilies(fontsToLoad);
  }, [effectiveTheme, effectiveTypography, colorTokens, previewTheme]);

  const clearPreview = useCallback(() => {
    setPreviewTheme(null);
    setPreviewTypography(null);
  }, []);

  const getSectionFont = useCallback(
    (sectionKey: string) => {
      const overrides = effectiveTypography?.sectionOverrides || {};
      const conf = overrides[sectionKey];
      const defaultGlobal = effectiveTypography?.globalFontFamily || 'Inter';

      if (conf && conf.useGlobal === false && conf.fontFamily) {
        return {
          fontFamily: conf.fontFamily,
          fontWeight: conf.fontWeight || effectiveTypography?.headingFontWeight || 700,
          fontSize: conf.fontSize,
          lineHeight: conf.lineHeight,
          letterSpacing: conf.letterSpacing,
        };
      }

      return {
        fontFamily: defaultGlobal,
        fontWeight: effectiveTypography?.headingFontWeight || 700,
        fontSize: undefined,
        lineHeight: undefined,
        letterSpacing: effectiveTypography?.headingLetterSpacing,
      };
    },
    [effectiveTypography]
  );

  const value = useMemo(
    () => ({
      activeTheme,
      typography,
      colorTokens,
      assignments: effectiveTypography?.assignments || {},
      previewTheme,
      previewTypography,
      isLoading,
      setPreviewTheme,
      setPreviewTypography,
      clearPreview,
      refreshAppearance,
      effectiveTheme,
      effectiveTypography,
      getSectionFont,
    }),
    [
      activeTheme,
      typography,
      colorTokens,
      previewTheme,
      previewTypography,
      isLoading,
      clearPreview,
      refreshAppearance,
      effectiveTheme,
      effectiveTypography,
      getSectionFont,
    ]
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
};

export const useAppearance = (): AppearanceContextValue => {
  const context = useContext(AppearanceContext);
  if (!context) {
    throw new Error('useAppearance must be used within an AppearanceProvider');
  }
  return context;
};

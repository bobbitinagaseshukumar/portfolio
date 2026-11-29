import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { appearanceService } from '../services/appearanceService';
import type {
  SiteTheme,
  TypographySettings,
  SectionTypographyConfig,
} from '../services/appearanceService';
import { loadFontFamilies } from '../utils/fontLoader';

interface AppearanceContextValue {
  activeTheme: SiteTheme | null;
  typography: TypographySettings | null;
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
  const [previewTheme, setPreviewTheme] = useState<SiteTheme | null>(null);
  const [previewTypography, setPreviewTypography] = useState<Partial<TypographySettings> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load published configuration from backend
  const refreshAppearance = useCallback(async () => {
    try {
      const [themeRes, typoRes] = await Promise.allSettled([
        appearanceService.getActiveTheme(),
        appearanceService.getTypography(),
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
    const colors = effectiveTheme.colors || {};
    const layout = effectiveTheme.layout || {};
    const typo = effectiveTypography;

    // 1. Color design tokens
    if (colors.main_bg) root.style.setProperty('--color-bg-primary', colors.main_bg);
    if (colors.secondary_bg) root.style.setProperty('--color-bg-secondary', colors.secondary_bg);
    if (colors.hover_bg) root.style.setProperty('--color-bg-hover', colors.hover_bg);
    if (colors.primary_text) root.style.setProperty('--color-text-primary', colors.primary_text);
    if (colors.secondary_text) root.style.setProperty('--color-text-secondary', colors.secondary_text);
    if (colors.muted_text) root.style.setProperty('--color-text-muted', colors.muted_text);
    if (colors.border) root.style.setProperty('--color-border', colors.border);
    if (colors.border_subtle) root.style.setProperty('--color-border-subtle', colors.border_subtle);
    if (colors.accent) root.style.setProperty('--color-accent', colors.accent);
    if (colors.accent_hover) root.style.setProperty('--color-accent-hover', colors.accent_hover);
    if (colors.accent_light) root.style.setProperty('--color-accent-light', colors.accent_light);

    // 2. Layout design tokens
    if (layout.card_radius) root.style.setProperty('--radius-card', layout.card_radius);
    if (layout.button_radius) root.style.setProperty('--radius-button', layout.button_radius);
    if (layout.section_spacing) root.style.setProperty('--spacing-section', layout.section_spacing);

    // 3. Centralized typography tokens
    const globalFont = typo.globalFontFamily || 'Inter';
    const headingFont = typo.fontFamilyHeading || globalFont;
    const bodyFont = typo.fontFamilyBody || globalFont;
    const monoFont = typo.fontFamilyMono || 'JetBrains Mono';
    const buttonFont = typo.buttonFontFamily || globalFont;

    root.style.setProperty('--font-global', `'${globalFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-heading', `'${headingFont}', '${globalFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-body', `'${bodyFont}', '${globalFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-mono', `'${monoFont}', monospace`);
    root.style.setProperty('--font-button', `'${buttonFont}', '${globalFont}', system-ui, sans-serif`);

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
      ...Object.values(overrides).map((o) => o?.fontFamily),
    ];
    loadFontFamilies(fontsToLoad);
  }, [effectiveTheme, effectiveTypography]);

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

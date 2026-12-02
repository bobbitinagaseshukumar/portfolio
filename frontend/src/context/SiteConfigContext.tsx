import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  websiteEditorService,
  type EditorSectionItem,
  type WebsiteDesignConfig,
  type PublishedSitePayload,
} from '../services/websiteEditorService';

export const EDITOR_MSG_TYPES = {
  PREVIEW_READY: 'PORTFOLIO_PREVIEW_READY',
  DRAFT_SYNC: 'PORTFOLIO_EDITOR_DRAFT_SYNC',
  SELECT_SECTION: 'PORTFOLIO_EDITOR_SELECT_SECTION',
  PREVIEW_SECTION_CLICKED: 'PORTFOLIO_PREVIEW_SECTION_CLICKED',
} as const;

const DEFAULT_DESIGN: WebsiteDesignConfig = {
  canvasBackground: '#FFFFFF',
  headingColor: '#0F172A',
  bodyTextColor: '#475569',
  primaryColor: '#4F46E5',
  secondaryColor: '#315EFB',
  accentColor: '#0D9488',
  highlightColor: '#7C3AED',
  borderRadius: '16px',
  containerMaxWidth: '1240px',
  sectionSpacingY: '96px',
  fontHeading: 'Plus Jakarta Sans',
  fontBody: 'Inter',
  fontMono: 'JetBrains Mono',
  shadowDepth: 'soft',
  activeThemeId: null,
};

interface SiteConfigContextValue {
  sections: EditorSectionItem[];
  design: WebsiteDesignConfig;
  versionTag: string;
  isLoading: boolean;
  isDraftPreview: boolean;
  selectedPreviewSectionKey: string | null;
  getSection: (sectionKey: string) => EditorSectionItem | undefined;
  isElementVisible: (sectionKey: string, elementKey: string) => boolean;
  selectSectionFromPreview: (sectionKey: string) => void;
  refreshPublishedSite: () => Promise<void>;
}

const SiteConfigContext = createContext<SiteConfigContextValue>({
  sections: [],
  design: DEFAULT_DESIGN,
  versionTag: 'v1.0.0',
  isLoading: false,
  isDraftPreview: false,
  selectedPreviewSectionKey: null,
  getSection: () => undefined,
  isElementVisible: () => true,
  selectSectionFromPreview: () => {},
  refreshPublishedSite: async () => {},
});

function loadGoogleFontIfNeeded(fontFamily?: string) {
  if (!fontFamily) return;
  const clean = fontFamily.split(',')[0].replace(/['"]/g, '').trim();
  if (!clean || ['system-ui', 'sans-serif', 'serif', 'monospace', 'inherit'].includes(clean.toLowerCase())) {
    return;
  }
  const id = `gf-${clean.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(clean)}:wght@400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
}

function applyDesignVariables(design: WebsiteDesignConfig) {
  const root = document.documentElement;
  root.style.setProperty('--site-bg', design.canvasBackground || '#FFFFFF');
  root.style.setProperty('--site-heading', design.headingColor || '#0F172A');
  root.style.setProperty('--site-body', design.bodyTextColor || '#475569');
  root.style.setProperty('--site-primary', design.primaryColor || '#4F46E5');
  root.style.setProperty('--site-secondary', design.secondaryColor || '#315EFB');
  root.style.setProperty('--site-accent', design.accentColor || '#0D9488');
  root.style.setProperty('--site-highlight', design.highlightColor || '#7C3AED');
  root.style.setProperty('--site-radius', design.borderRadius || '16px');
  root.style.setProperty('--site-container-width', design.containerMaxWidth || '1240px');
  root.style.setProperty('--site-section-spacing', design.sectionSpacingY || '96px');
  loadGoogleFontIfNeeded(design.fontHeading);
  loadGoogleFontIfNeeded(design.fontBody);
  loadGoogleFontIfNeeded(design.fontMono);
}

export const SiteConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sections, setSections] = useState<EditorSectionItem[]>([]);
  const [design, setDesign] = useState<WebsiteDesignConfig>(DEFAULT_DESIGN);
  const [versionTag, setVersionTag] = useState<string>('v1.0.0');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedPreviewSectionKey, setSelectedPreviewSectionKey] = useState<string | null>(null);

  const isDraftPreview = useMemo(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('preview') === 'draft';
  }, []);

  const refreshPublishedSite = useCallback(async () => {
    try {
      const payload: PublishedSitePayload = await websiteEditorService.getPublicPublishedSite('home');
      if (Array.isArray(payload.sections)) {
        setSections([...payload.sections].sort((a, b) => a.displayOrder - b.displayOrder));
      }
      if (payload.design) {
        const merged = { ...DEFAULT_DESIGN, ...payload.design };
        setDesign(merged);
        applyDesignVariables(merged);
      }
      if (payload.versionTag) setVersionTag(payload.versionTag);
    } catch {
      // Safe fallback to defaults when backend is unreachable during static fallback
      applyDesignVariables(DEFAULT_DESIGN);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPublishedSite();
  }, [refreshPublishedSite]);

  const scrollToPreviewSection = useCallback((sectionKey: string) => {
    if (sectionKey === 'header') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const targetId = sectionKey === 'footer' ? 'outro' : sectionKey;
    const el =
      document.querySelector(`[data-editor-section="${sectionKey}"]`) ||
      document.getElementById(targetId) ||
      document.getElementById(sectionKey);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Bidirectional postMessage bridge ONLY active in Draft Preview mode inside same-origin Editor iframe
  useEffect(() => {
    if (!isDraftPreview) return;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === EDITOR_MSG_TYPES.DRAFT_SYNC) {
        if (Array.isArray(msg.sections)) {
          setSections([...msg.sections].sort((a, b) => a.displayOrder - b.displayOrder));
        }
        if (msg.design) {
          const merged = { ...DEFAULT_DESIGN, ...msg.design };
          setDesign(merged);
          applyDesignVariables(merged);
        }
        if (typeof msg.selectedSectionKey === 'string') {
          setSelectedPreviewSectionKey(msg.selectedSectionKey);
        }
      } else if (msg.type === EDITOR_MSG_TYPES.SELECT_SECTION) {
        if (typeof msg.sectionKey === 'string') {
          setSelectedPreviewSectionKey(msg.sectionKey);
          if (msg.scroll !== false) {
            scrollToPreviewSection(msg.sectionKey);
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: EDITOR_MSG_TYPES.PREVIEW_READY }, window.location.origin);
    }
    return () => window.removeEventListener('message', handleMessage);
  }, [isDraftPreview, scrollToPreviewSection]);

  const selectSectionFromPreview = useCallback(
    (sectionKey: string) => {
      if (!isDraftPreview) return;
      setSelectedPreviewSectionKey(sectionKey);
      if (window.parent && window.parent !== window) {
        window.parent.postMessage(
          { type: EDITOR_MSG_TYPES.PREVIEW_SECTION_CLICKED, sectionKey },
          window.location.origin
        );
      }
    },
    [isDraftPreview]
  );

  const getSection = useCallback(
    (sectionKey: string) => sections.find((s) => s.sectionKey === sectionKey),
    [sections]
  );

  const isElementVisible = useCallback(
    (sectionKey: string, elementKey: string): boolean => {
      const sec = sections.find((s) => s.sectionKey === sectionKey);
      if (!sec) return true;
      if (sec.isVisible === false) return false;
      const map = sec.settings?.elementVisibility;
      if (!map || typeof map !== 'object') return true;
      if (elementKey in map) return Boolean(map[elementKey]);
      return true;
    },
    [sections]
  );

  return (
    <SiteConfigContext.Provider
      value={{
        sections,
        design,
        versionTag,
        isLoading,
        isDraftPreview,
        selectedPreviewSectionKey,
        getSection,
        isElementVisible,
        selectSectionFromPreview,
        refreshPublishedSite,
      }}
    >
      {children}
    </SiteConfigContext.Provider>
  );
};

export const useSiteConfig = () => useContext(SiteConfigContext);
export default SiteConfigContext;

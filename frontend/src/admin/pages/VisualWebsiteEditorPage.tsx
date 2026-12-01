import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Monitor,
  Laptop,
  Tablet,
  Smartphone,
  Eye,
  EyeOff,
  Save,
  Radio,
  Layers,
  Sparkles,
  User,
  Code2,
  Briefcase,
  GraduationCap,
  Trophy,
  Award,
  FileText,
  Mail,
  Wand2,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  History,
  Plus,
  Trash2,
  GripVertical,
  PanelTop,
  PanelBottom,
  Share2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import {
  websiteEditorService,
  type EditorSectionItem,
  type WebsiteDesignConfig,
  type PublishVersionSummary,
  type WebsiteChangeLogItem,
} from '../../services/websiteEditorService';
import { EDITOR_MSG_TYPES, useSiteConfig } from '../../context/SiteConfigContext';
import { useAppearance } from '../../context/AppearanceContext';
import { VisualEditorInspector } from '../components/VisualEditorInspector';
import { VisualEditorVersionsDrawer } from '../components/VisualEditorVersionsDrawer';

type DevicePreset = '320' | '375' | '430' | '768' | '1024' | '1440' | '1920';

const PRESET_WIDTH_PX: Record<DevicePreset, number> = {
  '320': 320,
  '375': 375,
  '430': 430,
  '768': 768,
  '1024': 1024,
  '1440': 1440,
  '1920': 1920,
};

const SECTION_ICON_MAP: Record<string, React.ElementType> = {
  header: PanelTop,
  hero: Sparkles,
  about: User,
  'quick-profile': Share2,
  skills: Code2,
  projects: Layers,
  education: GraduationCap,
  experience: Briefcase,
  achievements: Trophy,
  certifications: Award,
  resume: FileText,
  contact: Mail,
  footer: PanelBottom,
};

const FALLBACK_SECTIONS: EditorSectionItem[] = [
  { id: 'sec-header', sectionKey: 'header', name: 'Header', displayTitle: 'Header Navigation', subtitle: null, category: 'chrome', iconKey: 'panel-top', isVisible: true, isCore: true, isSystem: true, displayOrder: 0, layoutVariant: 'standard', backgroundType: 'default', alignment: 'left', paddingY: 'py-4', content: { brandName: 'Naga Seshu Kumar', brandMonogram: 'NS', brandSubtitle: 'Full Stack & AI Developer', ctaLabel: 'Contact' }, settings: {} },
  { id: 'sec-hero', sectionKey: 'hero', name: 'Hero Section', displayTitle: 'Hero Banner', subtitle: null, category: 'content', iconKey: 'sparkles', isVisible: true, isCore: true, isSystem: true, displayOrder: 1, layoutVariant: 'standard', backgroundType: 'default', alignment: 'left', paddingY: 'py-24', content: { heading: 'Building digital experiences that feel different.', nameBadge: 'Naga Seshu Kumar', subtitle: 'Full Stack & Applied AI Developer', availability: 'Available for Projects & Internships', primaryBtnText: 'Explore Projects', secondaryBtnText: 'Download Resume' }, settings: {} },
  { id: 'sec-about', sectionKey: 'about', name: 'About', displayTitle: 'About', subtitle: null, category: 'content', iconKey: 'user', isVisible: true, isCore: true, isSystem: true, displayOrder: 2, layoutVariant: 'split_2col', backgroundType: 'default', alignment: 'left', paddingY: 'py-24', content: { badge: '01 / Perspective & Journey', heading: 'Architecting the future of software with curiosity and craft.' }, settings: {} },
  { id: 'sec-quick-profile', sectionKey: 'quick-profile', name: 'Coding Profiles', displayTitle: 'Coding Profiles', subtitle: null, category: 'content', iconKey: 'code', isVisible: true, isCore: true, isSystem: true, displayOrder: 3, layoutVariant: 'grid_3col', backgroundType: 'default', alignment: 'left', paddingY: 'py-20', content: { badge: '02 / Developer Presence', heading: 'Coding Profiles & Online Footprint' }, settings: {} },
  { id: 'sec-skills', sectionKey: 'skills', name: 'Technical Skills', displayTitle: 'Technical Skills', subtitle: null, category: 'content', iconKey: 'code', isVisible: true, isCore: true, isSystem: true, displayOrder: 4, layoutVariant: 'grid_3col', backgroundType: 'default', alignment: 'left', paddingY: 'py-24', content: { badge: '03 / Technical Matrix', heading: 'Tools, technologies & engineering proficiencies.' }, settings: {} },
  { id: 'sec-projects', sectionKey: 'projects', name: 'Selected Projects', displayTitle: 'Selected Projects', subtitle: null, category: 'content', iconKey: 'layers', isVisible: true, isCore: true, isSystem: true, displayOrder: 5, layoutVariant: 'standard', backgroundType: 'default', alignment: 'left', paddingY: 'py-24', content: { badge: '05 / Selected Engineering Work', heading: 'Engineered with precision. Built for real-world impact.' }, settings: {} },
  { id: 'sec-education', sectionKey: 'education', name: 'Academic Education', displayTitle: 'Academic Education', subtitle: null, category: 'content', iconKey: 'graduation-cap', isVisible: true, isCore: true, isSystem: true, displayOrder: 6, layoutVariant: 'timeline', backgroundType: 'surface_elevated', alignment: 'left', paddingY: 'py-24', content: { badge: '04 / Academic Qualifications', heading: 'Academic foundation & theoretical excellence.' }, settings: {} },
  { id: 'sec-experience', sectionKey: 'experience', name: 'Work & Learning', displayTitle: 'Work & Learning', subtitle: null, category: 'content', iconKey: 'briefcase', isVisible: true, isCore: true, isSystem: true, displayOrder: 7, layoutVariant: 'timeline', backgroundType: 'default', alignment: 'left', paddingY: 'py-24', content: { badge: '06 / Practical Journey', heading: 'Engineering experience & development journey.' }, settings: {} },
  { id: 'sec-achievements', sectionKey: 'achievements', name: 'Honors & Achievements', displayTitle: 'Honors & Achievements', subtitle: null, category: 'content', iconKey: 'trophy', isVisible: true, isCore: true, isSystem: true, displayOrder: 8, layoutVariant: 'grid_3col', backgroundType: 'default', alignment: 'left', paddingY: 'py-24', content: { badge: 'Honors & Distinctions', heading: 'Recognized milestones & excellence' }, settings: {} },
  { id: 'sec-certifications', sectionKey: 'certifications', name: 'Verified Credentials', displayTitle: 'Verified Credentials', subtitle: null, category: 'content', iconKey: 'award', isVisible: true, isCore: true, isSystem: true, displayOrder: 9, layoutVariant: 'grid_3col', backgroundType: 'default', alignment: 'left', paddingY: 'py-24', content: { badge: '08 / Verified Credentials', heading: 'Professional certifications & technical credentials.' }, settings: {} },
  { id: 'sec-resume', sectionKey: 'resume', name: 'Curriculum Vitae', displayTitle: 'Curriculum Vitae', subtitle: null, category: 'content', iconKey: 'file-text', isVisible: true, isCore: true, isSystem: true, displayOrder: 10, layoutVariant: 'contained', backgroundType: 'default', alignment: 'left', paddingY: 'py-24', content: { badge: '09 / Verified Curriculum Vitae', heading: 'Ready to review my credentials and coursework?' }, settings: {} },
  { id: 'sec-contact', sectionKey: 'contact', name: 'Direct Contact', displayTitle: 'Direct Contact', subtitle: null, category: 'content', iconKey: 'mail', isVisible: true, isCore: true, isSystem: true, displayOrder: 11, layoutVariant: 'split_2col', backgroundType: 'default', alignment: 'left', paddingY: 'py-24', content: { badge: '10 / Direct Communication', heading: "Let's build something remarkable together.", email: 'nagaseshukumarbobbiti@gmail.com' }, settings: {} },
  { id: 'sec-footer', sectionKey: 'footer', name: 'Footer', displayTitle: 'Footer', subtitle: null, category: 'chrome', iconKey: 'panel-bottom', isVisible: true, isCore: true, isSystem: true, displayOrder: 12, layoutVariant: 'standard', backgroundType: 'default', alignment: 'left', paddingY: 'py-16', content: { newsletterTag: 'Engineering Insights & Case Studies', newsletterHeading: 'Subscribe to Architectural Case Studies' }, settings: {} },
];

const FALLBACK_DESIGN: WebsiteDesignConfig = {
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

export const VisualWebsiteEditorPage: React.FC = () => {
  const { refreshPublishedSite } = useSiteConfig();
  const { refreshAppearance } = useAppearance();

  const [sections, setSections] = useState<EditorSectionItem[]>(FALLBACK_SECTIONS);
  const [design, setDesign] = useState<WebsiteDesignConfig>(FALLBACK_DESIGN);
  const [themes, setThemes] = useState<any[]>([]);
  const [fonts, setFonts] = useState<any[]>([]);
  const [versions, setVersions] = useState<PublishVersionSummary[]>([]);
  const [recentLogs, setRecentLogs] = useState<WebsiteChangeLogItem[]>([]);

  const [selectedSectionKey, setSelectedSectionKey] = useState<string>('hero');
  const [devicePreset, setDevicePreset] = useState<DevicePreset>('1440');
  const [mobilePane, setMobilePane] = useState<'tree' | 'preview' | 'inspector'>('preview');

  const [isLoadingState, setIsLoadingState] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastDraftSavedAt, setLastDraftSavedAt] = useState<string | null>(null);
  const [currentVersionTag, setCurrentVersionTag] = useState<string>('v1.0.0');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Preview iframe & scaling refs
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const canvasMatRef = useRef<HTMLDivElement | null>(null);
  const [canvasDims, setCanvasDims] = useState<{ width: number; height: number }>({ width: 960, height: 680 });
  const [iframeKey, setIframeKey] = useState<number>(1);
  const [previewReady, setPreviewReady] = useState<boolean>(false);
  const [previewFailed, setPreviewFailed] = useState<boolean>(false);

  // Drag & Drop & Drawer states
  const [dragSectionKey, setDragSectionKey] = useState<string | null>(null);
  const [versionsOpen, setVersionsOpen] = useState<boolean>(false);
  const [addingSection, setAddingSection] = useState<boolean>(false);
  const [newSectionName, setNewSectionName] = useState<string>('');

  const loadEditorState = useCallback(async () => {
    setIsLoadingState(true);
    setErrorMsg(null);
    try {
      const state = await websiteEditorService.getAdminEditorState('home');
      if (Array.isArray(state.sections) && state.sections.length > 0) {
        setSections([...state.sections].sort((a, b) => a.displayOrder - b.displayOrder));
      }
      if (state.draftDesign) setDesign(state.draftDesign);
      if (Array.isArray(state.themes)) setThemes(state.themes);
      if (Array.isArray(state.fonts)) setFonts(state.fonts);
      if (Array.isArray(state.versions)) {
        setVersions(state.versions);
        const curr = state.versions.find((v) => v.isCurrent) || state.versions[0];
        if (curr) setCurrentVersionTag(curr.versionTag);
      }
      if (Array.isArray(state.recentLogs)) setRecentLogs(state.recentLogs);
      setHasUnsavedChanges(Boolean(state.hasUnpublishedChanges));
      setLastDraftSavedAt(state.lastDraftSavedAt);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load Visual Editor state from server.');
    } finally {
      setIsLoadingState(false);
    }
  }, []);

  useEffect(() => {
    loadEditorState();
  }, [loadEditorState]);

  // Track middle preview mat dimensions cleanly for accurate desktop/tablet/mobile viewport fitting
  useEffect(() => {
    const el = canvasMatRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const updateDims = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setCanvasDims({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
      }
    };
    updateDims();
    const ro = new ResizeObserver(updateDims);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mobilePane]);

  const targetViewportWidth = PRESET_WIDTH_PX[devicePreset];
  const availableCanvasWidth = Math.max(280, canvasDims.width - 32);
  const previewScale =
    targetViewportWidth > availableCanvasWidth
      ? Math.max(0.38, Number((availableCanvasWidth / targetViewportWidth).toFixed(3)))
      : 1;
  const scaledIframeHeight = Math.max(520, Math.floor((canvasDims.height - 76) / previewScale));

  // Push live draft snapshot into the preview iframe whenever state changes
  const syncDraftToPreview = useCallback(
    (scrollTarget?: string) => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(
        {
          type: EDITOR_MSG_TYPES.DRAFT_SYNC,
          sections,
          design,
          selectedSectionKey,
        },
        window.location.origin
      );
      if (scrollTarget) {
        win.postMessage(
          {
            type: EDITOR_MSG_TYPES.SELECT_SECTION,
            sectionKey: scrollTarget,
            scroll: true,
          },
          window.location.origin
        );
      }
    },
    [sections, design, selectedSectionKey]
  );

  useEffect(() => {
    if (previewReady) {
      syncDraftToPreview();
    }
  }, [previewReady, syncDraftToPreview]);

  // Listen for PREVIEW_READY and PREVIEW_SECTION_CLICKED messages from iframe
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;

      if (msg.type === EDITOR_MSG_TYPES.PREVIEW_READY) {
        setPreviewReady(true);
        setPreviewFailed(false);
        syncDraftToPreview();
      } else if (msg.type === EDITOR_MSG_TYPES.PREVIEW_SECTION_CLICKED && typeof msg.sectionKey === 'string') {
        setSelectedSectionKey(msg.sectionKey);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [syncDraftToPreview]);

  const selectedSection = sections.find((s) => s.sectionKey === selectedSectionKey) || sections[0];

  const handleSelectSection = (key: string) => {
    setSelectedSectionKey(key);
    const win = iframeRef.current?.contentWindow;
    if (win) {
      win.postMessage(
        { type: EDITOR_MSG_TYPES.SELECT_SECTION, sectionKey: key, scroll: true },
        window.location.origin
      );
    }
  };

  const handleUpdateSectionContent = (key: string, field: string, value: any) => {
    setHasUnsavedChanges(true);
    setSections((prev) =>
      prev.map((s) =>
        s.sectionKey === key
          ? { ...s, content: { ...s.content, [field]: value } }
          : s
      )
    );
  };

  const handleUpdateSectionMeta = (key: string, updates: Partial<EditorSectionItem>) => {
    setHasUnsavedChanges(true);
    setSections((prev) =>
      prev.map((s) => (s.sectionKey === key ? { ...s, ...updates } : s))
    );
  };

  const handleUpdateSectionSetting = (key: string, field: string, value: any) => {
    setHasUnsavedChanges(true);
    setSections((prev) =>
      prev.map((s) =>
        s.sectionKey === key
          ? { ...s, settings: { ...s.settings, [field]: value } }
          : s
      )
    );
  };

  const handleUpdateDesign = (field: keyof WebsiteDesignConfig, value: any) => {
    setHasUnsavedChanges(true);
    setDesign((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyThemePreset = (themeId: string) => {
    const matched = themes.find((t) => t.id === themeId);
    if (!matched) return;
    setHasUnsavedChanges(true);
    setDesign((prev) => ({
      ...prev,
      activeThemeId: themeId,
      canvasBackground: matched.colors?.background || prev.canvasBackground,
      primaryColor: matched.colors?.primary || prev.primaryColor,
      accentColor: matched.colors?.accent || prev.accentColor,
      fontHeading: matched.typography?.headingFont || prev.fontHeading,
      fontBody: matched.typography?.bodyFont || prev.fontBody,
    }));
  };

  const handleToggleVisibility = (key: string) => {
    setHasUnsavedChanges(true);
    setSections((prev) =>
      prev.map((s) => (s.sectionKey === key ? { ...s, isVisible: !s.isVisible } : s))
    );
  };

  const reorderSections = (fromKey: string, toKey: string) => {
    if (fromKey === toKey) return;
    setSections((prev) => {
      const fromIdx = prev.findIndex((s) => s.sectionKey === fromKey);
      const toIdx = prev.findIndex((s) => s.sectionKey === toKey);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy.map((item, idx) => ({ ...item, displayOrder: idx }));
    });
    setHasUnsavedChanges(true);
  };

  const handleMoveStep = (key: string, direction: 'up' | 'down') => {
    const idx = sections.findIndex((s) => s.sectionKey === key);
    if (idx < 0) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= sections.length) return;
    reorderSections(key, sections[targetIdx].sectionKey);
  };

  const handleAddCustomSection = () => {
    const label = newSectionName.trim();
    if (!label) return;
    const slug = `${label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom'}-${Date.now().toString().slice(-4)}`;
    const footerIndex = sections.findIndex((s) => s.sectionKey === 'footer');
    const insertIndex = footerIndex >= 0 ? footerIndex : sections.length;

    const newItem: EditorSectionItem = {
      id: `custom-${slug}`,
      sectionKey: slug,
      name: label,
      displayTitle: label,
      subtitle: 'Custom portfolio section',
      category: 'custom',
      iconKey: 'layers',
      isVisible: true,
      isCore: false,
      isSystem: false,
      displayOrder: insertIndex,
      layoutVariant: 'standard',
      backgroundType: 'default',
      alignment: 'left',
      paddingY: 'py-24',
      content: {
        badge: 'Custom Module',
        heading: label,
        subtitle: 'Configure section copy in the right-hand Inspector.',
        summary: '',
      },
      settings: { paddingY: 'py-24', columns: 2, visibleMobile: true, visibleTablet: true, visibleDesktop: true },
    };

    const next = [...sections];
    next.splice(insertIndex, 0, newItem);
    setSections(next.map((s, idx) => ({ ...s, displayOrder: idx })));
    setSelectedSectionKey(slug);
    setNewSectionName('');
    setAddingSection(false);
    setHasUnsavedChanges(true);
  };

  const handleRemoveCustomSection = (key: string) => {
    const target = sections.find((s) => s.sectionKey === key);
    if (!target || target.isCore) return;
    const next = sections.filter((s) => s.sectionKey !== key).map((s, idx) => ({ ...s, displayOrder: idx }));
    setSections(next);
    if (selectedSectionKey === key) setSelectedSectionKey('hero');
    setHasUnsavedChanges(true);
  };

  const handleSaveDraft = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const res = await websiteEditorService.saveDraft({
        slug: 'home',
        sections,
        design,
        changeSummary: `Saved draft edits (${selectedSection.name})`,
      });
      setLastDraftSavedAt(res.savedAt);
      setHasUnsavedChanges(true);
      setFeedback('Draft saved to Neon PostgreSQL cleanly (live site untouched).');
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      // Explicit failure: keep current unsaved edits intact, never fake success
      setErrorMsg(err?.message || 'Failed to save draft to server. Your local edits remain preserved.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublishLive = async () => {
    setIsSaving(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const published = await websiteEditorService.publishWebsite({
        slug: 'home',
        sections,
        design,
        changeSummary: `Published live edits from Visual Editor`,
      });
      setCurrentVersionTag(published.versionTag);
      setHasUnsavedChanges(false);
      setFeedback(`Published ${published.versionTag} live successfully.`);
      await Promise.all([refreshPublishedSite(), refreshAppearance(), loadEditorState()]);
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to publish website live. Please check validation or network.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRollback = async (versionId: string, versionTag: string) => {
    setIsSaving(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      await websiteEditorService.rollbackVersion(versionId);
      await loadEditorState();
      await refreshPublishedSite();
      setIframeKey((k) => k + 1);
      setVersionsOpen(false);
      setFeedback(`Rolled back live website to ${versionTag}.`);
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to rollback website version.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRefreshPreview = () => {
    setPreviewReady(false);
    setPreviewFailed(false);
    setIframeKey((k) => k + 1);
  };

  const activeDeviceCategory =
    targetViewportWidth <= 430
      ? 'mobile'
      : targetViewportWidth <= 768
      ? 'tablet'
      : targetViewportWidth <= 1024
      ? 'laptop'
      : 'desktop';

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-[#F8FAFC] text-left overflow-hidden">
      {/* Top Studio Control Bar */}
      <header className="min-h-14 px-4 py-2 bg-white border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 shrink-0 z-20">
        {/* Left: Studio Branding & Live/Draft Status */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-[#315EFB] to-violet-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <Wand2 size={15} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-xs sm:text-sm text-[#0F172A] leading-none truncate">
                Visual Website Editor
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-[10px] font-mono font-bold">
                {currentVersionTag}
              </span>
              {hasUnsavedChanges && (
                <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-mono font-bold">
                  Draft Active
                </span>
              )}
            </div>
            <span className="text-[10px] text-[#64748B] font-mono mt-0.5 block truncate">
              Section: <strong className="text-violet-700">{selectedSection.name}</strong>
              {lastDraftSavedAt && ` · Saved ${new Date(lastDraftSavedAt).toLocaleTimeString()}`}
            </span>
          </div>
        </div>

        {/* Center: Responsive Breakpoint Switcher + Preset Selector */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] border border-[#CBD5E1] rounded-2xl">
            {[
              { id: 'desktop', preset: '1440' as DevicePreset, label: 'Desktop', icon: Monitor },
              { id: 'laptop', preset: '1024' as DevicePreset, label: 'Laptop', icon: Laptop },
              { id: 'tablet', preset: '768' as DevicePreset, label: 'Tablet', icon: Tablet },
              { id: 'mobile', preset: '375' as DevicePreset, label: 'Mobile', icon: Smartphone },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeDeviceCategory === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setDevicePreset(item.preset)}
                  className={`p-1.5 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    active ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon size={14} />
                  <span className="hidden xl:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          <select
            aria-label="Viewport width preset"
            value={devicePreset}
            onChange={(e) => setDevicePreset(e.target.value as DevicePreset)}
            className="hidden sm:block px-2.5 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-[11px] font-mono font-bold text-[#0F172A] cursor-pointer"
          >
            <option value="320">320px (Small Phone)</option>
            <option value="375">375px (Mobile)</option>
            <option value="430">430px (Large Phone)</option>
            <option value="768">768px (Tablet)</option>
            <option value="1024">1024px (Laptop)</option>
            <option value="1440">1440px (Desktop)</option>
            <option value="1920">1920px (Ultrawide)</option>
          </select>
        </div>

        {/* Right: Actions (Refresh, Versions, Save Draft, Publish Live) */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleRefreshPreview}
            title="Refresh Live Preview"
            className="p-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <RefreshCw size={14} className={previewReady ? '' : 'animate-spin'} />
          </button>

          <button
            type="button"
            onClick={() => setVersionsOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] text-xs font-bold transition-all cursor-pointer"
          >
            <History size={13} className="text-violet-600" />
            <span className="hidden md:inline">Versions</span>
          </button>

          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSaving || isLoadingState}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-50/40 border border-[#CBD5E1] hover:border-indigo-400 text-[#0F172A] text-xs font-bold transition-all shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <Save size={13} className="text-indigo-600" />
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            onClick={handlePublishLive}
            disabled={isSaving || isLoadingState}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-[#315EFB] to-teal-600 hover:from-indigo-700 hover:to-teal-700 text-white text-xs font-extrabold transition-all shadow-sm shadow-indigo-600/20 cursor-pointer disabled:opacity-50"
          >
            <Radio size={13} />
            <span>Publish Live</span>
          </button>
        </div>
      </header>

      {/* Non-blocking Status / Error Banner */}
      {(errorMsg || feedback) && (
        <div
          className={`px-4 py-2 border-b text-xs font-mono font-bold flex items-center justify-between shrink-0 ${
            errorMsg
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-teal-50 border-teal-200 text-teal-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {errorMsg ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
            <span>{errorMsg || feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setFeedback(null);
            }}
            className="text-[11px] underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mobile/Tablet Pane Switcher */}
      <div className="lg:hidden px-4 py-2 bg-white border-b border-[#E2E8F0] grid grid-cols-3 gap-1.5 shrink-0">
        {(['tree', 'preview', 'inspector'] as const).map((pane) => (
          <button
            key={pane}
            type="button"
            onClick={() => setMobilePane(pane)}
            className={`py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              mobilePane === pane
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]'
            }`}
          >
            {pane === 'tree' ? 'Sections' : pane === 'preview' ? 'Live Canvas' : 'Inspector'}
          </button>
        ))}
      </div>

      {/* 3-Pane Studio Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        {/* LEFT PANE: Website Tree */}
        <aside
          className={`${
            mobilePane === 'tree' ? 'flex' : 'hidden'
          } lg:flex w-full lg:w-72 bg-white border-r border-[#E2E8F0] flex-col shrink-0 z-10 min-h-0`}
        >
          <div className="p-3 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-2">
              <Layers size={13} className="text-indigo-600" />
              <span>Website Tree</span>
            </span>
            <button
              type="button"
              onClick={() => setAddingSection((v) => !v)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold cursor-pointer"
            >
              <Plus size={11} />
              <span>Add</span>
            </button>
          </div>

          {addingSection && (
            <div className="p-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center gap-1.5 shrink-0">
              <input
                type="text"
                placeholder="New section title..."
                value={newSectionName}
                onChange={(e) => setNewSectionName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddCustomSection()}
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs text-[#0F172A]"
              />
              <button
                type="button"
                onClick={handleAddCustomSection}
                className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
              >
                Add
              </button>
            </div>
          )}

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {sections.map((sec) => {
              const isSelected = sec.sectionKey === selectedSectionKey;
              const IconComp = SECTION_ICON_MAP[sec.sectionKey] || Layers;

              return (
                <div
                  key={sec.sectionKey}
                  draggable
                  onDragStart={() => setDragSectionKey(sec.sectionKey)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragSectionKey) reorderSections(dragSectionKey, sec.sectionKey);
                    setDragSectionKey(null);
                  }}
                  onClick={() => handleSelectSection(sec.sectionKey)}
                  className={`flex items-center justify-between p-2 px-2.5 rounded-2xl text-xs font-semibold cursor-pointer transition-all group border ${
                    isSelected
                      ? 'bg-violet-50/90 text-violet-900 border-violet-300 shadow-2xs font-bold'
                      : 'text-[#475569] border-transparent hover:bg-[#F8FAFC] hover:text-[#0F172A]'
                  } ${!sec.isVisible ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <GripVertical size={12} className="text-[#CBD5E1] group-hover:text-[#94A3B8] shrink-0" />
                    <IconComp
                      size={14}
                      className={`shrink-0 ${isSelected ? 'text-violet-600' : 'text-[#64748B]'}`}
                    />
                    <span className="truncate">{sec.name}</span>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveStep(sec.sectionKey, 'up');
                      }}
                      className="p-1 rounded text-[#94A3B8] hover:text-[#0F172A] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveStep(sec.sectionKey, 'down');
                      }}
                      className="p-1 rounded text-[#94A3B8] hover:text-[#0F172A] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleVisibility(sec.sectionKey);
                      }}
                      className={`p-1 rounded transition-colors cursor-pointer ${
                        sec.isVisible
                          ? 'text-teal-600 hover:bg-teal-50'
                          : 'text-slate-400 hover:bg-slate-100'
                      }`}
                      title={sec.isVisible ? 'Hide section' : 'Show section'}
                    >
                      {sec.isVisible ? <Eye size={12} /> : <EyeOff size={12} />}
                    </button>
                    {!sec.isCore && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveCustomSection(sec.sectionKey);
                        }}
                        className="p-1 rounded text-rose-500 hover:bg-rose-50 cursor-pointer"
                        title="Delete custom section"
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between text-[11px] shrink-0">
            <span className="font-mono text-[#64748B]">
              {sections.filter((s) => s.isVisible).length}/{sections.length} visible
            </span>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"
            >
              <span>Open Live Site</span>
              <ExternalLink size={11} />
            </a>
          </div>
        </aside>

        {/* MIDDLE PANE: Complete Live Website Preview (Full Scrollable Iframe) */}
        <section
          ref={canvasMatRef}
          className={`${
            mobilePane === 'preview' ? 'flex' : 'hidden'
          } lg:flex flex-1 bg-[#F1F5F9] overflow-hidden justify-center items-start p-3 sm:p-4 relative min-w-0 min-h-0`}
        >
          {/* Browser Device Frame */}
          <div
            style={{
              width: `${Math.round(targetViewportWidth * previewScale)}px`,
              maxWidth: '100%',
              height: '100%',
            }}
            className="bg-white rounded-2xl border border-[#CBD5E1] shadow-xl flex flex-col overflow-hidden transition-[width] duration-200"
          >
            {/* Minimal Studio Browser Address Bar */}
            <div className="h-9 px-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>

              <div className="px-3 py-0.5 rounded-full bg-white border border-[#CBD5E1] text-[10px] font-mono text-[#475569] truncate max-w-xs">
                {window.location.origin}/?preview=draft#{selectedSectionKey}
              </div>

              <span className="text-[10px] font-mono font-bold text-indigo-700 shrink-0">
                {targetViewportWidth}px {previewScale < 1 ? `(${Math.round(previewScale * 100)}%)` : ''}
              </span>
            </div>

            {/* Iframe Viewport */}
            <div className="relative flex-1 bg-white overflow-hidden">
              {!previewReady && !previewFailed && (
                <div className="absolute inset-0 z-20 bg-white/90 flex flex-col items-center justify-center gap-2">
                  <RefreshCw size={20} className="text-indigo-600 animate-spin" />
                  <span className="text-xs font-mono text-[#64748B]">
                    Loading live full-page website preview...
                  </span>
                </div>
              )}

              {previewFailed && (
                <div className="absolute inset-0 z-30 bg-white flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <AlertCircle size={24} className="text-rose-500" />
                  <p className="text-xs font-bold text-[#0F172A]">
                    Preview failed to initialize cleanly.
                  </p>
                  <button
                    type="button"
                    onClick={handleRefreshPreview}
                    className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Retry Live Preview
                  </button>
                </div>
              )}

              <div
                style={{
                  width: `${targetViewportWidth}px`,
                  height: `${scaledIframeHeight}px`,
                  transform: previewScale < 1 ? `scale(${previewScale})` : undefined,
                  transformOrigin: 'top left',
                }}
              >
                <iframe
                  key={iframeKey}
                  ref={iframeRef}
                  src="/?preview=draft"
                  title="Complete Portfolio Live Preview"
                  onLoad={() => setPreviewReady(true)}
                  onError={() => setPreviewFailed(true)}
                  className="w-full h-full border-0 bg-white"
                />
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT PANE: Contextual Inspector */}
        <aside
          className={`${
            mobilePane === 'inspector' ? 'flex' : 'hidden'
          } lg:flex w-full lg:w-84 bg-white border-l border-[#E2E8F0] flex-col shrink-0 z-10 min-h-0`}
        >
          <VisualEditorInspector
            section={selectedSection}
            design={design}
            fonts={fonts}
            themes={themes}
            onUpdateSectionContent={handleUpdateSectionContent}
            onUpdateSectionMeta={handleUpdateSectionMeta}
            onUpdateSectionSetting={handleUpdateSectionSetting}
            onUpdateDesign={handleUpdateDesign}
            onApplyThemePreset={handleApplyThemePreset}
            onToggleVisibility={handleToggleVisibility}
            onSaveDraft={handleSaveDraft}
            isSaving={isSaving}
          />
        </aside>
      </div>

      {/* Publish Versions & Rollback Drawer */}
      <VisualEditorVersionsDrawer
        open={versionsOpen}
        onClose={() => setVersionsOpen(false)}
        versions={versions}
        recentLogs={recentLogs}
        onRollback={handleRollback}
        isBusy={isSaving}
      />
    </div>
  );
};

export default VisualWebsiteEditorPage;

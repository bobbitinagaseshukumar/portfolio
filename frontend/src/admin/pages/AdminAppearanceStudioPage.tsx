import React, { useState, useEffect } from 'react';
import {
  Palette,
  Type,
  Sparkles,
  Sliders,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Save,
  Layers,
  Zap,
  Check,
} from 'lucide-react';
import { appearanceService, type SiteTheme } from '../../services/appearanceService';
import { useAppearance } from '../../context/AppearanceContext';
import { AdminThemesPage } from './AdminThemesPage';
import { AdminFontsPage } from './AdminFontsPage';

type StudioTab = 'themes' | 'typography' | 'colors' | 'components' | 'backgrounds' | 'animations';

interface ColorPreset {
  name: string;
  accent: string;
  accentHover: string;
  accentLight: string;
  description: string;
}

const COLOR_PRESETS: ColorPreset[] = [
  {
    name: 'Electric Azure (Recommended)',
    accent: '#315EFB',
    accentHover: '#2249D4',
    accentLight: '#EBF0FF',
    description: 'Clean, hyper-modern tech blue on pure white canvas',
  },
  {
    name: 'Vibrant Violet',
    accent: '#8B5CF6',
    accentHover: '#7C3AED',
    accentLight: '#F3E8FF',
    description: 'Creative, innovative purple gradient energy',
  },
  {
    name: 'Cyber Emerald',
    accent: '#10B981',
    accentHover: '#059669',
    accentLight: '#ECFDF5',
    description: 'High-performance algorithmic green accent',
  },
  {
    name: 'Sunset Amber',
    accent: '#F59E0B',
    accentHover: '#D97706',
    accentLight: '#FEF3C7',
    description: 'Warm, inviting golden amber glow',
  },
  {
    name: 'Crimson Rose',
    accent: '#F43F5E',
    accentHover: '#E11D48',
    accentLight: '#FFE4E6',
    description: 'Bold, striking contemporary aesthetic',
  },
];

export const AdminAppearanceStudioPage: React.FC = () => {
  const { activeTheme, refreshAppearance, setPreviewTheme, clearPreview } = useAppearance();

  const [activeTab, setActiveTab] = useState<StudioTab>('themes');
  const [themes, setThemes] = useState<SiteTheme[]>([]);
  const [, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Local theme draft state for live tweaking
  const [draftColors, setDraftColors] = useState<Record<string, string>>({
    main_bg: '#FFFFFF',
    secondary_bg: '#F7F8FA',
    card_bg: '#FFFFFF',
    accent: '#315EFB',
    accent_hover: '#2249D4',
    accent_light: '#EBF0FF',
    primary_text: '#111111',
    secondary_text: '#606060',
    border: '#E8E8E8',
    navbar_bg: 'rgba(255, 255, 255, 0.95)',
  });

  const [draftLayout, setDraftLayout] = useState<Record<string, string>>({
    max_width: '1280px',
    section_spacing: '96px',
    card_radius: '16px',
    button_radius: '10px',
    container_radius: '20px',
  });

  const [draftEffects, setDraftEffects] = useState<Record<string, any>>({
    shadow: '0 4px 20px -2px rgba(49, 94, 251, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
    blur: '12px',
    enableGlow: true,
    enable3DTilt: true,
    animationSpeed: 'normal',
    backgroundMesh: true,
  });

  // Sync draft state with activeTheme
  useEffect(() => {
    if (activeTheme) {
      if (activeTheme.colors) {
        setDraftColors((prev) => ({ ...prev, ...activeTheme.colors }));
      }
      if (activeTheme.layout) {
        setDraftLayout((prev) => ({ ...prev, ...activeTheme.layout }));
      }
      if (activeTheme.visualEffects) {
        setDraftEffects((prev) => ({ ...prev, ...activeTheme.visualEffects }));
      }
    }
  }, [activeTheme]);

  // Load themes
  const loadThemes = async () => {
    setIsLoading(true);
    try {
      const data = await appearanceService.getThemes();
      setThemes(data);
    } catch {
      // Fallback
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadThemes();
  }, []);

  // Handle live preview of color changes
  const handleColorChange = (key: string, value: string) => {
    const updatedColors = { ...draftColors, [key]: value };
    setDraftColors(updatedColors);

    if (activeTheme) {
      const preview: SiteTheme = {
        ...activeTheme,
        colors: updatedColors,
        layout: draftLayout,
        visualEffects: draftEffects,
      };
      setPreviewTheme(preview);
    }
  };

  // Handle applying a color preset
  const handleApplyPreset = (preset: ColorPreset) => {
    const updatedColors = {
      ...draftColors,
      accent: preset.accent,
      accent_hover: preset.accentHover,
      accent_light: preset.accentLight,
    };
    setDraftColors(updatedColors);

    if (activeTheme) {
      const preview: SiteTheme = {
        ...activeTheme,
        colors: updatedColors,
        layout: draftLayout,
        visualEffects: draftEffects,
      };
      setPreviewTheme(preview);
    }
    setStatusMessage({ type: 'success', text: `Applied preset "${preset.name}". Click "Publish Design Tokens" to make it live!` });
  };

  // Handle Layout Token change
  const handleLayoutChange = (key: string, value: string) => {
    const updatedLayout = { ...draftLayout, [key]: value };
    setDraftLayout(updatedLayout);

    if (activeTheme) {
      const preview: SiteTheme = {
        ...activeTheme,
        colors: draftColors,
        layout: updatedLayout,
        visualEffects: draftEffects,
      };
      setPreviewTheme(preview);
    }
  };

  // Handle Visual Effect change
  const handleEffectChange = (key: string, value: any) => {
    const updatedEffects = { ...draftEffects, [key]: value };
    setDraftEffects(updatedEffects);

    if (activeTheme) {
      const preview: SiteTheme = {
        ...activeTheme,
        colors: draftColors,
        layout: draftLayout,
        visualEffects: updatedEffects,
      };
      setPreviewTheme(preview);
    }
  };

  // Save changes to active theme and publish
  const handlePublishTokens = async () => {
    if (!activeTheme) return;
    setIsSaving(true);
    setStatusMessage(null);
    try {
      await appearanceService.updateTheme(activeTheme.id, {
        colors: draftColors,
        layout: draftLayout,
        visualEffects: draftEffects,
      });
      await appearanceService.publishTheme(activeTheme.id);
      await refreshAppearance();
      await loadThemes();
      clearPreview();
      setStatusMessage({ type: 'success', text: 'All design tokens successfully published live to your portfolio!' });
    } catch {
      setStatusMessage({ type: 'error', text: 'Failed to publish design tokens. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  // Reset to active theme defaults
  const handleResetToActive = () => {
    if (activeTheme) {
      setDraftColors({ ...activeTheme.colors });
      setDraftLayout({ ...activeTheme.layout });
      setDraftEffects({ ...activeTheme.visualEffects });
      clearPreview();
      setStatusMessage({ type: 'success', text: 'Reset draft changes to active theme settings.' });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* 1. Header Banner */}
      <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-purple-500 to-indigo-600 rounded-xl text-white shadow-sm shadow-purple-500/20">
              <Palette className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Appearance & Design Studio</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Global Design Engine
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-0.5">
                Full visual control over themes, typography, color palettes, spacing, cards, backgrounds, and animations.
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            onClick={handleResetToActive}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-gray-600 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Draft
          </button>
          <button
            onClick={handlePublishTokens}
            disabled={isSaving}
            className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-[#315EFB] hover:bg-[#2249D4] rounded-xl shadow-sm shadow-blue-500/25 transition disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Publishing Live...
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                Publish Design Tokens
              </>
            )}
          </button>
        </div>
      </div>

      {/* Status Feedback Toast */}
      {statusMessage && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl text-sm font-medium border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-[#64748B] hover:text-gray-600 text-xs">
            Dismiss
          </button>
        </div>
      )}

      {/* 2. Studio Tabs Navigation */}
      <div className="flex items-center gap-1.5 p-1.5 bg-gray-100/80 border border-gray-200 rounded-2xl overflow-x-auto">
        <button
          onClick={() => setActiveTab('themes')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'themes'
              ? 'bg-white text-gray-900 shadow-sm border border-gray-200/60'
              : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
          }`}
        >
          <Palette className="w-4 h-4 text-purple-600" />
          <span>Themes & Presets</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 font-bold">
            {themes.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('typography')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'typography'
              ? 'bg-white text-gray-900 shadow-sm border border-gray-200/60'
              : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
          }`}
        >
          <Type className="w-4 h-4 text-blue-600" />
          <span>Typography & Fonts</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold">
            AI Studio
          </span>
        </button>

        <button
          onClick={() => setActiveTab('colors')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'colors'
              ? 'bg-white text-gray-900 shadow-sm border border-gray-200/60'
              : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>Colors & Accents</span>
        </button>

        <button
          onClick={() => setActiveTab('components')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'components'
              ? 'bg-white text-gray-900 shadow-sm border border-gray-200/60'
              : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
          }`}
        >
          <Sliders className="w-4 h-4 text-emerald-600" />
          <span>Component Tokens</span>
        </button>

        <button
          onClick={() => setActiveTab('backgrounds')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'backgrounds'
              ? 'bg-white text-gray-900 shadow-sm border border-gray-200/60'
              : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
          }`}
        >
          <Layers className="w-4 h-4 text-cyan-600" />
          <span>Canvas & Lighting</span>
        </button>

        <button
          onClick={() => setActiveTab('animations')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            activeTab === 'animations'
              ? 'bg-white text-gray-900 shadow-sm border border-gray-200/60'
              : 'text-gray-600 hover:text-gray-900 hover:bg-white/50'
          }`}
        >
          <Zap className="w-4 h-4 text-rose-600" />
          <span>Motion & Physics</span>
        </button>
      </div>

      {/* 3. Tab Contents */}

      {/* Tab: Themes */}
      {activeTab === 'themes' && (
        <div>
          <AdminThemesPage />
        </div>
      )}

      {/* Tab: Typography */}
      {activeTab === 'typography' && (
        <div>
          <AdminFontsPage />
        </div>
      )}

      {/* Tab: Colors & Accents */}
      {activeTab === 'colors' && (
        <div className="space-y-6">
          {/* Accent Color Presets */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Curated Accent Color Presets
            </h3>
            <p className="text-xs text-gray-500 mb-4">
              Carefully calibrated high-contrast accents designed exclusively for the pure white canvas background.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {COLOR_PRESETS.map((preset) => {
                const isSelected = draftColors.accent?.toLowerCase() === preset.accent.toLowerCase();
                return (
                  <button
                    key={preset.name}
                    onClick={() => handleApplyPreset(preset)}
                    className={`flex items-start gap-3 p-3.5 rounded-xl text-left border transition-all ${
                      isSelected
                        ? 'bg-blue-50/50 border-[#315EFB] ring-2 ring-[#315EFB]/15'
                        : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-lg shadow-sm flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: preset.accent }}
                    >
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-gray-900">{preset.name}</div>
                      <div className="text-[11px] text-gray-500 mt-0.5 leading-snug">{preset.description}</div>
                      <div className="text-[10px] font-mono text-[#64748B] mt-1">{preset.accent}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Granular Color Tokens Form */}
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
            <h3 className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Palette className="w-4 h-4 text-blue-600" />
              Granular Website Color Tokens
            </h3>
            <p className="text-xs text-gray-500 mb-6">
              Customize primary brand accents, card surfaces, borders, and text contrast.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Primary Accent */}
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2">
                <label className="text-xs font-bold text-gray-700 block">Primary Accent</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={draftColors.accent || '#315EFB'}
                    onChange={(e) => handleColorChange('accent', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200"
                  />
                  <input
                    type="text"
                    value={draftColors.accent || '#315EFB'}
                    onChange={(e) => handleColorChange('accent', e.target.value)}
                    className="flex-1 text-xs font-mono px-3 py-2 bg-white border border-gray-200 rounded-lg"
                  />
                </div>
                <p className="text-[11px] text-[#64748B]">Buttons, highlights, badges, and active state indicators</p>
              </div>

              {/* Accent Hover */}
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2">
                <label className="text-xs font-bold text-gray-700 block">Accent Hover State</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={draftColors.accent_hover || '#2249D4'}
                    onChange={(e) => handleColorChange('accent_hover', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200"
                  />
                  <input
                    type="text"
                    value={draftColors.accent_hover || '#2249D4'}
                    onChange={(e) => handleColorChange('accent_hover', e.target.value)}
                    className="flex-1 text-xs font-mono px-3 py-2 bg-white border border-gray-200 rounded-lg"
                  />
                </div>
                <p className="text-[11px] text-[#64748B]">Interactive button hover and click states</p>
              </div>

              {/* Accent Light / Tint */}
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2">
                <label className="text-xs font-bold text-gray-700 block">Accent Tint / Pill Fill</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={draftColors.accent_light || '#EBF0FF'}
                    onChange={(e) => handleColorChange('accent_light', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200"
                  />
                  <input
                    type="text"
                    value={draftColors.accent_light || '#EBF0FF'}
                    onChange={(e) => handleColorChange('accent_light', e.target.value)}
                    className="flex-1 text-xs font-mono px-3 py-2 bg-white border border-gray-200 rounded-lg"
                  />
                </div>
                <p className="text-[11px] text-[#64748B]">Background of status badges, tags, and icon chips</p>
              </div>

              {/* Main Canvas Background */}
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2">
                <label className="text-xs font-bold text-gray-700 block">Canvas Background (White)</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={draftColors.main_bg || '#FFFFFF'}
                    onChange={(e) => handleColorChange('main_bg', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200"
                  />
                  <input
                    type="text"
                    value={draftColors.main_bg || '#FFFFFF'}
                    onChange={(e) => handleColorChange('main_bg', e.target.value)}
                    className="flex-1 text-xs font-mono px-3 py-2 bg-white border border-gray-200 rounded-lg"
                  />
                </div>
                <p className="text-[11px] text-[#64748B]">Pure white default canvas (#FFFFFF)</p>
              </div>

              {/* Card Surface */}
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2">
                <label className="text-xs font-bold text-gray-700 block">Card Surface Fill</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={draftColors.card_bg || '#FFFFFF'}
                    onChange={(e) => handleColorChange('card_bg', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200"
                  />
                  <input
                    type="text"
                    value={draftColors.card_bg || '#FFFFFF'}
                    onChange={(e) => handleColorChange('card_bg', e.target.value)}
                    className="flex-1 text-xs font-mono px-3 py-2 bg-white border border-gray-200 rounded-lg"
                  />
                </div>
                <p className="text-[11px] text-[#64748B]">Background for project, skill, and credential cards</p>
              </div>

              {/* Subtle Border */}
              <div className="p-4 rounded-xl border border-gray-100 bg-gray-50/50 space-y-2">
                <label className="text-xs font-bold text-gray-700 block">Card & Divider Border</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={draftColors.border || '#E8E8E8'}
                    onChange={(e) => handleColorChange('border', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200"
                  />
                  <input
                    type="text"
                    value={draftColors.border || '#E8E8E8'}
                    onChange={(e) => handleColorChange('border', e.target.value)}
                    className="flex-1 text-xs font-mono px-3 py-2 bg-white border border-gray-200 rounded-lg"
                  />
                </div>
                <p className="text-[11px] text-[#64748B]">Delicate border lines separating content blocks</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Component Tokens */}
      {activeTab === 'components' && (
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-600" />
              Component Geometry & Radius Tokens
            </h3>
            <p className="text-xs text-gray-500">
              Configure border radii, layout container maximum widths, and vertical section rhythms.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card Border Radius */}
            <div className="p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-800">Card Corner Radius</label>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-semibold">
                  {draftLayout.card_radius || '16px'}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="32"
                step="2"
                value={parseInt(draftLayout.card_radius || '16')}
                onChange={(e) => handleLayoutChange('card_radius', `${e.target.value}px`)}
                className="w-full accent-[#315EFB] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#64748B] font-mono">
                <span>0px (Sharp)</span>
                <span>16px (Smooth)</span>
                <span>32px (Pill)</span>
              </div>
            </div>

            {/* Button Border Radius */}
            <div className="p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-gray-800">Button Corner Radius</label>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-semibold">
                  {draftLayout.button_radius || '10px'}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                step="2"
                value={parseInt(draftLayout.button_radius || '10')}
                onChange={(e) => handleLayoutChange('button_radius', `${e.target.value}px`)}
                className="w-full accent-[#315EFB] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-[#64748B] font-mono">
                <span>0px (Square)</span>
                <span>10px (Modern)</span>
                <span>24px (Rounded)</span>
              </div>
            </div>

            {/* Layout Max Width */}
            <div className="p-4 rounded-xl border border-gray-200 space-y-3">
              <label className="text-xs font-bold text-gray-800 block">Content Container Max Width</label>
              <select
                value={draftLayout.max_width || '1280px'}
                onChange={(e) => handleLayoutChange('max_width', e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 border border-gray-200 rounded-lg bg-white"
              >
                <option value="1152px">1152px — Compact Professional</option>
                <option value="1280px">1280px — Standard Modern Desktop (Recommended)</option>
                <option value="1440px">1440px — Wide Immersive</option>
                <option value="100%">100% — Full Fluid Width</option>
              </select>
            </div>

            {/* Section Spacing */}
            <div className="p-4 rounded-xl border border-gray-200 space-y-3">
              <label className="text-xs font-bold text-gray-800 block">Vertical Section Spacing</label>
              <select
                value={draftLayout.section_spacing || '96px'}
                onChange={(e) => handleLayoutChange('section_spacing', e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 border border-gray-200 rounded-lg bg-white"
              >
                <option value="64px">64px — Compact Flow</option>
                <option value="96px">96px — Balanced Editorial (Recommended)</option>
                <option value="128px">128px — Spacious Gallery</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Canvas & Lighting */}
      {activeTab === 'backgrounds' && (
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-600" />
              Canvas Background & Ambient Lighting
            </h3>
            <p className="text-xs text-gray-500">
              Fine-tune the white canvas aesthetic with subtle ambient gradient orbs, soft lighting highlights, and depth shadows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-4 rounded-xl border border-gray-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-gray-900">Ambient Colored Lighting Orbs</div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  Soft, diffused blue and purple atmospheric glows on white canvas
                </div>
              </div>
              <input
                type="checkbox"
                checked={draftEffects.enableGlow ?? true}
                onChange={(e) => handleEffectChange('enableGlow', e.target.checked)}
                className="w-5 h-5 accent-[#315EFB] rounded cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl border border-gray-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-gray-900">Subtle Subtle Gradient Mesh</div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  Ultra-light gradient shifts between pure white and subtle ice blue
                </div>
              </div>
              <input
                type="checkbox"
                checked={draftEffects.backgroundMesh ?? true}
                onChange={(e) => handleEffectChange('backgroundMesh', e.target.checked)}
                className="w-5 h-5 accent-[#315EFB] rounded cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* Tab: Motion & Physics */}
      {activeTab === 'animations' && (
        <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-1 flex items-center gap-2">
              <Zap className="w-4 h-4 text-rose-600" />
              Motion, 3D Physics & Micro-Interactions
            </h3>
            <p className="text-xs text-gray-500">
              Configure 3D card tilt physics, button hover springs, and scroll entrance effects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-4 rounded-xl border border-gray-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-gray-900">3D Interactive Tilt on Cards</div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  Interactive tilt responding to mouse cursor position
                </div>
              </div>
              <input
                type="checkbox"
                checked={draftEffects.enable3DTilt ?? true}
                onChange={(e) => handleEffectChange('enable3DTilt', e.target.checked)}
                className="w-5 h-5 accent-[#315EFB] rounded cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-xl border border-gray-200 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-gray-900">Transition & Micro-Interaction Speed</div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  Duration and easing curves for UI animations
                </div>
              </div>
              <select
                value={draftEffects.animationSpeed || 'normal'}
                onChange={(e) => handleEffectChange('animationSpeed', e.target.value)}
                className="text-xs font-semibold px-3 py-1.5 border border-gray-200 rounded-lg bg-white"
              >
                <option value="snappy">Snappy (150ms)</option>
                <option value="normal">Normal (250ms)</option>
                <option value="smooth">Smooth & Cinematic (400ms)</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAppearanceStudioPage;

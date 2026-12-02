import React, { useState, useEffect, useMemo } from 'react';
import {
  Type,
  Sparkles,
  Sliders,
  Eye,
  Plus,
  RotateCcw,
  Search,
  Laptop,
  Tablet,
  Smartphone,
  Save,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Layers,
  FileCode,
} from 'lucide-react';
import { appearanceService } from '../../services/appearanceService';
import type {
  FontItem,
  FontAssignmentConfig,
  TypographySettings,
  SectionTypographyConfig,
} from '../../services/appearanceService';
import { useAppearance } from '../../context/AppearanceContext';
import { useSiteConfig } from '../../context/SiteConfigContext';
import { loadGoogleFont } from '../../utils/fontLoader';

const FONT_ASSIGNMENT_TARGETS: Array<{
  key: string;
  label: string;
  description: string;
  sampleText: string;
}> = [
  {
    key: 'brand_name',
    label: 'Website Brand / Name Font',
    description: 'Controls your name ("Naga Seshu Kumar") independently in the Header and Hero name badge.',
    sampleText: 'Naga Seshu Kumar',
  },
  {
    key: 'hero_headline',
    label: 'Hero Headline Font',
    description: 'Primary H1 display headline above the fold.',
    sampleText: 'Building digital experiences that feel different.',
  },
  {
    key: 'main_heading',
    label: 'Main Heading Font',
    description: 'Top-level display H1/H2 headings.',
    sampleText: 'Architecting Scalable Systems & Applied AI',
  },
  {
    key: 'section_heading',
    label: 'Section Heading Font',
    description: 'Headings across About, Skills, Projects, Experience, and Contact.',
    sampleText: 'Technical Stack & Architectural Competencies',
  },
  {
    key: 'body',
    label: 'Body Text Font',
    description: 'Paragraph copy, bio descriptions, and case study reading.',
    sampleText: 'Designing resilient web applications with clean database architecture and crisp user interfaces.',
  },
  {
    key: 'navigation',
    label: 'Navigation Font',
    description: 'Header menu links and mobile drawer items.',
    sampleText: 'Home  ·  About  ·  Skills  ·  Projects  ·  Experience  ·  Resume  ·  Contact',
  },
  {
    key: 'button',
    label: 'Button Font',
    description: 'Primary CTAs, action pills, and interactive triggers.',
    sampleText: 'Explore Projects →   Download Resume',
  },
  {
    key: 'project_title',
    label: 'Project Title Font',
    description: 'Project cards and case study titles.',
    sampleText: 'Autonomous Neural Decision Engine',
  },
  {
    key: 'footer',
    label: 'Footer Font',
    description: 'Footer newsletter block, links, and legal copyright row.',
    sampleText: '© 2026 Naga Seshu Kumar · Built with Neon PostgreSQL',
  },
];

const CURATED_WEB_FONTS = [
  'Inter',
  'Plus Jakarta Sans',
  'Poppins',
  'Manrope',
  'DM Sans',
  'Space Grotesk',
  'Outfit',
  'Roboto',
  'Open Sans',
  'JetBrains Mono',
];

export const AdminFontsPage: React.FC = () => {
  const { typography, refreshAppearance, setPreviewTypography, clearPreview } = useAppearance();
  const { refreshPublishedSite } = useSiteConfig();

  const [activeTab, setActiveTab] = useState<'assignments' | 'global' | 'sections' | 'studio' | 'library' | 'ai'>('assignments');
  const [selectedAssignmentKey, setSelectedAssignmentKey] = useState<string>('brand_name');
  const [fonts, setFonts] = useState<FontItem[]>([]);
  const [, setIsLoadingFonts] = useState<boolean>(true);
  const [searchFont, setSearchFont] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Working state for typography settings
  const [settings, setSettings] = useState<TypographySettings | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Studio Preview device mode
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // AI Generator state
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [aiResponse, setAiResponse] = useState<any | null>(null);
  const [presets, setPresets] = useState<any[]>([]);

  // Add Custom Font Modal
  const [isAddFontOpen, setIsAddFontOpen] = useState<boolean>(false);
  const [newFont, setNewFont] = useState({
    family: '',
    category: 'sans-serif',
    weights: '400, 600, 700',
    source: 'google',
    license: 'SIL Open Font License',
  });

  // Load font library, presets, and draft typography state
  const loadLibrary = async () => {
    setIsLoadingFonts(true);
    try {
      const [fontsData, presetsData, draftTypo] = await Promise.all([
        appearanceService.getFonts(),
        appearanceService.getPresets(),
        appearanceService.getTypography('draft').catch(() => null),
      ]);
      setFonts(fontsData);
      setPresets(presetsData);
      if (draftTypo) {
        setSettings(draftTypo);
      }
      fontsData.forEach((f) => loadGoogleFont(f.family, f.weights));
      CURATED_WEB_FONTS.forEach((fam) => loadGoogleFont(fam));
    } catch {
      // Fallback
    } finally {
      setIsLoadingFonts(false);
    }
  };

  useEffect(() => {
    loadLibrary();
  }, []);

  useEffect(() => {
    if (typography && !settings) {
      setSettings(JSON.parse(JSON.stringify(typography)));
    }
  }, [typography, settings]);

  const allAvailableFamilies = useMemo(() => {
    const names = new Set([...CURATED_WEB_FONTS, ...fonts.map((f) => f.family).filter(Boolean)]);
    return Array.from(names);
  }, [fonts]);

  const updateAssignment = (targetKey: string, patch: Partial<FontAssignmentConfig>) => {
    if (!settings) return;
    if (patch.fontFamily) {
      loadGoogleFont(patch.fontFamily);
    }
    const existing = settings.assignments?.[targetKey] || {
      fontFamily: settings.globalFontFamily || 'Inter',
      fontWeight: targetKey === 'body' || targetKey === 'footer' ? 400 : 700,
      fontSize: targetKey === 'hero_headline' ? '56px' : targetKey === 'brand_name' ? '18px' : '16px',
      lineHeight: '1.3',
      letterSpacing: '0em',
      textTransform: 'none' as const,
      textColor: targetKey === 'button' ? '#FFFFFF' : '#0F172A',
    };
    const nextAssignments = {
      ...(settings.assignments || {}),
      [targetKey]: { ...existing, ...patch },
    };
    const patchTop: Partial<TypographySettings> = { assignments: nextAssignments };
    if (targetKey === 'main_heading' && patch.fontFamily) patchTop.fontFamilyHeading = patch.fontFamily;
    if (targetKey === 'body' && patch.fontFamily) patchTop.fontFamilyBody = patch.fontFamily;
    if (targetKey === 'button' && patch.fontFamily) patchTop.buttonFontFamily = patch.fontFamily;
    handleUpdate(patchTop);
  };

  const handleSaveDraft = async () => {
    if (!settings) return;
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const saved = await appearanceService.updateTypography(settings, false);
      setSettings(saved);
      setStatusMessage({
        type: 'success',
        text: 'Typography draft saved to Neon PostgreSQL cleanly (public website unchanged until published).',
      });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save typography draft.' });
    } finally {
      setIsSaving(false);
    }
  };

  // Push draft changes to preview context in real-time
  const handleUpdate = (updated: Partial<TypographySettings>) => {
    if (!settings) return;
    const next = { ...settings, ...updated };
    setSettings(next);
    setPreviewTypography(next);
  };

  const handleSectionUpdate = (sectionKey: string, conf: Partial<SectionTypographyConfig>) => {
    if (!settings) return;
    const nextOverrides = {
      ...settings.sectionOverrides,
      [sectionKey]: {
        ...(settings.sectionOverrides?.[sectionKey] || {}),
        ...conf,
      },
    };
    handleUpdate({ sectionOverrides: nextOverrides });
  };

  const handleSaveAndPublish = async () => {
    if (!settings) return;
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const published = await appearanceService.updateTypography(settings, true);
      setSettings(published);
      await Promise.all([refreshAppearance(), refreshPublishedSite()]);
      clearPreview();
      setStatusMessage({ type: 'success', text: 'Typography configuration published live to entire portfolio!' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save typography settings.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetToDefault = () => {
    if (!typography) return;
    setSettings(JSON.parse(JSON.stringify(typography)));
    clearPreview();
    setStatusMessage({ type: 'success', text: 'Reset typography settings to currently published configuration.' });
  };

  // AI Generator execution
  const handleGenerateAi = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiGenerating(true);
    setStatusMessage(null);
    try {
      const res = await appearanceService.generateAiTypography(aiPrompt);
      setAiResponse(res);
      if (res.config && settings) {
        const merged = { ...settings, ...res.config };
        setSettings(merged);
        setPreviewTypography(merged);
        setStatusMessage({ type: 'success', text: 'AI Typography generated and applied to live preview studio!' });
      }
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'AI Generation failed.' });
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleApplyPreset = (preset: any) => {
    if (!settings || !preset.config) return;
    const merged = { ...settings, ...preset.config };
    setSettings(merged);
    setPreviewTypography(merged);
    setStatusMessage({ type: 'success', text: `Preset "${preset.name}" applied to live preview.` });
  };

  const handleSaveAsPreset = async () => {
    if (!settings) return;
    const name = window.prompt('Enter a unique name for this typography preset:');
    if (!name || !name.trim()) return;

    try {
      const saved = await appearanceService.savePreset({
        name: name.trim(),
        description: 'Custom user saved typography preset',
        config: settings,
        isAiGenerated: false,
      });
      setPresets((prev) => [saved, ...prev]);
      setStatusMessage({ type: 'success', text: `Preset "${name}" saved to preset library!` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save preset.' });
    }
  };

  // Add new font
  const handleAddNewFont = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFont.family) return;

    try {
      const weights = newFont.weights.split(',').map((w) => parseInt(w.trim(), 10)).filter(Boolean);
      const added = await appearanceService.addFont({
        family: newFont.family.trim(),
        category: newFont.category,
        weights: weights.length > 0 ? weights : [400, 600, 700],
        source: newFont.source,
        license: newFont.license,
      });
      setFonts((prev) => [added, ...prev]);
      setIsAddFontOpen(false);
      setNewFont({ family: '', category: 'sans-serif', weights: '400, 600, 700', source: 'google', license: 'SIL Open Font License' });
      loadGoogleFont(added.family);
      setStatusMessage({ type: 'success', text: `Font "${added.family}" successfully added to library!` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to add font.' });
    }
  };

  // Filtered fonts
  const filteredFonts = useMemo(() => {
    return fonts.filter((f) => {
      const matchesCat = selectedCategory === 'all' || f.category.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch = !searchFont.trim() || f.family.toLowerCase().includes(searchFont.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [fonts, selectedCategory, searchFont]);

  // Section list
  const SECTIONS_LIST = [
    { key: 'navbar', label: 'Top Navigation Bar' },
    { key: 'hero_heading', label: 'Hero Section Heading' },
    { key: 'hero_desc', label: 'Hero Bio & Description' },
    { key: 'about', label: 'About & Academic Intro' },
    { key: 'skills', label: 'Technical Skills Matrix' },
    { key: 'projects', label: 'Featured Projects Showcase' },
    { key: 'education', label: 'Education & Academics' },
    { key: 'experience', label: 'Work Experience & Internships' },
    { key: 'achievements', label: 'Honors & Achievements' },
    { key: 'certifications', label: 'Licenses & Certifications' },
    { key: 'resume', label: 'Curriculum Vitae / Resume' },
    { key: 'contact', label: 'Contact Section' },
    { key: 'footer', label: 'Website Footer' },
  ];

  if (!settings) {
    return (
      <div className="p-8 text-center text-[#606060]">
        <div className="w-8 h-8 border-2 border-[#315EFB] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        Loading typography engine...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-[#111111]">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[#E8E8E8]">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-[#F1F3F6] rounded-xl text-[#315EFB]">
              <Type className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#111111]">Typography & Font Management</h1>
              <p className="text-sm text-[#606060] mt-0.5">
                Configure global typography, independent section fonts, AI font systems, and custom font libraries.
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleResetToDefault}
            className="px-4 py-2 border border-[#E8E8E8] text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] rounded-xl text-sm font-medium transition flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            onClick={handleSaveDraft}
            disabled={isSaving}
            className="px-4 py-2 border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] hover:border-indigo-400 rounded-xl text-sm font-semibold transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-indigo-600" />
            Save Draft
          </button>
          <button
            onClick={handleSaveAsPreset}
            className="px-4 py-2 border border-[#E8E8E8] text-[#111111] hover:bg-[#F7F8FA] rounded-xl text-sm font-medium transition flex items-center gap-2 cursor-pointer"
          >
            <Sliders className="w-4 h-4" />
            Save Preset
          </button>
          <button
            onClick={handleSaveAndPublish}
            disabled={isSaving}
            className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Publishing...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Publish Live Changes
              </>
            )}
          </button>
        </div>
      </div>

      {/* Status Notice */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between gap-3 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-[#EBF0FF] text-[#1E40AF] border border-[#BFDBFE]'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-[#315EFB]" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs font-semibold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex border-b border-[#E8E8E8] space-x-1 sm:space-x-4 overflow-x-auto">
        <button
          onClick={() => setActiveTab('assignments')}
          className={`pb-3.5 px-3 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'assignments'
              ? 'border-[#315EFB] text-[#315EFB]'
              : 'border-transparent text-[#606060] hover:text-[#111111]'
          }`}
        >
          <Type className="w-4 h-4" />
          Font Assignments (Name, Headings, Body)
        </button>
        <button
          onClick={() => setActiveTab('global')}
          className={`pb-3.5 px-3 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'global'
              ? 'border-[#315EFB] text-[#315EFB]'
              : 'border-transparent text-[#606060] hover:text-[#111111]'
          }`}
        >
          <Sliders className="w-4 h-4" />
          Global Website Font
        </button>
        <button
          onClick={() => setActiveTab('sections')}
          className={`pb-3.5 px-3 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'sections'
              ? 'border-[#315EFB] text-[#315EFB]'
              : 'border-transparent text-[#606060] hover:text-[#111111]'
          }`}
        >
          <Layers className="w-4 h-4" />
          Section-by-Section Fonts
        </button>
        <button
          onClick={() => setActiveTab('studio')}
          className={`pb-3.5 px-3 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'studio'
              ? 'border-[#315EFB] text-[#315EFB]'
              : 'border-transparent text-[#606060] hover:text-[#111111]'
          }`}
        >
          <Eye className="w-4 h-4" />
          Typography Preview Studio
        </button>
        <button
          onClick={() => setActiveTab('library')}
          className={`pb-3.5 px-3 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'library'
              ? 'border-[#315EFB] text-[#315EFB]'
              : 'border-transparent text-[#606060] hover:text-[#111111]'
          }`}
        >
          <FileCode className="w-4 h-4" />
          Font Library ({fonts.length})
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`pb-3.5 px-3 font-semibold text-sm transition-all border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'ai'
              ? 'border-[#315EFB] text-[#315EFB]'
              : 'border-transparent text-[#606060] hover:text-[#111111]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          AI Font Generator
        </button>
      </div>

      {/* TAB 0: 9 INDEPENDENT FONT ASSIGNMENTS + REAL-TIME LIVE SAMPLE PREVIEW */}
      {activeTab === 'assignments' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: 9 Assignment Selector + Detailed Properties (7 cols) */}
          <div className="xl:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {FONT_ASSIGNMENT_TARGETS.map((t) => {
                const conf = settings.assignments?.[t.key];
                const isSelected = selectedAssignmentKey === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setSelectedAssignmentKey(t.key)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#EFF6FF] border-[#315EFB] shadow-2xs ring-1 ring-[#315EFB]/25'
                        : 'bg-white border-[#E2E8F0] hover:border-indigo-300'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-[#0F172A] truncate">{t.label}</div>
                    <div className="text-[11px] font-mono text-[#315EFB] mt-1 truncate">
                      {conf?.fontFamily || settings.globalFontFamily}
                    </div>
                  </button>
                );
              })}
            </div>

            {(() => {
              const target =
                FONT_ASSIGNMENT_TARGETS.find((t) => t.key === selectedAssignmentKey) || FONT_ASSIGNMENT_TARGETS[0];
              const currentConf: FontAssignmentConfig = settings.assignments?.[target.key] || {
                fontFamily: settings.globalFontFamily || 'Inter',
                fontWeight: target.key === 'body' ? 400 : 700,
                fontSize: target.key === 'hero_headline' ? '56px' : target.key === 'brand_name' ? '18px' : '16px',
                lineHeight: '1.3',
                letterSpacing: '0em',
                textTransform: 'none',
                textColor: target.key === 'button' ? '#FFFFFF' : '#0F172A',
              };
              return (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-4 shadow-2xs">
                  <div className="border-b border-[#F1F5F9] pb-3">
                    <h2 className="text-base font-extrabold text-[#0F172A]">{target.label}</h2>
                    <p className="text-xs text-[#64748B] mt-0.5">{target.description}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-[#475569] mb-1">Font Family</label>
                      <select
                        value={currentConf.fontFamily}
                        onChange={(e) => updateAssignment(target.key, { fontFamily: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-bold text-[#0F172A]"
                      >
                        {allAvailableFamilies.map((fam) => (
                          <option key={fam} value={fam}>
                            {fam}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#475569] mb-1">Font Weight</label>
                      <select
                        value={currentConf.fontWeight}
                        onChange={(e) => updateAssignment(target.key, { fontWeight: Number(e.target.value) })}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-bold text-[#0F172A]"
                      >
                        {[300, 400, 500, 600, 700, 800].map((w) => (
                          <option key={w} value={w}>
                            {w} {w === 400 ? '(Regular)' : w === 600 ? '(SemiBold)' : w === 700 ? '(Bold)' : w === 800 ? '(ExtraBold)' : ''}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#475569] mb-1">Font Size (e.g. 18px, 56px)</label>
                      <input
                        type="text"
                        value={currentConf.fontSize}
                        onChange={(e) => updateAssignment(target.key, { fontSize: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#475569] mb-1">Line Height (e.g. 1.25)</label>
                      <input
                        type="text"
                        value={currentConf.lineHeight}
                        onChange={(e) => updateAssignment(target.key, { lineHeight: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#475569] mb-1">Letter Spacing (e.g. -0.02em)</label>
                      <input
                        type="text"
                        value={currentConf.letterSpacing}
                        onChange={(e) => updateAssignment(target.key, { letterSpacing: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#475569] mb-1">Text Transform</label>
                      <select
                        value={currentConf.textTransform}
                        onChange={(e) => updateAssignment(target.key, { textTransform: e.target.value as any })}
                        className="w-full px-3 py-2 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-bold"
                      >
                        <option value="none">None</option>
                        <option value="uppercase">UPPERCASE</option>
                        <option value="capitalize">Capitalize</option>
                        <option value="lowercase">lowercase</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#475569] mb-1">Text Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={/^#[0-9A-Fa-f]{6}$/.test(currentConf.textColor) ? currentConf.textColor : '#0F172A'}
                        onChange={(e) => updateAssignment(target.key, { textColor: e.target.value })}
                        className="w-9 h-9 rounded-xl border border-[#CBD5E1] cursor-pointer"
                      />
                      <input
                        type="text"
                        value={currentConf.textColor}
                        onChange={(e) => updateAssignment(target.key, { textColor: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Right: Live Multi-Element Typography Preview Card (5 cols) */}
          <div className="xl:col-span-5 bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-5 shadow-sm sticky top-6">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <span className="text-xs font-mono font-bold uppercase text-indigo-600">
                Real-Time Font Preview Canvas
              </span>
              <span className="text-[11px] font-mono text-[#64748B]">Updates immediately</span>
            </div>

            {(['brand_name', 'navigation', 'hero_headline', 'section_heading', 'body', 'project_title', 'button', 'footer'] as const).map(
              (k) => {
                const t = FONT_ASSIGNMENT_TARGETS.find((x) => x.key === k)!;
                const c = settings.assignments?.[k];
                const fam = c?.fontFamily || settings.globalFontFamily;
                return (
                  <div key={k} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#64748B]">
                      <span>{t.label}</span>
                      <span className="font-bold text-indigo-600">{fam}</span>
                    </div>
                    <div
                      style={{
                        fontFamily: `'${fam}', system-ui, sans-serif`,
                        fontWeight: c?.fontWeight || 600,
                        fontSize: k === 'hero_headline' ? '26px' : k === 'section_heading' ? '20px' : c?.fontSize || '15px',
                        lineHeight: c?.lineHeight || '1.35',
                        letterSpacing: c?.letterSpacing || '0em',
                        textTransform: c?.textTransform || 'none',
                        color: k === 'button' ? '#FFFFFF' : c?.textColor || '#0F172A',
                        backgroundColor: k === 'button' ? '#315EFB' : 'transparent',
                        display: k === 'button' ? 'inline-block' : 'block',
                        padding: k === 'button' ? '8px 16px' : '0px',
                        borderRadius: k === 'button' ? '10px' : '0px',
                      }}
                    >
                      {t.sampleText}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      )}

      {/* TAB 1: GLOBAL WEBSITE FONT */}
      {activeTab === 'global' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls Column */}
          <div className="lg:col-span-1 space-y-6 bg-white p-6 rounded-2xl border border-[#E8E8E8] shadow-sm">
            <h2 className="text-base font-bold text-[#111111] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#315EFB]" />
              Global Design Token Controls
            </h2>

            {/* Global Font Family */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#606060] uppercase tracking-wider">
                Primary Global Font Family
              </label>
              <select
                value={settings.globalFontFamily}
                onChange={(e) => {
                  loadGoogleFont(e.target.value);
                  handleUpdate({
                    globalFontFamily: e.target.value,
                    fontFamilyHeading: e.target.value,
                    fontFamilyBody: e.target.value,
                  });
                }}
                className="w-full px-3.5 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm font-medium focus:outline-none focus:border-[#315EFB] transition"
              >
                {fonts.map((f) => (
                  <option key={f.id} value={f.family}>
                    {f.family} ({f.category})
                  </option>
                ))}
              </select>
              <p className="text-xs text-[#8A8A8A]">
                Inherited by Navbar, Hero, About, Skills, Projects, and all future sections unless section override is set.
              </p>
            </div>

            {/* Base Font Size */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-[#606060]">
                <span>Base Font Size</span>
                <span className="text-[#315EFB]">{settings.globalFontSizePx}px</span>
              </div>
              <input
                type="range"
                min="13"
                max="20"
                value={settings.globalFontSizePx}
                onChange={(e) => handleUpdate({ globalFontSizePx: parseInt(e.target.value, 10) })}
                className="w-full accent-[#315EFB]"
              />
            </div>

            {/* Global Line Height */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-[#606060]">
                <span>Body Line Height</span>
                <span className="text-[#315EFB]">{settings.globalLineHeight}</span>
              </div>
              <input
                type="range"
                min="1.3"
                max="2.0"
                step="0.05"
                value={settings.globalLineHeight}
                onChange={(e) => handleUpdate({ globalLineHeight: parseFloat(e.target.value) })}
                className="w-full accent-[#315EFB]"
              />
            </div>

            {/* Global Letter Spacing */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#606060]">Letter Spacing</label>
              <select
                value={settings.globalLetterSpacing}
                onChange={(e) => handleUpdate({ globalLetterSpacing: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm font-medium focus:outline-none focus:border-[#315EFB]"
              >
                <option value="-0.03em">Tight (-0.03em)</option>
                <option value="-0.015em">Compact (-0.015em)</option>
                <option value="normal">Normal (0em)</option>
                <option value="0.02em">Relaxed (+0.02em)</option>
                <option value="0.05em">Wide (+0.05em)</option>
              </select>
            </div>

            {/* Heading Weight */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#606060]">Heading Weight</label>
              <select
                value={settings.headingFontWeight}
                onChange={(e) => handleUpdate({ headingFontWeight: parseInt(e.target.value, 10) })}
                className="w-full px-3.5 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm font-medium focus:outline-none focus:border-[#315EFB]"
              >
                <option value="500">Medium (500)</option>
                <option value="600">SemiBold (600)</option>
                <option value="700">Bold (700)</option>
                <option value="800">ExtraBold (800)</option>
              </select>
            </div>

            {/* Body Font Weight */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#606060]">Body Font Weight</label>
              <select
                value={settings.bodyFontWeight}
                onChange={(e) => handleUpdate({ bodyFontWeight: parseInt(e.target.value, 10) })}
                className="w-full px-3.5 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm font-medium focus:outline-none focus:border-[#315EFB]"
              >
                <option value="300">Light (300)</option>
                <option value="400">Regular (400)</option>
                <option value="500">Medium (500)</option>
              </select>
            </div>

            <div className="pt-4 border-t border-[#E8E8E8] flex gap-2">
              <button
                onClick={() => {
                  handleUpdate({
                    globalFontFamily: 'Inter',
                    globalFontSizePx: 16,
                    globalLineHeight: 1.6,
                    globalLetterSpacing: 'normal',
                    headingFontWeight: 700,
                    bodyFontWeight: 400,
                  });
                  setStatusMessage({ type: 'success', text: 'Global typography reset to pure minimal Inter default.' });
                }}
                className="w-full py-2.5 border border-[#E8E8E8] hover:bg-[#F7F8FA] text-[#606060] rounded-xl text-xs font-semibold transition"
              >
                Reset to Default
              </button>
            </div>
          </div>

          {/* Live Preview Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-2xl border border-[#E8E8E8] shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E8E8]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider text-[#606060]">
                    Live Interactive Typographic Sample
                  </span>
                </div>
                <span className="text-xs font-mono bg-[#F7F8FA] px-2.5 py-1 rounded-md text-[#315EFB]">
                  Font: {settings.globalFontFamily}
                </span>
              </div>

              {/* Sample Content */}
              <div
                style={{
                  fontFamily: `'${settings.globalFontFamily}', system-ui, sans-serif`,
                  letterSpacing: settings.globalLetterSpacing,
                }}
                className="space-y-6"
              >
                {/* Hero Heading Sample */}
                <div>
                  <span className="text-xs uppercase tracking-widest text-[#8A8A8A] font-semibold block mb-2">
                    Hero Display Title (Weight: {settings.headingFontWeight})
                  </span>
                  <h1
                    style={{ fontWeight: settings.headingFontWeight }}
                    className="text-4xl sm:text-5xl text-[#111111] leading-tight"
                  >
                    Naga Seshu Kumar
                  </h1>
                  <p className="text-lg text-[#315EFB] font-medium mt-1">
                    Future Full-Stack Software Engineer & Applied AI Architect
                  </p>
                </div>

                {/* Section Subheading & Paragraph */}
                <div>
                  <span className="text-xs uppercase tracking-widest text-[#8A8A8A] font-semibold block mb-2">
                    Body Paragraph & Line Height ({settings.globalLineHeight})
                  </span>
                  <p
                    style={{
                      fontSize: `${settings.globalFontSizePx}px`,
                      lineHeight: settings.globalLineHeight,
                      fontWeight: settings.bodyFontWeight,
                    }}
                    className="text-[#606060]"
                  >
                    Undergraduate in Computer Science & Machine Learning maintaining a verified 9.2 CGPA at Vignan
                    Lara Institute of Technology & Science. Specializing in high-performance web applications,
                    distributed backend architectures, and intelligent reasoning engines.
                  </p>
                </div>

                {/* Sample Component Buttons & Badges */}
                <div>
                  <span className="text-xs uppercase tracking-widest text-[#8A8A8A] font-semibold block mb-2">
                    UI Controls & Action Elements
                  </span>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      style={{
                        fontFamily: `'${settings.buttonFontFamily || settings.globalFontFamily}', sans-serif`,
                        fontWeight: settings.buttonFontWeight,
                      }}
                      className="px-5 py-2.5 bg-[#315EFB] text-white rounded-xl text-sm font-semibold shadow-sm hover:bg-[#2249D4] transition"
                    >
                      Explore Projects
                    </button>
                    <button
                      style={{
                        fontFamily: `'${settings.buttonFontFamily || settings.globalFontFamily}', sans-serif`,
                        fontWeight: settings.buttonFontWeight,
                      }}
                      className="px-5 py-2.5 border border-[#E8E8E8] text-[#111111] rounded-xl text-sm font-semibold hover:bg-[#F7F8FA] transition"
                    >
                      Download Resume
                    </button>
                    <span className="px-3 py-1 bg-[#F1F3F6] text-[#606060] rounded-full text-xs font-medium">
                      React 19
                    </span>
                    <span className="px-3 py-1 bg-[#F1F3F6] text-[#606060] rounded-full text-xs font-medium">
                      PostgreSQL
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SECTION-BY-SECTION FONTS */}
      {activeTab === 'sections' && (
        <div className="space-y-6">
          <div className="bg-[#F7F8FA] p-4 rounded-2xl border border-[#E8E8E8] flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-[#315EFB] flex-shrink-0 mt-0.5" />
            <p className="text-sm text-[#606060]">
              <strong className="text-[#111111]">Independent Section Typography:</strong> You can select distinct fonts
              for each section of your portfolio. Toggle <em>"Use Global Font"</em> to have a section automatically
              inherit the global selection, or turn it off to apply a custom font override just for that section.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SECTIONS_LIST.map((sec) => {
              const override: SectionTypographyConfig = settings.sectionOverrides?.[sec.key] || {};
              const usesGlobal = override.useGlobal !== false;
              const activeFont = usesGlobal ? settings.globalFontFamily : override.fontFamily || settings.globalFontFamily;

              return (
                <div
                  key={sec.key}
                  className="bg-white p-6 rounded-2xl border border-[#E8E8E8] shadow-sm space-y-4 hover:border-[#315EFB]/40 transition"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8E8E8]">
                    <span className="font-bold text-sm text-[#111111]">{sec.label}</span>
                    <button
                      onClick={() => {
                        handleSectionUpdate(sec.key, {
                          useGlobal: !usesGlobal,
                          fontFamily: usesGlobal ? settings.globalFontFamily : undefined,
                        });
                      }}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                        usesGlobal
                          ? 'bg-[#EBF0FF] text-[#315EFB]'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {usesGlobal ? 'Global Inherited' : 'Custom Override'}
                    </button>
                  </div>

                  {/* Section Font Selector */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#606060]">Assigned Font Family</label>
                    <select
                      disabled={usesGlobal}
                      value={activeFont}
                      onChange={(e) => {
                        loadGoogleFont(e.target.value);
                        handleSectionUpdate(sec.key, { fontFamily: e.target.value, useGlobal: false });
                      }}
                      className="w-full px-3 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-xs font-medium focus:outline-none focus:border-[#315EFB] disabled:opacity-60"
                    >
                      {fonts.map((f) => (
                        <option key={f.id} value={f.family}>
                          {f.family} ({f.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Section Weight */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#606060]">Weight Override</label>
                    <select
                      disabled={usesGlobal}
                      value={override.fontWeight || settings.headingFontWeight}
                      onChange={(e) =>
                        handleSectionUpdate(sec.key, { fontWeight: parseInt(e.target.value, 10), useGlobal: false })
                      }
                      className="w-full px-3 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-xs font-medium focus:outline-none focus:border-[#315EFB] disabled:opacity-60"
                    >
                      <option value="400">Regular (400)</option>
                      <option value="500">Medium (500)</option>
                      <option value="600">SemiBold (600)</option>
                      <option value="700">Bold (700)</option>
                      <option value="800">ExtraBold (800)</option>
                    </select>
                  </div>

                  {/* Micro Preview */}
                  <div
                    style={{
                      fontFamily: `'${activeFont}', system-ui, sans-serif`,
                      fontWeight: override.fontWeight || settings.headingFontWeight,
                    }}
                    className="p-3 bg-[#F7F8FA] rounded-xl text-center text-xs text-[#111111] truncate"
                  >
                    Sample preview in {activeFont}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: TYPOGRAPHY PREVIEW STUDIO */}
      {activeTab === 'studio' && (
        <div className="space-y-6">
          {/* Responsive Switcher Bar */}
          <div className="bg-white p-4 rounded-2xl border border-[#E8E8E8] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#606060] uppercase">Viewport Breakpoint:</span>
              <div className="flex bg-[#F1F3F6] p-1 rounded-xl">
                <button
                  onClick={() => setPreviewDevice('desktop')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    previewDevice === 'desktop' ? 'bg-white text-[#111111] shadow-xs' : 'text-[#606060]'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" /> Desktop (1280px)
                </button>
                <button
                  onClick={() => setPreviewDevice('tablet')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    previewDevice === 'tablet' ? 'bg-white text-[#111111] shadow-xs' : 'text-[#606060]'
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" /> Tablet (768px)
                </button>
                <button
                  onClick={() => setPreviewDevice('mobile')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    previewDevice === 'mobile' ? 'bg-white text-[#111111] shadow-xs' : 'text-[#606060]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" /> Mobile (375px)
                </button>
              </div>
            </div>

            <div className="text-xs text-[#606060]">
              Active Token: <code className="text-[#315EFB] font-mono">{settings.globalFontFamily}</code>
            </div>
          </div>

          {/* Device Frame */}
          <div className="flex justify-center bg-[#F7F8FA] p-6 rounded-2xl border border-[#E8E8E8]">
            <div
              style={{
                width: previewDevice === 'desktop' ? '100%' : previewDevice === 'tablet' ? '768px' : '375px',
                fontFamily: `'${settings.globalFontFamily}', system-ui, sans-serif`,
              }}
              className="bg-white rounded-2xl border border-[#E8E8E8] shadow-lg p-8 space-y-8 transition-all"
            >
              {/* Studio Navigation Preview */}
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E8E8]">
                <div className="font-bold text-lg text-[#111111]">NSK.</div>
                <div className="hidden sm:flex items-center gap-6 text-sm text-[#606060]">
                  <span className="hover:text-[#315EFB] cursor-pointer">About</span>
                  <span className="hover:text-[#315EFB] cursor-pointer">Skills</span>
                  <span className="hover:text-[#315EFB] cursor-pointer">Projects</span>
                  <span className="hover:text-[#315EFB] cursor-pointer">Contact</span>
                </div>
                <button className="px-4 py-1.5 bg-[#315EFB] text-white rounded-lg text-xs font-semibold">
                  Get in Touch
                </button>
              </div>

              {/* Studio Hero Preview */}
              <div className="space-y-4 py-4">
                <span className="inline-block px-3 py-1 bg-[#F1F3F6] text-[#315EFB] text-xs font-semibold rounded-full">
                  Batch of 2029 • 9.2 CGPA
                </span>
                <h1
                  style={{
                    fontWeight: settings.headingFontWeight,
                    letterSpacing: settings.globalLetterSpacing,
                  }}
                  className="text-3xl sm:text-4xl text-[#111111]"
                >
                  Building production systems & scalable intelligence.
                </h1>
                <p
                  style={{
                    fontSize: `${settings.globalFontSizePx}px`,
                    lineHeight: settings.globalLineHeight,
                  }}
                  className="text-[#606060]"
                >
                  Computer Science and Machine Learning student at Vignan Lara Institute. Creating scalable digital
                  platforms with modern web engineering, clean mathematics, and robust code.
                </p>
              </div>

              {/* Studio Project Card Preview */}
              <div className="p-6 bg-[#F7F8FA] rounded-xl border border-[#E8E8E8] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 style={{ fontWeight: settings.headingFontWeight }} className="text-base text-[#111111]">
                    Autonomous Academic Timetable Generator
                  </h3>
                  <span className="text-xs text-[#315EFB] font-semibold">Production</span>
                </div>
                <p className="text-xs text-[#606060] leading-relaxed">
                  Constraint-satisfaction backtracking engine eliminating faculty collisions, section double-booking,
                  and break conflicts.
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <span className="text-xs px-2.5 py-0.5 bg-white border border-[#E8E8E8] rounded-md text-[#606060]">
                    Node.js
                  </span>
                  <span className="text-xs px-2.5 py-0.5 bg-white border border-[#E8E8E8] rounded-md text-[#606060]">
                    PostgreSQL
                  </span>
                  <span className="text-xs px-2.5 py-0.5 bg-white border border-[#E8E8E8] rounded-md text-[#606060]">
                    React
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: FONT LIBRARY */}
      {activeTab === 'library' && (
        <div className="space-y-6">
          {/* Search & Actions Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#8A8A8A]" />
                <input
                  type="text"
                  placeholder="Search font library..."
                  value={searchFont}
                  onChange={(e) => setSearchFont(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3.5 py-2 bg-white border border-[#E8E8E8] rounded-xl text-sm font-medium focus:outline-none focus:border-[#315EFB]"
              >
                <option value="all">All Categories</option>
                <option value="sans-serif">Sans-Serif</option>
                <option value="serif">Serif</option>
                <option value="display">Display</option>
                <option value="monospace">Monospace</option>
                <option value="handwriting">Handwriting</option>
              </select>
            </div>

            <button
              onClick={() => setIsAddFontOpen(true)}
              className="px-4 py-2 bg-[#111111] hover:bg-[#222222] text-white rounded-xl text-sm font-semibold transition flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Add / Upload Font
            </button>
          </div>

          {/* Fonts Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFonts.map((f) => (
              <div
                key={f.id}
                className="bg-white p-6 rounded-2xl border border-[#E8E8E8] shadow-sm space-y-4 hover:border-[#315EFB]/40 transition"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-[#111111]">{f.family}</h3>
                    <span className="text-xs text-[#8A8A8A] capitalize">
                      {f.category} • {f.source}
                    </span>
                  </div>
                  {f.isDefault ? (
                    <span className="px-2.5 py-0.5 bg-[#EBF0FF] text-[#315EFB] rounded-full text-xs font-semibold">
                      Default
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        loadGoogleFont(f.family);
                        handleUpdate({ globalFontFamily: f.family });
                        setStatusMessage({ type: 'success', text: `Set "${f.family}" as global website font.` });
                      }}
                      className="px-2.5 py-1 text-xs border border-[#E8E8E8] hover:bg-[#F7F8FA] rounded-lg font-medium text-[#606060]"
                    >
                      Use as Global
                    </button>
                  )}
                </div>

                {/* Sample display */}
                <div
                  style={{ fontFamily: `'${f.family}', system-ui, sans-serif` }}
                  className="p-4 bg-[#F7F8FA] rounded-xl text-lg text-[#111111] leading-snug break-words"
                >
                  The quick brown fox jumps over the lazy dog. 1234567890
                </div>

                <div className="flex items-center justify-between text-xs text-[#8A8A8A] pt-2 border-t border-[#E8E8E8]">
                  <span>Weights: {f.weights?.join(', ')}</span>
                  <span>{f.license || 'Open Source'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: AI FONT GENERATOR */}
      {activeTab === 'ai' && (
        <div className="space-y-8">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-6 rounded-2xl space-y-4">
            <div className="flex items-center gap-3">
              <span className="p-2 bg-[#315EFB] text-white rounded-xl">
                <Sparkles className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#111111]">AI Typography Architect</h2>
                <p className="text-sm text-[#606060]">
                  Enter a natural-language description of your desired portfolio aesthetic. Our intelligent typography
                  engine formulates coordinated font pairings, weight scales, and section hierarchies.
                </p>
              </div>
            </div>

            {/* Prompt Input */}
            <div className="space-y-3">
              <div className="relative">
                <textarea
                  rows={3}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g. Generate a premium minimal developer portfolio typography system with clean Scandinavian readability and geometric headers..."
                  className="w-full p-4 bg-white border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB] shadow-xs"
                />
              </div>

              {/* Quick Prompt Pills */}
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="text-[#8A8A8A] font-semibold py-1">Try prompt:</span>
                {[
                  'Modern minimal developer portfolio with high readability',
                  'Futuristic high-tech AI systems engineer aesthetic',
                  'Elegant academic editorial research publication',
                  'Creative expressive designer & developer showcase',
                ].map((pill, i) => (
                  <button
                    key={i}
                    onClick={() => setAiPrompt(pill)}
                    className="px-3 py-1 bg-white hover:bg-[#F1F3F6] border border-[#E8E8E8] rounded-full text-[#606060] transition"
                  >
                    {pill}
                  </button>
                ))}
              </div>

              <button
                onClick={handleGenerateAi}
                disabled={isAiGenerating || !aiPrompt.trim()}
                className="px-6 py-2.5 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2 disabled:opacity-50"
              >
                {isAiGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Generating Typography...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Typography Configuration
                  </>
                )}
              </button>
            </div>
          </div>

          {/* AI Result Card */}
          {aiResponse && (
            <div className="bg-white p-6 rounded-2xl border border-[#E8E8E8] shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E8E8]">
                <h3 className="font-bold text-base text-[#111111] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  Generated Typography Architecture
                </h3>
                <span className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-semibold border border-emerald-200">
                  {aiResponse.previewSummary?.readabilityScore}
                </span>
              </div>

              <p className="text-sm text-[#606060] leading-relaxed">{aiResponse.explanation}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-[#F7F8FA] rounded-xl border border-[#E8E8E8]">
                  <span className="text-xs text-[#8A8A8A] uppercase font-bold block mb-1">Headline Font</span>
                  <span className="font-bold text-base text-[#111111]">
                    {aiResponse.previewSummary?.headlineFont}
                  </span>
                </div>
                <div className="p-4 bg-[#F7F8FA] rounded-xl border border-[#E8E8E8]">
                  <span className="text-xs text-[#8A8A8A] uppercase font-bold block mb-1">Body Text Font</span>
                  <span className="font-bold text-base text-[#111111]">{aiResponse.previewSummary?.bodyFont}</span>
                </div>
                <div className="p-4 bg-[#F7F8FA] rounded-xl border border-[#E8E8E8]">
                  <span className="text-xs text-[#8A8A8A] uppercase font-bold block mb-1">Monospace / Code Font</span>
                  <span className="font-bold text-base text-[#111111]">{aiResponse.previewSummary?.codeFont}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setActiveTab('studio')}
                  className="px-5 py-2 bg-[#111111] text-white hover:bg-[#222222] rounded-xl text-sm font-semibold transition flex items-center gap-2"
                >
                  <Eye className="w-4 h-4" /> View in Live Preview Studio
                </button>
                <button
                  onClick={handleSaveAsPreset}
                  className="px-5 py-2 border border-[#E8E8E8] text-[#111111] hover:bg-[#F7F8FA] rounded-xl text-sm font-semibold transition"
                >
                  Save as Reusable Preset
                </button>
              </div>
            </div>
          )}

          {/* Curated Presets Library */}
          <div className="space-y-4">
            <h3 className="font-bold text-base text-[#111111] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#315EFB]" />
              Saved & Curated Typography Presets ({presets.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {presets.map((p) => (
                <div
                  key={p.id}
                  className="bg-white p-5 rounded-2xl border border-[#E8E8E8] shadow-sm space-y-3 hover:border-[#315EFB]/40 transition"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-[#111111]">{p.name}</h4>
                    {p.is_ai_generated && (
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-xs rounded-full font-semibold border border-amber-200">
                        AI
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#606060] line-clamp-2">{p.description}</p>
                  <div className="pt-2">
                    <button
                      onClick={() => handleApplyPreset(p)}
                      className="w-full py-2 bg-[#F7F8FA] hover:bg-[#EBF0FF] text-[#315EFB] rounded-xl text-xs font-semibold transition"
                    >
                      Apply Preset
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Font Modal */}
      {isAddFontOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-[#E8E8E8] shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-[#111111]">Add Font to Library</h3>
            <form onSubmit={handleAddNewFont} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#606060]">Font Family Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Clash Display, Outfit, Roboto"
                  value={newFont.family}
                  onChange={(e) => setNewFont({ ...newFont, family: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#606060]">Font Category</label>
                <select
                  value={newFont.category}
                  onChange={(e) => setNewFont({ ...newFont, category: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                >
                  <option value="sans-serif">Sans-Serif</option>
                  <option value="serif">Serif</option>
                  <option value="display">Display</option>
                  <option value="monospace">Monospace</option>
                  <option value="handwriting">Handwriting</option>
                  <option value="decorative">Decorative</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#606060]">Available Weights</label>
                <input
                  type="text"
                  placeholder="400, 500, 600, 700"
                  value={newFont.weights}
                  onChange={(e) => setNewFont({ ...newFont, weights: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                />
              </div>

              <div className="space-y-1 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <label className="text-xs font-semibold text-[#475569] block">
                  Optional: Upload Custom Webfont Binary (.woff2, .woff, .ttf, .otf)
                </label>
                <input
                  type="file"
                  accept=".woff2,.woff,.ttf,.otf"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = async () => {
                      try {
                        const famName = newFont.family.trim() || file.name.replace(/\.[^/.]+$/, '');
                        const uploaded = await appearanceService.uploadCustomFont({
                          family: famName,
                          category: newFont.category,
                          fileName: file.name,
                          fileData: reader.result as string,
                          mimeType: file.type || 'font/woff2',
                        });
                        setFonts((prev) => [uploaded, ...prev]);
                        setIsAddFontOpen(false);
                        setStatusMessage({
                          type: 'success',
                          text: `Custom font file "${uploaded.family}" uploaded cleanly to Neon Object Store.`,
                        });
                      } catch (err: any) {
                        setStatusMessage({ type: 'error', text: err?.message || 'Custom font upload failed.' });
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="text-xs w-full"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddFontOpen(false)}
                  className="px-4 py-2 border border-[#E8E8E8] text-[#606060] rounded-xl text-sm font-medium hover:bg-[#F7F8FA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold"
                >
                  Add Font
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFontsPage;

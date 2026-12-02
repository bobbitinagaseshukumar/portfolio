import React, { useState, useEffect } from 'react';
import {
  Palette,
  Plus,
  Trash2,
  Check,
  Eye,
  Download,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { appearanceService } from '../../services/appearanceService';
import type { SiteTheme } from '../../services/appearanceService';
import { useAppearance } from '../../context/AppearanceContext';
import { useSiteConfig } from '../../context/SiteConfigContext';

export const AdminThemesPage: React.FC = () => {
  const { activeTheme, refreshAppearance, setPreviewTheme, clearPreview } = useAppearance();
  const { refreshPublishedSite } = useSiteConfig();

  const [themes, setThemes] = useState<SiteTheme[]>([]);
  const [, setIsLoading] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Editor modal state
  const [editingTheme, setEditingTheme] = useState<SiteTheme | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [editorTab, setEditorTab] = useState<'colors' | 'layout' | 'effects' | 'typography'>('colors');

  // History modal state
  const [historyModalTheme, setHistoryModalTheme] = useState<SiteTheme | null>(null);
  const [historyList, setHistoryList] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(false);

  // Load all themes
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

  const handlePublishTheme = async (theme: SiteTheme) => {
    setStatusMessage(null);
    try {
      const updated = await appearanceService.publishTheme(theme.id);
      await Promise.all([refreshAppearance(), refreshPublishedSite(), loadThemes()]);
      clearPreview();
      setStatusMessage({ type: 'success', text: `Theme "${updated.name}" is now live across your portfolio!` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to publish theme.' });
    }
  };

  const handleApplyDraftTheme = async (theme: SiteTheme) => {
    setStatusMessage(null);
    try {
      await appearanceService.applyThemeDraft(theme.id);
      setPreviewTheme(theme);
      setStatusMessage({
        type: 'success',
        text: `Applied "${theme.name}" to Draft colors cleanly (live site stays unchanged until Publish).`,
      });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to apply theme draft.' });
    }
  };

  const handleDuplicateTheme = async (theme: SiteTheme) => {
    setStatusMessage(null);
    try {
      const copy = await appearanceService.duplicateTheme(theme.id);
      await loadThemes();
      setStatusMessage({ type: 'success', text: `Theme duplicated as "${copy.name}".` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to duplicate theme.' });
    }
  };

  const handleDeleteTheme = async (theme: SiteTheme) => {
    if (!window.confirm(`Are you sure you want to delete the theme "${theme.name}"?`)) return;
    setStatusMessage(null);
    try {
      await appearanceService.deleteTheme(theme.id);
      await loadThemes();
      setStatusMessage({ type: 'success', text: `Theme "${theme.name}" removed.` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to delete theme.' });
    }
  };

  const handleOpenEditor = (theme?: SiteTheme) => {
    if (theme) {
      setEditingTheme(JSON.parse(JSON.stringify(theme)));
    } else {
      // Brand new theme template
      setEditingTheme({
        id: '',
        name: 'New Custom Theme',
        slug: '',
        description: 'Custom theme design',
        isActive: false,
        isPreset: false,
        status: 'draft',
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
        createdAt: '',
        updatedAt: '',
      });
    }
    setIsEditorOpen(true);
  };

  const handleSaveTheme = async () => {
    if (!editingTheme || !editingTheme.name) return;
    setStatusMessage(null);
    try {
      if (editingTheme.id) {
        await appearanceService.updateTheme(editingTheme.id, editingTheme);
        setStatusMessage({ type: 'success', text: `Theme "${editingTheme.name}" updated successfully.` });
      } else {
        await appearanceService.createTheme(editingTheme);
        setStatusMessage({ type: 'success', text: `New theme "${editingTheme.name}" created!` });
      }
      setIsEditorOpen(false);
      await loadThemes();
      await refreshAppearance();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save theme.' });
    }
  };

  const handleOpenHistory = async (theme: SiteTheme) => {
    setHistoryModalTheme(theme);
    setIsLoadingHistory(true);
    try {
      const history = await appearanceService.getThemeHistory(theme.id);
      setHistoryList(history);
    } catch {
      setHistoryList([]);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleRollback = async (historyId: string) => {
    if (!window.confirm('Rollback to this historical version snapshot?')) return;
    try {
      await appearanceService.rollbackTheme(historyId);
      setHistoryModalTheme(null);
      await refreshAppearance();
      await loadThemes();
      setStatusMessage({ type: 'success', text: 'Theme rolled back successfully to earlier snapshot.' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to rollback theme.' });
    }
  };

  const handleExportTheme = (theme: SiteTheme) => {
    const jsonStr = JSON.stringify(theme, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `theme-${theme.slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportTheme = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!parsed.name || !parsed.colors) {
          throw new Error('Invalid theme JSON structure.');
        }
        await appearanceService.createTheme(parsed);
        await loadThemes();
        setStatusMessage({ type: 'success', text: `Theme "${parsed.name}" successfully imported!` });
      } catch (err: any) {
        setStatusMessage({ type: 'error', text: err.message || 'Failed to import theme JSON.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-[#111111]">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[#E8E8E8]">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-[#F1F3F6] rounded-xl text-[#315EFB]">
              <Palette className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#111111]">Theme Builder & Management</h1>
              <p className="text-sm text-[#606060] mt-0.5">
                Design, preview, publish, duplicate, export, and rollback website themes with centralized design tokens.
              </p>
            </div>
          </div>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-3">
          <label className="px-4 py-2 border border-[#E8E8E8] text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] rounded-xl text-sm font-medium transition flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            Import Theme
            <input type="file" accept=".json" onChange={handleImportTheme} className="hidden" />
          </label>
          <button
            onClick={() => handleOpenEditor()}
            className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Custom Theme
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

      {/* Theme Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {themes.map((theme) => {
          const colors = theme.colors || {};
          const isCurrentActive = activeTheme?.id === theme.id || theme.isActive;

          return (
            <div
              key={theme.id}
              className={`bg-white rounded-2xl border transition-all flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-md ${
                isCurrentActive ? 'border-[#315EFB] ring-2 ring-[#315EFB]/15' : 'border-[#E8E8E8]'
              }`}
            >
              {/* Visual Preview Header */}
              <div
                style={{
                  backgroundColor: colors.secondary_bg || '#F7F8FA',
                  borderColor: colors.border || '#E8E8E8',
                }}
                className="p-6 border-b space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      isCurrentActive
                        ? 'bg-[#315EFB] text-white'
                        : theme.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-gray-100 text-[#606060]'
                    }`}
                  >
                    {isCurrentActive ? 'Active Live' : theme.status === 'published' ? 'Ready' : 'Draft'}
                  </span>
                  <span className="text-xs text-[#8A8A8A] font-mono">v{theme.version || 1}</span>
                </div>

                {/* Micro Portfolio Canvas Preview */}
                <div
                  style={{
                    backgroundColor: colors.main_bg || '#FFFFFF',
                    borderColor: colors.border || '#E8E8E8',
                  }}
                  className="p-4 rounded-xl border shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div
                      style={{ color: colors.primary_text || '#111111' }}
                      className="font-bold text-sm tracking-tight"
                    >
                      {theme.name}
                    </div>
                    <span
                      style={{
                        backgroundColor: colors.accent || '#315EFB',
                        color: colors.primary_button_text || '#FFFFFF',
                      }}
                      className="w-2.5 h-2.5 rounded-full"
                    />
                  </div>

                  {/* Swatches */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <span
                      title="Main Background"
                      style={{ backgroundColor: colors.main_bg }}
                      className="w-6 h-6 rounded-md border border-black/10 shadow-xs"
                    />
                    <span
                      title="Secondary Background"
                      style={{ backgroundColor: colors.secondary_bg }}
                      className="w-6 h-6 rounded-md border border-black/10 shadow-xs"
                    />
                    <span
                      title="Primary Text"
                      style={{ backgroundColor: colors.primary_text }}
                      className="w-6 h-6 rounded-md border border-black/10 shadow-xs"
                    />
                    <span
                      title="Accent Color"
                      style={{ backgroundColor: colors.accent }}
                      className="w-6 h-6 rounded-md border border-black/10 shadow-xs"
                    />
                    <span
                      title="Border Color"
                      style={{ backgroundColor: colors.border }}
                      className="w-6 h-6 rounded-md border border-black/10 shadow-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Theme Details Body */}
              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base text-[#111111]">{theme.name}</h3>
                  <p className="text-xs text-[#606060] line-clamp-2 mt-1">{theme.description}</p>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#E8E8E8]">
                  <div className="flex items-center justify-between text-xs text-[#8A8A8A]">
                    <span>Global Font:</span>
                    <span className="font-semibold text-[#111111]">{theme.typography?.global_font || 'Inter'}</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {isCurrentActive ? (
                      <button
                        disabled
                        className="py-2 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" /> Published
                      </button>
                    ) : (
                      <button
                        onClick={() => handlePublishTheme(theme)}
                        className="py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-xs font-semibold transition"
                      >
                        Publish Theme
                      </button>
                    )}

                    <button
                      onClick={() => handleApplyDraftTheme(theme)}
                      className="py-2 border border-[#E8E8E8] hover:bg-[#F7F8FA] text-[#111111] rounded-xl text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Apply Draft / Preview
                    </button>
                  </div>

                  {/* Secondary Actions */}
                  <div className="flex items-center justify-between pt-2 text-xs text-[#606060]">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenEditor(theme)}
                        className="hover:text-[#315EFB] font-medium transition"
                      >
                        Edit
                      </button>
                      <span>•</span>
                      <button
                        onClick={() => handleDuplicateTheme(theme)}
                        className="hover:text-[#315EFB] font-medium transition"
                      >
                        Clone
                      </button>
                      <span>•</span>
                      <button
                        onClick={() => handleOpenHistory(theme)}
                        className="hover:text-[#315EFB] font-medium transition"
                      >
                        History
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleExportTheme(theme)}
                        title="Export JSON"
                        className="hover:text-[#111111] transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      {!isCurrentActive && !theme.isPreset && (
                        <button
                          onClick={() => handleDeleteTheme(theme)}
                          title="Delete Theme"
                          className="hover:text-red-600 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* THEME STUDIO MODAL */}
      {isEditorOpen && editingTheme && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-[#E8E8E8] shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-6 border-b border-[#E8E8E8] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">
                  {editingTheme.id ? `Edit Theme: ${editingTheme.name}` : 'Create Custom Theme'}
                </h3>
                <p className="text-xs text-[#606060] mt-0.5">Customize color palette, layout, and visual tokens.</p>
              </div>
              <button
                onClick={() => setIsEditorOpen(false)}
                className="p-2 hover:bg-[#F7F8FA] rounded-xl text-[#8A8A8A] hover:text-[#111111]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="px-6 border-b border-[#E8E8E8] flex space-x-6">
              {(['colors', 'layout', 'effects', 'typography'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setEditorTab(tab)}
                  className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition ${
                    editorTab === tab
                      ? 'border-[#315EFB] text-[#315EFB]'
                      : 'border-transparent text-[#606060] hover:text-[#111111]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Basic Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#606060]">Theme Name</label>
                  <input
                    type="text"
                    value={editingTheme.name}
                    onChange={(e) => setEditingTheme({ ...editingTheme, name: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#606060]">Short Description</label>
                  <input
                    type="text"
                    value={editingTheme.description}
                    onChange={(e) => setEditingTheme({ ...editingTheme, description: e.target.value })}
                    className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                  />
                </div>
              </div>

              {/* COLORS TAB */}
              {editorTab === 'colors' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: 'main_bg', label: 'Main Background' },
                    { key: 'secondary_bg', label: 'Secondary Background' },
                    { key: 'primary_text', label: 'Primary Text' },
                    { key: 'secondary_text', label: 'Secondary Text' },
                    { key: 'muted_text', label: 'Muted Text' },
                    { key: 'border', label: 'Border Color' },
                    { key: 'accent', label: 'Primary Accent Color' },
                    { key: 'accent_hover', label: 'Accent Hover Color' },
                    { key: 'card_bg', label: 'Card Surface' },
                    { key: 'navbar_bg', label: 'Navbar Surface' },
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between p-3 bg-[#F7F8FA] rounded-xl border border-[#E8E8E8]">
                      <span className="text-xs font-medium text-[#111111]">{label}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={editingTheme.colors?.[key] || '#FFFFFF'}
                          onChange={(e) =>
                            setEditingTheme({
                              ...editingTheme,
                              colors: { ...editingTheme.colors, [key]: e.target.value },
                            })
                          }
                          className="w-8 h-8 rounded-lg cursor-pointer border border-[#E8E8E8]"
                        />
                        <input
                          type="text"
                          value={editingTheme.colors?.[key] || ''}
                          onChange={(e) =>
                            setEditingTheme({
                              ...editingTheme,
                              colors: { ...editingTheme.colors, [key]: e.target.value },
                            })
                          }
                          className="w-24 px-2 py-1 text-xs font-mono bg-white border border-[#E8E8E8] rounded-md"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* LAYOUT TAB */}
              {editorTab === 'layout' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: 'max_width', label: 'Container Max Width', defaultVal: '1280px' },
                    { key: 'section_spacing', label: 'Section Spacing', defaultVal: '96px' },
                    { key: 'card_radius', label: 'Card Border Radius', defaultVal: '16px' },
                    { key: 'button_radius', label: 'Button Radius', defaultVal: '10px' },
                  ].map(({ key, label, defaultVal }) => (
                    <div key={key} className="space-y-1">
                      <label className="text-xs font-semibold text-[#606060]">{label}</label>
                      <input
                        type="text"
                        value={editingTheme.layout?.[key] || defaultVal}
                        onChange={(e) =>
                          setEditingTheme({
                            ...editingTheme,
                            layout: { ...editingTheme.layout, [key]: e.target.value },
                          })
                        }
                        className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* EFFECTS TAB */}
              {editorTab === 'effects' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#606060]">Card Box Shadow</label>
                    <select
                      value={editingTheme.visualEffects?.shadow || 'subtle'}
                      onChange={(e) =>
                        setEditingTheme({
                          ...editingTheme,
                          visualEffects: { ...editingTheme.visualEffects, shadow: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm"
                    >
                      <option value="0 1px 3px 0 rgba(0, 0, 0, 0.04)">Subtle Soft Elevation</option>
                      <option value="0 10px 25px -5px rgba(0, 0, 0, 0.06)">Clean Floating Shadow</option>
                      <option value="none">Flat Border (No Shadow)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#606060]">Background Pattern</label>
                    <select
                      value={editingTheme.visualEffects?.background_pattern || 'none'}
                      onChange={(e) =>
                        setEditingTheme({
                          ...editingTheme,
                          visualEffects: { ...editingTheme.visualEffects, background_pattern: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm"
                    >
                      <option value="none">Pure Clean Solid</option>
                      <option value="subtle-grid">Subtle Tech Dot Grid</option>
                      <option value="gradient-top">Gentle Top Gradient</option>
                    </select>
                  </div>
                </div>
              )}

              {/* TYPOGRAPHY TAB */}
              {editorTab === 'typography' && (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#606060]">Theme Global Font</label>
                    <input
                      type="text"
                      placeholder="e.g. Inter, Plus Jakarta Sans, Outfit, Playfair Display"
                      value={editingTheme.typography?.global_font || 'Inter'}
                      onChange={(e) =>
                        setEditingTheme({
                          ...editingTheme,
                          typography: { ...editingTheme.typography, global_font: e.target.value },
                        })
                      }
                      className="w-full px-3.5 py-2 bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl text-sm focus:outline-none focus:border-[#315EFB]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-[#E8E8E8] flex justify-end gap-3 bg-[#F7F8FA]">
              <button
                onClick={() => setIsEditorOpen(false)}
                className="px-4 py-2 border border-[#E8E8E8] text-[#606060] rounded-xl text-sm font-medium hover:bg-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveTheme}
                className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition"
              >
                Save Theme
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VERSION HISTORY MODAL */}
      {historyModalTheme && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-[#E8E8E8] shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E8E8]">
              <div>
                <h3 className="text-lg font-bold text-[#111111]">Version History: {historyModalTheme.name}</h3>
                <p className="text-xs text-[#606060]">Inspect previous snapshots and roll back safely.</p>
              </div>
              <button onClick={() => setHistoryModalTheme(null)} className="text-[#8A8A8A] hover:text-[#111111]">
                <X className="w-5 h-5" />
              </button>
            </div>

            {isLoadingHistory ? (
              <div className="py-8 text-center text-xs text-[#8A8A8A]">Loading snapshots...</div>
            ) : historyList.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#8A8A8A]">No prior version snapshots recorded.</div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {historyList.map((h) => (
                  <div
                    key={h.id}
                    className="p-3 bg-[#F7F8FA] rounded-xl border border-[#E8E8E8] flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-xs text-[#111111]">Version {h.version}</span>
                      <span className="text-xs text-[#8A8A8A] block">{new Date(h.created_at).toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => handleRollback(h.id)}
                      className="px-3 py-1 bg-white hover:bg-[#EBF0FF] border border-[#E8E8E8] text-[#315EFB] rounded-lg text-xs font-semibold"
                    >
                      Rollback
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminThemesPage;

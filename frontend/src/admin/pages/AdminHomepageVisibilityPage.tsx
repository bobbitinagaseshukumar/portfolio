import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Save,
  Send,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  ToggleRight,
  Layers,
  CheckCircle2,
  AlertCircle,
  History,
  Sparkles,
} from 'lucide-react';
import { websiteEditorService } from '../../services/websiteEditorService';
import { useSiteConfig } from '../../context/SiteConfigContext';

interface VisibilityElement {
  elementKey: string;
  label: string;
  elementType: string;
  defaultVisible: boolean;
  draftVisible: boolean;
  publishedVisible: boolean;
  displayOrder: number;
}

interface VisibilitySection {
  sectionKey: string;
  label: string;
  description: string;
  draftSectionVisible: boolean;
  publishedSectionVisible: boolean;
  displayOrder: number;
  elements: VisibilityElement[];
}

export const AdminHomepageVisibilityPage: React.FC = () => {
  const { refreshPublishedSite } = useSiteConfig();
  const [sections, setSections] = useState<VisibilitySection[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    hero: true,
    about: true,
    projects: true,
    education: true,
    certifications: true,
  });
  const [hasUnpublished, setHasUnpublished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadState = async () => {
    setLoading(true);
    try {
      const data = await websiteEditorService.getHomepageVisibility('home');
      setSections(data.sections || []);
      setHasUnpublished(Boolean(data.hasUnpublishedChanges));
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to load visibility controls' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadState();
  }, []);

  const toggleSectionVisibility = (sectionKey: string) => {
    setSections((prev) =>
      prev.map((s) =>
        s.sectionKey === sectionKey ? { ...s, draftSectionVisible: !s.draftSectionVisible } : s
      )
    );
    setHasUnpublished(true);
  };

  const toggleElementVisibility = (sectionKey: string, elementKey: string) => {
    setSections((prev) =>
      prev.map((s) =>
        s.sectionKey === sectionKey
          ? {
              ...s,
              elements: s.elements.map((el) =>
                el.elementKey === elementKey ? { ...el, draftVisible: !el.draftVisible } : el
              ),
            }
          : s
      )
    );
    setHasUnpublished(true);
  };

  const setAllElementsInSection = (sectionKey: string, visible: boolean) => {
    setSections((prev) =>
      prev.map((s) =>
        s.sectionKey === sectionKey
          ? {
              ...s,
              elements: s.elements.map((el) => ({ ...el, draftVisible: visible })),
            }
          : s
      )
    );
    setHasUnpublished(true);
  };

  const buildPayload = () => ({
    sections: sections.map((s, idx) => ({
      sectionKey: s.sectionKey,
      draftSectionVisible: s.draftSectionVisible,
      displayOrder: idx,
      elementVisibility: Object.fromEntries(s.elements.map((el) => [el.elementKey, el.draftVisible])),
    })),
  });

  const handleSaveDraft = async () => {
    setSaving(true);
    setStatusMessage(null);
    try {
      const updated = await websiteEditorService.saveHomepageVisibilityDraft(buildPayload());
      setSections(updated.sections || []);
      setHasUnpublished(Boolean(updated.hasUnpublishedChanges));
      setStatusMessage({ type: 'success', text: 'Draft visibility saved (public live homepage remains unchanged until published).' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save draft' });
    } finally {
      setSaving(false);
    }
  };

  const handlePublishLive = async () => {
    setPublishing(true);
    setStatusMessage(null);
    try {
      await websiteEditorService.saveHomepageVisibilityDraft(buildPayload());
      const published = await websiteEditorService.publishHomepageVisibility(
        'Published updated homepage section & element visibility settings'
      );
      setSections(published.sections || []);
      setHasUnpublished(Boolean(published.hasUnpublishedChanges));
      await refreshPublishedSite();
      setStatusMessage({ type: 'success', text: 'Homepage visibility settings published live to public website!' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to publish live' });
    } finally {
      setPublishing(false);
    }
  };

  const handleRestoreDefaults = async () => {
    if (!window.confirm('Reset all homepage section and element visibility toggles back to defaults in Draft?')) return;
    setSaving(true);
    try {
      const reset = await websiteEditorService.restoreDefaultHomepageVisibility();
      setSections(reset.sections || []);
      setHasUnpublished(Boolean(reset.hasUnpublishedChanges));
      setStatusMessage({ type: 'success', text: 'Default visibility restored to Draft. Click Publish Live to apply.' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to restore defaults' });
    } finally {
      setSaving(false);
    }
  };

  const visibleSectionsCount = sections.filter((s) => s.draftSectionVisible).length;
  const totalElementsCount = sections.reduce((acc, s) => acc + s.elements.length, 0);
  const visibleElementsCount = sections.reduce(
    (acc, s) => acc + s.elements.filter((e) => e.draftVisible).length,
    0
  );

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-mono text-xs uppercase tracking-wider mb-1">
            <ToggleRight className="w-4 h-4" />
            <span>Website Builder • Granular Visibility Control</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Homepage Section &amp; Element Visibility
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Show or hide any section or individual UI element on the public homepage without deleting content or files.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/publishing"
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#334155] inline-flex items-center gap-1.5"
          >
            <History className="w-3.5 h-3.5 text-indigo-600" />
            Version Rollback
          </Link>
          <button
            type="button"
            onClick={handleRestoreDefaults}
            disabled={saving || publishing}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold text-[#334155] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
            Restore Defaults
          </button>
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving || publishing}
            className="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving Draft...' : 'Save Draft'}
          </button>
          <button
            type="button"
            onClick={handlePublishLive}
            disabled={saving || publishing}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            {publishing ? 'Publishing...' : 'Publish Live'}
          </button>
        </div>
      </div>

      {/* Status Notice & Unpublished Banner */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-xs font-medium ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
          <button type="button" onClick={() => setStatusMessage(null)} className="opacity-60 hover:opacity-100">
            Dismiss
          </button>
        </div>
      )}

      {/* Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono text-[#64748B] uppercase">Sections Active (Draft)</div>
            <div className="text-xl font-extrabold text-[#0F172A] mt-0.5">
              {visibleSectionsCount} / {sections.length}
            </div>
          </div>
          <Layers className="w-6 h-6 text-indigo-500" />
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono text-[#64748B] uppercase">Elements Visible</div>
            <div className="text-xl font-extrabold text-emerald-600 mt-0.5">
              {visibleElementsCount} / {totalElementsCount}
            </div>
          </div>
          <Eye className="w-6 h-6 text-emerald-500" />
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono text-[#64748B] uppercase">Publish Sync</div>
            <div className={`text-sm font-bold mt-1 ${hasUnpublished ? 'text-amber-600' : 'text-emerald-600'}`}>
              {hasUnpublished ? 'Draft ahead of Live Site' : 'Draft & Live in Sync'}
            </div>
          </div>
          <Sparkles className={`w-6 h-6 ${hasUnpublished ? 'text-amber-500' : 'text-emerald-500'}`} />
        </div>
      </div>

      {/* Section Hierarchy Cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((sec) => {
            const isExpanded = Boolean(expanded[sec.sectionKey]);
            const hiddenCount = sec.elements.filter((e) => !e.draftVisible).length;
            const sectionDiffersFromLive =
              sec.draftSectionVisible !== sec.publishedSectionVisible ||
              sec.elements.some((e) => e.draftVisible !== e.publishedVisible);

            return (
              <div
                key={sec.sectionKey}
                className={`bg-white border rounded-2xl overflow-hidden transition-all ${
                  sec.draftSectionVisible ? 'border-[#E2E8F0]' : 'border-amber-200 bg-amber-50/20'
                }`}
              >
                {/* Section Header */}
                <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((prev) => ({ ...prev, [sec.sectionKey]: !prev[sec.sectionKey] }))
                    }
                    className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
                  >
                    <span className="p-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569]">
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-base font-bold text-[#0F172A]">{sec.label}</h3>
                        <span className="px-2 py-0.5 rounded bg-[#F1F5F9] text-[10px] font-mono text-[#475569]">
                          #{sec.sectionKey}
                        </span>
                        {hiddenCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-mono">
                            {hiddenCount} hidden element{hiddenCount > 1 ? 's' : ''}
                          </span>
                        )}
                        {sectionDiffersFromLive && (
                          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-mono">
                            Unpublished change
                          </span>
                        )}
                      </div>
                      {sec.description && (
                        <p className="text-xs text-[#64748B] mt-0.5">{sec.description}</p>
                      )}
                    </div>
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => toggleSectionVisibility(sec.sectionKey)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer transition-all ${
                        sec.draftSectionVisible
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                      }`}
                    >
                      {sec.draftSectionVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      <span>{sec.draftSectionVisible ? 'Section Visible' : 'Section Hidden'}</span>
                    </button>
                  </div>
                </div>

                {/* Elements Grid */}
                {isExpanded && sec.elements.length > 0 && (
                  <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B]">
                        Individual Element Controls ({sec.elements.length})
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAllElementsInSection(sec.sectionKey, true)}
                          className="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                        >
                          Show All
                        </button>
                        <span className="text-[#CBD5E1]">|</span>
                        <button
                          type="button"
                          onClick={() => setAllElementsInSection(sec.sectionKey, false)}
                          className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 hover:underline cursor-pointer"
                        >
                          Hide All Elements
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {sec.elements.map((el) => (
                        <button
                          key={el.elementKey}
                          type="button"
                          onClick={() => toggleElementVisibility(sec.sectionKey, el.elementKey)}
                          className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                            el.draftVisible
                              ? 'bg-white border-[#E2E8F0] hover:border-indigo-300'
                              : 'bg-slate-100/80 border-slate-200 opacity-75'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#0F172A] truncate">{el.label}</div>
                            <div className="text-[10px] font-mono text-[#64748B]">
                              {el.elementType} • Live: {el.publishedVisible ? 'On' : 'Off'}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold shrink-0 ${
                              el.draftVisible
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {el.draftVisible ? 'Shown' : 'Hidden'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminHomepageVisibilityPage;

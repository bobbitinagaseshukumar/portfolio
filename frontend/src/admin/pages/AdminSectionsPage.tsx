import React, { useState, useEffect } from 'react';
import {
  Layers,
  Plus,
  Trash2,
  Edit2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  RefreshCw,
} from 'lucide-react';
import { sectionsService } from '../../services/sectionsService';
import type { SectionRecord } from '../../services/sectionsService';

export const AdminSectionsPage: React.FC = () => {
  const [sections, setSections] = useState<SectionRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Edit / Create Modal state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingSection, setEditingSection] = useState<Partial<SectionRecord> | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const loadSections = async () => {
    setIsLoading(true);
    try {
      const data = await sectionsService.getAllSections();
      setSections(data);
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to load sections.' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSections();
  }, []);

  const handleOpenModal = (sec?: SectionRecord) => {
    if (sec) {
      setEditingSection(JSON.parse(JSON.stringify(sec)));
    } else {
      setEditingSection({
        sectionKey: '',
        name: '',
        displayTitle: '',
        subtitle: '',
        description: '',
        isEnabled: true,
        layoutVariant: 'default',
        backgroundType: 'white',
        alignment: 'center',
        paddingY: '96px',
        settings: { displayOrder: sections.length + 1 },
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSection || !editingSection.name) return;

    setIsSaving(true);
    setStatusMessage(null);
    try {
      if (editingSection.id) {
        await sectionsService.updateSection(editingSection.id, editingSection);
        setStatusMessage({ type: 'success', text: `Updated section "${editingSection.name}".` });
      } else {
        await sectionsService.createSection(editingSection);
        setStatusMessage({ type: 'success', text: `Created new section "${editingSection.name}".` });
      }
      setIsModalOpen(false);
      setEditingSection(null);
      await loadSections();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save section.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleEnabled = async (sec: SectionRecord) => {
    try {
      await sectionsService.toggleEnabled(sec.id, !sec.isEnabled);
      await loadSections();
      setStatusMessage({
        type: 'success',
        text: `Section "${sec.name}" is now ${!sec.isEnabled ? 'visible on' : 'hidden from'} live portfolio.`,
      });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to toggle visibility.' });
    }
  };

  const handleDeleteSection = async (sec: SectionRecord) => {
    if (sec.isSystem) {
      alert('System core sections cannot be deleted. You can hide them instead.');
      return;
    }
    if (!window.confirm(`Are you sure you want to permanently delete custom section "${sec.name}"?`)) return;

    try {
      await sectionsService.deleteSection(sec.id);
      await loadSections();
      setStatusMessage({ type: 'success', text: `Deleted section "${sec.name}".` });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to delete section.' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-[#111111]">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-[#E8E8E8]">
        <div className="flex items-center gap-3">
          <span className="p-2.5 bg-[#F1F3F6] rounded-xl text-[#315EFB]">
            <Layers className="w-6 h-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#111111]">Page & Section Architecture</h1>
            <p className="text-sm text-[#606060] mt-0.5">
              Control website sections, background styling, spacing, typography overrides, and custom content blocks.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadSections()}
            className="px-4 py-2 border border-[#E8E8E8] text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] rounded-xl text-sm font-medium transition flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Reload
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Custom Section
          </button>
        </div>
      </div>

      {/* Status Alert */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between gap-3 text-sm ${
            statusMessage.type === 'success'
              ? 'bg-[#EBF0FF] text-[#1E40AF] border border-[#BFDBFE]'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
            <span>{statusMessage.text}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-xs opacity-60 hover:opacity-100">Dismiss</button>
        </div>
      )}

      {/* Sections Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {isLoading ? (
          <div className="col-span-2 p-12 text-center text-[#606060]">
            <div className="w-6 h-6 border-2 border-[#315EFB] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            Loading portfolio sections...
          </div>
        ) : (
          sections.map((sec) => (
            <div
              key={sec.id}
              className={`rounded-2xl border p-5 sm:p-6 transition flex flex-col justify-between gap-4 ${
                sec.isEnabled
                  ? 'bg-white border-[#E8E8E8] shadow-2xs hover:border-[#D0D0D0]'
                  : 'bg-[#FAFAFA] border-[#EEEEEE] opacity-65'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-base text-[#111111]">{sec.name}</span>
                    {sec.isSystem ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#F1F3F6] text-[#606060]">
                        Core
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-[#EBF0FF] text-[#315EFB] font-bold">
                        Custom
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleToggleEnabled(sec)}
                    className="p-1.5 rounded-lg border border-[#E8E8E8] hover:bg-[#F1F3F6] text-[#606060] transition"
                    title={sec.isEnabled ? 'Hide from live site' : 'Enable on live site'}
                  >
                    {sec.isEnabled ? <Eye size={15} /> : <EyeOff size={15} className="text-red-500" />}
                  </button>
                </div>

                <div className="text-xs font-mono text-[#8A8A8A] mb-3">Anchor: #{sec.sectionKey}</div>
                <div className="text-sm font-semibold text-[#111111] mb-1">{sec.displayTitle}</div>
                {sec.subtitle && <p className="text-xs text-[#606060] line-clamp-2">{sec.subtitle}</p>}
              </div>

              <div className="pt-4 border-t border-[#E8E8E8] flex items-center justify-between text-xs font-mono text-[#606060]">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.8 rounded bg-[#F7F8FA] border border-[#E8E8E8]">
                    Bg: {sec.backgroundType}
                  </span>
                  <span className="px-2 py-0.8 rounded bg-[#F7F8FA] border border-[#E8E8E8]">
                    Pad: {sec.paddingY}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenModal(sec)}
                    className="p-1.5 rounded-lg border border-[#E8E8E8] hover:bg-[#F1F3F6] text-[#111111] transition"
                    title="Edit Section Settings"
                  >
                    <Edit2 size={13} />
                  </button>
                  {!sec.isSystem && (
                    <button
                      onClick={() => handleDeleteSection(sec)}
                      className="p-1.5 rounded-lg border border-[#E8E8E8] hover:bg-red-50 text-red-600 transition"
                      title="Delete Section"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modal for Add / Edit Section */}
      {isModalOpen && editingSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl border border-[#E8E8E8] max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8E8E8]">
              <h3 className="text-lg font-bold text-[#111111]">
                {editingSection.id ? `Edit "${editingSection.name}" Section` : 'Add New Portfolio Section'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-[#8A8A8A] hover:text-[#111111] rounded-lg transition"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-1.5">
                  Section Name (Internal)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Testimonials, Open Source Lab"
                  value={editingSection.name || ''}
                  onChange={(e) => setEditingSection({ ...editingSection, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-1.5">
                  Section Key / Anchor ID
                </label>
                <input
                  type="text"
                  disabled={editingSection.isSystem}
                  placeholder="e.g. open_source, testimonials"
                  value={editingSection.sectionKey || ''}
                  onChange={(e) => setEditingSection({ ...editingSection, sectionKey: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-1.5">
                  Public Display Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Open Source Contributions & Tooling"
                  value={editingSection.displayTitle || ''}
                  onChange={(e) => setEditingSection({ ...editingSection, displayTitle: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-1.5">
                  Subtitle
                </label>
                <input
                  type="text"
                  placeholder="e.g. Libraries, packages, and frameworks authored"
                  value={editingSection.subtitle || ''}
                  onChange={(e) => setEditingSection({ ...editingSection, subtitle: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-1.5">
                    Background Style
                  </label>
                  <select
                    value={editingSection.backgroundType || 'white'}
                    onChange={(e) => setEditingSection({ ...editingSection, backgroundType: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                  >
                    <option value="white">Pure White (#FFFFFF)</option>
                    <option value="light-gray">Subtle Gray (#F7F8FA)</option>
                    <option value="card-surface">Elevated Card Surface</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] uppercase tracking-wider mb-1.5">
                    Vertical Spacing
                  </label>
                  <select
                    value={editingSection.paddingY || '96px'}
                    onChange={(e) => setEditingSection({ ...editingSection, paddingY: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#F7F8FA] border border-[#E8E8E8] focus:border-[#315EFB] rounded-xl text-sm outline-none transition"
                  >
                    <option value="64px">Compact (64px)</option>
                    <option value="96px">Standard (96px)</option>
                    <option value="128px">Spacious (128px)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-[#111111]">
                  <input
                    type="checkbox"
                    checked={editingSection.isEnabled ?? true}
                    onChange={(e) => setEditingSection({ ...editingSection, isEnabled: e.target.checked })}
                    className="w-4 h-4 rounded text-[#315EFB] border-[#E8E8E8] focus:ring-[#315EFB]"
                  />
                  <span>Section is Active & Visible on Website</span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#E8E8E8] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#E8E8E8] text-[#606060] hover:bg-[#F7F8FA] rounded-xl text-sm font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 bg-[#315EFB] hover:bg-[#2249D4] text-white rounded-xl text-sm font-semibold shadow-sm transition disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Save Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminSectionsPage;

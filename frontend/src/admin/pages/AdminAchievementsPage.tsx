import React, { useEffect, useState } from 'react';
import { Trophy, Plus, Edit3, Trash2, Save, X, RefreshCw, Sparkles, Award } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';
import { ConfirmModal } from '../components/ConfirmModal';
import { useToast } from '../components/Toast';
import { sectionsService, type SectionRecord } from '../../services/sectionsService';
import { apiClient } from '../../api/client';

export interface AchievementItem {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  year: string;
  issuer: string;
  description: string;
  credentialUrl?: string;
  highlightMetric?: string;
}

const DEFAULT_ITEMS: AchievementItem[] = [
  {
    id: 'ach-cgpa-92',
    title: '9.20 / 10.0 Academic CGPA Excellence',
    subtitle: 'B.Tech in Computer Science & Machine Learning (CSM)',
    category: 'Academic Honor',
    year: '2025 - Present',
    issuer: "Vignan's Lara Institute of Technology & Science",
    description: 'Consistent top-tier academic standing across algorithms, data structures, AI fundamentals, and software engineering coursework.',
    highlightMetric: '9.20 CGPA',
  },
  {
    id: 'ach-code-odyssey',
    title: 'Hackathon Finalist & Systems Builder',
    subtitle: 'Full-Stack & 3D Web Engineering',
    category: 'Competition',
    year: '2025',
    issuer: 'Regional Engineering Symposium',
    description: 'Built real-time interactive WebGL and full-stack cloud systems under 24-hour engineering constraints.',
    highlightMetric: 'Finalist',
  },
];

export const AdminAchievementsPage: React.FC = () => {
  const { showToast } = useToast();
  const [section, setSection] = useState<SectionRecord | null>(null);
  const [items, setItems] = useState<AchievementItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AchievementItem | null>(null);

  const [form, setForm] = useState<Omit<AchievementItem, 'id'>>({
    title: '',
    subtitle: '',
    category: 'Academic Honor',
    year: new Date().getFullYear().toString(),
    issuer: '',
    description: '',
    credentialUrl: '',
    highlightMetric: '',
  });

  const loadAchievements = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const sections = await sectionsService.getAllSections();
      const achSection = sections.find((s) => s.sectionKey === 'achievements') || null;
      setSection(achSection);

      const stored = achSection?.settings?.items;
      if (Array.isArray(stored) && stored.length > 0) {
        setItems(stored);
      } else {
        const res = await apiClient.get<any>('/v1/achievements');
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        if (list.length > 0) {
          setItems(
            list.map((r: any, idx: number) => ({
              id: r.id || `ach-${idx + 1}`,
              title: r.title,
              subtitle: r.subtitle || '',
              category: r.category || 'Recognition',
              year: r.year || '2025',
              issuer: r.issuer || "Vignan's Lara Institute of Technology & Science",
              description: r.description || '',
              credentialUrl: r.credentialUrl || '',
              highlightMetric: r.highlightMetric || '',
            }))
          );
        } else {
          setItems(DEFAULT_ITEMS);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load achievements from backend.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAchievements();
  }, []);

  const persistItems = async (nextItems: AchievementItem[]) => {
    setIsSaving(true);
    try {
      if (section) {
        const updated = await sectionsService.updateSection(section.id, {
          settings: {
            ...(section.settings || {}),
            items: nextItems,
          },
        });
        setSection(updated);
      } else {
        const created = await sectionsService.createSection({
          sectionKey: 'achievements',
          name: 'Honors & Achievements',
          displayTitle: 'Honors & Achievements',
          isEnabled: true,
          settings: { items: nextItems },
        });
        setSection(created);
      }
      setItems(nextItems);
      showToast('Achievements saved to Neon database.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to persist achievements.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setForm({
      title: '',
      subtitle: '',
      category: 'Academic Honor',
      year: new Date().getFullYear().toString(),
      issuer: '',
      description: '',
      credentialUrl: '',
      highlightMetric: '',
    });
    setIsFormOpen(true);
  };

  const openEdit = (item: AchievementItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      subtitle: item.subtitle || '',
      category: item.category || 'Academic Honor',
      year: item.year || '',
      issuer: item.issuer || '',
      description: item.description || '',
      credentialUrl: item.credentialUrl || '',
      highlightMetric: item.highlightMetric || '',
    });
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showToast('Title is required.', 'error');
      return;
    }

    const nextItems = editingId
      ? items.map((i) => (i.id === editingId ? { ...form, id: editingId } : i))
      : [{ ...form, id: `ach-${Date.now()}` }, ...items];

    await persistItems(nextItems);
    setIsFormOpen(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const nextItems = items.filter((i) => i.id !== deleteTarget.id);
    await persistItems(nextItems);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 pb-12">
      <PageHeader
        title="Honors & Achievements"
        description="Manage academic distinctions, competition rankings, awards, and milestones displayed publicly."
        badge={`${items.length} Records`}
      >
        <button
          type="button"
          onClick={loadAchievements}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-bold text-[#334155] transition-colors cursor-pointer"
        >
          <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-xs cursor-pointer"
        >
          <Plus size={14} />
          <span>Add Achievement</span>
        </button>
      </PageHeader>

      {error && <ErrorState message={error} onRetry={loadAchievements} />}

      {isLoading ? (
        <LoadingSkeleton type="card" count={3} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-indigo-300 shadow-xs transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                      <Trophy size={18} />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-bold font-mono uppercase">
                        {item.category}
                      </span>
                      <span className="ml-2 text-xs font-mono text-[#64748B]">{item.year}</span>
                    </div>
                  </div>
                  {item.highlightMetric && (
                    <span className="px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold font-mono shrink-0">
                      {item.highlightMetric}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">{item.title}</h3>
                  {item.subtitle && (
                    <p className="text-xs font-semibold text-indigo-600 mt-0.5">{item.subtitle}</p>
                  )}
                  <p className="text-xs text-[#64748B] font-medium mt-1">Issued by {item.issuer}</p>
                </div>

                {item.description && (
                  <p className="text-sm text-[#475569] leading-relaxed">{item.description}</p>
                )}
              </div>

              <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[#64748B] flex items-center gap-1">
                  <Sparkles size={12} className="text-amber-500" />
                  <span>Synced to Section CMS</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F8FAFC] hover:bg-indigo-50 border border-[#CBD5E1] text-xs font-bold text-[#334155] hover:text-indigo-700 cursor-pointer"
                  >
                    <Edit3 size={12} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 border border-[#CBD5E1] hover:border-rose-300 text-xs font-bold text-rose-600 cursor-pointer"
                  >
                    <Trash2 size={12} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !isSaving) setIsFormOpen(false);
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#CBD5E1] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                  <Award size={17} />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  {editingId ? 'Edit Achievement' : 'Add Achievement'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-[#0F172A] block mb-1">Achievement Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. 9.20 / 10.0 Academic CGPA Excellence"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#0F172A] block mb-1">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Academic Honor"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#0F172A] block mb-1">Year / Period</label>
                  <input
                    type="text"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    placeholder="2025 - Present"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-[#0F172A] block mb-1">Issuing Organization</label>
                  <input
                    type="text"
                    value={form.issuer}
                    onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                    placeholder="Institution or organizer"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-[#0F172A] block mb-1">Highlight Badge</label>
                  <input
                    type="text"
                    value={form.highlightMetric}
                    onChange={(e) => setForm({ ...form, highlightMetric: e.target.value })}
                    placeholder="e.g. Top 5% or 9.20 CGPA"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-[#0F172A] block mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the impact, distinction, or engineering rigor behind this milestone..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white text-[#475569] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer disabled:opacity-50"
                >
                  <Save size={14} />
                  <span>{isSaving ? 'Saving...' : 'Save Achievement'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Achievement"
        message={`Are you sure you want to remove "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isLoading={isSaving}
      />
    </div>
  );
};

export default AdminAchievementsPage;

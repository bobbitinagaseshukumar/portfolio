import React, { useState, useEffect } from 'react';
import {
  Lightbulb,
  Plus,
  Edit2,
  Trash2,
  Lock,
  Globe,
  X,
  Save,
  ArrowRightCircle,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import {
  projectsService,
  type ProjectIdeaRecord,
  type ProjectRecord,
} from '../../services/projectsService';

interface ProjectIdeasPanelProps {
  onConvertToProject: (projectDraft: Partial<ProjectRecord>) => void;
  onSuccess?: (msg: string) => void;
  onError?: (msg: string) => void;
}

const IDEA_STATUSES: Array<{ value: ProjectIdeaRecord['status']; label: string; badge: string }> = [
  { value: 'idea', label: 'Idea', badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  { value: 'researching', label: 'Researching', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { value: 'planning', label: 'Planning', badge: 'bg-purple-50 text-purple-700 border-purple-200' },
  { value: 'in_development', label: 'In Development', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  { value: 'testing', label: 'Testing', badge: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
  { value: 'completed', label: 'Completed', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'archived', label: 'Archived', badge: 'bg-slate-100 text-slate-600 border-slate-200' },
];

export const ProjectIdeasPanel: React.FC<ProjectIdeasPanelProps> = ({
  onConvertToProject,
  onSuccess,
  onError,
}) => {
  const [ideas, setIdeas] = useState<ProjectIdeaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingIdea, setEditingIdea] = useState<Partial<ProjectIdeaRecord> | null>(null);
  const [featureInput, setFeatureInput] = useState('');
  const [techInput, setTechInput] = useState('');
  const [refLabel, setRefLabel] = useState('');
  const [refUrl, setRefUrl] = useState('');
  const [saving, setSaving] = useState(false);

  const loadIdeas = async () => {
    setLoading(true);
    try {
      const data = await projectsService.listProjectIdeas();
      setIdeas(data);
    } catch (err: any) {
      onError?.(err.message || 'Failed to load project ideas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIdeas();
  }, []);

  const filteredIdeas = ideas.filter(
    (i) => statusFilter === 'all' || i.status === statusFilter
  );

  const openNew = () => {
    setEditingIdea({
      title: '',
      problem_statement: '',
      proposed_solution: '',
      objective: '',
      target_users: '',
      core_features: [],
      proposed_technologies: [],
      architecture_notes: '',
      roadmap: '',
      challenges: '',
      future_improvements: '',
      research_references: [],
      supporting_media: [],
      status: 'idea',
      is_private: true,
    });
    setFeatureInput('');
    setTechInput('');
    setRefLabel('');
    setRefUrl('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIdea?.title?.trim()) {
      onError?.('Idea title is required');
      return;
    }
    setSaving(true);
    try {
      if (editingIdea.id) {
        const updated = await projectsService.updateProjectIdea(editingIdea.id, editingIdea);
        setIdeas((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        onSuccess?.(`Updated idea "${updated.title}"`);
      } else {
        const created = await projectsService.createProjectIdea(editingIdea);
        setIdeas((prev) => [created, ...prev]);
        onSuccess?.(`Saved idea "${created.title}" to Neon PostgreSQL`);
      }
      setEditingIdea(null);
    } catch (err: any) {
      onError?.(err.message || 'Failed to save project idea');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this project idea permanently?')) return;
    try {
      await projectsService.deleteProjectIdea(id);
      setIdeas((prev) => prev.filter((i) => i.id !== id));
      onSuccess?.('Project idea removed');
    } catch (err: any) {
      onError?.(err.message || 'Failed to delete project idea');
    }
  };

  const handleConvert = (idea: ProjectIdeaRecord) => {
    onConvertToProject({
      title: idea.title,
      tagline: idea.objective || '',
      description: idea.problem_statement || idea.proposed_solution || `Concept draft for ${idea.title}`,
      detailed_description: [
        idea.problem_statement ? `Problem Statement:\n${idea.problem_statement}` : '',
        idea.proposed_solution ? `Proposed Solution:\n${idea.proposed_solution}` : '',
        idea.architecture_notes ? `Architecture Notes:\n${idea.architecture_notes}` : '',
      ]
        .filter(Boolean)
        .join('\n\n'),
      technologies: idea.proposed_technologies || [],
      features: idea.core_features || [],
      challenges: idea.challenges || '',
      solutions: idea.proposed_solution || '',
      future_improvements: idea.future_improvements || '',
      status: 'draft',
      is_draft: true,
      project_status: 'planning',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">Project Ideas &amp; Case Study Lab</h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Private architecture workspace for concepts, problem statements, roadmaps, and research references before publishing.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]"
          >
            <option value="all">All Statuses ({ideas.length})</option>
            {IDEA_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={openNew}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Project Idea
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-white border border-[#E2E8F0] animate-pulse p-5" />
          ))}
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-12 text-center">
          <Sparkles className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-[#0F172A]">No Project Ideas Captured Yet</h3>
          <p className="text-xs text-[#64748B] max-w-md mx-auto mt-1 mb-5">
            Capture architectural blueprints, problem statements, core features, and planned tech stacks in your private vault.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Create First Idea
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredIdeas.map((idea) => {
            const st = IDEA_STATUSES.find((s) => s.value === idea.status) || IDEA_STATUSES[0];
            return (
              <div
                key={idea.id}
                className="bg-white border border-[#E2E8F0] hover:border-indigo-300 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#0F172A]">{idea.title}</h3>
                      {idea.target_users && (
                        <p className="text-[11px] font-mono text-[#64748B] mt-0.5">
                          Target Users: {idea.target_users}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.badge}`}>
                        {st.label}
                      </span>
                      {idea.is_private ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" /> Private
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
                          <Globe className="w-2.5 h-2.5" /> Shared
                        </span>
                      )}
                    </div>
                  </div>

                  {idea.problem_statement && (
                    <p className="text-xs text-[#334155] line-clamp-2">
                      <span className="font-semibold text-[#0F172A]">Problem:</span> {idea.problem_statement}
                    </p>
                  )}
                  {idea.proposed_solution && (
                    <p className="text-xs text-[#475569] line-clamp-2">
                      <span className="font-semibold text-[#0F172A]">Solution:</span> {idea.proposed_solution}
                    </p>
                  )}

                  {idea.proposed_technologies && idea.proposed_technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {idea.proposed_technologies.map((tech) => (
                        <span
                          key={tech}
                          className="px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[10px] font-mono text-[#334155]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] gap-2">
                  <button
                    type="button"
                    onClick={() => handleConvert(idea)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowRightCircle className="w-3.5 h-3.5" />
                    Promote to Draft Project
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingIdea({ ...JSON.parse(JSON.stringify(idea)) })}
                      className="p-1.5 rounded-lg bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                      title="Edit Idea"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(idea.id)}
                      className="p-1.5 rounded-lg bg-[#F1F5F9] hover:bg-rose-50 text-[#475569] hover:text-rose-600 cursor-pointer"
                      title="Delete Idea"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingIdea && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex justify-end">
          <div className="bg-white border-l border-[#E2E8F0] w-full max-w-2xl h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  {editingIdea.id ? 'Edit Project Idea' : 'New Project Idea / Case Study'}
                </h3>
                <p className="text-xs text-[#64748B]">
                  Capture problem statement, solution, planned features, stack, roadmap, and research links.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingIdea(null)}
                className="p-1.5 rounded-lg bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#334155] mb-1">
                    Idea Title <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingIdea.title || ''}
                    onChange={(e) => setEditingIdea({ ...editingIdea, title: e.target.value })}
                    placeholder="e.g. Autonomous API Contract Diffing Agent"
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Stage / Status</label>
                  <select
                    value={editingIdea.status || 'idea'}
                    onChange={(e) => setEditingIdea({ ...editingIdea, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#0F172A]"
                  >
                    {IDEA_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Target Users</label>
                  <input
                    type="text"
                    value={editingIdea.target_users || ''}
                    onChange={(e) => setEditingIdea({ ...editingIdea, target_users: e.target.value })}
                    placeholder="e.g. Full-stack teams & DevOps engineers"
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#0F172A]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#334155] p-3 rounded-xl bg-amber-50/70 border border-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingIdea.is_private !== false}
                  onChange={(e) => setEditingIdea({ ...editingIdea, is_private: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600"
                />
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                <span>Keep Idea Private (Admin Workspace Only — never exposed on public portfolio)</span>
              </label>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">Problem Statement</label>
                <textarea
                  rows={2}
                  value={editingIdea.problem_statement || ''}
                  onChange={(e) => setEditingIdea({ ...editingIdea, problem_statement: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">Proposed Solution &amp; Objective</label>
                <textarea
                  rows={2}
                  value={editingIdea.proposed_solution || ''}
                  onChange={(e) => setEditingIdea({ ...editingIdea, proposed_solution: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#0F172A]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Architecture Notes</label>
                  <textarea
                    rows={3}
                    value={editingIdea.architecture_notes || ''}
                    onChange={(e) => setEditingIdea({ ...editingIdea, architecture_notes: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1">Roadmap &amp; Milestones</label>
                  <textarea
                    rows={3}
                    value={editingIdea.roadmap || ''}
                    onChange={(e) => setEditingIdea({ ...editingIdea, roadmap: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A]"
                  />
                </div>
              </div>

              {/* Proposed Technologies */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#334155]">Proposed Technologies</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (!techInput.trim()) return;
                        setEditingIdea({
                          ...editingIdea,
                          proposed_technologies: [...(editingIdea.proposed_technologies || []), techInput.trim()],
                        });
                        setTechInput('');
                      }
                    }}
                    placeholder="e.g. Rust, PostgreSQL, React"
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!techInput.trim()) return;
                      setEditingIdea({
                        ...editingIdea,
                        proposed_technologies: [...(editingIdea.proposed_technologies || []), techInput.trim()],
                      });
                      setTechInput('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(editingIdea.proposed_technologies || []).map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 text-xs border border-indigo-200"
                    >
                      {t}
                      <button
                        type="button"
                        onClick={() =>
                          setEditingIdea({
                            ...editingIdea,
                            proposed_technologies: (editingIdea.proposed_technologies || []).filter((x) => x !== t),
                          })
                        }
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Core Features */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#334155]">Core Planned Features</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    placeholder="Add key capability..."
                    className="flex-1 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!featureInput.trim()) return;
                      setEditingIdea({
                        ...editingIdea,
                        core_features: [...(editingIdea.core_features || []), featureInput.trim()],
                      });
                      setFeatureInput('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-1.5">
                  {(editingIdea.core_features || []).map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                    >
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        {feat}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...(editingIdea.core_features || [])];
                          next.splice(idx, 1);
                          setEditingIdea({ ...editingIdea, core_features: next });
                        }}
                        className="text-[#64748B] hover:text-rose-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Research References */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#334155]">Research References &amp; Docs</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={refLabel}
                    onChange={(e) => setRefLabel(e.target.value)}
                    placeholder="Reference title"
                    className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                  />
                  <input
                    type="url"
                    value={refUrl}
                    onChange={(e) => setRefUrl(e.target.value)}
                    placeholder="https://..."
                    className="px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!refLabel.trim() || !refUrl.trim()) return;
                      setEditingIdea({
                        ...editingIdea,
                        research_references: [
                          ...(editingIdea.research_references || []),
                          { label: refLabel.trim(), url: refUrl.trim() },
                        ],
                      });
                      setRefLabel('');
                      setRefUrl('');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] text-xs font-semibold"
                  >
                    Add Reference
                  </button>
                </div>
                <div className="space-y-1">
                  {(editingIdea.research_references || []).map((r, i) => (
                    <div key={i} className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                      <a href={r.url} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline truncate">
                        {r.label} — {r.url}
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...(editingIdea.research_references || [])];
                          next.splice(i, 1);
                          setEditingIdea({ ...editingIdea, research_references: next });
                        }}
                        className="text-[#64748B] hover:text-rose-600 ml-2"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="sticky bottom-0 bg-white border-t border-[#E2E8F0] pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingIdea(null)}
                  className="px-4 py-2 rounded-lg bg-[#F1F5F9] text-xs font-semibold text-[#334155]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Idea'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

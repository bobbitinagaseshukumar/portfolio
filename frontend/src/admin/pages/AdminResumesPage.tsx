import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Plus,
  Download,
  Eye,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  X,
  Save,
  Search,
  Filter,
  Star,
  FileCheck,
  RefreshCw,
  ExternalLink,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  FileSpreadsheet,
} from 'lucide-react';
import { resumeService, type ResumeItem, type ResumeStats } from '../../services/resumeService';
import { UniversalUploadField } from '../components/UniversalUploadField';

const RESUME_CATEGORIES = [
  'Full-Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'AI/ML Developer',
  'Internship',
  'Academic',
  'Hackathon',
  'Custom',
];

export const AdminResumesPage: React.FC = () => {
  const [resumes, setResumes] = useState<ResumeItem[]>([]);
  const [stats, setStats] = useState<ResumeStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modals state
  const [editingResume, setEditingResume] = useState<Partial<ResumeItem> | null>(null);
  const [previewResume, setPreviewResume] = useState<ResumeItem | null>(null);
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [previewZoom, setPreviewZoom] = useState<number>(100);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await resumeService.getAllResumesAdmin();
      setResumes(data.resumes);
      setStats(data.stats);
    } catch (err: any) {
      setError(err.message || 'Failed to load resumes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Filtered Resumes
  const filteredResumes = useMemo(() => {
    return resumes.filter((r) => {
      // Category filter
      if (selectedCategory !== 'all' && r.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      // Status filter
      if (statusFilter !== 'all') {
        if (statusFilter === 'published' && (r.status !== 'published' || r.is_archived)) return false;
        if (statusFilter === 'draft' && (r.status !== 'draft' && !r.is_draft)) return false;
        if (statusFilter === 'archived' && (r.status !== 'archived' && !r.is_archived)) return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = r.title.toLowerCase().includes(q);
        const matchesDesc = r.description.toLowerCase().includes(q);
        const matchesCategory = r.category.toLowerCase().includes(q);
        const matchesVersion = r.version_label.toLowerCase().includes(q);
        const matchesFilename = r.file_name.toLowerCase().includes(q);
        return matchesTitle || matchesDesc || matchesCategory || matchesVersion || matchesFilename;
      }
      return true;
    });
  }, [resumes, selectedCategory, statusFilter, searchQuery]);

  // Actions
  const handleSetDefault = async (id: string) => {
    try {
      const updated = await resumeService.setDefaultResume(id);
      showToast(`"${updated.title}" is now the primary default resume`);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to set default resume');
    }
  };

  const handleTogglePublish = async (id: string, currentStatus: string) => {
    try {
      const willPublish = currentStatus !== 'published';
      const updated = await resumeService.togglePublish(id, willPublish);
      showToast(`Resume status updated to ${updated.status}`);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to toggle publication');
    }
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= resumes.length) return;

    const newResumes = [...resumes];
    const [moved] = newResumes.splice(index, 1);
    newResumes.splice(targetIndex, 0, moved);

    setResumes(newResumes);
    try {
      await resumeService.reorderResumes(newResumes.map((r) => r.id));
      showToast('Display sequence updated');
    } catch (err: any) {
      setError(err.message || 'Failed to save reorder');
      await loadData();
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await resumeService.deleteResume(id);
      setDeleteConfirmationId(null);
      showToast('Resume removed successfully');
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete resume');
    }
  };

  const handleRestoreDefaults = async () => {
    if (!window.confirm('Reset all resumes to confirmed baseline curriculum dossiers?')) return;
    try {
      await resumeService.restoreDefaults();
      showToast('Baseline verified resumes restored');
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to restore defaults');
    }
  };


  // Form Open Helpers
  const openCreateModal = () => {
    setEditingResume({
      title: '',
      description: '',
      category: 'Full-Stack Developer',
      file_url: '',
      file_name: '',
      file_size_bytes: 0,
      mime_type: 'application/pdf',
      version_label: 'v1.0 — Initial Edition',
      version_number: '1.0',
      is_default: resumes.length === 0,
      is_visible: true,
      is_draft: false,
      is_archived: false,
      status: 'published',
      display_order: resumes.length + 1,
      notes: '',
    });
  };

  const openEditModal = (resume: ResumeItem) => {
    setEditingResume({ ...resume });
  };

  // Save Create/Edit Form
  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResume) return;

    if (!editingResume.title || !editingResume.title.trim()) {
      alert('Resume title is required.');
      return;
    }

    if (!editingResume.file_url) {
      alert('A valid PDF file must be uploaded or selected.');
      return;
    }

    try {
      setIsSaving(true);
      if (editingResume.id) {
        await resumeService.updateResume(editingResume.id, editingResume);
        showToast('Resume updated successfully');
      } else {
        await resumeService.createResume(editingResume);
        showToast('New resume created successfully');
      }
      setEditingResume(null);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to save resume');
    } finally {
      setIsSaving(false);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes === 0) return '0 KB';
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${Math.round(bytes / 1024)} KB`;
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-emerald-600 uppercase mb-1">
            <FileCheck size={14} />
            <span>Curriculum Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Resume & Curriculum Dossiers
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Manage multiple resume versions, upload verified PDFs, track downloads, and set the default public dossier.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRestoreDefaults}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] text-xs font-medium transition-colors"
            title="Restore baseline confirmed resumes"
          >
            <RefreshCw size={14} />
            <span className="hidden sm:inline">Restore Baseline</span>
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-[#0F172A] font-semibold text-sm transition-all shadow-lg glow-green cursor-pointer"
          >
            <Plus size={16} />
            <span>Upload New Resume</span>
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-500/40 text-emerald-700 text-sm flex items-center justify-between animate-fadeIn shadow-lg">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 size={18} className="text-emerald-600" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage(null)} className="text-emerald-600 hover:text-[#0F172A]">
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-red-500/40 text-rose-700 text-sm flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AlertTriangle size={18} className="text-rose-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-600 hover:text-[#0F172A]">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Dynamic Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col">
          <span className="text-xs text-[#64748B] font-medium">Total Resumes</span>
          <span className="text-2xl font-bold text-[#0F172A] mt-1 font-mono">
            {stats?.total ?? resumes.length}
          </span>
          <span className="text-[11px] text-[#64748B] mt-1">Managed versions</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col">
          <span className="text-xs text-emerald-600 font-medium">Published</span>
          <span className="text-2xl font-bold text-emerald-700 mt-1 font-mono">
            {stats?.published ?? resumes.filter((r) => r.status === 'published' && !r.is_archived).length}
          </span>
          <span className="text-[11px] text-[#64748B] mt-1">Live on portfolio</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col">
          <span className="text-xs text-amber-600 font-medium">Draft Resumes</span>
          <span className="text-2xl font-bold text-amber-700 mt-1 font-mono">
            {stats?.draft ?? resumes.filter((r) => r.status === 'draft' || r.is_draft).length}
          </span>
          <span className="text-[11px] text-[#64748B] mt-1">Unpublished</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col">
          <span className="text-xs text-blue-600 font-medium">Total Downloads</span>
          <span className="text-2xl font-bold text-blue-300 mt-1 font-mono">
            {stats?.totalDownloads ?? resumes.reduce((acc, r) => acc + (r.download_count || 0), 0)}
          </span>
          <span className="text-[11px] text-[#64748B] mt-1">Tracked requests</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-emerald-500/20 bg-emerald-50 flex flex-col col-span-2 sm:col-span-1">
          <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
            <Star size={12} className="fill-emerald-400 text-emerald-600" />
            <span>Default Resume</span>
          </span>
          <span className="text-sm font-semibold text-[#0F172A] mt-1 truncate" title={stats?.defaultResumeTitle || 'None'}>
            {resumes.find((r) => r.is_default)?.title || 'Primary Dossier'}
          </span>
          <span className="text-[11px] text-emerald-600/80 mt-1">Primary public download</span>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search resumes by title, category, version, or filename..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-zinc-400 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A]"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'published', 'draft', 'archived'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-all ${
                statusFilter === status
                  ? 'bg-emerald-500/10 border border-emerald-500/40 text-emerald-600 shadow-sm'
                  : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2">
          <Filter size={15} className="text-[#64748B]" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-white border border-[#E2E8F0] rounded-xl px-3 py-1.5 text-xs text-[#334155] focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Categories</option>
            {RESUME_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading Skeletons */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
          ))}
        </div>
      ) : filteredResumes.length === 0 ? (
        /* Empty State */
        <div className="py-16 text-center rounded-2xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0] flex flex-col items-center">
          <FileText size={40} className="text-[#64748B] mb-3" />
          <h3 className="text-lg font-semibold text-[#0F172A]">No resumes match your criteria</h3>
          <p className="text-sm text-[#64748B] max-w-sm mt-1">
            Try adjusting your search query, clearing filters, or uploading a new resume version.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            Upload Resume
          </button>
        </div>
      ) : (
        /* Resumes Cards List */
        <div className="space-y-4">
          {filteredResumes.map((resume, index) => {
            const isDefault = resume.is_default;
            const isPublished = resume.status === 'published' && !resume.is_archived;
            const isDraft = resume.status === 'draft' || resume.is_draft;

            return (
              <div
                key={resume.id}
                className={`p-5 sm:p-6 rounded-2xl bg-[#F8FAFC] border transition-all duration-200 relative ${
                  isDefault
                    ? 'border-indigo-400 shadow-md shadow-indigo-950/5'
                    : 'border-[#E2E8F0] hover:border-indigo-300'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  {/* Left Column: Reorder Controls + Details */}
                  <div className="flex items-start gap-4">
                    {/* Reorder Buttons */}
                    <div className="flex flex-col gap-1 shrink-0 pt-1">
                      <button
                        onClick={() => handleMoveOrder(index, 'up')}
                        disabled={index === 0}
                        className="p-1 rounded bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move Up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => handleMoveOrder(index, 'down')}
                        disabled={index === filteredResumes.length - 1}
                        className="p-1 rounded bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Move Down"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>

                    {/* Resume Icon */}
                    <div
                      className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${
                        isDefault
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600'
                          : 'bg-white border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      <FileText size={24} />
                    </div>

                    {/* Metadata & Description */}
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight truncate">
                          {resume.title}
                        </h3>

                        {isDefault && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-xs font-semibold">
                            <Star size={11} className="fill-emerald-400" />
                            <span>Primary Default</span>
                          </span>
                        )}

                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${
                            isPublished
                              ? 'bg-emerald-50 border-emerald-500/30 text-emerald-600'
                              : isDraft
                              ? 'bg-amber-50 border-amber-500/30 text-amber-600'
                              : 'bg-white border-[#CBD5E1] text-[#64748B]'
                          }`}
                        >
                          {resume.status}
                        </span>

                        <span className="px-2 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[#64748B] text-[11px] font-mono">
                          {resume.category}
                        </span>

                        <span className="px-2 py-0.5 rounded-md bg-blue-50 border border-blue-500/30 text-blue-300 text-[11px] font-mono">
                          {resume.version_label}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#64748B] line-clamp-2 max-w-3xl leading-relaxed">
                        {resume.description || 'No description provided.'}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#64748B]">
                        <span className="flex items-center gap-1 font-mono text-[#334155]">
                          <FileSpreadsheet size={13} className="text-emerald-600" />
                          <span>{resume.file_name}</span>
                        </span>
                        <span>•</span>
                        <span>{formatFileSize(resume.file_size_bytes)}</span>
                        <span>•</span>
                        <span className="text-blue-600 font-mono">
                          {resume.download_count} {resume.download_count === 1 ? 'download' : 'downloads'}
                        </span>
                        <span>•</span>
                        <span>
                          Updated {new Date(resume.updated_at || resume.uploaded_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex flex-wrap items-center gap-2 self-end lg:self-center shrink-0">
                    {!isDefault && (
                      <button
                        onClick={() => handleSetDefault(resume.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-[#E2E8F0] hover:border-emerald-500/30 text-[#334155] hover:text-emerald-600 text-xs font-medium transition-colors"
                        title="Set as Default Resume"
                      >
                        <Star size={13} />
                        <span>Make Default</span>
                      </button>
                    )}

                    <button
                      onClick={() => setPreviewResume(resume)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] text-xs font-medium transition-colors"
                      title="Preview PDF"
                    >
                      <Eye size={13} className="text-emerald-600" />
                      <span>Preview</span>
                    </button>

                    <a
                      href={resumeService.getDownloadUrl(resume.id)}
                      download={resume.file_name}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] text-xs font-medium transition-colors"
                      title="Download PDF"
                    >
                      <Download size={13} className="text-blue-600" />
                      <span>Download</span>
                    </a>

                    <button
                      onClick={() => handleTogglePublish(resume.id, resume.status)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                        isPublished
                          ? 'bg-amber-50 border-amber-500/30 text-amber-700 hover:bg-amber-50'
                          : 'bg-emerald-50 border-emerald-500/30 text-emerald-700 hover:bg-emerald-50'
                      }`}
                      title={isPublished ? 'Unpublish to draft' : 'Publish live'}
                    >
                      {isPublished ? 'Unpublish' : 'Publish'}
                    </button>

                    <button
                      onClick={() => openEditModal(resume)}
                      className="p-2 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] hover:text-[#0F172A] transition-colors"
                      title="Edit Resume Details"
                    >
                      <Edit2 size={14} />
                    </button>

                    <button
                      onClick={() => setDeleteConfirmationId(resume.id)}
                      className="p-2 rounded-xl bg-white hover:bg-rose-50 border border-[#E2E8F0] hover:border-red-500/30 text-[#64748B] hover:text-rose-600 transition-colors"
                      title="Delete Resume"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT DRAWER MODAL */}
      {editingResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#F8FAFC] border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-5 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600">
                  <FileText size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    {editingResume.id ? 'Edit Resume Dossier' : 'Upload & Create New Resume'}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Configure resume metadata, version labels, PDF file, and publication rules.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingResume(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-6 pt-6">
              {/* SECTION 1: Basic Details */}
              <div className="space-y-4">
                <h4 className="text-xs uppercase font-mono tracking-wider text-emerald-600">
                  1. Identification & Versioning
                </h4>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1.5">
                    Resume Title <span className="text-emerald-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingResume.title || ''}
                    onChange={(e) => setEditingResume({ ...editingResume, title: e.target.value })}
                    placeholder="e.g. Full-Stack Developer Resume (Production Edition)"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-zinc-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1.5">Category</label>
                    <select
                      value={editingResume.category || 'Full-Stack Developer'}
                      onChange={(e) => setEditingResume({ ...editingResume, category: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      {RESUME_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1.5">
                      Version Label <span className="text-emerald-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={editingResume.version_label || ''}
                      onChange={(e) => setEditingResume({ ...editingResume, version_label: e.target.value })}
                      placeholder="e.g. v2.4 — Production Edition"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-zinc-400 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1.5">
                    Summary Description
                  </label>
                  <textarea
                    rows={2}
                    value={editingResume.description || ''}
                    onChange={(e) => setEditingResume({ ...editingResume, description: e.target.value })}
                    placeholder="Summary of skills, focus areas, and target opportunities highlighted in this resume version..."
                    className="w-full px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-zinc-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* SECTION 2: PDF File Upload */}
              <div className="space-y-4 pt-4 border-t border-[#E2E8F0]">
                <UniversalUploadField
                  label="Resume PDF Document"
                  helperText="Upload official PDF resume (Max 15MB) or select from Media Library"
                  type="resume"
                  sectionContext="Resumes"
                  maxSizeMB={15}
                  value={editingResume.file_url || ''}
                  onChange={(url, metadata) => {
                    setEditingResume((prev) => ({
                      ...prev,
                      file_url: url,
                      file_name: metadata?.fileName || prev?.file_name || 'resume.pdf',
                      file_size_bytes: metadata?.fileSizeBytes || prev?.file_size_bytes || 0,
                      mime_type: 'application/pdf',
                    }));
                  }}
                />
              </div>

              {/* SECTION 3: Publication & Visibility */}
              <div className="space-y-4 pt-4 border-t border-[#E2E8F0]">
                <h4 className="text-xs uppercase font-mono tracking-wider text-emerald-600">
                  3. Publication & Defaults
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1.5">Status</label>
                    <select
                      value={editingResume.status || 'published'}
                      onChange={(e) =>
                        setEditingResume({
                          ...editingResume,
                          status: e.target.value as any,
                          is_draft: e.target.value === 'draft',
                          is_archived: e.target.value === 'archived',
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      <option value="published">Published (Public)</option>
                      <option value="draft">Draft (Private)</option>
                      <option value="archived">Archived (Hidden)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1.5">Display Order</label>
                    <input
                      type="number"
                      value={editingResume.display_order ?? 1}
                      onChange={(e) =>
                        setEditingResume({ ...editingResume, display_order: Number(e.target.value) })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-2">
                  <label className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E2E8F0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingResume.is_default || false}
                      onChange={(e) => setEditingResume({ ...editingResume, is_default: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 focus:ring-offset-zinc-950"
                    />
                    <div>
                      <span className="text-xs font-semibold text-[#0F172A] block">
                        Set as Primary Default Resume
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        Will be served automatically on the public portfolio home and download buttons.
                      </span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E2E8F0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingResume.is_visible !== false}
                      onChange={(e) => setEditingResume({ ...editingResume, is_visible: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 focus:ring-offset-zinc-950"
                    />
                    <div>
                      <span className="text-xs font-semibold text-[#0F172A] block">Public Visibility</span>
                      <span className="text-[11px] text-[#64748B]">
                        Allow discovery in public multi-version resume selector.
                      </span>
                    </div>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1.5">
                    Internal Change Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={editingResume.notes || ''}
                    onChange={(e) => setEditingResume({ ...editingResume, notes: e.target.value })}
                    placeholder="e.g. Added Sem-3 coursework and updated CGPA to 9.2"
                    className="w-full px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-zinc-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Drawer Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-6 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setEditingResume(null)}
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F1F5F9] text-[#334155] text-xs font-medium transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-[#0F172A] font-semibold text-xs transition-all shadow-lg glow-green disabled:opacity-50"
                >
                  <Save size={14} />
                  <span>{isSaving ? 'Saving...' : editingResume.id ? 'Save Changes' : 'Publish Resume'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PDF PREVIEW MODAL */}
      {previewResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-md">
          <div className="relative w-full max-w-4xl h-[90vh] bg-[#F8FAFC] border border-[#E2E8F0] rounded-3xl p-6 shadow-2xl flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                    {previewResume.title}
                    {previewResume.is_default && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 text-[10px]">
                        Default
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {previewResume.file_name} • {previewResume.version_label}
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewZoom((z) => Math.max(50, z - 15))}
                  className="p-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
                  title="Zoom Out"
                >
                  <ZoomOut size={16} />
                </button>
                <span className="text-xs font-mono text-[#64748B] w-12 text-center">{previewZoom}%</span>
                <button
                  onClick={() => setPreviewZoom((z) => Math.min(200, z + 15))}
                  className="p-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
                  title="Zoom In"
                >
                  <ZoomIn size={16} />
                </button>

                <a
                  href={previewResume.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] text-xs font-medium transition-colors"
                >
                  <ExternalLink size={14} />
                  <span>Open Fullscreen</span>
                </a>

                <a
                  href={resumeService.getDownloadUrl(previewResume.id)}
                  download={previewResume.file_name}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                >
                  <Download size={14} />
                  <span>Download</span>
                </a>

                <button
                  onClick={() => setPreviewResume(null)}
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-white transition-colors ml-2"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* PDF View Container */}
            <div className="flex-1 mt-4 rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden relative flex items-center justify-center">
              {previewResume.file_url ? (
                <iframe
                  src={`${previewResume.file_url}#zoom=${previewZoom}`}
                  title={previewResume.title}
                  className="w-full h-full border-0 rounded-2xl bg-white"
                />
              ) : (
                <div className="text-center p-8 text-[#64748B]">
                  <AlertTriangle size={32} className="mx-auto text-amber-600 mb-2" />
                  <p className="text-sm font-medium">PDF file is currently unavailable for preview.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* DELETION CONFIRMATION DIALOG */}
      {deleteConfirmationId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-[#F8FAFC] border border-[#E2E8F0] rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-600 mb-4">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-red-500/30 flex items-center justify-center">
                <Trash2 size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">Delete Resume Version?</h3>
                <p className="text-xs text-[#64748B]">This action will remove the resume and its record.</p>
              </div>
            </div>

            <p className="text-xs text-[#64748B] leading-relaxed mb-6">
              Are you sure you want to delete this resume? If this was the active default resume, another published resume will be automatically designated as default.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmationId(null)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-[#F1F5F9] text-[#334155] text-xs font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmationId)}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminResumesPage;

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Files,
  Plus,
  Upload,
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
  FileText,
  Image as ImageIcon,
  FileCode,
  FileSpreadsheet,
  RefreshCw,
  ExternalLink,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  LayoutGrid,
  List,
  Lock,
  Globe,
  Tag,
  FolderOpen,
} from 'lucide-react';
import { documentsService, type DocumentItem, type DocumentStats } from '../../services/documentsService';

const DOCUMENT_CATEGORIES = [
  'Academic Documents',
  'Certificates',
  'Achievements',
  'Project Documentation',
  'Technical Documents',
  'Resume-related Documents',
  'Workshop Documents',
  'Competition Documents',
  'Internship Documents',
  'Training Documents',
  'General Documents',
  'Custom',
];

const PORTFOLIO_SECTIONS = [
  { value: '', label: 'None' },
  { value: 'education', label: 'Education Section' },
  { value: 'projects', label: 'Projects Section' },
  { value: 'experience', label: 'Experience Section' },
  { value: 'certifications', label: 'Certifications Section' },
  { value: 'achievements', label: 'Achievements Section' },
  { value: 'resume', label: 'Resume Section' },
  { value: 'admin', label: 'Internal Admin' },
];

export const AdminDocumentsPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [stats, setStats] = useState<DocumentStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // View & Filters
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<string>('all');
  const [fileTypeFilter, setFileTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'order' | 'date' | 'title' | 'size'>('order');

  // Modals & Forms
  const [editingDoc, setEditingDoc] = useState<Partial<DocumentItem> | null>(null);
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);
  const [deleteConfirmationId, setDeleteConfirmationId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [previewZoom, setPreviewZoom] = useState<number>(100);
  const [tagInput, setTagInput] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await documentsService.getAllDocumentsAdmin();
      setDocuments(data.documents);
      setStats(data.stats);
    } catch (err: any) {
      setError(err.message || 'Failed to load documents');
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

  // Filter & Sort Documents
  const filteredDocuments = useMemo(() => {
    let result = documents.filter((doc) => {
      if (selectedCategory !== 'all' && doc.category_name.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (statusFilter !== 'all' && doc.status !== statusFilter) {
        return false;
      }
      if (visibilityFilter !== 'all' && doc.visibility !== visibilityFilter) {
        return false;
      }
      if (fileTypeFilter !== 'all' && doc.file_type !== fileTypeFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = doc.title.toLowerCase().includes(q);
        const matchesDesc = doc.description.toLowerCase().includes(q);
        const matchesFile = doc.file_name.toLowerCase().includes(q);
        const matchesCategory = doc.category_name.toLowerCase().includes(q);
        const matchesTag = doc.tags.some((t) => t.toLowerCase().includes(q));
        return matchesTitle || matchesDesc || matchesFile || matchesCategory || matchesTag;
      }
      return true;
    });

    result.sort((a, b) => {
      if (sortBy === 'order') return a.display_order - b.display_order;
      if (sortBy === 'date') return new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime();
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'size') return b.file_size_bytes - a.file_size_bytes;
      return 0;
    });

    return result;
  }, [documents, selectedCategory, statusFilter, visibilityFilter, fileTypeFilter, searchQuery, sortBy]);

  // Actions
  const handleTogglePublish = async (id: string, currentStatus: string) => {
    try {
      const willPublish = currentStatus !== 'published';
      const updated = await documentsService.togglePublish(id, willPublish);
      showToast(`Document status changed to ${updated.status}`);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to update publication status');
    }
  };

  const handleToggleVisibility = async (id: string, currentVis: string) => {
    try {
      const nextVis = currentVis === 'public' ? 'private' : 'public';
      const updated = await documentsService.toggleVisibility(id, nextVis);
      showToast(`Document visibility set to ${updated.visibility}`);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to update visibility');
    }
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= documents.length) return;

    const newDocs = [...documents];
    const [moved] = newDocs.splice(index, 1);
    newDocs.splice(targetIndex, 0, moved);

    setDocuments(newDocs);
    try {
      await documentsService.reorderDocuments(newDocs.map((d) => d.id));
      showToast('Display sequence updated');
    } catch (err: any) {
      setError(err.message || 'Failed to save reorder');
      await loadData();
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await documentsService.deleteDocument(id);
      setDeleteConfirmationId(null);
      showToast('Document record deleted');
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to delete document');
    }
  };

  const handleRestoreDefaults = async () => {
    if (!window.confirm('Restore baseline verified portfolio documents?')) return;
    try {
      await documentsService.restoreDefaults();
      showToast('Baseline documents restored successfully');
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to restore defaults');
    }
  };

  // Upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const dangerousPatterns = [/\.exe$/i, /\.sh$/i, /\.bat$/i, /\.cmd$/i, /\.js$/i, /\.vbs$/i, /\.php$/i];
    if (dangerousPatterns.some((pattern) => pattern.test(lowerName))) {
      alert('Executable and script file uploads are strictly prohibited for security.');
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      alert('File size exceeds the 25MB maximum limit.');
      return;
    }

    setIsUploading(true);
    setUploadProgress(20);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setUploadProgress(60);
        const fileData = reader.result as string;
        const uploadRes = await documentsService.uploadFile({
          fileName: file.name,
          fileData,
          mimeType: file.type || 'application/pdf',
        });

        setUploadProgress(100);
        setEditingDoc((prev) => ({
          ...prev,
          file_url: uploadRes.fileUrl,
          file_path: uploadRes.filePath,
          file_name: uploadRes.fileName,
          file_type: uploadRes.fileType,
          file_extension: uploadRes.fileExtension,
          file_size_bytes: uploadRes.fileSizeBytes,
          mime_type: uploadRes.mimeType,
        }));
        showToast('Document file verified and uploaded');
      } catch (err: any) {
        alert(err.message || 'Upload failed');
      } finally {
        setIsUploading(false);
        setUploadProgress(null);
      }
    };
    reader.onerror = () => {
      setIsUploading(false);
      setUploadProgress(null);
      alert('Error reading selected file.');
    };
    reader.readAsDataURL(file);
  };

  // Tags Helper
  const handleAddTag = () => {
    if (!tagInput.trim() || !editingDoc) return;
    const currentTags = editingDoc.tags || [];
    if (!currentTags.includes(tagInput.trim())) {
      setEditingDoc({
        ...editingDoc,
        tags: [...currentTags, tagInput.trim()],
      });
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!editingDoc) return;
    setEditingDoc({
      ...editingDoc,
      tags: (editingDoc.tags || []).filter((t) => t !== tagToRemove),
    });
  };

  // Open Create/Edit
  const openCreateModal = () => {
    setEditingDoc({
      title: '',
      description: '',
      category_name: 'Academic Documents',
      file_url: '',
      file_name: '',
      file_type: 'pdf',
      file_extension: 'pdf',
      file_size_bytes: 0,
      mime_type: 'application/pdf',
      visibility: 'public',
      status: 'published',
      is_featured: false,
      display_order: documents.length + 1,
      related_section: '',
      tags: [],
      notes: '',
    });
    setTagInput('');
  };

  const openEditModal = (doc: DocumentItem) => {
    setEditingDoc({ ...doc });
    setTagInput('');
  };

  // Save Document
  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;

    if (!editingDoc.title || !editingDoc.title.trim()) {
      alert('Document title is required.');
      return;
    }

    if (!editingDoc.file_url) {
      alert('A document file must be uploaded.');
      return;
    }

    try {
      setIsSaving(true);
      if (editingDoc.id) {
        await documentsService.updateDocument(editingDoc.id, editingDoc);
        showToast('Document record updated');
      } else {
        await documentsService.createDocument(editingDoc);
        showToast('New document created');
      }
      setEditingDoc(null);
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Failed to save document');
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

  const renderFileIcon = (fileType: string) => {
    if (fileType === 'pdf') return <FileText size={20} className="text-rose-600" />;
    if (fileType === 'image') return <ImageIcon size={20} className="text-emerald-600" />;
    if (fileType === 'text') return <FileCode size={20} className="text-blue-600" />;
    return <FileSpreadsheet size={20} className="text-amber-600" />;
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-emerald-600 uppercase mb-1">
            <Files size={14} />
            <span>Asset Management</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Centralized Document Library
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Manage academic grade sheets, certificates, architecture whitepapers, project documentation, and credentials.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleRestoreDefaults}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] text-xs font-medium transition-colors"
            title="Restore baseline documents"
          >
            <RefreshCw size={14} />
            <span className="hidden sm:inline">Restore Baseline</span>
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-[#0F172A] font-semibold text-sm transition-all shadow-lg glow-green cursor-pointer"
          >
            <Plus size={16} />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* Toast Alert */}
      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-500/40 text-emerald-700 text-sm flex items-center justify-between shadow-lg">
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

      {/* Dynamic Storage Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col">
          <span className="text-xs text-[#64748B] font-medium">Total Documents</span>
          <span className="text-2xl font-bold text-[#0F172A] mt-1 font-mono">
            {stats?.total ?? documents.length}
          </span>
          <span className="text-[11px] text-[#64748B] mt-1">Stored records</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col">
          <span className="text-xs text-emerald-600 font-medium">Published</span>
          <span className="text-2xl font-bold text-emerald-700 mt-1 font-mono">
            {stats?.published ?? documents.filter((d) => d.status === 'published').length}
          </span>
          <span className="text-[11px] text-[#64748B] mt-1">Live in portfolio</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col">
          <span className="text-xs text-amber-600 font-medium">Draft Documents</span>
          <span className="text-2xl font-bold text-amber-700 mt-1 font-mono">
            {stats?.draft ?? documents.filter((d) => d.status === 'draft').length}
          </span>
          <span className="text-[11px] text-[#64748B] mt-1">Unpublished</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col">
          <span className="text-xs text-violet-600 font-medium">Private Access</span>
          <span className="text-2xl font-bold text-violet-700 mt-1 font-mono">
            {stats?.privateCount ?? documents.filter((d) => d.visibility === 'private').length}
          </span>
          <span className="text-[11px] text-[#64748B] mt-1">Restricted internal</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-blue-500/20 bg-blue-50 flex flex-col col-span-2 sm:col-span-1">
          <span className="text-xs text-blue-600 font-medium">Total Storage Used</span>
          <span className="text-2xl font-bold text-blue-300 mt-1 font-mono">
            {formatFileSize(stats?.totalBytesUsed ?? documents.reduce((acc, d) => acc + (d.file_size_bytes || 0), 0))}
          </span>
          <span className="text-[11px] text-blue-600/80 mt-1">Cloud storage bucket usage</span>
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, description, filename, or tag..."
              className="w-full pl-10 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-zinc-400 focus:outline-none focus:border-emerald-500"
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

          {/* View Toggle & Sorting */}
          <div className="flex items-center gap-3 self-end md:self-auto">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-white border border-[#E2E8F0] rounded-xl px-3 py-1.5 text-xs text-[#334155] focus:outline-none focus:border-emerald-500"
            >
              <option value="order">Sort: Display Order</option>
              <option value="date">Sort: Upload Date</option>
              <option value="title">Sort: Title (A-Z)</option>
              <option value="size">Sort: File Size</option>
            </select>

            <div className="flex items-center rounded-xl bg-white border border-[#E2E8F0] p-0.5">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-emerald-500/20 text-emerald-600'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
                title="Grid View"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'table'
                    ? 'bg-emerald-500/20 text-emerald-600'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
                title="Table View"
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Dropdowns / Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E8F0]">
          <div className="flex items-center gap-1.5 text-xs text-[#64748B] mr-1">
            <Filter size={13} />
            <span>Filters:</span>
          </div>

          {/* Category */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-white border border-[#E2E8F0] rounded-xl px-2.5 py-1 text-xs text-[#334155]"
          >
            <option value="all">All Categories</option>
            {DOCUMENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {/* Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-[#E2E8F0] rounded-xl px-2.5 py-1 text-xs text-[#334155]"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          {/* Visibility */}
          <select
            value={visibilityFilter}
            onChange={(e) => setVisibilityFilter(e.target.value)}
            className="bg-white border border-[#E2E8F0] rounded-xl px-2.5 py-1 text-xs text-[#334155]"
          >
            <option value="all">All Visibility</option>
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>

          {/* File Type */}
          <select
            value={fileTypeFilter}
            onChange={(e) => setFileTypeFilter(e.target.value)}
            className="bg-white border border-[#E2E8F0] rounded-xl px-2.5 py-1 text-xs text-[#334155]"
          >
            <option value="all">All Types</option>
            <option value="pdf">PDF Documents</option>
            <option value="image">Images</option>
            <option value="text">Text Files</option>
          </select>
        </div>
      </div>

      {/* Content Rendering: Grid vs Table */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] animate-pulse" />
          ))}
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="py-16 text-center rounded-2xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0] flex flex-col items-center">
          <FolderOpen size={40} className="text-[#64748B] mb-3" />
          <h3 className="text-lg font-semibold text-[#0F172A]">No documents match your filter</h3>
          <p className="text-sm text-[#64748B] max-w-sm mt-1">
            Try adjusting search terms, clearing filters, or uploading a new file to the library.
          </p>
          <button
            onClick={openCreateModal}
            className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            Upload Document
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDocuments.map((doc, index) => {
            const isPub = doc.status === 'published';
            const isPrivate = doc.visibility === 'private';

            return (
              <div
                key={doc.id}
                className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-indigo-300 transition-all flex flex-col justify-between group"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center shrink-0">
                      {renderFileIcon(doc.file_type)}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {isPrivate ? (
                        <span className="p-1 rounded-md bg-violet-50 border border-purple-500/30 text-violet-600 text-[10px] flex items-center gap-0.5">
                          <Lock size={10} />
                          <span>Private</span>
                        </span>
                      ) : (
                        <span className="p-1 rounded-md bg-emerald-50 border border-emerald-500/30 text-emerald-600 text-[10px] flex items-center gap-0.5">
                          <Globe size={10} />
                          <span>Public</span>
                        </span>
                      )}

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          isPub
                            ? 'bg-emerald-50 border-emerald-500/30 text-emerald-700'
                            : 'bg-amber-50 border-amber-500/30 text-amber-700'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </div>
                  </div>

                  {/* Title & Category */}
                  <h3 className="text-sm font-bold text-[#0F172A] tracking-tight line-clamp-1 group-hover:text-emerald-700 transition-colors">
                    {doc.title}
                  </h3>
                  <span className="text-[11px] text-[#64748B] font-mono block mt-0.5">
                    {doc.category_name}
                  </span>

                  {/* Description */}
                  <p className="text-xs text-[#64748B] line-clamp-2 mt-2 leading-relaxed">
                    {doc.description || 'No description provided.'}
                  </p>

                  {/* File Metadata */}
                  <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-[#E2E8F0] text-[11px] text-[#64748B]">
                    <span className="font-mono text-[#334155] truncate max-w-[130px]">{doc.file_name}</span>
                    <span>•</span>
                    <span>{formatFileSize(doc.file_size_bytes)}</span>
                    {doc.related_section && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-600 capitalize">{doc.related_section}</span>
                      </>
                    )}
                  </div>

                  {/* Tags */}
                  {doc.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2.5">
                      {doc.tags.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="px-1.5 py-0.5 rounded bg-white border border-[#E2E8F0] text-[10px] text-[#64748B]"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between gap-1 mt-4 pt-3 border-t border-[#E2E8F0]">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleMoveOrder(index, 'up')}
                      disabled={index === 0}
                      className="p-1 rounded bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] disabled:opacity-30"
                      title="Move Up"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      onClick={() => handleMoveOrder(index, 'down')}
                      disabled={index === filteredDocuments.length - 1}
                      className="p-1 rounded bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] disabled:opacity-30"
                      title="Move Down"
                    >
                      <ArrowDown size={12} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="p-1.5 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] hover:text-emerald-600 transition-colors"
                      title="Preview Document"
                    >
                      <Eye size={13} />
                    </button>

                    <a
                      href={documentsService.getDownloadUrl(doc.id)}
                      download={doc.file_name}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] hover:text-blue-600 transition-colors"
                      title="Download File"
                    >
                      <Download size={13} />
                    </a>

                    <button
                      onClick={() => handleTogglePublish(doc.id, doc.status)}
                      className="px-2 py-1 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[10px] text-[#334155] transition-colors"
                      title={isPub ? 'Unpublish' : 'Publish'}
                    >
                      {isPub ? 'Draft' : 'Live'}
                    </button>

                    <button
                      onClick={() => openEditModal(doc)}
                      className="p-1.5 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] hover:text-[#0F172A] transition-colors"
                      title="Edit Document"
                    >
                      <Edit2 size={13} />
                    </button>

                    <button
                      onClick={() => setDeleteConfirmationId(doc.id)}
                      className="p-1.5 rounded-lg bg-white hover:bg-rose-50 border border-[#E2E8F0] text-[#64748B] hover:text-rose-600 transition-colors"
                      title="Delete Document"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] overflow-x-auto">
          <table className="w-full text-left text-xs text-[#334155]">
            <thead className="bg-white border-b border-[#E2E8F0] text-[#64748B] font-mono text-[11px] uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Document</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">File Type</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Section</th>
                <th className="py-3 px-4">Visibility</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {filteredDocuments.map((doc) => {
                const isPub = doc.status === 'published';
                const isPrivate = doc.visibility === 'private';

                return (
                  <tr key={doc.id} className="hover:bg-white transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="shrink-0">{renderFileIcon(doc.file_type)}</div>
                        <div className="min-w-0">
                          <span className="font-semibold text-[#0F172A] block truncate max-w-xs">{doc.title}</span>
                          <span className="text-[11px] text-[#64748B] truncate max-w-xs block">{doc.file_name}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#334155] font-mono">{doc.category_name}</td>
                    <td className="py-3 px-4 uppercase text-[11px] font-mono text-[#64748B]">{doc.file_extension}</td>
                    <td className="py-3 px-4 font-mono">{formatFileSize(doc.file_size_bytes)}</td>
                    <td className="py-3 px-4 capitalize text-emerald-600">{doc.related_section || '—'}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleVisibility(doc.id, doc.visibility)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] border ${
                          isPrivate
                            ? 'bg-violet-50 border-purple-500/30 text-violet-700'
                            : 'bg-emerald-50 border-emerald-500/30 text-emerald-700'
                        }`}
                      >
                        {isPrivate ? <Lock size={10} /> : <Globe size={10} />}
                        <span className="capitalize">{doc.visibility}</span>
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          isPub
                            ? 'bg-emerald-50 border-emerald-500/30 text-emerald-700'
                            : 'bg-amber-50 border-amber-500/30 text-amber-700'
                        }`}
                      >
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setPreviewDoc(doc)}
                          className="p-1 rounded bg-white hover:bg-[#F1F5F9] text-[#334155] hover:text-emerald-600"
                          title="Preview"
                        >
                          <Eye size={13} />
                        </button>
                        <a
                          href={documentsService.getDownloadUrl(doc.id)}
                          download={doc.file_name}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 rounded bg-white hover:bg-[#F1F5F9] text-[#334155] hover:text-blue-600"
                          title="Download"
                        >
                          <Download size={13} />
                        </a>
                        <button
                          onClick={() => openEditModal(doc)}
                          className="p-1 rounded bg-white hover:bg-[#F1F5F9] text-[#334155] hover:text-[#0F172A]"
                          title="Edit"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmationId(doc.id)}
                          className="p-1 rounded bg-white hover:bg-rose-50 text-[#64748B] hover:text-rose-600"
                          title="Delete"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE & EDIT DRAWER MODAL */}
      {editingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-[#F8FAFC] border border-[#E2E8F0] rounded-3xl p-6 sm:p-8 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-5 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600">
                  <Files size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#0F172A]">
                    {editingDoc.id ? 'Edit Document Details' : 'Upload & Register Document'}
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Manage metadata, file uploads, portfolio section links, and publication visibility.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingDoc(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveDoc} className="space-y-6 pt-6">
              {/* SECTION 1: Document Details */}
              <div className="space-y-4">
                <h4 className="text-xs uppercase font-mono tracking-wider text-emerald-600">
                  1. Identification & Classification
                </h4>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1.5">
                    Document Title <span className="text-emerald-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingDoc.title || ''}
                    onChange={(e) => setEditingDoc({ ...editingDoc, title: e.target.value })}
                    placeholder="e.g. B.Tech Semester Grade Sheet — First Year"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-zinc-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1.5">Category</label>
                    <select
                      value={editingDoc.category_name || 'Academic Documents'}
                      onChange={(e) => setEditingDoc({ ...editingDoc, category_name: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      {DOCUMENT_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1.5">
                      Related Portfolio Section
                    </label>
                    <select
                      value={editingDoc.related_section || ''}
                      onChange={(e) => setEditingDoc({ ...editingDoc, related_section: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      {PORTFOLIO_SECTIONS.map((sec) => (
                        <option key={sec.value} value={sec.value}>
                          {sec.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1.5">Description</label>
                  <textarea
                    rows={2}
                    value={editingDoc.description || ''}
                    onChange={(e) => setEditingDoc({ ...editingDoc, description: e.target.value })}
                    placeholder="Context, credentials verified, or document purpose..."
                    className="w-full px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-zinc-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1.5">Tags</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddTag();
                        }
                      }}
                      placeholder="Add tag and press Enter (e.g. CGPA, Spec, VLITS)..."
                      className="flex-1 px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-zinc-400 focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="px-3.5 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-xs font-medium text-white transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  {editingDoc.tags && editingDoc.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {editingDoc.tags.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-500/30 text-emerald-700 text-xs"
                        >
                          <Tag size={10} />
                          <span>{t}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(t)}
                            className="hover:text-[#0F172A] ml-0.5"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION 2: Document File Upload */}
              <div className="space-y-4 pt-4 border-t border-[#E2E8F0]">
                <h4 className="text-xs uppercase font-mono tracking-wider text-emerald-600">
                  2. Document File (Max 25MB • PDF, Images, DOCX, TXT)
                </h4>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="application/pdf,image/png,image/jpeg,image/webp,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="p-6 rounded-2xl border-2 border-dashed border-[#E2E8F0] hover:border-emerald-500/50 bg-white hover:bg-white transition-all text-center cursor-pointer flex flex-col items-center justify-center gap-2"
                >
                  <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-500/30 flex items-center justify-center text-emerald-600">
                    <Upload size={20} />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-[#0F172A]">Click or drag file to upload</span>
                    <span className="text-xs text-[#64748B] block mt-0.5">
                      Accepts PDF, PNG, JPG, WebP, DOCX, and TXT files up to 25MB
                    </span>
                  </div>
                  {isUploading && (
                    <div className="w-full max-w-xs mt-2">
                      <div className="h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${uploadProgress || 50}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-[#64748B] mt-1 block">Uploading & verifying file...</span>
                    </div>
                  )}
                </div>

                {editingDoc.file_url && (
                  <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {renderFileIcon(editingDoc.file_type || 'pdf')}
                      <div>
                        <span className="text-xs font-semibold text-[#0F172A] block">
                          {editingDoc.file_name || 'Selected Document'}
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          {formatFileSize(editingDoc.file_size_bytes)} • {editingDoc.file_extension?.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                      Replace File
                    </button>
                  </div>
                )}
              </div>

              {/* SECTION 3: Visibility & Publication */}
              <div className="space-y-4 pt-4 border-t border-[#E2E8F0]">
                <h4 className="text-xs uppercase font-mono tracking-wider text-emerald-600">
                  3. Publication & Visibility
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1.5">Status</label>
                    <select
                      value={editingDoc.status || 'published'}
                      onChange={(e) => setEditingDoc({ ...editingDoc, status: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1.5">Visibility</label>
                    <select
                      value={editingDoc.visibility || 'public'}
                      onChange={(e) => setEditingDoc({ ...editingDoc, visibility: e.target.value as any })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    >
                      <option value="public">Public Access</option>
                      <option value="private">Private Internal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#334155] mb-1.5">Display Order</label>
                    <input
                      type="number"
                      value={editingDoc.display_order ?? 1}
                      onChange={(e) => setEditingDoc({ ...editingDoc, display_order: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E2E8F0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingDoc.is_featured || false}
                      onChange={(e) => setEditingDoc({ ...editingDoc, is_featured: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 focus:ring-offset-zinc-950"
                    />
                    <div>
                      <span className="text-xs font-semibold text-[#0F172A] block">
                        Feature this Document
                      </span>
                      <span className="text-[11px] text-[#64748B]">
                        Highlight in related portfolio section documentation cards.
                      </span>
                    </div>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#334155] mb-1.5">Internal Notes</label>
                  <input
                    type="text"
                    value={editingDoc.notes || ''}
                    onChange={(e) => setEditingDoc({ ...editingDoc, notes: e.target.value })}
                    placeholder="e.g. Verified official college seal"
                    className="w-full px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm text-[#0F172A] placeholder-zinc-400 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Form Footer */}
              <div className="flex items-center justify-end gap-3 pt-6 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setEditingDoc(null)}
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
                  <span>{isSaving ? 'Saving...' : editingDoc.id ? 'Save Changes' : 'Save Document'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DOCUMENT PREVIEW MODAL */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-md">
          <div className="relative w-full max-w-4xl h-[90vh] bg-[#F8FAFC] border border-[#E2E8F0] rounded-3xl p-6 shadow-2xl flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center">
                  {renderFileIcon(previewDoc.file_type)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                    {previewDoc.title}
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    {previewDoc.file_name} • {previewDoc.category_name} • {formatFileSize(previewDoc.file_size_bytes)}
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                {previewDoc.file_type === 'pdf' && (
                  <>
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
                  </>
                )}

                <a
                  href={previewDoc.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] text-xs font-medium transition-colors"
                >
                  <ExternalLink size={14} />
                  <span>Open Raw</span>
                </a>

                <a
                  href={documentsService.getDownloadUrl(previewDoc.id)}
                  download={previewDoc.file_name}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                >
                  <Download size={14} />
                  <span>Download</span>
                </a>

                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-white transition-colors ml-2"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Viewer Body */}
            <div className="flex-1 mt-4 rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden relative flex items-center justify-center">
              {previewDoc.file_type === 'image' ? (
                <img
                  src={previewDoc.file_url}
                  alt={previewDoc.title}
                  className="max-h-full max-w-full object-contain p-4"
                />
              ) : previewDoc.file_type === 'pdf' ? (
                <iframe
                  src={`${previewDoc.file_url}#zoom=${previewZoom}`}
                  title={previewDoc.title}
                  className="w-full h-full border-0 bg-white"
                />
              ) : previewDoc.file_type === 'text' && previewDoc.file_url.startsWith('data:') ? (
                <pre className="w-full h-full p-6 text-[#334155] font-mono text-xs overflow-auto whitespace-pre-wrap">
                  {atob(previewDoc.file_url.replace(/^data:[^;]+;base64,/, ''))}
                </pre>
              ) : (
                <div className="text-center p-8 text-[#64748B]">
                  <FileSpreadsheet size={40} className="mx-auto text-emerald-600 mb-3" />
                  <p className="text-sm font-semibold text-[#0F172A]">{previewDoc.file_name}</p>
                  <p className="text-xs text-[#64748B] mt-1 max-w-sm">
                    In-browser preview is not directly supported for {previewDoc.file_extension.toUpperCase()} documents. You can download or open the file in an external application.
                  </p>
                  <a
                    href={documentsService.getDownloadUrl(previewDoc.id)}
                    download={previewDoc.file_name}
                    className="inline-flex items-center gap-1.5 px-4 py-2 mt-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                  >
                    <Download size={14} />
                    <span>Download {previewDoc.file_extension.toUpperCase()}</span>
                  </a>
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
                <h3 className="text-base font-bold text-[#0F172A]">Delete Document Record?</h3>
                <p className="text-xs text-[#64748B]">This action will remove the document metadata.</p>
              </div>
            </div>

            <p className="text-xs text-[#64748B] leading-relaxed mb-6">
              Are you sure you want to delete this document? Any portfolio section or project linking to this document will no longer show this attachment.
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

export default AdminDocumentsPage;

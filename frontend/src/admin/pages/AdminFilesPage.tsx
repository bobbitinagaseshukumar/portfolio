import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Files,
  Upload,
  Download,
  Eye,
  Edit2,
  Trash2,
  CheckCircle2,
  X,
  Save,
  Search,
  FileText,
  Image as ImageIcon,
  Film,
  FileSpreadsheet,
  RefreshCw,
  AlertTriangle,
  LayoutGrid,
  List,
  Lock,
  Globe,
  Tag,
  FolderOpen,
  Award,
  GraduationCap,
  FolderGit2,
  Trophy,
  History,
  Archive,
  Crop,
  Layers,
  Clock,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react';
import {
  documentsService,
  type DocumentItem,
  type DocumentStats,
  type FileDependency,
} from '../../services/documentsService';
import { PdfViewerModal } from '../components/PdfViewerModal';
import { ImageEditorModal } from '../components/ImageEditorModal';

type FilterView =
  | 'all'
  | 'certificates'
  | 'academic'
  | 'resumes'
  | 'projects'
  | 'achievements'
  | 'images'
  | 'videos'
  | 'pdfs'
  | 'other'
  | 'recent'
  | 'archived';

const VIEW_TABS: { id: FilterView; label: string; icon: React.ElementType }[] = [
  { id: 'all', label: 'All Files', icon: Files },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'academic', label: 'Academic Documents', icon: GraduationCap },
  { id: 'resumes', label: 'Resumes', icon: FileText },
  { id: 'projects', label: 'Project Documents', icon: FolderGit2 },
  { id: 'achievements', label: 'Achievement Evidence', icon: Trophy },
  { id: 'images', label: 'Images', icon: ImageIcon },
  { id: 'videos', label: 'Videos', icon: Film },
  { id: 'pdfs', label: 'PDFs', icon: FileText },
  { id: 'other', label: 'Other Documents', icon: FileSpreadsheet },
  { id: 'recent', label: 'Recently Uploaded', icon: Clock },
  { id: 'archived', label: 'Archived Files', icon: Archive },
];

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

export const AdminFilesPage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [stats, setStats] = useState<DocumentStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Active View & Navigation Filters
  const [activeView, setActiveView] = useState<FilterView>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'order' | 'date' | 'title' | 'size'>('order');
  const [visibilityFilter, setVisibilityFilter] = useState<string>('all');

  // Selected for Bulk Operations
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkActionType, setBulkActionType] = useState<string>('');

  // Modals & Panels
  const [detailsDoc, setDetailsDoc] = useState<DocumentItem | null>(null);
  const [pdfPreviewDoc, setPdfPreviewDoc] = useState<DocumentItem | null>(null);
  const [cropImageDoc, setCropImageDoc] = useState<DocumentItem | null>(null);
  const [replaceDoc, setReplaceDoc] = useState<DocumentItem | null>(null);

  // Dependency & Deletion State
  const [deleteConfirmationDoc, setDeleteConfirmationDoc] = useState<DocumentItem | null>(null);
  const [activeDependencies, setActiveDependencies] = useState<FileDependency[]>([]);
  const [isCheckingDeps, setIsCheckingDeps] = useState<boolean>(false);

  // Universal Drag & Drop Upload State
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadQueue, setUploadQueue] = useState<
    Array<{
      id: string;
      file: File;
      progress: number;
      status: 'pending' | 'uploading' | 'completed' | 'error';
      error?: string;
    }>
  >([]);
  const [uploadCategory, setUploadCategory] = useState<string>('General Documents');
  const [uploadTags, setUploadTags] = useState<string>('');

  const [tagInput, setTagInput] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);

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

  // Filter & Search Pipeline
  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      // 1. View Tab Filter
      switch (activeView) {
        case 'certificates':
          if (
            doc.category_name.toLowerCase() !== 'certificates' &&
            doc.related_section !== 'certifications' &&
            !doc.related_certification_id
          )
            return false;
          break;
        case 'academic':
          if (
            !doc.category_name.toLowerCase().includes('academic') &&
            doc.related_section !== 'education' &&
            !doc.related_education_id
          )
            return false;
          break;
        case 'resumes':
          if (
            !doc.category_name.toLowerCase().includes('resume') &&
            doc.related_section !== 'resume'
          )
            return false;
          break;
        case 'projects':
          if (
            !doc.category_name.toLowerCase().includes('project') &&
            doc.related_section !== 'projects' &&
            !doc.related_project_id
          )
            return false;
          break;
        case 'achievements':
          if (
            !doc.category_name.toLowerCase().includes('achievement') &&
            doc.related_section !== 'achievements' &&
            !doc.related_achievement_id
          )
            return false;
          break;
        case 'images':
          if (doc.file_type !== 'image') return false;
          break;
        case 'videos':
          if (doc.file_type !== 'video') return false;
          break;
        case 'pdfs':
          if (doc.file_type !== 'pdf') return false;
          break;
        case 'other':
          if (['pdf', 'image', 'video'].includes(doc.file_type)) return false;
          break;
        case 'recent':
          // Uploaded within last 30 days
          break;
        case 'archived':
          if (!doc.is_archived && doc.status !== 'archived') return false;
          break;
        case 'all':
        default:
          if (doc.is_archived) return false; // Hide archived in 'all' view
          break;
      }

      // 2. Visibility Filter
      if (visibilityFilter !== 'all') {
        if (doc.visibility !== visibilityFilter) return false;
      }

      // 3. Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = doc.title.toLowerCase().includes(query);
        const matchesDesc = doc.description?.toLowerCase().includes(query);
        const matchesName = doc.file_name?.toLowerCase().includes(query);
        const matchesTags = doc.tags?.some((t) => t.toLowerCase().includes(query));
        const matchesCat = doc.category_name?.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesName && !matchesTags && !matchesCat) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'order') return a.display_order - b.display_order;
      if (sortBy === 'date') return new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime();
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'size') return (b.file_size_bytes || 0) - (a.file_size_bytes || 0);
      return 0;
    });
  }, [documents, activeView, visibilityFilter, searchQuery, sortBy]);

  // Universal File Upload Processing
  const handleFilesChosen = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const newQueueItems = Array.from(fileList).map((file) => ({
      id: `queue-${Date.now()}-${Math.random()}`,
      file,
      progress: 0,
      status: 'pending' as const,
    }));

    setUploadQueue((prev) => [...prev, ...newQueueItems]);
    processUploadQueue(newQueueItems);
  };

  const processUploadQueue = async (
    items: Array<{ id: string; file: File; progress: number; status: string }>
  ) => {
    const isAcademic = uploadCategory.toLowerCase().includes('academic');

    for (const item of items) {
      setUploadQueue((prev) =>
        prev.map((q) => (q.id === item.id ? { ...q, status: 'uploading', progress: 30 } : q))
      );

      try {
        const reader = new FileReader();
        const fileData = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('File read failed'));
          reader.readAsDataURL(item.file);
        });

        setUploadQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, progress: 65 } : q))
        );

        const uploaded = await documentsService.uploadFile({
          fileName: item.file.name,
          fileData,
          mimeType: item.file.type || 'application/pdf',
          skipRecordCreation: true,
        });

        const cleanTitle = item.file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
        const tags = uploadTags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);

        const created = await documentsService.createDocument({
          title: cleanTitle,
          category_name: uploadCategory,
          file_url: uploaded.fileUrl,
          file_path: uploaded.filePath,
          file_name: uploaded.fileName,
          file_type: uploaded.fileType,
          file_extension: uploaded.fileExtension,
          file_size_bytes: uploaded.fileSizeBytes,
          mime_type: uploaded.mimeType,
          visibility: isAcademic ? 'private' : 'public',
          status: 'published',
          tags,
        });

        setDocuments((prev) => [created, ...prev]);
        setUploadQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, status: 'completed', progress: 100 } : q))
        );
      } catch (err: any) {
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.id === item.id ? { ...q, status: 'error', error: err.message || 'Upload failed' } : q
          )
        );
      }
    }

    setSuccessMessage('Files uploaded and registered in library.');
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Drag and Drop Listeners
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      handleFilesChosen(e.dataTransfer.files);
    }
  };

  // Document Dependency Inspection & Delete Safety
  const handleInitiateDelete = async (doc: DocumentItem) => {
    setDeleteConfirmationDoc(doc);
    setIsCheckingDeps(true);
    try {
      const depData = await documentsService.checkDependencies(doc.id);
      setActiveDependencies(depData.dependencies);
    } catch {
      setActiveDependencies([]);
    } finally {
      setIsCheckingDeps(false);
    }
  };

  const handleConfirmDelete = async (force = false) => {
    if (!deleteConfirmationDoc) return;
    try {
      await documentsService.deleteDocument(deleteConfirmationDoc.id, force);
      setDocuments((prev) => prev.filter((d) => d.id !== deleteConfirmationDoc.id));
      if (detailsDoc?.id === deleteConfirmationDoc.id) setDetailsDoc(null);
      setDeleteConfirmationDoc(null);
      setActiveDependencies([]);
      setSuccessMessage('Document permanently deleted.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete document');
    }
  };

  // File Replacement with Version Preservation
  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replaceDoc) return;

    try {
      setIsLoading(true);
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const fileData = reader.result as string;
          const uploaded = await documentsService.uploadFile({
            fileName: file.name,
            fileData,
            mimeType: file.type || 'application/pdf',
          });

          const updated = await documentsService.replaceFile(replaceDoc.id, {
            fileUrl: uploaded.fileUrl,
            filePath: uploaded.filePath,
            fileName: uploaded.fileName,
            fileType: uploaded.fileType,
            fileExtension: uploaded.fileExtension,
            fileSizeBytes: uploaded.fileSizeBytes,
            mimeType: uploaded.mimeType,
            note: `Updated with ${file.name}`,
          });

          setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
          if (detailsDoc?.id === updated.id) setDetailsDoc(updated);
          setReplaceDoc(null);
          setSuccessMessage('File replaced. Previous version archived in version history.');
          setTimeout(() => setSuccessMessage(null), 4000);
        } catch (err: any) {
          setError(err.message || 'File replacement failed');
        } finally {
          setIsLoading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setError(err.message || 'File read failed');
      setIsLoading(false);
    }
  };

  // Restore Older Version
  const handleRestoreVersion = async (docId: string, versionNumber: number) => {
    try {
      setIsLoading(true);
      const updated = await documentsService.restoreVersion(docId, versionNumber);
      setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      if (detailsDoc?.id === updated.id) setDetailsDoc(updated);
      setSuccessMessage(`Rolled back to version ${versionNumber}.`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to restore version');
    } finally {
      setIsLoading(false);
    }
  };

  // Bulk Operations
  const handleExecuteBulkAction = async () => {
    if (selectedIds.length === 0 || !bulkActionType) return;

    try {
      setIsLoading(true);
      const result = await documentsService.bulkAction({
        ids: selectedIds,
        action: bulkActionType as any,
      });

      setSuccessMessage(`Bulk ${bulkActionType} executed on ${result.affectedCount} file(s).`);
      setSelectedIds([]);
      setBulkActionType('');
      await loadData();
    } catch (err: any) {
      setError(err.message || 'Bulk operation failed');
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle selection
  const handleToggleSelectAll = () => {
    if (selectedIds.length === filteredDocuments.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredDocuments.map((d) => d.id));
    }
  };

  const handleToggleSelectDoc = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Render file icon
  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <ImageIcon size={20} className="text-emerald-600" />;
      case 'video':
        return <Film size={20} className="text-sky-600" />;
      case 'spreadsheet':
        return <FileSpreadsheet size={20} className="text-green-400" />;
      case 'presentation':
        return <Layers size={20} className="text-amber-600" />;
      default:
        return <FileText size={20} className="text-rose-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
              <Files size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
                <span>Files & Documents Hub</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 font-mono">
                  Modular v2.0
                </span>
              </h1>
              <p className="text-xs text-[#64748B] mt-0.5">
                Centralized storage, PDF viewer, image editor, certificate verification & academic credentials
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-[#F1F5F9] text-[#334155] text-xs font-medium rounded-xl border border-[#E2E8F0] transition"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition shadow-lg shadow-emerald-950/40"
          >
            <Upload size={14} />
            <span>Upload Files</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            multiple
            className="hidden"
            onChange={(e) => handleFilesChosen(e.target.files)}
          />
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center justify-between p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-rose-600 animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} />
            <span>{error}</span>
          </div>
          <button type="button" onClick={() => setError(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center justify-between p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-600 animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} />
            <span>{successMessage}</span>
          </div>
          <button type="button" onClick={() => setSuccessMessage(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Total Files</span>
              <Files size={14} className="text-emerald-600" />
            </div>
            <div className="text-lg font-bold text-[#0F172A] font-mono">{stats.total}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Published</span>
              <Globe size={14} className="text-emerald-600" />
            </div>
            <div className="text-lg font-bold text-emerald-600 font-mono">{stats.published}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Private Records</span>
              <Lock size={14} className="text-amber-600" />
            </div>
            <div className="text-lg font-bold text-amber-600 font-mono">{stats.privateCount}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Storage Used</span>
              <FolderOpen size={14} className="text-sky-600" />
            </div>
            <div className="text-lg font-bold text-[#0F172A] font-mono">
              {(stats.totalBytesUsed / (1024 * 1024)).toFixed(1)} MB
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Downloads</span>
              <Download size={14} className="text-blue-600" />
            </div>
            <div className="text-lg font-bold text-[#0F172A] font-mono">{stats.totalDownloads}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Archived</span>
              <Archive size={14} className="text-violet-600" />
            </div>
            <div className="text-lg font-bold text-[#64748B] font-mono">{stats.archived}</div>
          </div>
        </div>
      )}

      {/* Universal Drag & Drop Upload Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative p-5 rounded-2xl border-2 border-dashed transition-all ${
          isDragging
            ? 'bg-emerald-500/10 border-emerald-400 shadow-xl ring-2 ring-emerald-500/20'
            : 'bg-[#F8FAFC] border-[#E2E8F0] hover:border-[#CBD5E1]'
        }`}
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#E2E8F0] flex items-center justify-center text-emerald-600 shrink-0">
              <Upload size={22} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#0F172A]">
                Universal File & Document Ingestion
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Drag and drop PDF, PNG, JPG, WebP, MP4, DOCX, XLSX, WOFF, or TTF files here
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Category Selector */}
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value)}
              className="bg-white border border-[#E2E8F0] text-[#0F172A] text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
            >
              {DOCUMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Quick Tag Input */}
            <input
              type="text"
              placeholder="Tags (e.g. B.Tech, 2026, ML)"
              value={uploadTags}
              onChange={(e) => setUploadTags(e.target.value)}
              className="bg-white border border-[#E2E8F0] text-[#0F172A] text-xs rounded-xl px-3 py-2 w-44 focus:outline-none focus:border-emerald-500"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-xs font-semibold rounded-xl border border-[#CBD5E1] transition"
            >
              Browse Files
            </button>
          </div>
        </div>

        {/* Upload Queue Progress */}
        {uploadQueue.length > 0 && (
          <div className="mt-4 pt-4 border-t border-[#E2E8F0] space-y-2">
            <div className="flex items-center justify-between text-xs text-[#64748B] mb-1">
              <span>Active Upload Queue ({uploadQueue.length} items)</span>
              <button
                type="button"
                onClick={() => setUploadQueue([])}
                className="text-[11px] text-[#64748B] hover:text-[#334155]"
              >
                Clear completed
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {uploadQueue.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-white border border-[#E2E8F0] text-xs"
                >
                  <div className="min-w-0 mr-2">
                    <p className="text-[#334155] truncate font-medium">{item.file.name}</p>
                    <p className="text-[10px] text-[#64748B]">{Math.round(item.file.size / 1024)} KB</p>
                  </div>
                  <div>
                    {item.status === 'completed' ? (
                      <span className="text-[11px] text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 size={13} />
                        <span>Ready</span>
                      </span>
                    ) : item.status === 'error' ? (
                      <span className="text-[11px] text-rose-600 truncate max-w-[80px]" title={item.error}>
                        {item.error || 'Failed'}
                      </span>
                    ) : (
                      <div className="w-14 bg-[#F1F5F9] rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* View Navigation Tabs */}
      <div className="border-b border-[#E2E8F0]">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
          {VIEW_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-700'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
                }`}
              >
                <Icon size={14} className={isActive ? 'text-emerald-600' : 'text-[#64748B]'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter & Toolbar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]">
        <div className="relative flex-1 w-full sm:w-auto">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search by title, description, tags, or file name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          {/* Visibility Filter */}
          <select
            value={visibilityFilter}
            onChange={(e) => setVisibilityFilter(e.target.value)}
            className="bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#334155] px-2.5 py-1.5 focus:outline-none focus:border-emerald-500"
          >
            <option value="all">All Visibility</option>
            <option value="public">Public Only</option>
            <option value="private">Private Only</option>
          </select>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#334155] px-2.5 py-1.5 focus:outline-none focus:border-emerald-500"
          >
            <option value="order">Display Order</option>
            <option value="date">Upload Date</option>
            <option value="title">File Title</option>
            <option value="size">File Size</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-white rounded-lg border border-[#E2E8F0] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-[#F1F5F9] text-emerald-600' : 'text-[#64748B] hover:text-[#0F172A]'}`}
              title="Grid View"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded ${viewMode === 'table' ? 'bg-[#F1F5F9] text-emerald-600' : 'text-[#64748B] hover:text-[#0F172A]'}`}
              title="Table View"
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Action Bar (Visible when items selected) */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between p-3 bg-white border border-emerald-500/30 rounded-xl text-xs text-[#334155] animate-fadeIn">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-emerald-600">
              {selectedIds.length} item(s) selected
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-[#64748B] hover:text-[#334155] text-[11px]"
            >
              Deselect All
            </button>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={bulkActionType}
              onChange={(e) => setBulkActionType(e.target.value)}
              className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-xs text-[#0F172A] px-3 py-1.5"
            >
              <option value="">Choose Bulk Action...</option>
              <option value="archive">Archive Files</option>
              <option value="unarchive">Unarchive / Restore</option>
              <option value="visibility">Toggle Public Visibility</option>
              <option value="delete">Delete Selected</option>
            </select>

            <button
              type="button"
              onClick={handleExecuteBulkAction}
              disabled={!bulkActionType}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-medium rounded-lg transition"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {/* Dedicated View Banner for Academic Documents */}
      {activeView === 'academic' && (
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/25 rounded-xl flex items-center justify-between text-xs text-amber-700">
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={18} className="shrink-0 text-amber-600" />
            <span>
              <strong>Academic Privacy Guard:</strong> Marksheets, degree certificates, and transcripts are private by default. They are never exposed to anonymous public visitors or unauthenticated search crawlers.
            </span>
          </div>
        </div>
      )}

      {/* Files Display: Grid or Table View */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-64 text-[#64748B] gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs">Loading files and document registry...</p>
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] text-center">
          <Files size={40} className="text-[#94A3B8] mb-3" />
          <h3 className="text-sm font-semibold text-[#334155]">No matching files found</h3>
          <p className="text-xs text-[#64748B] mt-1 max-w-sm">
            No documents matched your search or current view filter. Upload a new file or select a different category.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredDocuments.map((doc) => {
            const isSelected = selectedIds.includes(doc.id);
            return (
              <div
                key={doc.id}
                className={`group relative flex flex-col bg-[#F8FAFC] border rounded-2xl overflow-hidden transition-all duration-200 ${
                  isSelected
                    ? 'border-emerald-500 shadow-lg ring-1 ring-emerald-500/30'
                    : 'border-[#E2E8F0] hover:border-[#CBD5E1] hover:shadow-xl'
                }`}
              >
                {/* Checkbox Selector */}
                <div className="absolute top-3 left-3 z-10">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => handleToggleSelectDoc(doc.id)}
                    className="w-4 h-4 rounded accent-emerald-500 bg-white border-[#CBD5E1] cursor-pointer"
                  />
                </div>

                {/* Top Media Preview Area */}
                <div
                  onClick={() => setDetailsDoc(doc)}
                  className="relative h-40 bg-white flex items-center justify-center overflow-hidden cursor-pointer group-hover:bg-white transition"
                >
                  {doc.file_type === 'image' ? (
                    <img
                      src={doc.file_url}
                      alt={doc.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-4 text-center">
                      <div className="w-12 h-12 rounded-2xl bg-[#F1F5F9] border border-[#CBD5E1] flex items-center justify-center mb-2 shadow-inner">
                        {getFileIcon(doc.file_type)}
                      </div>
                      <span className="text-[11px] font-mono uppercase text-[#64748B]">
                        {doc.file_extension}
                      </span>
                    </div>
                  )}

                  {/* Status Badges Overlay */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {doc.visibility === 'private' ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/20 border border-amber-500/40 text-amber-700 flex items-center gap-1">
                        <Lock size={10} />
                        <span>Private</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 flex items-center gap-1">
                        <Globe size={10} />
                        <span>Public</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Content Card Body */}
                <div className="flex-1 p-4 flex flex-col justify-between">
                  <div>
                    <h4
                      onClick={() => setDetailsDoc(doc)}
                      className="text-xs font-semibold text-[#0F172A] truncate hover:text-emerald-700 cursor-pointer"
                      title={doc.title}
                    >
                      {doc.title}
                    </h4>
                    <p className="text-[11px] text-[#64748B] truncate mt-0.5 font-mono">{doc.file_name}</p>

                    <div className="flex items-center gap-2 mt-2 text-[10px] text-[#64748B]">
                      <span className="px-1.5 py-0.5 rounded bg-white border border-[#E2E8F0]">
                        {doc.category_name}
                      </span>
                      <span>{Math.round(doc.file_size_bytes / 1024)} KB</span>
                    </div>

                    {/* Versions indicator if multiple versions exist */}
                    {doc.file_versions && doc.file_versions.length > 0 && (
                      <div className="mt-2 text-[10px] text-[#64748B] flex items-center gap-1">
                        <History size={11} className="text-emerald-600" />
                        <span>{doc.file_versions.length + 1} versions tracked</span>
                      </div>
                    )}
                  </div>

                  {/* Card Action Controls */}
                  <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#E2E8F0] text-[#64748B]">
                    <div className="flex items-center gap-1">
                      {/* PDF Preview */}
                      {doc.file_type === 'pdf' && (
                        <button
                          type="button"
                          onClick={() => setPdfPreviewDoc(doc)}
                          className="p-1.5 hover:text-emerald-600 hover:bg-[#F1F5F9] rounded-lg transition"
                          title="Open PDF Previewer"
                        >
                          <Eye size={14} />
                        </button>
                      )}

                      {/* Image Crop */}
                      {doc.file_type === 'image' && (
                        <button
                          type="button"
                          onClick={() => setCropImageDoc(doc)}
                          className="p-1.5 hover:text-emerald-600 hover:bg-[#F1F5F9] rounded-lg transition"
                          title="Crop & Edit Image"
                        >
                          <Crop size={14} />
                        </button>
                      )}

                      {/* Download */}
                      <a
                        href={documentsService.getDownloadUrl(doc.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 hover:text-blue-600 hover:bg-[#F1F5F9] rounded-lg transition"
                        title="Download File"
                      >
                        <Download size={14} />
                      </a>

                      {/* Replace File */}
                      <button
                        type="button"
                        onClick={() => {
                          setReplaceDoc(doc);
                          replaceFileInputRef.current?.click();
                        }}
                        className="p-1.5 hover:text-amber-600 hover:bg-[#F1F5F9] rounded-lg transition"
                        title="Replace File Version"
                      >
                        <RotateCcw size={14} />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Details / Edit Metadata */}
                      <button
                        type="button"
                        onClick={() => setDetailsDoc(doc)}
                        className="p-1.5 hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition"
                        title="Metadata Details"
                      >
                        <Edit2 size={14} />
                      </button>

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() => handleInitiateDelete(doc)}
                        className="p-1.5 hover:text-rose-600 hover:bg-[#F1F5F9] rounded-lg transition"
                        title="Delete File"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white text-[#64748B] font-semibold border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-3 w-10">
                    <input
                      type="checkbox"
                      checked={
                        selectedIds.length > 0 && selectedIds.length === filteredDocuments.length
                      }
                      onChange={handleToggleSelectAll}
                      className="accent-emerald-500 rounded"
                    />
                  </th>
                  <th className="p-3">File Title</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Format / Size</th>
                  <th className="p-3">Visibility</th>
                  <th className="p-3">Uploaded</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredDocuments.map((doc) => {
                  const isSelected = selectedIds.includes(doc.id);
                  return (
                    <tr
                      key={doc.id}
                      className={`hover:bg-white transition ${
                        isSelected ? 'bg-emerald-500/5' : ''
                      }`}
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectDoc(doc.id)}
                          className="accent-emerald-500 rounded"
                        />
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center shrink-0">
                            {getFileIcon(doc.file_type)}
                          </div>
                          <div className="min-w-0">
                            <span
                              onClick={() => setDetailsDoc(doc)}
                              className="font-medium text-[#0F172A] hover:text-emerald-700 cursor-pointer truncate block max-w-xs"
                            >
                              {doc.title}
                            </span>
                            <span className="text-[11px] text-[#64748B] font-mono truncate block max-w-xs">
                              {doc.file_name}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[#334155]">
                          {doc.category_name}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="uppercase font-mono text-[#64748B]">{doc.file_extension}</span>
                        <span className="text-[#94A3B8] mx-1">•</span>
                        <span className="text-[#64748B]">{Math.round(doc.file_size_bytes / 1024)} KB</span>
                      </td>
                      <td className="p-3">
                        {doc.visibility === 'private' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-600">
                            <Lock size={12} />
                            <span>Private</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600">
                            <Globe size={12} />
                            <span>Public</span>
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-[#64748B]">
                        {new Date(doc.uploaded_at).toLocaleDateString()}
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {doc.file_type === 'pdf' && (
                            <button
                              type="button"
                              onClick={() => setPdfPreviewDoc(doc)}
                              className="p-1 text-[#64748B] hover:text-emerald-600 rounded"
                              title="PDF Viewer"
                            >
                              <Eye size={15} />
                            </button>
                          )}
                          {doc.file_type === 'image' && (
                            <button
                              type="button"
                              onClick={() => setCropImageDoc(doc)}
                              className="p-1 text-[#64748B] hover:text-emerald-600 rounded"
                              title="Crop Image"
                            >
                              <Crop size={15} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDetailsDoc(doc)}
                            className="p-1 text-[#64748B] hover:text-[#0F172A] rounded"
                            title="Edit Details"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleInitiateDelete(doc)}
                            className="p-1 text-[#64748B] hover:text-rose-600 rounded"
                            title="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Hidden File Input for File Replacement */}
      <input
        type="file"
        ref={replaceFileInputRef}
        className="hidden"
        onChange={handleReplaceFile}
      />

      {/* Details & Metadata Slide-over Panel */}
      {detailsDoc && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-[#F8FAFC] border-l border-[#E2E8F0] h-full flex flex-col shadow-2xl overflow-hidden">
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-4 bg-white border-b border-[#E2E8F0] shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
                  <Edit2 size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A]">File Metadata & Linked Records</h3>
                  <p className="text-xs text-[#64748B]">In-place editing without re-uploading asset</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailsDoc(null)}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4 text-xs">
              {/* Asset Snapshot Header */}
              <div className="p-3 bg-white rounded-xl border border-[#E2E8F0] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-emerald-600 font-semibold uppercase">
                    {detailsDoc.file_extension} FILE
                  </span>
                  <span className="text-[#64748B]">{Math.round(detailsDoc.file_size_bytes / 1024)} KB</span>
                </div>
                <p className="text-[#334155] font-mono text-[11px] break-all">{detailsDoc.file_name}</p>
                <div className="flex items-center gap-2 pt-1 text-[#64748B] text-[10px]">
                  <span>Uploaded: {new Date(detailsDoc.uploaded_at).toLocaleString()}</span>
                </div>
              </div>

              {/* Title & Description Form */}
              <div>
                <label className="text-[#64748B] block mb-1 font-medium">Display Title</label>
                <input
                  type="text"
                  value={detailsDoc.title}
                  onChange={(e) => setDetailsDoc({ ...detailsDoc, title: e.target.value })}
                  className="w-full bg-white border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#0F172A] focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-[#64748B] block mb-1 font-medium">Description</label>
                <textarea
                  rows={3}
                  value={detailsDoc.description || ''}
                  onChange={(e) => setDetailsDoc({ ...detailsDoc, description: e.target.value })}
                  className="w-full bg-white border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#0F172A] focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Category & Section Association */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[#64748B] block mb-1 font-medium">Category</label>
                  <select
                    value={detailsDoc.category_name}
                    onChange={(e) => setDetailsDoc({ ...detailsDoc, category_name: e.target.value })}
                    className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-2 text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  >
                    {DOCUMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[#64748B] block mb-1 font-medium">Connected Section</label>
                  <select
                    value={detailsDoc.related_section || ''}
                    onChange={(e) => setDetailsDoc({ ...detailsDoc, related_section: e.target.value })}
                    className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-2 text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  >
                    {PORTFOLIO_SECTIONS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Visibility and Archival */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[#64748B] block mb-1 font-medium">Visibility Level</label>
                  <select
                    value={detailsDoc.visibility}
                    onChange={(e) => setDetailsDoc({ ...detailsDoc, visibility: e.target.value as any })}
                    className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-2 text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  >
                    <option value="public">Public (Website-Visible)</option>
                    <option value="private">Private (Admin Only)</option>
                    <option value="restricted">Restricted Access</option>
                  </select>
                </div>

                <div>
                  <label className="text-[#64748B] block mb-1 font-medium">Publication Status</label>
                  <select
                    value={detailsDoc.status}
                    onChange={(e) => setDetailsDoc({ ...detailsDoc, status: e.target.value as any })}
                    className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-2 text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>

              {/* Tags Management */}
              <div>
                <label className="text-[#64748B] block mb-1 font-medium">Tags</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {detailsDoc.tags?.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[#334155] text-[11px] flex items-center gap-1"
                    >
                      <Tag size={10} className="text-emerald-600" />
                      <span>{t}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDetailsDoc({
                            ...detailsDoc,
                            tags: detailsDoc.tags.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-[#64748B] hover:text-rose-600"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add a new tag..."
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && tagInput.trim()) {
                        e.preventDefault();
                        if (!detailsDoc.tags?.includes(tagInput.trim())) {
                          setDetailsDoc({
                            ...detailsDoc,
                            tags: [...(detailsDoc.tags || []), tagInput.trim()],
                          });
                        }
                        setTagInput('');
                      }
                    }}
                    className="flex-1 bg-white border border-[#E2E8F0] rounded-lg px-3 py-1.5 text-[#0F172A] focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (tagInput.trim()) {
                        setDetailsDoc({
                          ...detailsDoc,
                          tags: [...(detailsDoc.tags || []), tagInput.trim()],
                        });
                        setTagInput('');
                      }
                    }}
                    className="px-3 py-1.5 bg-[#F1F5F9] text-[#0F172A] rounded-lg hover:bg-[#E2E8F0]"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Historical Version Snapshots & Rollback */}
              <div className="pt-3 border-t border-[#E2E8F0]">
                <h4 className="text-[#334155] font-semibold mb-2 flex items-center gap-1.5">
                  <History size={14} className="text-emerald-600" />
                  <span>Version Snapshots ({detailsDoc.file_versions?.length || 0})</span>
                </h4>
                {detailsDoc.file_versions && detailsDoc.file_versions.length > 0 ? (
                  <div className="space-y-2">
                    {detailsDoc.file_versions.map((ver) => (
                      <div
                        key={ver.version}
                        className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-emerald-600">v{ver.version}</span>
                            <span className="text-[#64748B] truncate max-w-[180px] font-mono">{ver.file_name}</span>
                          </div>
                          <p className="text-[10px] text-[#64748B] mt-0.5">
                            {new Date(ver.replaced_at).toLocaleString()} • {ver.note || 'Snapshot'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRestoreVersion(detailsDoc.id, ver.version)}
                          className="px-2.5 py-1 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-[11px] rounded-lg transition border border-[#CBD5E1]"
                        >
                          Restore
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[#64748B] text-[11px]">No previous versions archived for this file.</p>
                )}
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 bg-white border-t border-[#E2E8F0] shrink-0 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setDetailsDoc(null)}
                className="px-4 py-2 text-[#64748B] hover:text-[#0F172A] rounded-xl transition"
              >
                Close
              </button>

              <button
                type="button"
                onClick={async () => {
                  try {
                    const updated = await documentsService.updateDocument(detailsDoc.id, detailsDoc);
                    setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
                    setDetailsDoc(null);
                    setSuccessMessage('Metadata saved successfully.');
                    setTimeout(() => setSuccessMessage(null), 3000);
                  } catch (err: any) {
                    setError(err.message || 'Save failed');
                  }
                }}
                className="flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl transition shadow-md"
              >
                <Save size={15} />
                <span>Save Metadata</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dependency Warning & Deletion Confirmation Modal */}
      {deleteConfirmationDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-5 shadow-2xl">
            <div className="flex items-center gap-3 mb-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Confirm File Deletion</h3>
                <p className="text-xs text-[#64748B]">Dependency verification check</p>
              </div>
            </div>

            {isCheckingDeps ? (
              <div className="py-4 text-center text-xs text-[#64748B]">
                Checking portfolio references and relations...
              </div>
            ) : activeDependencies.length > 0 ? (
              <div className="space-y-3">
                <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-700">
                  <p className="font-semibold mb-1">Referenced by Active Portfolio Records:</p>
                  <p className="text-[11px] text-amber-600/90 mb-2">
                    Deleting this file will break active asset links on published website pages:
                  </p>
                  <ul className="space-y-1 list-disc list-inside text-[11px]">
                    {activeDependencies.map((dep, idx) => (
                      <li key={idx} className="font-mono truncate">
                        {dep.type}: {dep.title}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-xs text-[#64748B]">
                  Consider archiving the file or reassigning portfolio record media before permanent deletion.
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#64748B] my-3">
                Are you sure you want to permanently delete{' '}
                <strong className="text-[#0F172A]">{deleteConfirmationDoc.title}</strong>? This action
                cannot be undone.
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmationDoc(null);
                  setActiveDependencies([]);
                }}
                className="px-4 py-2 bg-white hover:bg-[#F1F5F9] text-[#334155] text-xs rounded-xl border border-[#E2E8F0] transition"
              >
                Cancel
              </button>

              {activeDependencies.length > 0 ? (
                <button
                  type="button"
                  onClick={() => handleConfirmDelete(true)}
                  className="px-4 py-2 bg-red-600/80 hover:bg-red-600 text-white text-xs font-semibold rounded-xl transition"
                >
                  Force Delete Anyway
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleConfirmDelete(false)}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-xl transition"
                >
                  Confirm Delete
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {pdfPreviewDoc && (
        <PdfViewerModal
          isOpen={Boolean(pdfPreviewDoc)}
          onClose={() => setPdfPreviewDoc(null)}
          documentId={pdfPreviewDoc.id}
          title={pdfPreviewDoc.title}
          fileUrl={pdfPreviewDoc.file_url}
          isPrivate={pdfPreviewDoc.visibility === 'private'}
        />
      )}

      {/* Image Crop & Editor Modal */}
      {cropImageDoc && (
        <ImageEditorModal
          isOpen={Boolean(cropImageDoc)}
          onClose={() => setCropImageDoc(null)}
          document={cropImageDoc}
          onSuccess={(updated) => {
            setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
            setSuccessMessage('Image cropped and active version updated.');
            setTimeout(() => setSuccessMessage(null), 3000);
          }}
        />
      )}
    </div>
  );
};

export default AdminFilesPage;

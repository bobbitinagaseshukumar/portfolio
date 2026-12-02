import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Image as ImageIcon,
  FileText,
  Film,
  Files,
  Upload,
  Crop,
  History,
  HardDrive,
  Search,
  LayoutGrid,
  List,
  Copy,
  Check,
  Trash2,
  Eye,
  Download,
  RefreshCw,
  FolderPlus,
  AlertCircle,
  CheckCircle2,
  X,
  Send,
} from 'lucide-react';
import {
  mediaCenterService,
  type MediaAssetItem,
  type MediaCategoryItem,
  type MediaDashboardStats,
  type MediaUploadLogItem,
} from '../../services/mediaCenterService';
import { documentsService, type DocumentItem } from '../../services/documentsService';
import { websiteEditorService } from '../../services/websiteEditorService';
import {
  InteractiveCropModal,
  suggestPresetForSection,
  type CropResult,
} from '../components/InteractiveCropModal';
import { PdfViewerModal } from '../components/PdfViewerModal';

export type MediaCenterTab =
  | 'dashboard'
  | 'images'
  | 'upload'
  | 'crop'
  | 'documents'
  | 'videos'
  | 'history'
  | 'storage';

const DOCUMENT_CATEGORIES = [
  'All',
  'Resume',
  'Certificates',
  'Academic Documents',
  'Project Documentation',
  'Achievement Documents',
  'Other Documents',
];

const WEBSITE_SECTION_TARGETS = [
  { key: 'hero', label: 'Hero Showcase Section' },
  { key: 'about', label: 'About Perspective Image' },
  { key: 'projects', label: 'Projects Showcase' },
  { key: 'certifications', label: 'Verified Credentials' },
  { key: 'achievements', label: 'Honors & Achievements' },
];

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AdminMediaCenterPage: React.FC<{ initialTab?: MediaCenterTab }> = ({
  initialTab = 'dashboard',
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<MediaCenterTab>(initialTab);
  const [dashboard, setDashboard] = useState<MediaDashboardStats | null>(null);
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [totalAssets, setTotalAssets] = useState<number>(0);
  const [categories, setCategories] = useState<MediaCategoryItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [uploadHistory, setUploadHistory] = useState<MediaUploadLogItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Filters, View & Pagination
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name' | 'size'>('newest');
  const [page, setPage] = useState<number>(1);
  const [docCategory, setDocCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Category creation modal
  const [newCategoryName, setNewCategoryName] = useState<string>('');
  const [isAddingCategory, setIsAddingCategory] = useState<boolean>(false);

  // Mandatory Crop Studio state
  const [pendingUpload, setPendingUpload] = useState<{
    fileName: string;
    fileData: string;
    mimeType: string;
    category: string;
    originalAssetId?: string | null;
  } | null>(null);
  const [uploadTargetCategory, setUploadTargetCategory] = useState<string>('Hero Images');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Preview, Replace, Assign, & PDF modals
  const [previewAsset, setPreviewAsset] = useState<MediaAssetItem | null>(null);
  const [assignModalAsset, setAssignModalAsset] = useState<MediaAssetItem | null>(null);
  const [assignSectionKey, setAssignSectionKey] = useState<string>('hero');
  const [isAssigning, setIsAssigning] = useState<boolean>(false);

  const [pdfPreviewDoc, setPdfPreviewDoc] = useState<DocumentItem | null>(null);
  const [docUploadCategory, setDocUploadCategory] = useState<string>('Resume');
  const [docTitleInput, setDocTitleInput] = useState<string>('');
  const [versionHistoryDoc, setVersionHistoryDoc] = useState<DocumentItem | null>(null);
  const [renameDocTarget, setRenameDocTarget] = useState<{ id: string; title: string } | null>(null);
  const [replaceDocTargetId, setReplaceDocTargetId] = useState<string | null>(null);

  const imageFileInputRef = useRef<HTMLInputElement | null>(null);
  const docFileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceDocInputRef = useRef<HTMLInputElement | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const showNotice = (type: 'success' | 'error', text: string) => {
    setStatusBanner({ type, text });
    window.setTimeout(() => setStatusBanner(null), 5000);
  };

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [dashRes, catRes, docsRes, histRes] = await Promise.allSettled([
        mediaCenterService.getDashboard(),
        mediaCenterService.listCategories(),
        documentsService.getAllDocumentsAdmin(),
        mediaCenterService.listUploadHistory(),
      ]);

      if (dashRes.status === 'fulfilled') setDashboard(dashRes.value);
      if (catRes.status === 'fulfilled') setCategories(catRes.value);
      if (docsRes.status === 'fulfilled') setDocuments(docsRes.value.documents || []);
      if (histRes.status === 'fulfilled') setUploadHistory(histRes.value || []);

      const fileTypeFilter = activeTab === 'videos' ? 'video' : activeTab === 'images' || activeTab === 'crop' ? 'image' : 'all';
      const assetsRes = await mediaCenterService.listAssets({
        fileType: fileTypeFilter,
        category: selectedCategory,
        search: searchQuery,
        sort: sortBy,
        page,
        limit: 12,
      });
      setAssets(assetsRes.items || []);
      setTotalAssets(assetsRes.total || 0);
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to load media center data.');
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, page, searchQuery, selectedCategory, sortBy]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Tab switch helper syncing route URL
  const switchTab = (tab: MediaCenterTab) => {
    setActiveTab(tab);
    setPage(1);
    const routeMap: Record<MediaCenterTab, string> = {
      dashboard: '/admin/media/dashboard',
      images: '/admin/media/images',
      upload: '/admin/media/upload',
      crop: '/admin/media/crop',
      documents: '/admin/media/documents',
      videos: '/admin/media/videos',
      history: '/admin/media/history',
      storage: '/admin/media/storage',
    };
    navigate(routeMap[tab]);
  };

  // Validate and open mandatory Crop Editor for selected image file
  const handleSelectImageForCrop = (file: File, targetCategory = uploadTargetCategory) => {
    const allowedMimes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
    if (!allowedMimes.includes(file.type.toLowerCase()) && !file.name.match(/\.(png|jpe?g|webp|gif)$/i)) {
      showNotice('error', 'Unsupported image format. Choose PNG, JPEG, WebP, or GIF.');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      showNotice('error', 'Image exceeds 20MB upload limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPendingUpload({
        fileName: file.name,
        fileData: reader.result as string,
        mimeType: file.type || 'image/png',
        category: targetCategory,
        originalAssetId: null,
      });
    };
    reader.readAsDataURL(file);
  };

  // Re-open Crop Studio from original asset if available (never degrades quality!)
  const handleReEditImage = (asset: MediaAssetItem) => {
    const origSourceUrl = websiteEditorService.resolveMediaUrl(
      asset.originalAssetId ? `/api/v1/media/${asset.originalAssetId}/file` : asset.publicUrl
    );
    setPendingUpload({
      fileName: asset.originalFileName || asset.fileName,
      fileData: origSourceUrl,
      mimeType: asset.mimeType,
      category: asset.category,
      originalAssetId: asset.originalAssetId || asset.id,
    });
  };

  const handleSaveCroppedImage = async (result: CropResult) => {
    if (!pendingUpload) return;
    setUploadProgress(40);
    try {
      const base = pendingUpload.fileName.replace(/\.[^/.]+$/, '');
      const saved = await mediaCenterService.uploadCroppedImage({
        fileName: `${base}.${result.format}`,
        originalFileName: pendingUpload.fileName,
        originalFileData: pendingUpload.fileData.startsWith('data:') ? pendingUpload.fileData : undefined,
        originalMimeType: pendingUpload.mimeType,
        croppedDataUrl: result.dataUrl,
        mimeType: result.mimeType,
        width: result.width,
        height: result.height,
        category: pendingUpload.category,
        altText: base,
        originalAssetId: pendingUpload.originalAssetId || undefined,
        cropMetadata: result.cropMetadata,
      });

      setUploadProgress(100);
      setPendingUpload(null);
      showNotice(
        'success',
        `Saved cropped ${saved.asset.width}×${saved.asset.height} (${result.format.toUpperCase()}) to Neon Object Store while preserving original.`
      );
      await loadAll();
      if (activeTab === 'upload') switchTab('images');
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to save cropped image.');
    } finally {
      window.setTimeout(() => setUploadProgress(null), 600);
    }
  };

  // Document & PDF upload handler (NO image crop modal!)
  const handleUploadDocument = async (file: File) => {
    if (file.size > 35 * 1024 * 1024) {
      showNotice('error', 'Document exceeds 35MB maximum limit.');
      return;
    }
    if (!file.name.match(/\.(pdf|doc|docx|txt|xls|xlsx|ppt|pptx)$/i)) {
      showNotice('error', 'Unsupported document format. Use PDF, DOC, DOCX, TXT, XLS, or PPT.');
      return;
    }
    setUploadProgress(30);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        setUploadProgress(65);
        const uploaded = await documentsService.uploadFile({
          fileName: file.name,
          fileData: reader.result as string,
          mimeType: file.type || 'application/pdf',
          category: docUploadCategory,
          skipRecordCreation: true,
        });
        await documentsService.createDocument({
          title: docTitleInput.trim() || file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' '),
          category_name: docUploadCategory,
          file_url: uploaded.fileUrl,
          file_name: uploaded.fileName,
          file_type: uploaded.fileType,
          file_extension: uploaded.fileExtension,
          file_size_bytes: uploaded.fileSizeBytes,
          mime_type: uploaded.mimeType,
          status: 'published',
          visibility: docUploadCategory === 'Academic Documents' ? 'private' : 'public',
        });
        setUploadProgress(100);
        setDocTitleInput('');
        showNotice('success', `Uploaded "${uploaded.fileName}" cleanly to Neon Object Store.`);
        await loadAll();
      } catch (err: any) {
        showNotice('error', err?.message || 'Document upload failed.');
      } finally {
        window.setTimeout(() => setUploadProgress(null), 500);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReplaceDocumentFile = async (docId: string, file: File) => {
    setUploadProgress(40);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const uploaded = await documentsService.uploadFile({
          fileName: file.name,
          fileData: reader.result as string,
          mimeType: file.type || 'application/pdf',
          skipRecordCreation: true,
        });
        await documentsService.replaceFile(docId, {
          fileUrl: uploaded.fileUrl,
          filePath: uploaded.filePath,
          fileName: uploaded.fileName,
          fileType: uploaded.fileType,
          fileExtension: uploaded.fileExtension,
          fileSizeBytes: uploaded.fileSizeBytes,
          mimeType: uploaded.mimeType,
          note: `Replaced with ${uploaded.fileName}`,
        });
        setUploadProgress(100);
        setReplaceDocTargetId(null);
        showNotice('success', 'Document replaced and previous version archived cleanly.');
        await loadAll();
      } catch (err: any) {
        showNotice('error', err?.message || 'Replacement failed.');
      } finally {
        window.setTimeout(() => setUploadProgress(null), 400);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadVideo = async (file: File) => {
    if (!file.type.startsWith('video/') && !file.name.match(/\.(mp4|webm|mov)$/i)) {
      showNotice('error', 'Select MP4, WebM, or MOV video file.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      showNotice('error', 'Video exceeds 25MB limit.');
      return;
    }
    setUploadProgress(35);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await mediaCenterService.uploadAsset({
          fileName: file.name,
          fileData: reader.result as string,
          mimeType: file.type || 'video/mp4',
          category: 'Videos',
        });
        setUploadProgress(100);
        showNotice('success', `Video "${file.name}" saved to Video Library.`);
        await loadAll();
      } catch (err: any) {
        showNotice('error', err?.message || 'Video upload failed.');
      } finally {
        window.setTimeout(() => setUploadProgress(null), 500);
      }
    };
    reader.readAsDataURL(file);
  };

  // Assign image directly to a website section Draft (never publishes prematurely)
  const handleAssignToSection = async () => {
    if (!assignModalAsset) return;
    setIsAssigning(true);
    try {
      await websiteEditorService.saveDraft({
        slug: 'home',
        sections: [
          {
            sectionKey: assignSectionKey,
            content: {
              mediaUrl: assignModalAsset.publicUrl,
              mediaAssetId: assignModalAsset.id,
            },
          },
        ],
        changeSummary: `Assigned ${assignModalAsset.fileName} to ${assignSectionKey} draft`,
      });
      await mediaCenterService.updateAsset(assignModalAsset.id, { sectionContext: assignSectionKey });
      setAssignModalAsset(null);
      showNotice(
        'success',
        `Assigned "${assignModalAsset.fileName}" to "${assignSectionKey}" Draft. Publish inside Visual Website Editor when ready.`
      );
      await loadAll();
    } catch (err: any) {
      showNotice('error', err?.message || 'Failed to assign image to website section.');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleCopyUrl = (id: string, url: string) => {
    const abs = url.startsWith('http') ? url : `${window.location.origin}${url}`;
    navigator.clipboard.writeText(abs);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredDocuments = useMemo(() => {
    return documents.filter((d) => {
      if (docCategory !== 'All') {
        const cat = (d.category_name || '').toLowerCase();
        const target = docCategory.toLowerCase();
        if (target === 'resume' && !cat.includes('resume')) return false;
        else if (target !== 'resume' && !cat.includes(target.split(' ')[0])) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          (d.title || '').toLowerCase().includes(q) ||
          (d.file_name || '').toLowerCase().includes(q) ||
          (d.category_name || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [documents, docCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(totalAssets / 12));

  return (
    <div className="space-y-6 text-left">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-2xs">
        <div>
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-indigo-600 block mb-1">
            MEDIA &amp; PERSISTENT ASSETS
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            Media Management Center
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
            Dedicated workspace for images (with mandatory crop studio), PDFs/documents, videos, and Neon storage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => switchTab('upload')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#315EFB] hover:bg-[#2249D4] text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <Upload size={14} />
            <span>Upload Image</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab('documents')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:border-indigo-400 text-[#0F172A] text-xs font-bold cursor-pointer"
          >
            <FileText size={14} className="text-indigo-600" />
            <span>Upload PDF</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab('videos')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#CBD5E1] hover:border-indigo-400 text-[#0F172A] text-xs font-bold cursor-pointer"
          >
            <Film size={14} className="text-cyan-600" />
            <span>Upload Video</span>
          </button>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-white border border-[#E2E8F0] rounded-2xl shadow-2xs">
        {[
          { id: 'dashboard' as MediaCenterTab, label: 'Media Dashboard', icon: Files },
          { id: 'images' as MediaCenterTab, label: 'Image Library', icon: ImageIcon },
          { id: 'upload' as MediaCenterTab, label: 'Upload Images', icon: Upload },
          { id: 'crop' as MediaCenterTab, label: 'Image Crop & Editor', icon: Crop },
          { id: 'documents' as MediaCenterTab, label: 'PDF & Documents', icon: FileText },
          { id: 'videos' as MediaCenterTab, label: 'Video Library', icon: Film },
          { id: 'history' as MediaCenterTab, label: 'Upload History', icon: History },
          { id: 'storage' as MediaCenterTab, label: 'Storage Management', icon: HardDrive },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-[#0F172A] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Status Notice */}
      {statusBanner && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs font-semibold ${
            statusBanner.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {statusBanner.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{statusBanner.text}</span>
          </div>
          <button type="button" onClick={() => setStatusBanner(null)}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* Upload Progress Strip */}
      {uploadProgress !== null && (
        <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-indigo-800">
            <span>Uploading binary to Neon Object Store...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="h-2 bg-white rounded-full overflow-hidden border border-indigo-100">
            <div className="h-full bg-[#315EFB] transition-all duration-300" style={{ width: `${uploadProgress}%` }} />
          </div>
        </div>
      )}

      {/* 1. MEDIA DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Total Images', value: dashboard?.counts.images ?? 0, color: 'text-indigo-600 bg-indigo-50 border-indigo-200', icon: ImageIcon },
              { label: 'Total PDFs', value: dashboard?.counts.pdfs ?? 0, color: 'text-rose-600 bg-rose-50 border-rose-200', icon: FileText },
              { label: 'Total Videos', value: dashboard?.counts.videos ?? 0, color: 'text-cyan-600 bg-cyan-50 border-cyan-200', icon: Film },
              { label: 'Documents', value: dashboard?.counts.documents ?? 0, color: 'text-amber-600 bg-amber-50 border-amber-200', icon: Files },
              { label: 'Storage Used', value: formatBytes(dashboard?.counts.totalBytes ?? 0), color: 'text-emerald-600 bg-emerald-50 border-emerald-200', icon: HardDrive },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs space-y-2">
                  <div className={`w-8 h-8 rounded-xl border flex items-center justify-center ${stat.color}`}>
                    <Icon size={16} />
                  </div>
                  <div className="text-2xl font-extrabold text-[#0F172A]">{stat.value}</div>
                  <div className="text-xs font-medium text-[#64748B]">{stat.label}</div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recently Uploaded Files */}
            <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-[#E2E8F0] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#0F172A]">Recently Uploaded Files</h2>
                <button
                  type="button"
                  onClick={() => switchTab('images')}
                  className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  Open Media Library →
                </button>
              </div>
              {dashboard?.recentUploads && dashboard.recentUploads.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {dashboard.recentUploads.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                    >
                      <div className="w-12 h-12 rounded-lg bg-white border border-[#E2E8F0] overflow-hidden flex items-center justify-center shrink-0">
                        {item.fileType === 'image' ? (
                          <img src={websiteEditorService.resolveMediaUrl(item.publicUrl)} alt={item.fileName} className="w-full h-full object-cover" />
                        ) : (
                          <FileText size={20} className="text-indigo-600" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-[#0F172A] truncate">{item.fileName}</div>
                        <div className="text-[11px] text-[#64748B] font-mono">
                          {item.category} · {formatBytes(item.fileSize)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#64748B] py-6 text-center">No uploaded assets recorded in Neon yet.</p>
              )}
            </div>

            {/* Active Website Assets & Failed Uploads */}
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] space-y-3">
                <h2 className="text-sm font-extrabold text-[#0F172A]">Recently Used Website Assets</h2>
                {dashboard?.recentlyUsedAssets && dashboard.recentlyUsedAssets.length > 0 ? (
                  <div className="space-y-2">
                    {dashboard.recentlyUsedAssets.map((a) => (
                      <div key={a.id} className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#F8FAFC]">
                        <span className="font-semibold text-[#0F172A] truncate max-w-[60%]">{a.fileName}</span>
                        <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[10px]">
                          {a.sectionContext}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#64748B]">No assets linked to sections yet.</p>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] space-y-3">
                <h2 className="text-sm font-extrabold text-[#0F172A]">Failed Uploads</h2>
                {dashboard?.failedUploads && dashboard.failedUploads.length > 0 ? (
                  <div className="space-y-2">
                    {dashboard.failedUploads.map((f) => (
                      <div key={f.id} className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                        <div className="font-bold truncate">{f.fileName}</div>
                        <div className="text-[11px]">{f.errorMessage || 'Upload failed'}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-emerald-700 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                    Zero failed uploads recorded.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. IMAGE LIBRARY & CROP LAUNCHER */}
      {(activeTab === 'images' || activeTab === 'crop') && (
        <div className="space-y-4">
          {activeTab === 'crop' && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-50 via-white to-blue-50 border border-indigo-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
                  <Crop size={16} className="text-indigo-600" />
                  <span>Image Crop &amp; Edit Studio</span>
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Upload a fresh image or click &ldquo;Crop / Edit&rdquo; on any library image below to re-edit non-destructively from original.
                </p>
              </div>
              <button
                type="button"
                onClick={() => imageFileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-[#315EFB] text-white text-xs font-bold cursor-pointer flex items-center gap-2"
              >
                <Upload size={14} />
                <span>Select Image to Crop</span>
              </button>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#E2E8F0]">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  placeholder="Search images by name or alt text..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold bg-white"
              >
                <option value="all">All Image Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.categoryName}>
                    {c.categoryName}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold bg-white"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name (A-Z)</option>
                <option value="size">Largest Size</option>
              </select>

              <button
                type="button"
                onClick={() => setIsAddingCategory((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-bold text-[#334155] cursor-pointer"
              >
                <FolderPlus size={13} className="text-indigo-600" />
                <span>New Category</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-xl border cursor-pointer ${
                  viewMode === 'grid' ? 'bg-[#0F172A] text-white border-[#0F172A]' : 'bg-white border-[#E2E8F0]'
                }`}
              >
                <LayoutGrid size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-xl border cursor-pointer ${
                  viewMode === 'list' ? 'bg-[#0F172A] text-white border-[#0F172A]' : 'bg-white border-[#E2E8F0]'
                }`}
              >
                <List size={14} />
              </button>
            </div>
          </div>

          {isAddingCategory && (
            <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200">
              <input
                type="text"
                placeholder="Enter custom category name..."
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!newCategoryName.trim()) return;
                  await mediaCenterService.createCategory(newCategoryName.trim());
                  setNewCategoryName('');
                  setIsAddingCategory(false);
                  await loadAll();
                  showNotice('success', 'Created new image category.');
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
              >
                Add Category
              </button>
            </div>
          )}

          {/* Gallery Items */}
          {isLoading ? (
            <div className="py-16 text-center text-xs font-mono text-[#64748B]">Loading Neon Image Library...</div>
          ) : assets.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-[#CBD5E1] space-y-3">
              <ImageIcon className="w-10 h-10 text-[#94A3B8] mx-auto" />
              <p className="text-xs text-[#64748B]">No images match the current filter.</p>
              <button
                type="button"
                onClick={() => switchTab('upload')}
                className="px-4 py-2 rounded-xl bg-[#315EFB] text-white text-xs font-bold cursor-pointer"
              >
                Upload &amp; Crop First Image
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col"
                >
                  <div className="aspect-video bg-[#F8FAFC] relative overflow-hidden border-b border-[#E2E8F0]">
                    <img src={websiteEditorService.resolveMediaUrl(asset.publicUrl)} alt={asset.altText || asset.fileName} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-white/90 text-[10px] font-mono font-bold text-[#0F172A] border border-[#E2E8F0]">
                      {asset.fileExtension.toUpperCase()}
                    </span>
                    {asset.originalAssetId && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-indigo-600/90 text-white text-[10px] font-mono font-bold">
                        Cropped
                      </span>
                    )}
                  </div>

                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-bold text-[#0F172A] truncate" title={asset.fileName}>
                        {asset.fileName}
                      </div>
                      <div className="text-[11px] text-[#64748B] font-mono mt-0.5 flex flex-wrap gap-2">
                        <span>{formatBytes(asset.fileSize)}</span>
                        {asset.width && asset.height && (
                          <span>
                            · {asset.width}×{asset.height}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-semibold text-indigo-600 mt-1 truncate">
                        {asset.category}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 pt-2 border-t border-[#F1F5F9]">
                      <button
                        type="button"
                        onClick={() => handleReEditImage(asset)}
                        title="Crop / Edit (from original if linked)"
                        className="px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Crop size={11} />
                        <span>Crop</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewAsset(asset)}
                        title="Preview"
                        className="p-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-200/70 text-[#334155] cursor-pointer"
                      >
                        <Eye size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(asset.id, asset.publicUrl)}
                        title="Copy persistent URL"
                        className="p-1.5 rounded-lg bg-[#F8FAFC] hover:bg-slate-200/70 text-[#334155] cursor-pointer"
                      >
                        {copiedId === asset.id ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAssignModalAsset(asset)}
                        title="Assign to Website Section Draft"
                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                      >
                        <Send size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete "${asset.fileName}"?`)) return;
                          await mediaCenterService.deleteAsset(asset.id);
                          await loadAll();
                          showNotice('success', 'Asset deleted.');
                        }}
                        title="Delete"
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 ml-auto cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-mono text-[11px] text-[#64748B]">
                  <tr>
                    <th className="p-3">Preview</th>
                    <th className="p-3">File Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Dimensions</th>
                    <th className="p-3">Size</th>
                    <th className="p-3">Uploaded</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {assets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-[#F8FAFC]">
                      <td className="p-3">
                        <img src={websiteEditorService.resolveMediaUrl(asset.publicUrl)} alt="" className="w-12 h-8 rounded object-cover border border-[#E2E8F0]" />
                      </td>
                      <td className="p-3 font-bold text-[#0F172A]">{asset.fileName}</td>
                      <td className="p-3 text-indigo-600 font-semibold">{asset.category}</td>
                      <td className="p-3 font-mono">{asset.width && asset.height ? `${asset.width}×${asset.height}` : '—'}</td>
                      <td className="p-3 font-mono">{formatBytes(asset.fileSize)}</td>
                      <td className="p-3 text-[#64748B]">{new Date(asset.createdAt).toLocaleDateString()}</td>
                      <td className="p-3 text-right space-x-1.5">
                        <button
                          type="button"
                          onClick={() => handleReEditImage(asset)}
                          className="px-2 py-1 rounded bg-indigo-50 text-indigo-700 font-bold cursor-pointer"
                        >
                          Crop
                        </button>
                        <button
                          type="button"
                          onClick={() => setAssignModalAsset(asset)}
                          className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 font-bold cursor-pointer"
                        >
                          Assign
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyUrl(asset.id, asset.publicUrl)}
                          className="px-2 py-1 rounded bg-slate-100 text-slate-700 font-bold cursor-pointer"
                        >
                          {copiedId === asset.id ? 'Copied' : 'Copy URL'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 text-xs text-[#64748B]">
              <span>
                Page {page} of {totalPages} ({totalAssets} assets)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. UPLOAD IMAGES (MANDATORY CROP WORKFLOW) */}
      {activeTab === 'upload' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold text-[#0F172A]">Upload Image + Mandatory Crop Studio</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Step 1: Choose intended image category. Step 2: Drop an image to launch the interactive Crop &amp; Edit workspace before saving.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#64748B]">Target Category:</span>
              <select
                value={uploadTargetCategory}
                onChange={(e) => setUploadTargetCategory(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold bg-[#F8FAFC]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.categoryName}>
                    {c.categoryName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files[0]) handleSelectImageForCrop(e.dataTransfer.files[0], uploadTargetCategory);
            }}
            onClick={() => imageFileInputRef.current?.click()}
            className="border-2 border-dashed border-[#315EFB]/40 hover:border-[#315EFB] bg-gradient-to-b from-[#EFF6FF]/60 to-white rounded-2xl p-12 text-center cursor-pointer transition-all space-y-3"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#315EFB] text-white flex items-center justify-center mx-auto shadow-md shadow-[#315EFB]/25">
              <Crop size={24} />
            </div>
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              Drop any PNG, JPEG, or WebP image here — or click to browse
            </h3>
            <p className="text-xs text-[#64748B] max-w-md mx-auto">
              Suggested aspect ratio for <strong>{uploadTargetCategory}</strong> is{' '}
              <span className="font-mono font-bold text-indigo-600">
                {suggestPresetForSection(uploadTargetCategory)}
              </span>
              . You can crop freely or switch ratios inside the workspace.
            </p>
          </div>
        </div>
      )}

      {/* 4. PDF & DOCUMENTS CENTER (SEPARATE FROM IMAGE CROP) */}
      {activeTab === 'documents' && (
        <div className="space-y-5">
          <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#0F172A]">PDF &amp; Document Upload Center</h2>
                <p className="text-xs text-[#64748B]">
                  Supports PDF, DOC, DOCX, TXT with version history, inline PDF preview, and direct download.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="Document title (optional)"
                  value={docTitleInput}
                  onChange={(e) => setDocTitleInput(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs"
                />
                <select
                  value={docUploadCategory}
                  onChange={(e) => setDocUploadCategory(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold bg-[#F8FAFC]"
                >
                  {DOCUMENT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => docFileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                >
                  <Upload size={14} />
                  <span>Upload PDF / Doc</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#F1F5F9]">
              {DOCUMENT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setDocCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    docCategory === cat ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'text-[#64748B] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocuments.map((doc) => (
              <div key={doc.id} className="p-4 rounded-2xl bg-white border border-[#E2E8F0] space-y-3 shadow-2xs">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                    <FileText size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-[#0F172A] truncate">{doc.title}</div>
                    <div className="text-[11px] font-mono text-[#64748B] truncate">{doc.file_name}</div>
                    <div className="flex items-center gap-2 mt-1 text-[10px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-[#F1F5F9] text-[#334155] font-bold">
                        {doc.category_name}
                      </span>
                      <span className="text-[#64748B]">{formatBytes(doc.file_size_bytes)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#F1F5F9]">
                  {doc.file_type === 'pdf' && (
                    <button
                      type="button"
                      onClick={() => setPdfPreviewDoc(doc)}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Eye size={11} />
                      <span>View PDF</span>
                    </button>
                  )}
                <a
                    href={websiteEditorService.resolveMediaUrl(doc.file_url)}
                    download={doc.file_name}
                    className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] text-[11px] font-bold flex items-center gap-1"
                  >
                    <Download size={11} />
                    <span>Download</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceDocTargetId(doc.id);
                      replaceDocInputRef.current?.click();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-[11px] font-bold cursor-pointer"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => setRenameDocTarget({ id: doc.id, title: doc.title })}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer"
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    onClick={() => setVersionHistoryDoc(doc)}
                    className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold cursor-pointer"
                    title="Version history"
                  >
                    v{(doc.file_versions?.length || 0) + 1}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete "${doc.title}"?`)) return;
                      await documentsService.deleteDocument(doc.id, true);
                      await loadAll();
                      showNotice('success', 'Document deleted.');
                    }}
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600 ml-auto cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. VIDEO LIBRARY */}
      {activeTab === 'videos' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold text-[#0F172A]">Video Library</h2>
              <p className="text-xs text-[#64748B]">Upload MP4/WebM/MOV demos stored persistently in Neon Object Store.</p>
            </div>
            <button
              type="button"
              onClick={() => videoFileInputRef.current?.click()}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Upload size={14} />
              <span>Upload Video</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assets.map((v) => (
              <div key={v.id} className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden p-3 space-y-2">
                <video src={websiteEditorService.resolveMediaUrl(v.publicUrl)} controls className="w-full rounded-xl bg-black aspect-video" />
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#0F172A] truncate">{v.fileName}</span>
                  <span className="font-mono text-[#64748B]">{formatBytes(v.fileSize)}</span>
                </div>
              </div>
            ))}
            {assets.length === 0 && (
              <div className="col-span-full py-14 text-center bg-white rounded-2xl border border-dashed border-[#CBD5E1] text-xs text-[#64748B]">
                No videos uploaded yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. UPLOAD HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] font-mono text-[11px] text-[#64748B]">
              <tr>
                <th className="p-3">Status</th>
                <th className="p-3">File Name</th>
                <th className="p-3">Type</th>
                <th className="p-3">Size</th>
                <th className="p-3">Notes / Error</th>
                <th className="p-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {uploadHistory.map((log) => (
                <tr key={log.id}>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        log.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="p-3 font-bold text-[#0F172A]">{log.fileName}</td>
                  <td className="p-3 font-mono">{log.mediaType}</td>
                  <td className="p-3 font-mono">{formatBytes(log.fileSize)}</td>
                  <td className="p-3 text-[#64748B]">{log.errorMessage || 'Persisted in Neon Object Store'}</td>
                  <td className="p-3 text-[#64748B]">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
              {uploadHistory.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-[#64748B]">
                    No upload history events logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 7. STORAGE MANAGEMENT */}
      {activeTab === 'storage' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-base font-extrabold text-[#0F172A]">Persistent Storage Architecture</h2>
              <p className="text-xs text-[#64748B] mt-1">
                Provider: <strong>{dashboard?.storage.label || 'Neon Persistent Object Storage'}</strong>
              </p>
              <p className="text-xs text-emerald-700 mt-1">{dashboard?.storage.note}</p>
            </div>
            <button
              type="button"
              onClick={loadAll}
              className="px-3 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={13} />
              <span>Recalculate Usage</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#F1F5F9]">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">Stored Asset Count</div>
              <div className="text-xl font-extrabold text-[#0F172A] mt-1">{dashboard?.counts.totalAssets ?? 0}</div>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">Exact Byte Footprint</div>
              <div className="text-xl font-extrabold text-[#0F172A] mt-1">
                {formatBytes(dashboard?.counts.totalBytes ?? 0)}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="text-xs text-[#64748B]">Render Ephemeral Disk Dependency</div>
              <div className="text-xl font-extrabold text-emerald-700 mt-1">None (Database-Backed)</div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden File Inputs */}
      <input
        ref={imageFileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleSelectImageForCrop(f, uploadTargetCategory);
          e.target.value = '';
        }}
      />
      <input
        ref={docFileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleUploadDocument(f);
          e.target.value = '';
        }}
      />
      <input
        ref={replaceDocInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f && replaceDocTargetId) handleReplaceDocumentFile(replaceDocTargetId, f);
          e.target.value = '';
        }}
      />
      <input
        ref={videoFileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleUploadVideo(f);
          e.target.value = '';
        }}
      />

      {/* MANDATORY CROP EDITOR MODAL */}
      {pendingUpload && (
        <InteractiveCropModal
          isOpen={Boolean(pendingUpload)}
          onClose={() => setPendingUpload(null)}
          imageUrl={pendingUpload.fileData}
          initialPreset={suggestPresetForSection(pendingUpload.category)}
          sectionContext={pendingUpload.category}
          onCropComplete={handleSaveCroppedImage}
        />
      )}

      {/* IMAGE PREVIEW LIGHTBOX */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setPreviewAsset(null)}
        >
          <div className="bg-white rounded-2xl max-w-3xl w-full p-4 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center">
              <span className="text-xs font-extrabold text-[#0F172A]">{previewAsset.fileName}</span>
              <button type="button" onClick={() => setPreviewAsset(null)}>
                <X size={16} />
              </button>
            </div>
            <img src={websiteEditorService.resolveMediaUrl(previewAsset.publicUrl)} alt="" className="max-h-[70vh] mx-auto rounded-xl object-contain" />
          </div>
        </div>
      )}

      {/* ASSIGN TO SECTION MODAL */}
      {assignModalAsset && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#CBD5E1] max-w-md w-full p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#0F172A]">Assign Asset to Website Section (Draft)</h3>
            <p className="text-xs text-[#64748B]">
              Asset: <strong>{assignModalAsset.fileName}</strong>
            </p>
            <select
              value={assignSectionKey}
              onChange={(e) => setAssignSectionKey(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs font-semibold"
            >
              {WEBSITE_SECTION_TARGETS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAssignModalAsset(null)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isAssigning}
                onClick={handleAssignToSection}
                className="px-4 py-2 rounded-xl bg-[#315EFB] text-white text-xs font-bold cursor-pointer"
              >
                {isAssigning ? 'Saving Draft...' : 'Save to Section Draft'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RENAME DOCUMENT MODAL */}
      {renameDocTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#CBD5E1] max-w-md w-full p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-[#0F172A]">Rename Document</h3>
            <input
              type="text"
              value={renameDocTarget.title}
              onChange={(e) => setRenameDocTarget({ ...renameDocTarget, title: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-[#CBD5E1] text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRenameDocTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await documentsService.updateDocument(renameDocTarget.id, { title: renameDocTarget.title });
                  setRenameDocTarget(null);
                  await loadAll();
                  showNotice('success', 'Document renamed.');
                }}
                className="px-4 py-2 rounded-xl bg-[#315EFB] text-white text-xs font-bold cursor-pointer"
              >
                Save Name
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VERSION HISTORY MODAL */}
      {versionHistoryDoc && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#CBD5E1] max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Version History: {versionHistoryDoc.title}
              </h3>
              <button type="button" onClick={() => setVersionHistoryDoc(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {(versionHistoryDoc.file_versions || []).map((v) => (
                <div
                  key={v.version}
                  className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-[#0F172A]">
                      Version {v.version}: {v.file_name}
                    </div>
                    <div className="text-[11px] text-[#64748B]">
                      {v.note || ''} · {new Date(v.replaced_at).toLocaleString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await documentsService.restoreVersion(versionHistoryDoc.id, v.version);
                      setVersionHistoryDoc(null);
                      await loadAll();
                      showNotice('success', `Restored Version ${v.version}.`);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Restore
                  </button>
                </div>
              ))}
              {(!versionHistoryDoc.file_versions || versionHistoryDoc.file_versions.length === 0) && (
                <p className="text-xs text-[#64748B] py-4 text-center">No prior archived versions for this file yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PDF VIEWER MODAL */}
      {pdfPreviewDoc && (
        <PdfViewerModal
          isOpen={Boolean(pdfPreviewDoc)}
          onClose={() => setPdfPreviewDoc(null)}
          documentId={pdfPreviewDoc.id}
          title={pdfPreviewDoc.title}
          fileUrl={pdfPreviewDoc.file_url}
        />
      )}
    </div>
  );
};

export default AdminMediaCenterPage;

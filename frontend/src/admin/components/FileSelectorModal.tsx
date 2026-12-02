import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  Upload,
  Check,
  FileText,
  Image as ImageIcon,
  Lock,
  Globe,
  Film,
  FileSpreadsheet,
  AlertCircle,
  FolderOpen,
} from 'lucide-react';
import { documentsService, type DocumentItem } from '../../services/documentsService';
import { mediaCenterService } from '../../services/mediaCenterService';
import { websiteEditorService } from '../../services/websiteEditorService';
import { InteractiveCropModal, suggestPresetForSection, type CropResult } from './InteractiveCropModal';

interface FileSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (selected: DocumentItem) => void;
  title?: string;
  allowedTypes?: ('pdf' | 'image' | 'video' | 'document' | 'all')[];
  contextSection?: string;
}

export const FileSelectorModal: React.FC<FileSelectorModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  title = 'Select Library File or Upload New',
  allowedTypes = ['all'],
  contextSection,
}) => {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);

  // Quick Inline Upload + Mandatory Crop State
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [cropSource, setCropSource] = useState<{ fileName: string; fileData: string; mimeType: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    Promise.allSettled([
      documentsService.getAllDocumentsAdmin(),
      mediaCenterService.listAssets({ limit: 80 }),
    ])
      .then(([docRes, mediaRes]) => {
        const docs: DocumentItem[] = docRes.status === 'fulfilled' ? docRes.value.documents : [];
        const mediaItems = mediaRes.status === 'fulfilled' ? mediaRes.value.items : [];
        const existingUrls = new Set(docs.map((d) => d.file_url));
        const mappedMedia: DocumentItem[] = mediaItems
          .filter((m) => !existingUrls.has(m.publicUrl))
          .map((m) => ({
            id: m.id,
            title: m.fileName,
            description: m.altText || '',
            category_name: m.category || 'Custom Images',
            file_url: m.publicUrl,
            original_file_url: m.publicUrl,
            file_path: m.storageKey,
            file_name: m.fileName,
            file_type: m.fileType,
            file_extension: m.fileExtension,
            file_size_bytes: m.fileSize,
            mime_type: m.mimeType,
            visibility: 'public',
            status: 'published',
            is_featured: false,
            display_order: 0,
            download_count: 0,
            dimensions: m.width && m.height ? { width: m.width, height: m.height } : undefined,
            tags: [],
            uploaded_at: m.createdAt,
            created_at: m.createdAt,
            updated_at: m.updatedAt,
          }));
        setDocuments([...mappedMedia, ...docs]);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [isOpen]);

  if (!isOpen) return null;

  // Filter documents by allowedTypes and search
  const filtered = documents.filter((d) => {
    if (allowedTypes.length > 0 && !allowedTypes.includes('all')) {
      if (!allowedTypes.includes(d.file_type as any)) return false;
    }
    if (selectedCategory !== 'all' && d.category_name !== selectedCategory) {
      return false;
    }
    if (search.trim()) {
      const s = search.toLowerCase();
      const matchesTitle = d.title.toLowerCase().includes(s);
      const matchesName = d.file_name.toLowerCase().includes(s);
      const matchesTags = d.tags.some((t) => t.toLowerCase().includes(s));
      if (!matchesTitle && !matchesName && !matchesTags) return false;
    }
    return true;
  });

  const categories = Array.from(new Set(documents.map((d) => d.category_name))).filter(Boolean);

  const handleQuickUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadError(null);
      const isImg = file.type.startsWith('image/') || Boolean(file.name.match(/\.(png|jpg|jpeg|webp|gif)$/i));

      const reader = new FileReader();
      reader.onload = async () => {
        const fileData = reader.result as string;
        if (isImg) {
          setCropSource({
            fileName: file.name,
            fileData,
            mimeType: file.type || 'image/png',
          });
          return;
        }

        try {
          setIsUploading(true);
          const uploaded = await documentsService.uploadFile({
            fileName: file.name,
            fileData,
            mimeType: file.type || 'application/pdf',
            skipRecordCreation: true,
          });

          const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]/g, ' ');
          const isAcademic = (contextSection || '').toLowerCase().includes('education');
          const newDoc = await documentsService.createDocument({
            title: cleanTitle,
            category_name: contextSection ? `${contextSection.toUpperCase()} Files` : 'General Documents',
            file_url: uploaded.fileUrl,
            file_name: uploaded.fileName,
            file_type: uploaded.fileType,
            file_extension: uploaded.fileExtension,
            file_size_bytes: uploaded.fileSizeBytes,
            mime_type: uploaded.mimeType,
            visibility: isAcademic ? 'private' : 'public',
            status: 'published',
            related_section: contextSection,
          });

          setDocuments((prev) => [newDoc, ...prev]);
          setSelectedDoc(newDoc);
        } catch (err: any) {
          setUploadError(err.message || 'Upload failed');
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setUploadError(err.message || 'File read failed');
      setIsUploading(false);
    }
  };

  const handleCroppedImageSave = async (cropResult: CropResult) => {
    if (!cropSource) return;
    setCropSource(null);
    setIsUploading(true);
    setUploadError(null);
    try {
      const baseName = cropSource.fileName.replace(/\.[^/.]+$/, '');
      const saved = await mediaCenterService.uploadCroppedImage({
        fileName: `${baseName}.${cropResult.format}`,
        originalFileName: cropSource.fileName,
        originalFileData: cropSource.fileData,
        originalMimeType: cropSource.mimeType,
        croppedDataUrl: cropResult.dataUrl,
        mimeType: cropResult.mimeType,
        width: cropResult.width,
        height: cropResult.height,
        category: contextSection ? `${contextSection} Images` : 'Custom Images',
        sectionContext: contextSection || null,
        cropMetadata: cropResult.cropMetadata,
      });

      const docItem: DocumentItem = {
        id: saved.asset.id,
        title: saved.asset.fileName,
        description: '',
        category_name: saved.asset.category,
        file_url: saved.asset.publicUrl,
        original_file_url: saved.originalPublicUrl || saved.asset.publicUrl,
        file_path: saved.asset.storageKey,
        file_name: saved.asset.fileName,
        file_type: 'image',
        file_extension: cropResult.format,
        file_size_bytes: saved.asset.fileSize,
        mime_type: saved.asset.mimeType,
        visibility: 'public',
        status: 'published',
        is_featured: false,
        display_order: 0,
        download_count: 0,
        dimensions: { width: cropResult.width, height: cropResult.height },
        tags: [],
        uploaded_at: saved.asset.createdAt,
        created_at: saved.asset.createdAt,
        updated_at: saved.asset.updatedAt,
      };
      setDocuments((prev) => [docItem, ...prev]);
      setSelectedDoc(docItem);
    } catch (err: any) {
      setUploadError(err.message || 'Failed to save cropped image.');
    } finally {
      setIsUploading(false);
    }
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'image':
        return <ImageIcon size={18} className="text-emerald-400" />;
      case 'video':
        return <Film size={18} className="text-cyan-400" />;
      case 'spreadsheet':
        return <FileSpreadsheet size={18} className="text-green-400" />;
      default:
        return <FileText size={18} className="text-amber-400" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/45 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex flex-col bg-white border border-[#CBD5E1] rounded-2xl w-full max-w-4xl h-[85vh] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <FolderOpen size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">{title}</h3>
              <p className="text-xs text-[#64748B]">
                Context: <span className="text-indigo-600 font-semibold">{contextSection || 'Universal Asset Selection'}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close file selector"
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 rounded-lg transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {uploadError && (
          <div className="px-5 py-2 bg-rose-50 border-b border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{uploadError}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-5 py-3 bg-[#F8FAFC]/60 border-b border-[#E2E8F0] shrink-0">
          <div className="relative flex-1 w-full sm:w-auto">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search files by title, file name, or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-white border border-[#CBD5E1] rounded-xl text-xs font-medium text-[#334155] px-3 py-2 focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Categories ({documents.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl cursor-pointer transition border border-indigo-200 shrink-0">
              <Upload size={13} className="text-indigo-600" />
              <span>{isUploading ? 'Uploading...' : 'Upload New'}</span>
              <input
                type="file"
                className="hidden"
                disabled={isUploading}
                onChange={handleQuickUpload}
              />
            </label>
          </div>
        </div>

        <div className="flex-1 p-4 overflow-y-auto bg-[#F8FAFC]">
          {isLoading ? (
            <div className="flex items-center justify-center h-48 text-xs text-[#64748B]">
              Loading library files...
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-[#64748B] text-center">
              <FileText size={32} className="mb-2 text-[#94A3B8]" />
              <p className="text-xs">No matching files found in this category</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {filtered.map((doc) => {
                const isSelected = selectedDoc?.id === doc.id;
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDoc(doc)}
                    className={`group relative p-3 rounded-xl border cursor-pointer transition-all bg-white ${
                      isSelected
                        ? 'border-indigo-500 shadow-md ring-2 ring-indigo-500/20'
                        : 'border-[#E2E8F0] hover:border-indigo-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center shrink-0 overflow-hidden">
                        {doc.file_type === 'image' ? (
                          <img
                            src={websiteEditorService.resolveMediaUrl(doc.file_url)}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          getIconForType(doc.file_type)
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-bold text-[#0F172A] truncate group-hover:text-indigo-700">
                            {doc.title}
                          </h4>
                          {doc.visibility === 'private' ? (
                            <span title="Private Document" className="shrink-0">
                              <Lock size={11} className="text-amber-600" />
                            </span>
                          ) : (
                            <span title="Public Document" className="shrink-0">
                              <Globe size={11} className="text-emerald-600" />
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#64748B] truncate mt-0.5">{doc.file_name}</p>
                        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-[#64748B]">
                          <span className="uppercase font-mono font-semibold">{doc.file_extension}</span>
                          <span>•</span>
                          <span>{Math.round(doc.file_size_bytes / 1024)} KB</span>
                          <span>•</span>
                          <span className="truncate">{doc.category_name}</span>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow">
                          <Check size={12} strokeWidth={3} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] shrink-0">
          <div className="text-xs text-[#64748B]">
            {selectedDoc ? (
              <span>
                Selected: <strong className="text-[#0F172A]">{selectedDoc.title}</strong>{' '}
                <span className="text-[#64748B] font-mono">({selectedDoc.file_extension.toUpperCase()})</span>
              </span>
            ) : (
              <span>Click a file from the list or upload a new one</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!selectedDoc}
              onClick={() => {
                if (selectedDoc) {
                  onSelect(selectedDoc);
                  onClose();
                }
              }}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition disabled:opacity-40 shadow-xs cursor-pointer"
            >
              <Check size={14} />
              <span>Confirm Selection</span>
            </button>
          </div>
        </div>
      </div>

      {cropSource && (
        <InteractiveCropModal
          isOpen={Boolean(cropSource)}
          onClose={() => setCropSource(null)}
          imageUrl={cropSource.fileData}
          initialPreset={suggestPresetForSection(contextSection)}
          sectionContext={contextSection}
          onCropComplete={handleCroppedImageSave}
        />
      )}
    </div>
  );
};

export default FileSelectorModal;

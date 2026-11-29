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

  // Quick Inline Upload State
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    documentsService
      .getAllDocumentsAdmin()
      .then((data) => {
        setDocuments(data.documents);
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
      setIsUploading(true);
      setUploadError(null);

      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const fileData = reader.result as string;
          const uploaded = await documentsService.uploadFile({
            fileName: file.name,
            fileData,
            mimeType: file.type || 'application/pdf',
          });

          // Create document record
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="flex flex-col bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-4xl h-[85vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-zinc-900 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <FolderOpen size={18} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
              <p className="text-xs text-zinc-400">
                Context: <span className="text-emerald-400 font-medium">{contextSection || 'Universal Asset Selection'}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition"
          >
            <X size={18} />
          </button>
        </div>

        {uploadError && (
          <div className="px-5 py-2 bg-red-500/10 border-b border-red-500/20 text-xs text-red-400 flex items-center gap-2">
            <AlertCircle size={14} />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Toolbar: Search, Category Filter & Upload Trigger */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 px-5 py-3 bg-zinc-900/40 border-b border-zinc-850 shrink-0">
          <div className="relative flex-1 w-full sm:w-auto">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search files by title, file name, or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 px-3 py-1.5 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Categories ({documents.length})</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-lg cursor-pointer transition border border-zinc-700 shrink-0">
              <Upload size={13} className="text-emerald-400" />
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

        {/* File Grid */}
        <div className="flex-1 p-4 overflow-y-auto bg-zinc-950">
          {isLoading ? (
            <div className="flex items-center justify-center h-48 text-xs text-zinc-500">
              Loading library files...
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-zinc-500 text-center">
              <FileText size={32} className="mb-2 text-zinc-600" />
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
                    className={`group relative p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500 shadow-md ring-1 ring-emerald-500/40'
                        : 'bg-zinc-900/50 border-zinc-800/80 hover:bg-zinc-900 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-zinc-800/80 border border-zinc-700/50 flex items-center justify-center shrink-0">
                        {doc.file_type === 'image' ? (
                          <img
                            src={doc.file_url}
                            alt=""
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          getIconForType(doc.file_type)
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h4 className="text-xs font-semibold text-zinc-200 truncate group-hover:text-emerald-300">
                            {doc.title}
                          </h4>
                          {doc.visibility === 'private' ? (
                            <span title="Private Document" className="shrink-0">
                              <Lock size={11} className="text-amber-400" />
                            </span>
                          ) : (
                            <span title="Public Document" className="shrink-0">
                              <Globe size={11} className="text-emerald-400" />
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 truncate mt-0.5">{doc.file_name}</p>
                        <div className="flex items-center gap-2 mt-1.5 text-[10px] text-zinc-500">
                          <span className="uppercase font-mono">{doc.file_extension}</span>
                          <span>•</span>
                          <span>{Math.round(doc.file_size_bytes / 1024)} KB</span>
                          <span>•</span>
                          <span className="truncate">{doc.category_name}</span>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-emerald-500 text-black flex items-center justify-center shrink-0 shadow">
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

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 bg-zinc-900 border-t border-zinc-800 shrink-0">
          <div className="text-xs text-zinc-400">
            {selectedDoc ? (
              <span>
                Selected: <strong className="text-zinc-200">{selectedDoc.title}</strong>{' '}
                <span className="text-zinc-500 font-mono">({selectedDoc.file_extension.toUpperCase()})</span>
              </span>
            ) : (
              <span>Click a file from the list or upload a new one</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition"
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
              className="flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition disabled:opacity-40 shadow-sm"
            >
              <Check size={14} />
              <span>Confirm Selection</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileSelectorModal;

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Eye,
  X,
  ExternalLink,
  FileSpreadsheet,
  Image as ImageIcon,
  FileCode,
} from 'lucide-react';
import { documentsService, type DocumentItem } from '../services/documentsService';

interface RelatedDocumentsProps {
  relationType?: 'project' | 'education' | 'experience' | 'achievement' | 'certification';
  relationId?: string;
  section?: string;
  title?: string;
}

export const RelatedDocuments: React.FC<RelatedDocumentsProps> = ({
  relationType,
  relationId,
  section,
  title = 'Verified Documents & Attachments',
}) => {
  const [docs, setDocs] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchDocs = async () => {
      try {
        setLoading(true);
        if (relationType && relationId) {
          const data = await documentsService.getRelatedDocuments(relationType, relationId);
          if (isMounted) setDocs(data);
        } else if (section) {
          const data = await documentsService.getPublicDocuments({ section });
          if (isMounted) setDocs(data);
        }
      } catch {
        if (isMounted) setDocs([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchDocs();
    return () => {
      isMounted = false;
    };
  }, [relationType, relationId, section]);

  if (loading || docs.length === 0) return null;

  const renderIcon = (type: string) => {
    if (type === 'pdf') return <FileText size={16} className="text-red-400" />;
    if (type === 'image') return <ImageIcon size={16} className="text-emerald-400" />;
    if (type === 'text') return <FileCode size={16} className="text-blue-400" />;
    return <FileSpreadsheet size={16} className="text-amber-400" />;
  };

  const formatSize = (bytes: number) => {
    if (!bytes) return '240 KB';
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
  };

  return (
    <div className="pt-4 border-t border-zinc-900 mt-4">
      <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 block mb-3">
        {title} ({docs.length})
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {docs.map((doc) => (
          <div
            key={doc.id}
            className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800 hover:border-emerald-500/40 transition-all flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0">
                {renderIcon(doc.file_type)}
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-white block truncate">{doc.title}</span>
                <span className="text-[10px] text-zinc-400 font-mono block">
                  {doc.category_name} • {formatSize(doc.file_size_bytes)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setPreviewDoc(doc)}
                className="p-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-zinc-300 hover:text-emerald-400 border border-zinc-800 transition-colors"
                title="Preview Document"
              >
                <Eye size={13} />
              </button>

              <a
                href={documentsService.getDownloadUrl(doc.id)}
                download={doc.file_name}
                className="p-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-zinc-300 hover:text-blue-400 border border-zinc-800 transition-colors"
                title="Download Document"
              >
                <Download size={13} />
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-4xl h-[90vh] bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-850 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                  {renderIcon(previewDoc.file_type)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{previewDoc.title}</h3>
                  <p className="text-xs text-zinc-400">
                    {previewDoc.file_name} • {previewDoc.category_name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium"
                >
                  <ExternalLink size={13} />
                  <span>Open</span>
                </a>
                <a
                  href={documentsService.getDownloadUrl(previewDoc.id)}
                  download={previewDoc.file_name}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  <Download size={13} />
                  <span>Download</span>
                </a>
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 mt-4 rounded-2xl bg-zinc-900 border border-zinc-850 overflow-hidden relative flex items-center justify-center">
              {previewDoc.file_type === 'image' ? (
                <img
                  src={previewDoc.file_url}
                  alt={previewDoc.title}
                  className="max-h-full max-w-full object-contain p-4"
                />
              ) : previewDoc.file_type === 'pdf' ? (
                <iframe
                  src={previewDoc.file_url}
                  title={previewDoc.title}
                  className="w-full h-full border-0 bg-zinc-900"
                />
              ) : (
                <div className="text-center p-8 text-zinc-400">
                  <p className="text-sm font-semibold text-white">{previewDoc.file_name}</p>
                  <a
                    href={documentsService.getDownloadUrl(previewDoc.id)}
                    download={previewDoc.file_name}
                    className="inline-flex items-center gap-1.5 px-4 py-2 mt-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                  >
                    <Download size={14} />
                    <span>Download File</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RelatedDocuments;

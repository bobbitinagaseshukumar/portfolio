import React, { useState, useEffect } from 'react';
import {
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Download,
  FileText,
  RotateCw,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { documentsService } from '../../services/documentsService';

interface PdfViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentId: string;
  title: string;
  fileUrl: string;
  isPrivate?: boolean;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  isOpen,
  onClose,
  documentId,
  title,
  fileUrl,
  isPrivate = false,
}) => {
  const [zoom, setZoom] = useState<number>(100);
  const [rotation, setRotation] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [resolvedUrl, setResolvedUrl] = useState<string>(fileUrl);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setIsLoading(true);
    setAuthError(null);
    setZoom(100);
    setRotation(0);
    setCurrentPage(1);

    if (isPrivate) {
      documentsService
        .getAuthorizedPreviewUrl(documentId)
        .then((data) => {
          setResolvedUrl(data.previewUrl || fileUrl);
        })
        .catch((err) => {
          setAuthError(err.message || 'Failed to acquire authorized preview token');
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setResolvedUrl(fileUrl);
      setIsLoading(false);
    }
  }, [isOpen, documentId, fileUrl, isPrivate]);

  if (!isOpen) return null;

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 25, 250));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 25, 50));
  const handleResetZoom = () => setZoom(100);
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => !prev);
  };

  const handleDownload = () => {
    if (
      !documentId ||
      documentId === fileUrl ||
      documentId.startsWith('http://') ||
      documentId.startsWith('https://') ||
      documentId.startsWith('data:') ||
      documentId.startsWith('/')
    ) {
      const targetUrl = resolvedUrl || fileUrl;
      const a = document.createElement('a');
      a.href = targetUrl;
      a.download = `${title || 'document'}.pdf`;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }
    window.open(documentsService.getDownloadUrl(documentId), '_blank');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/45 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex flex-col bg-white border border-[#CBD5E1] rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 ${
          isFullscreen ? 'w-full h-full rounded-none' : 'w-full max-w-5xl h-[88vh]'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] shrink-0">
          <div className="flex items-center gap-3 overflow-hidden mr-2">
            <div className="w-8 h-8 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
              <FileText size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#0F172A] truncate">{title}</h3>
                {isPrivate && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 font-semibold shrink-0">
                    Private (Authorized Preview)
                  </span>
                )}
              </div>
              <p className="text-xs text-[#64748B] truncate">Document Inspector</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="hidden sm:flex items-center bg-white rounded-xl p-0.5 border border-[#CBD5E1]">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 50}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition disabled:opacity-40 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut size={15} />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="px-2 text-xs font-mono font-bold text-[#0F172A] cursor-pointer"
                title="Reset Zoom"
              >
                {zoom}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= 250}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition disabled:opacity-40 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleRotate}
              className="p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-xl transition cursor-pointer"
              title="Rotate 90°"
            >
              <RotateCw size={16} />
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-xl transition cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-xs cursor-pointer"
              title="Download Document"
            >
              <Download size={14} />
              <span className="hidden md:inline">Download</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-xl transition ml-1 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="relative flex-1 bg-[#F1F5F9] overflow-auto flex items-center justify-center p-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 text-[#64748B]">
              <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-medium">Loading document preview...</p>
            </div>
          ) : authError ? (
            <div className="flex flex-col items-center justify-center gap-2 p-6 text-center max-w-md bg-white rounded-2xl border border-rose-200 shadow-xs">
              <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                <ShieldAlert size={24} />
              </div>
              <p className="text-sm font-bold text-[#0F172A]">Authorized Preview Access Failed</p>
              <p className="text-xs text-[#475569]">{authError}</p>
            </div>
          ) : (
            <div
              className="transition-transform duration-200 shadow-xl rounded-xl overflow-hidden border border-[#CBD5E1] bg-white"
              style={{
                transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                transformOrigin: 'center center',
                width: '100%',
                maxWidth: '850px',
                height: isFullscreen ? 'calc(100vh - 120px)' : 'calc(88vh - 120px)',
              }}
            >
              <iframe
                src={`${resolvedUrl}#toolbar=0&navpanes=0&scrollbar=1`}
                title={title}
                className="w-full h-full border-0"
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] text-xs text-[#64748B] shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-mono">Page {currentPage} of {totalPages}</span>
            <span className="text-[#CBD5E1]">|</span>
            <span className="truncate max-w-[200px] sm:max-w-xs font-medium text-[#0F172A]">{title}</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 transition"
            >
              <span>Open in new tab</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PdfViewerModal;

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
    window.open(documentsService.getDownloadUrl(documentId), '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div
        className={`flex flex-col bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 ${
          isFullscreen ? 'w-full h-full rounded-none' : 'w-full max-w-5xl h-[88vh]'
        }`}
      >
        {/* Top Header & Controls */}
        <div className="flex items-center justify-between px-4 py-3 bg-zinc-900/90 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-3 overflow-hidden mr-2">
            <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 shrink-0">
              <FileText size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-zinc-100 truncate">{title}</h3>
                {isPrivate && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 shrink-0">
                    Private (Authorized Preview)
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 truncate">Professional Document Inspector</p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Zoom Controls */}
            <div className="hidden sm:flex items-center bg-zinc-800/80 rounded-lg p-0.5 border border-zinc-700/50">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 50}
                className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700/50 rounded transition disabled:opacity-40"
                title="Zoom Out"
              >
                <ZoomOut size={15} />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="px-2 text-xs font-mono text-zinc-300 hover:text-white"
                title="Reset Zoom"
              >
                {zoom}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= 250}
                className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700/50 rounded transition disabled:opacity-40"
                title="Zoom In"
              >
                <ZoomIn size={15} />
              </button>
            </div>

            {/* Rotate */}
            <button
              type="button"
              onClick={handleRotate}
              className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition"
              title="Rotate 90°"
            >
              <RotateCw size={16} />
            </button>

            {/* Fullscreen */}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            {/* Download */}
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-lg transition shadow-sm"
              title="Download Document"
            >
              <Download size={14} />
              <span className="hidden md:inline">Download</span>
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition ml-1"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Viewer Body Area */}
        <div className="relative flex-1 bg-zinc-900/50 overflow-auto flex items-center justify-center p-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 text-zinc-400">
              <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs">Loading document preview...</p>
            </div>
          ) : authError ? (
            <div className="flex flex-col items-center justify-center gap-2 p-6 text-center max-w-md">
              <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                <ShieldAlert size={24} />
              </div>
              <p className="text-sm font-semibold text-zinc-200">Authorized Preview Access Failed</p>
              <p className="text-xs text-zinc-400">{authError}</p>
            </div>
          ) : (
            <div
              className="transition-transform duration-200 shadow-2xl rounded-lg overflow-hidden border border-zinc-800 bg-white"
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

        {/* Bottom Pagination & Quick Links */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-950 border-t border-zinc-850 text-xs text-zinc-400 shrink-0">
          <div className="flex items-center gap-2">
            <span>Page {currentPage} of {totalPages}</span>
            <span className="text-zinc-600">|</span>
            <span className="truncate max-w-[200px] sm:max-w-xs">{title}</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-emerald-400 transition"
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

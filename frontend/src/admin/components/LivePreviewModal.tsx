import React, { useState } from 'react';
import {
  X,
  Monitor,
  Tablet,
  Smartphone,
  ExternalLink,
  RefreshCw,
  Sparkles,
  Maximize2,
  Minimize2,
} from 'lucide-react';

interface LivePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  previewUrl?: string;
  draftData?: any;
}

type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export const LivePreviewModal: React.FC<LivePreviewModalProps> = ({
  isOpen,
  onClose,
  title,
  previewUrl = '/',
}) => {
  const [device, setDevice] = useState<DeviceMode>('desktop');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [iframeKey, setIframeKey] = useState<number>(Date.now());

  if (!isOpen) return null;

  const getDeviceWidth = () => {
    switch (device) {
      case 'mobile':
        return 'max-w-[385px]';
      case 'tablet':
        return 'max-w-[768px]';
      case 'desktop':
      default:
        return 'w-full';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex flex-col bg-white border border-[#CBD5E1] rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 ${
          isFullscreen ? 'w-full h-full rounded-none' : 'w-full max-w-6xl h-[92vh]'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Sparkles size={16} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#0F172A]">{title}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono font-bold">
                  Live Viewport Sandbox
                </span>
              </div>
              <p className="text-xs text-[#64748B]">Rendering live portfolio components and theme tokens</p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#CBD5E1]">
            <button
              type="button"
              onClick={() => setDevice('desktop')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                device === 'desktop'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Monitor size={14} />
              <span className="hidden sm:inline">Desktop</span>
            </button>

            <button
              type="button"
              onClick={() => setDevice('tablet')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                device === 'tablet'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Tablet size={14} />
              <span className="hidden sm:inline">Tablet</span>
            </button>

            <button
              type="button"
              onClick={() => setDevice('mobile')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                device === 'mobile'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <Smartphone size={14} />
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIframeKey(Date.now())}
              className="p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 rounded-lg transition cursor-pointer"
              title="Reload Preview Frame"
            >
              <RefreshCw size={15} />
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen((prev) => !prev)}
              className="p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 rounded-lg transition cursor-pointer"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close live preview"
              className="p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 rounded-lg transition ml-1 cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-[#EEF2F7] p-3 sm:p-6 flex items-center justify-center overflow-auto">
          <div
            className={`h-full ${getDeviceWidth()} transition-all duration-300 rounded-2xl border border-[#CBD5E1] bg-white shadow-2xl overflow-hidden flex flex-col`}
          >
            <div className="h-8 bg-[#F8FAFC] border-b border-[#E2E8F0] px-3 flex items-center justify-between text-[11px] text-[#64748B] shrink-0">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <span className="font-mono text-[#475569] truncate max-w-xs">{previewUrl}</span>
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 hover:text-indigo-700"
                title="Open in new window"
              >
                <ExternalLink size={12} />
              </a>
            </div>

            <div className="flex-1 w-full h-full relative bg-white">
              <iframe
                key={iframeKey}
                src={previewUrl}
                title="Live Viewport Preview"
                className="w-full h-full border-0 select-none"
              />
            </div>
          </div>
        </div>

        <div className="px-5 py-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B] shrink-0">
          <div className="flex items-center gap-2">
            <span>Current Viewport:</span>
            <span className="font-mono text-indigo-600 font-bold uppercase">{device}</span>
            <span className="text-[#CBD5E1]">•</span>
            <span>Rendering current portfolio route</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] font-semibold rounded-xl text-xs cursor-pointer"
          >
            Exit Preview
          </button>
        </div>
      </div>
    </div>
  );
};

export default LivePreviewModal;

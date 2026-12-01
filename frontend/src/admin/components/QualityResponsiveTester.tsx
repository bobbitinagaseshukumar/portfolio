import React, { useState } from 'react';
import {
  Smartphone,
  Tablet,
  Monitor,
  Laptop,
  RotateCw,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';

interface DevicePreset {
  id: string;
  name: string;
  width: number;
  height: number;
  icon: React.ElementType;
  category: 'mobile' | 'tablet' | 'desktop';
}

const PRESETS: DevicePreset[] = [
  { id: 'mobile-sm', name: 'Mobile (375px)', width: 375, height: 667, icon: Smartphone, category: 'mobile' },
  { id: 'mobile-lg', name: 'Mobile L (414px)', width: 414, height: 896, icon: Smartphone, category: 'mobile' },
  { id: 'tablet', name: 'Tablet (768px)', width: 768, height: 1024, icon: Tablet, category: 'tablet' },
  { id: 'laptop', name: 'Laptop (1024px)', width: 1024, height: 768, icon: Laptop, category: 'desktop' },
  { id: 'desktop', name: 'Desktop (1280px)', width: 1280, height: 800, icon: Monitor, category: 'desktop' },
  { id: 'desktop-lg', name: 'HiDPI (1440px)', width: 1440, height: 900, icon: Monitor, category: 'desktop' },
];

export const QualityResponsiveTester: React.FC = () => {
  const [selectedPreset, setSelectedPreset] = useState<DevicePreset>(PRESETS[0]);
  const [isLandscape, setIsLandscape] = useState<boolean>(false);
  const [scale, setScale] = useState<number>(0.85);
  const [activeSection, setActiveSection] = useState<string>('all');
  const [iframeKey, setIframeKey] = useState<number>(1);

  const effectiveWidth = isLandscape ? selectedPreset.height : selectedPreset.width;
  const effectiveHeight = isLandscape ? selectedPreset.width : selectedPreset.height;

  const targetUrl =
    activeSection === 'all'
      ? `${window.location.origin}/`
      : `${window.location.origin}/#${activeSection}`;

  const toggleOrientation = () => {
    setIsLandscape(!isLandscape);
  };

  const handleRefreshIframe = () => {
    setIframeKey((prev) => prev + 1);
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center flex-wrap gap-1.5">
          {PRESETS.map((p) => {
            const Icon = p.icon;
            const isSelected = selectedPreset.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPreset(p)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155] border border-[#CBD5E1]'
                }`}
              >
                <Icon size={13} />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-mono font-bold text-indigo-700">
            {effectiveWidth} × {effectiveHeight} px {isLandscape ? '(Landscape)' : '(Portrait)'}
          </div>

          <select
            value={activeSection}
            onChange={(e) => setActiveSection(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-medium text-[#0F172A] focus:outline-none focus:border-indigo-500"
          >
            <option value="all">Full Portfolio Page</option>
            <option value="hero">Hero Section</option>
            <option value="about">About Section</option>
            <option value="skills">Skills Matrix</option>
            <option value="projects">Projects Showcase</option>
            <option value="experience">Experience</option>
            <option value="education">Education</option>
            <option value="certifications">Certifications</option>
            <option value="resume">Resume Curriculum</option>
            <option value="contact">Contact Section</option>
          </select>

          <button
            onClick={toggleOrientation}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              isLandscape
                ? 'bg-indigo-50 text-indigo-600 border-indigo-300'
                : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
            }`}
            title="Rotate Device Orientation"
          >
            <RotateCw size={14} />
          </button>

          <select
            value={scale}
            onChange={(e) => setScale(parseFloat(e.target.value))}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-xs font-mono text-[#0F172A] focus:outline-none"
          >
            <option value="0.65">65% Zoom</option>
            <option value="0.75">75% Zoom</option>
            <option value="0.85">85% Zoom</option>
            <option value="1.0">100% Zoom</option>
          </select>

          <button
            onClick={handleRefreshIframe}
            className="p-2 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#475569] transition-colors cursor-pointer"
            title="Reload Preview Frame"
          >
            <RefreshCw size={14} />
          </button>

          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#475569] hover:text-indigo-600 transition-colors"
            title="Open Live URL in New Tab"
          >
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-white border border-[#E2E8F0] text-xs text-[#64748B]">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={14} className="text-emerald-600" />
          <span className="font-semibold text-[#0F172A]">Simulated Viewport: {selectedPreset.name}</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono">
          <span>Target Width: <strong className="text-indigo-600">{effectiveWidth}px</strong></span>
          <span>Live Iframe Sandbox</span>
        </div>
      </div>

      <div className="w-full overflow-auto p-6 sm:p-8 rounded-2xl bg-[#EEF2F7] border border-[#CBD5E1] flex items-center justify-center min-h-[640px]">
        <div
          style={{
            width: `${effectiveWidth}px`,
            height: `${effectiveHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
          }}
          className="relative transition-all duration-300 rounded-[36px] p-3 bg-slate-900 border-4 border-slate-700 shadow-2xl shrink-0"
        >
          {selectedPreset.category === 'mobile' && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-3.5 bg-slate-950 rounded-full z-30 pointer-events-none" />
          )}

          <div className="w-full h-full rounded-[24px] overflow-hidden bg-white relative">
            <iframe
              key={iframeKey}
              src={targetUrl}
              title={`Responsive Preview - ${selectedPreset.name}`}
              className="w-full h-full border-0 select-auto"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default QualityResponsiveTester;

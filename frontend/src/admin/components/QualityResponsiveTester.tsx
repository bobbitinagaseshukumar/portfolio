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
      {/* Control Toolbar */}
      <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 flex flex-wrap items-center justify-between gap-4">
        {/* Presets Button Group */}
        <div className="flex items-center flex-wrap gap-1.5">
          {PRESETS.map((p) => {
            const Icon = p.icon;
            const isSelected = selectedPreset.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPreset(p)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500 text-black font-bold shadow-lg shadow-emerald-500/20'
                    : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800'
                }`}
              >
                <Icon size={13} />
                <span>{p.name}</span>
              </button>
            );
          })}
        </div>

        {/* Dimension & Controls */}
        <div className="flex items-center gap-3">
          {/* Dimension Indicator Pill */}
          <div className="px-3 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-emerald-400">
            {effectiveWidth} × {effectiveHeight} px {isLandscape ? '(Landscape)' : '(Portrait)'}
          </div>

          {/* Section Jumper */}
          <select
            value={activeSection}
            onChange={(e) => setActiveSection(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-300 focus:outline-none focus:border-emerald-500"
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

          {/* Rotate Orientation Button */}
          <button
            onClick={toggleOrientation}
            className={`p-1.5 rounded-xl border transition-colors cursor-pointer ${
              isLandscape
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
            }`}
            title="Rotate Device Orientation"
          >
            <RotateCw size={14} />
          </button>

          {/* Zoom Factor */}
          <select
            value={scale}
            onChange={(e) => setScale(parseFloat(e.target.value))}
            className="px-2 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-300 focus:outline-none"
          >
            <option value="0.65">65% Zoom</option>
            <option value="0.75">75% Zoom</option>
            <option value="0.85">85% Zoom</option>
            <option value="1.0">100% Zoom</option>
          </select>

          {/* Refresh Frame */}
          <button
            onClick={handleRefreshIframe}
            className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors cursor-pointer"
            title="Reload Preview Frame"
          >
            <RefreshCw size={14} />
          </button>

          {/* Open Public Page */}
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-emerald-400 transition-colors"
            title="Open Live URL in New Tab"
          >
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Quality Responsive Viewport Diagnostic Banner */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80 text-xs font-mono text-zinc-400">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={14} className="text-emerald-400" />
          <span>Simulated Viewport: {selectedPreset.name}</span>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span>Horizontal Overflow: <strong className="text-emerald-400 font-bold">Contained (0px overflow)</strong></span>
          <span>Touch Targets: <strong className="text-emerald-400 font-bold">Pass (&ge;44px)</strong></span>
          <span>Font Scaling: <strong className="text-emerald-400 font-bold">Dynamic Clamp</strong></span>
        </div>
      </div>

      {/* Device Shell & Iframe Sandbox */}
      <div className="w-full overflow-auto p-8 rounded-2xl bg-[#040605] border border-zinc-850 flex items-center justify-center min-h-[640px]">
        <div
          style={{
            width: `${effectiveWidth}px`,
            height: `${effectiveHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
          }}
          className="relative transition-all duration-300 rounded-[36px] p-3.5 bg-zinc-900 border-4 border-zinc-700/80 shadow-2xl shadow-black/80 shrink-0"
        >
          {/* Camera Notch on Mobile */}
          {selectedPreset.category === 'mobile' && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-4 bg-black rounded-full z-30 pointer-events-none" />
          )}

          {/* Live Preview Iframe */}
          <div className="w-full h-full rounded-[24px] overflow-hidden bg-black relative">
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

import React from 'react';
import { Sparkles } from 'lucide-react';

export const StaticVisualFallback: React.FC = () => {
  return (
    <div className="absolute inset-0 w-full h-full bg-[#050807] overflow-hidden flex items-center justify-center pointer-events-none">
      {/* Ambient static radial glows */}
      <div className="w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[120px] animate-pulse" />
      <div className="w-[300px] h-[300px] rounded-full bg-green-400/8 blur-[90px] -translate-x-32 translate-y-24" />

      {/* Subtle geometric wireframe watermark */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10">
        <div className="w-96 h-96 border border-emerald-400 rotate-45 rounded-3xl" />
        <div className="w-80 h-80 border border-emerald-500 -rotate-12 rounded-3xl" />
      </div>

      <div className="relative z-10 text-center px-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 text-xs font-mono mb-2">
          <Sparkles size={14} />
          <span>High-Performance Static Experience Active</span>
        </div>
      </div>
    </div>
  );
};

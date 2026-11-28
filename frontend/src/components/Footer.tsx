import React from 'react';
import { ArrowUp, Code2, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="outro" className="py-12 bg-[#040605] border-t border-emerald-950/60">
      <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Code2 size={16} />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-200">
              Naga Seshu Kumar
            </p>
            <p className="text-xs text-zinc-500 font-mono">
              B.Tech CSM • Vignan Lara Institute
            </p>
          </div>
        </div>

        <div className="text-xs text-zinc-500 text-center flex items-center gap-1.5">
          <span>Engineered with</span>
          <Heart size={14} className="text-emerald-500 fill-emerald-500 inline" />
          <span>Three.js WebGL & React. © {new Date().getFullYear()}</span>
        </div>

        <button
          onClick={scrollToTop}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-emerald-500/40 text-xs text-zinc-300 transition-all cursor-pointer"
        >
          <span>Back to Top</span>
          <ArrowUp size={14} className="text-emerald-400" />
        </button>
      </div>
    </footer>
  );
};

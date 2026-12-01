import React, { useState } from 'react';
import {
  Code2,
  Cpu,
  Database,
  Layers,
  Sparkles,
  ArrowUpRight,
  Terminal,
  ShieldCheck,
} from 'lucide-react';
import { useChapter } from '../engine3d/chapters/ChapterContext';

interface HeroVisualCenterpieceProps {
  cgpa?: string;
  graduationYear?: string;
  name?: string;
}

export const HeroVisualCenterpiece: React.FC<HeroVisualCenterpieceProps> = ({
  cgpa = '9.20',
  graduationYear = '2029',
  name = 'Naga Seshu Kumar',
}) => {
  const { navigateToSection } = useChapter();
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setTilt({ x, y });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      className="relative w-full max-w-[540px] mx-auto select-none py-6"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Multi-color Vibrant Backlight Mesh */}
      <div className="absolute -inset-4 bg-gradient-to-tr from-blue-500/20 via-indigo-500/15 to-violet-500/20 rounded-[40px] blur-3xl pointer-events-none" />
      <div className="absolute -bottom-6 -left-6 w-48 h-48 rounded-full bg-gradient-to-tr from-teal-400/20 to-emerald-400/15 blur-2xl pointer-events-none" />
      <div className="absolute -top-6 -right-4 w-44 h-44 rounded-full bg-gradient-to-bl from-amber-400/20 to-rose-400/15 blur-2xl pointer-events-none" />

      {/* Main 3D-tilting Interactive System Card */}
      <div
        style={{
          transform: `perspective(1000px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative z-10 rounded-3xl bg-white/95 backdrop-blur-md border border-[#CBD5E1] shadow-2xl shadow-indigo-950/10 overflow-hidden"
      >
        <div className="h-1.5 bg-gradient-to-r from-[#315EFB] via-[#7C3AED] to-[#0D9488]" />

        {/* Simulated Studio Window Bar */}
        <div className="px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <span className="text-[11px] font-mono font-bold text-[#475569] flex items-center gap-1.5">
            <Terminal size={12} className="text-indigo-600" />
            <span>seshu.architecture</span>
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-mono font-bold">
            Live
          </span>
        </div>

        <div className="p-6 space-y-5">
          {/* Interactive Pillar Stack */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => navigateToSection('projects')}
              className="group p-4 rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-blue-50 border border-indigo-200 hover:border-indigo-400 text-left transition-all hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                  <Code2 size={17} />
                </div>
                <ArrowUpRight size={15} className="text-indigo-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <span className="block text-xs font-extrabold text-[#0F172A]">Full-Stack Systems</span>
              <span className="block text-[11px] text-[#64748B] mt-0.5 font-mono">React • TypeScript • Node</span>
            </button>

            <button
              type="button"
              onClick={() => navigateToSection('skills')}
              className="group p-4 rounded-2xl bg-gradient-to-br from-teal-50 via-white to-emerald-50 border border-teal-200 hover:border-teal-400 text-left transition-all hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
                  <Cpu size={17} />
                </div>
                <ArrowUpRight size={15} className="text-teal-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <span className="block text-xs font-extrabold text-[#0F172A]">Applied AI &amp; ML</span>
              <span className="block text-[11px] text-[#64748B] mt-0.5 font-mono">Python • Data • Models</span>
            </button>

            <button
              type="button"
              onClick={() => navigateToSection('experience')}
              className="group p-4 rounded-2xl bg-gradient-to-br from-violet-50 via-white to-purple-50 border border-violet-200 hover:border-violet-400 text-left transition-all hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className="w-9 h-9 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-xs">
                  <Database size={17} />
                </div>
                <ArrowUpRight size={15} className="text-violet-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <span className="block text-xs font-extrabold text-[#0F172A]">PostgreSQL &amp; Cloud</span>
              <span className="block text-[11px] text-[#64748B] mt-0.5 font-mono">Neon DB • Express API</span>
            </button>

            <button
              type="button"
              onClick={() => navigateToSection('education')}
              className="group p-4 rounded-2xl bg-gradient-to-br from-amber-50 via-white to-orange-50 border border-amber-200 hover:border-amber-400 text-left transition-all hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                  <Layers size={17} />
                </div>
                <ArrowUpRight size={15} className="text-amber-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <span className="block text-xs font-extrabold text-[#0F172A]">3D Web &amp; UI Craft</span>
              <span className="block text-[11px] text-[#64748B] mt-0.5 font-mono">Three.js • Design Systems</span>
            </button>
          </div>

          {/* Code / Metric Highlight Strip */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white border border-[#CBD5E1] flex items-center justify-center text-indigo-600 shadow-2xs">
                <Sparkles size={15} />
              </div>
              <div>
                <span className="block text-xs font-extrabold text-[#0F172A]">{name} • CSE (AI &amp; ML)</span>
                <span className="block text-[11px] text-[#64748B] font-mono">Vignan&apos;s Lara Institute • {graduationYear}</span>
              </div>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-emerald-200 text-emerald-700 text-xs font-mono font-extrabold shadow-2xs">
              <ShieldCheck size={13} className="text-emerald-600" />
              <span>{cgpa} CGPA</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroVisualCenterpiece;

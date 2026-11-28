import React from 'react';
import { Sparkles, ArrowRight, Mail, GraduationCap, Award } from 'lucide-react';
import { GithubIcon } from './GithubIcon';

interface HeroProps {
  onExploreProjects: () => void;
  onContactClick: () => void;
  onReplayIntro: () => void;
}

export const HeroSection: React.FC<HeroProps> = ({
  onExploreProjects,
  onContactClick,
  onReplayIntro,
}) => {
  return (
    <section id="hero" className="relative min-h-screen pt-32 pb-20 flex items-center justify-center overflow-hidden">
      {/* Background Glow Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[350px] h-[350px] bg-green-500/8 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative z-10 flex flex-col items-center text-center">
        {/* Status Pill */}
        <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-mono tracking-wide mb-8 glow-green animate-bounce">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>B.Tech CSM Student • Aspiring Software Engineer</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold text-white tracking-tight leading-[1.1] mb-6">
          Hi, I&apos;m{' '}
          <span className="bg-gradient-to-r from-emerald-400 via-green-300 to-teal-400 bg-clip-text text-transparent text-glow">
            Naga Seshu Kumar
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg sm:text-xl text-zinc-400 max-w-3xl leading-relaxed mb-10">
          Computer Science & Machine Learning undergraduate at{' '}
          <span className="text-zinc-200 font-semibold">
            Vignan Lara Institute of Technology & Science
          </span>{' '}
          (Batch of 2029). Building scalable web architectures, modern interactive 3D web applications, and problem-solving software.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <button
            onClick={onExploreProjects}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-semibold text-sm shadow-lg hover:scale-105 transition-all glow-green cursor-pointer"
          >
            <span>Explore Projects</span>
            <ArrowRight size={16} />
          </button>

          <button
            onClick={onContactClick}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-emerald-500/30 hover:border-emerald-400 text-zinc-200 font-semibold text-sm hover:scale-105 transition-all cursor-pointer"
          >
            <Mail size={16} className="text-emerald-400" />
            <span>Get in Touch</span>
          </button>

          <button
            onClick={onReplayIntro}
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/20 text-emerald-300 font-semibold text-sm transition-all cursor-pointer"
          >
            <Sparkles size={16} className="text-emerald-400" />
            <span>Replay 3D Intro</span>
          </button>
        </div>

        {/* Academic Proof Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-3xl">
          <div className="p-6 rounded-2xl bg-zinc-950/70 border border-emerald-950/80 backdrop-blur-sm flex flex-col items-center">
            <div className="flex items-center gap-2 text-emerald-400 mb-2">
              <GraduationCap size={20} />
              <span className="text-2xl font-bold font-mono">9.2</span>
            </div>
            <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium">Academic CGPA</span>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-950/70 border border-emerald-950/80 backdrop-blur-sm flex flex-col items-center">
            <div className="flex items-center gap-2 text-emerald-400 mb-2">
              <Award size={20} />
              <span className="text-2xl font-bold font-mono">2029</span>
            </div>
            <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium">B.Tech CSM Target</span>
          </div>

          <div className="p-6 rounded-2xl bg-zinc-950/70 border border-emerald-950/80 backdrop-blur-sm flex flex-col items-center">
            <div className="flex items-center gap-2 text-emerald-400 mb-2">
              <GithubIcon size={20} />
              <span className="text-2xl font-bold font-mono">10+</span>
            </div>
            <span className="text-xs uppercase tracking-wider text-zinc-400 font-medium">Core Tech Skills</span>
          </div>
        </div>
      </div>
    </section>
  );
};

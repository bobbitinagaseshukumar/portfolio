import React, { useState } from 'react';
import { Film, Shield, Menu, X, Code2 } from 'lucide-react';
import { useChapter } from '../engine3d/chapters/ChapterContext';

interface NavbarProps {
  onReplayIntro: () => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onReplayIntro, onOpenAdmin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { activeChapter, navigateToSection } = useChapter();

  const navLinks = [
    { label: 'About', sectionId: 'about', chapterId: 'about' },
    { label: 'Skills', sectionId: 'skills', chapterId: 'skills' },
    { label: 'Projects', sectionId: 'projects', chapterId: 'projects' },
    { label: 'Experience', sectionId: 'experience', chapterId: 'experience' },
    { label: 'Education', sectionId: 'education', chapterId: 'education' },
    { label: 'Certifications', sectionId: 'certifications', chapterId: 'certifications' },
    { label: 'Resume', sectionId: 'resume', chapterId: 'resume' },
    { label: 'Journey', sectionId: 'learning', chapterId: 'learning' },
    { label: 'Achievements', sectionId: 'achievements', chapterId: 'achievements' },
    { label: 'Contact', sectionId: 'contact', chapterId: 'contact' },
  ];

  const handleLinkClick = (e: React.MouseEvent, sectionId: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigateToSection(sectionId);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#050807]/80 backdrop-blur-md border-b border-emerald-950/60">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Brand / Logo */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, 'hero')}
          className="flex items-center gap-3 group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:border-emerald-400 group-hover:scale-105 transition-all glow-green">
            <Code2 size={20} />
          </div>
          <div className="flex flex-col">
            <span className="font-bold tracking-wider text-base text-zinc-100 flex items-center gap-1.5">
              SESHU KUMAR
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse" />
            </span>
            <span className="text-[11px] text-emerald-500/90 tracking-widest uppercase font-mono">
              CSM • Vignan Lara
            </span>
          </div>
        </a>

        {/* Desktop Links with Active Chapter Pill */}
        <div className="hidden lg:flex items-center gap-6">
          {navLinks.map((link) => {
            const isActive = activeChapter.id === link.chapterId;
            return (
              <a
                key={link.label}
                href={`#${link.sectionId}`}
                onClick={(e) => handleLinkClick(e, link.sectionId)}
                className={`text-xs font-mono tracking-wider transition-all px-3 py-1.5 rounded-lg ${
                  isActive
                    ? 'text-emerald-300 bg-emerald-950/80 border border-emerald-500/40'
                    : 'text-zinc-400 hover:text-emerald-400'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={onReplayIntro}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-500/30 hover:border-emerald-400/60 text-emerald-400 text-xs font-semibold tracking-wide transition-all shadow-sm cursor-pointer"
            title="Watch 3D Intro"
          >
            <Film size={15} />
            <span>3D Intro</span>
          </button>

          <button
            onClick={onOpenAdmin}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/60 hover:border-emerald-500/40 text-zinc-300 text-xs font-semibold tracking-wide transition-all cursor-pointer"
            title="Open Admin Portal"
          >
            <Shield size={14} className="text-emerald-400" />
            <span>Admin</span>
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 rounded-lg bg-zinc-900 border border-emerald-950 text-zinc-300"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#060a08] border-b border-emerald-950 px-6 py-6 flex flex-col gap-3">
          {navLinks.map((link) => {
            const isActive = activeChapter.id === link.chapterId;
            return (
              <a
                key={link.label}
                href={`#${link.sectionId}`}
                onClick={(e) => handleLinkClick(e, link.sectionId)}
                className={`text-sm py-1.5 px-3 rounded-lg font-mono ${
                  isActive
                    ? 'text-emerald-300 bg-emerald-950/80 border border-emerald-500/40'
                    : 'text-zinc-300 hover:text-emerald-400'
                }`}
              >
                {link.label}
              </a>
            );
          })}
          <div className="pt-4 border-t border-zinc-800/80 flex flex-col gap-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onReplayIntro();
              }}
              className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-emerald-950 border border-emerald-500/30 text-emerald-400 text-sm font-medium"
            >
              <Film size={16} />
              <span>Watch 3D Intro</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-300 text-sm font-medium"
            >
              <Shield size={16} className="text-emerald-400" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

import React, { useState, useEffect } from 'react';
import { Menu, X, Shield, FileText, Mail } from 'lucide-react';
import { useChapter } from '../engine3d/chapters/ChapterContext';

interface NavbarProps {
  onReplayIntro?: () => void;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAdmin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { activeChapter, navigateToSection } = useChapter();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', sectionId: 'hero', chapterId: 'hero' },
    { label: 'About', sectionId: 'about', chapterId: 'about' },
    { label: 'Skills', sectionId: 'skills', chapterId: 'skills' },
    { label: 'Projects', sectionId: 'projects', chapterId: 'projects' },
    { label: 'Education', sectionId: 'education', chapterId: 'education' },
    { label: 'Experience', sectionId: 'experience', chapterId: 'experience' },
    { label: 'Achievements', sectionId: 'achievements', chapterId: 'achievements' },
    { label: 'Certifications', sectionId: 'certifications', chapterId: 'certifications' },
  ];

  const handleLinkClick = (e: React.MouseEvent, sectionId: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    navigateToSection(sectionId);
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 bg-white ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E8E8E8] shadow-subtle'
          : 'border-b border-[#EEEEEE]'
      }`}
    >
      <div className="max-w-[1240px] mx-auto px-6 h-[72px] flex items-center justify-between">
        {/* Brand / Logo */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, 'hero')}
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="w-9 h-9 rounded-xl bg-[#111111] text-white flex items-center justify-center font-bold text-xs tracking-wider group-hover:bg-[#315EFB] transition-colors">
            NS
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-sm sm:text-base text-[#111111] tracking-tight group-hover:text-[#315EFB] transition-colors">
              Naga Seshu Kumar
            </span>
            <span className="text-[11px] text-[#8A8A8A] font-medium leading-none">
              Full Stack Developer
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <div className="hidden xl:flex items-center gap-1.5 lg:gap-2">
          {navLinks.map((link) => {
            const isActive = activeChapter?.id === link.chapterId;
            return (
              <a
                key={link.label}
                href={`#${link.sectionId}`}
                onClick={(e) => handleLinkClick(e, link.sectionId)}
                className={`text-[14px] font-medium transition-colors px-3 py-1.5 rounded-lg ${
                  isActive
                    ? 'text-[#315EFB] font-semibold bg-[#EBF0FF]'
                    : 'text-[#606060] hover:text-[#111111] hover:bg-[#F1F3F6]'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </div>

        {/* Right Action Buttons */}
        <div className="hidden md:flex items-center gap-2.5">
          <a
            href="#resume"
            onClick={(e) => handleLinkClick(e, 'resume')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#111111] bg-white border border-[#E8E8E8] hover:bg-[#F7F8FA] hover:border-[#D0D0D0] transition-all cursor-pointer"
          >
            <FileText size={13} className="text-[#606060]" />
            <span>Resume</span>
          </a>

          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, 'contact')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#111111] hover:bg-[#315EFB] transition-colors cursor-pointer shadow-subtle"
          >
            <Mail size={13} />
            <span>Contact</span>
          </a>

          <button
            onClick={onOpenAdmin}
            className="p-2 rounded-xl text-[#8A8A8A] hover:text-[#111111] hover:bg-[#F1F3F6] transition-colors cursor-pointer"
            title="Admin Portal"
            aria-label="Open Admin Dashboard"
          >
            <Shield size={16} />
          </button>
        </div>

        {/* Mobile Toggle Button */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={onOpenAdmin}
            className="p-2 rounded-lg text-[#8A8A8A] hover:text-[#111111]"
            aria-label="Admin Portal"
          >
            <Shield size={18} />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-[#111111] hover:bg-[#F1F3F6] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#E8E8E8] px-6 py-5 shadow-lg animate-in fade-in duration-150">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive = activeChapter?.id === link.chapterId;
              return (
                <a
                  key={link.label}
                  href={`#${link.sectionId}`}
                  onClick={(e) => handleLinkClick(e, link.sectionId)}
                  className={`text-sm py-2.5 px-3.5 rounded-xl font-medium transition-colors ${
                    isActive
                      ? 'text-[#315EFB] bg-[#EBF0FF] font-semibold'
                      : 'text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </div>

          <div className="pt-4 mt-3 border-t border-[#E8E8E8] grid grid-cols-2 gap-3">
            <a
              href="#resume"
              onClick={(e) => handleLinkClick(e, 'resume')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-[#111111] bg-[#F7F8FA] border border-[#E8E8E8]"
            >
              <FileText size={14} />
              <span>Resume</span>
            </a>
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, 'contact')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-white bg-[#111111] hover:bg-[#315EFB]"
            >
              <Mail size={14} />
              <span>Contact</span>
            </a>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

import React, { useState, useEffect } from 'react';
import { Menu, X, Shield, FileText, Mail, ExternalLink } from 'lucide-react';
import { useChapter } from '../engine3d/chapters/ChapterContext';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';
import { navigationService } from '../services/navigationService';

interface NavbarProps {
  onReplayIntro?: () => void;
  onOpenAdmin: () => void;
}

const DEFAULT_NAV_LINKS = [
  { id: '1', label: 'Home', url: '#hero', sectionAnchor: 'hero', isExternal: false, badgeText: null },
  { id: '2', label: 'About', url: '#about', sectionAnchor: 'about', isExternal: false, badgeText: null },
  { id: '3', label: 'Skills', url: '#skills', sectionAnchor: 'skills', isExternal: false, badgeText: null },
  { id: '4', label: 'Projects', url: '#projects', sectionAnchor: 'projects', isExternal: false, badgeText: null },
  { id: '5', label: 'Education', url: '#education', sectionAnchor: 'education', isExternal: false, badgeText: null },
  { id: '6', label: 'Experience', url: '#experience', sectionAnchor: 'experience', isExternal: false, badgeText: null },
  { id: '7', label: 'Achievements', url: '#achievements', sectionAnchor: 'achievements', isExternal: false, badgeText: null },
  { id: '8', label: 'Certifications', url: '#certifications', sectionAnchor: 'certifications', isExternal: false, badgeText: null },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenAdmin }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dynamicNav, setDynamicNav] = useState<any[]>(DEFAULT_NAV_LINKS);
  const { activeChapter, navigateToSection } = useChapter();
  const { getSectionFont } = useAppearance();
  const { getSection } = useSiteConfig();
  const navFont = getSectionFont('navbar');
  const cfg = resolveSectionConfig(getSection('header'), { paddingClass: 'py-3' });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    navigationService
      .getPublicNav()
      .then((items) => {
        if (items && items.length > 0) {
          setDynamicNav(
            items.map((i) => ({
              id: i.id,
              label: i.label,
              url: i.url,
              sectionAnchor: i.sectionAnchor || i.url.replace(/^#/, '').replace(/^\/#/, ''),
              isExternal: i.isExternal,
              badgeText: i.badgeText,
              target: i.target,
            }))
          );
        }
      })
      .catch(() => {});
  }, []);

  const handleLinkClick = (e: React.MouseEvent, sectionId: string, isExternal?: boolean, url?: string) => {
    if (isExternal && url) {
      return; // Standard external link
    }
    e.preventDefault();
    setMobileMenuOpen(false);
    navigateToSection(sectionId);
  };

  return (
    <nav
      style={{
        fontFamily: navFont.fontFamily ? `'${navFont.fontFamily}', system-ui, sans-serif` : 'var(--font-section-navbar)',
      }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-sm py-2'
          : 'bg-white/80 backdrop-blur-xs border-b border-[#F1F5F9] py-3'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-6 h-14 flex items-center justify-between">
        {/* Brand Monogram & Name */}
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, 'hero')}
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#315EFB] via-[#6366F1] to-[#06B6D4] text-white flex items-center justify-center font-bold text-sm tracking-wider shadow-md shadow-[#315EFB]/20 group-hover:scale-105 transition-transform">
            {cfg.content.brandMonogram || 'NS'}
          </div>
          <div className="flex flex-col text-left">
            <span className="font-extrabold text-sm sm:text-base text-[#0F172A] tracking-tight group-hover:text-[#315EFB] transition-colors">
              {cfg.content.brandName || 'Naga Seshu Kumar'}
            </span>
            <span className="text-[11px] text-[#64748B] font-medium leading-none">
              {cfg.content.brandSubtitle || 'Full Stack & AI Developer'}
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
          {dynamicNav.map((link) => {
            const isActive = activeChapter?.id === link.sectionAnchor;
            return (
              <a
                key={link.id || link.label}
                href={link.url}
                target={link.isExternal ? '_blank' : '_self'}
                rel={link.isExternal ? 'noreferrer' : undefined}
                onClick={(e) => handleLinkClick(e, link.sectionAnchor, link.isExternal, link.url)}
                className={`text-[13px] font-semibold transition-all px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'text-[#315EFB] bg-[#EFF6FF] border border-[#BFDBFE] shadow-2xs'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <span>{link.label}</span>
                {link.badgeText && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-[#EFF6FF] text-[#315EFB] border border-[#BFDBFE]">
                    {link.badgeText}
                  </span>
                )}
                {link.isExternal && <ExternalLink size={11} className="opacity-60" />}
              </a>
            );
          })}
        </div>

        {/* Right Action Buttons */}
        <div className="hidden md:flex items-center gap-2.5">
          <a
            href="#resume"
            onClick={(e) => handleLinkClick(e, 'resume')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] hover:border-[#94A3B8] transition-all cursor-pointer shadow-2xs hover:-translate-y-0.5"
          >
            <FileText size={13} className="text-[#315EFB]" />
            <span>Resume</span>
          </a>

          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, 'contact')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#315EFB] to-[#4F46E5] hover:from-[#254ED9] hover:to-[#4338CA] transition-all cursor-pointer shadow-sm shadow-[#315EFB]/25 hover:-translate-y-0.5"
          >
            <Mail size={13} />
            <span>{cfg.content.ctaLabel || 'Contact'}</span>
          </a>

          <button
            onClick={onOpenAdmin}
            className="p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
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
            className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A]"
            aria-label="Admin Portal"
          >
            <Shield size={18} />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 top-16 bg-slate-900/25 backdrop-blur-xs z-30 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="lg:hidden relative z-40 bg-white/98 backdrop-blur-md border-b border-[#E2E8F0] px-6 py-5 shadow-xl animate-in fade-in duration-200">
          <div className="flex flex-col gap-1.5">
            {dynamicNav.map((link) => {
              const isActive = activeChapter?.id === link.sectionAnchor;
              return (
                <a
                  key={link.id || link.label}
                  href={link.url}
                  target={link.isExternal ? '_blank' : '_self'}
                  rel={link.isExternal ? 'noreferrer' : undefined}
                  onClick={(e) => handleLinkClick(e, link.sectionAnchor, link.isExternal, link.url)}
                  className={`text-sm py-2.5 px-4 rounded-xl font-semibold transition-all flex items-center justify-between ${
                    isActive
                      ? 'text-[#315EFB] bg-[#EFF6FF] border border-[#BFDBFE]'
                      : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>{link.label}</span>
                    {link.isExternal && <ExternalLink size={12} className="opacity-60" />}
                  </div>
                  {link.badgeText && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#EFF6FF] text-[#315EFB] border border-[#BFDBFE]">
                      {link.badgeText}
                    </span>
                  )}
                </a>
              );
            })}
          </div>

          <div className="pt-4 mt-3 border-t border-[#E2E8F0] grid grid-cols-2 gap-3">
            <a
              href="#resume"
              onClick={(e) => handleLinkClick(e, 'resume')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1]"
            >
              <FileText size={14} className="text-[#315EFB]" />
              <span>Resume</span>
            </a>
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, 'contact')}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#315EFB] to-[#4F46E5]"
            >
              <Mail size={14} />
              <span>Contact</span>
            </a>
          </div>
          </div>
        </>
      )}
    </nav>
  );
};

export default Navbar;

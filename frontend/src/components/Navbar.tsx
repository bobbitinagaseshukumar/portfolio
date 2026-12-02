import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, FileText, Mail, ExternalLink } from 'lucide-react';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';
import { navigationService } from '../services/navigationService';
import { triggerResumeDownload } from '../utils/resumeDownload';

interface NavbarProps {
  onReplayIntro?: () => void;
  onOpenAdmin?: () => void;
}

const DEFAULT_NAV_LINKS = [
  { id: 'home', label: 'Home', url: '/', sectionAnchor: 'hero', isExternal: false, badgeText: null, target: '_self' },
  { id: 'about', label: 'About', url: '/about', sectionAnchor: 'about', isExternal: false, badgeText: null, target: '_self' },
  { id: 'skills', label: 'Skills', url: '/skills', sectionAnchor: 'skills', isExternal: false, badgeText: null, target: '_self' },
  { id: 'projects', label: 'Projects', url: '/projects', sectionAnchor: 'projects', isExternal: false, badgeText: null, target: '_self' },
  { id: 'experience', label: 'Experience', url: '/experience', sectionAnchor: 'experience', isExternal: false, badgeText: null, target: '_self' },
  { id: 'resume', label: 'Resume', url: '/resume', sectionAnchor: 'resume', isExternal: false, badgeText: null, target: '_self' },
  { id: 'contact', label: 'Contact', url: '/contact', sectionAnchor: 'contact', isExternal: false, badgeText: null, target: '_self' },
];

const ANCHOR_TO_ROUTE: Record<string, string> = {
  hero: '/',
  about: '/about',
  'quick-profile': '/about',
  skills: '/skills',
  projects: '/projects',
  education: '/education',
  experience: '/experience',
  achievements: '/achievements',
  certifications: '/certifications',
  resume: '/resume',
  contact: '/contact',
};

function scrollToSectionElement(sectionId: string) {
  if (typeof document === 'undefined') return;
  if (sectionId === 'hero' || sectionId === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }
  const target = document.getElementById(sectionId);
  if (target) {
    const navOffset = 84;
    const y = target.getBoundingClientRect().top + window.scrollY - navOffset;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }
}

export const Navbar: React.FC<NavbarProps> = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [dynamicNav, setDynamicNav] = useState<any[]>(DEFAULT_NAV_LINKS);
  const [resumeToast, setResumeToast] = useState<string | null>(null);
  const { getSectionFont, assignments } = useAppearance();
  const { getSection, isDraftPreview } = useSiteConfig();
  const navFont = getSectionFont('navbar');
  const brandAssign = assignments?.brand_name;
  const navAssign = assignments?.navigation;
  const cfg = resolveSectionConfig(getSection('header'), { paddingClass: 'py-3' });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll-spy across real DOM sections so active navigation always highlights accurately
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    const observedIds = ['hero', 'about', 'skills', 'projects', 'education', 'experience', 'achievements', 'certifications', 'resume', 'contact'];
    const elements = observedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    const cleanPath = location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (!cleanPath) {
      setActiveSection('hero');
    } else if (ANCHOR_TO_ROUTE[cleanPath]) {
      setActiveSection(cleanPath);
    }
  }, [location.pathname]);

  useEffect(() => {
    navigationService
      .getPublicNav()
      .then((items) => {
        if (items && items.length > 0) {
          const seenAnchors = new Set<string>();
          const mapped = items
            .map((i) => {
              const anchor = (i.sectionAnchor || i.url.replace(/^\/?#?/, '') || 'hero').toLowerCase();
              return {
                id: i.id,
                label: i.label,
                url: i.isExternal ? i.url : (ANCHOR_TO_ROUTE[anchor] || `/${anchor}`),
                sectionAnchor: anchor,
                isExternal: i.isExternal,
                badgeText: i.badgeText,
                target: i.target,
              };
            })
            .filter((item) => {
              if (item.isExternal) return true;
              if (seenAnchors.has(item.sectionAnchor)) return false;
              seenAnchors.add(item.sectionAnchor);
              return true;
            });

          // Ensure Home link exists cleanly first
          if (!seenAnchors.has('hero')) {
            mapped.unshift(DEFAULT_NAV_LINKS[0]);
          }
          setDynamicNav(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const handleLinkClick = useCallback(
    (e: React.MouseEvent, sectionId: string, isExternal?: boolean, url?: string) => {
      if (isExternal && url) {
        return;
      }
      e.preventDefault();
      setMobileMenuOpen(false);
      const anchor = (sectionId || 'hero').replace(/^#/, '').toLowerCase();
      setActiveSection(anchor);

      if (!isDraftPreview) {
        const targetRoute = ANCHOR_TO_ROUTE[anchor] || '/';
        if (location.pathname !== targetRoute) {
          navigate(targetRoute);
        }
      }
      scrollToSectionElement(anchor);
    },
    [isDraftPreview, location.pathname, navigate]
  );

  const handleHeaderResumeAction = async (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setResumeToast(null);
    const result = await triggerResumeDownload();
    if (!result.ok) {
      setResumeToast(result.message);
      setTimeout(() => setResumeToast(null), 5000);
      if (!isDraftPreview) navigate('/resume');
      scrollToSectionElement('resume');
    }
  };

  return (
    <nav
      style={{
        fontFamily: navAssign?.fontFamily
          ? `'${navAssign.fontFamily}', system-ui, sans-serif`
          : navFont.fontFamily
          ? `'${navFont.fontFamily}', system-ui, sans-serif`
          : 'var(--font-nav, var(--font-section-navbar))',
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
            <span
              data-brand-name="true"
              style={{
                fontFamily: brandAssign?.fontFamily
                  ? `'${brandAssign.fontFamily}', system-ui, sans-serif`
                  : 'var(--font-brand-name)',
                fontWeight: brandAssign?.fontWeight || 800,
                letterSpacing: brandAssign?.letterSpacing || '-0.02em',
                textTransform: brandAssign?.textTransform || 'none',
                color: brandAssign?.textColor || 'var(--color-heading, #0F172A)',
              }}
              className="font-extrabold text-sm sm:text-base tracking-tight group-hover:text-[var(--color-primary,#315EFB)] transition-colors"
            >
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
            const isActive = activeSection === link.sectionAnchor;
            return (
              <a
                key={link.id || link.label}
                href={link.url}
                target={link.isExternal ? '_blank' : '_self'}
                rel={link.isExternal ? 'noreferrer' : undefined}
                onClick={(e) => handleLinkClick(e, link.sectionAnchor, link.isExternal, link.url)}
                aria-current={isActive ? 'page' : undefined}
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

        {/* Right Action Buttons (Public Website - No Admin/Login Link) */}
        <div className="hidden md:flex items-center gap-2.5">
          <a
            href="/resume"
            onClick={handleHeaderResumeAction}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] hover:bg-[#F8FAFC] hover:border-[#94A3B8] transition-all cursor-pointer shadow-2xs hover:-translate-y-0.5"
          >
            <FileText size={13} className="text-[#315EFB]" />
            <span>Resume</span>
          </a>

          <a
            href="/contact"
            onClick={(e) => handleLinkClick(e, 'contact')}
            style={{
              backgroundColor: 'var(--color-btn-bg, #315EFB)',
              color: 'var(--color-btn-text, #FFFFFF)',
              fontFamily: 'var(--font-button)',
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold hover:opacity-90 transition-all cursor-pointer shadow-sm hover:-translate-y-0.5"
          >
            <Mail size={13} />
            <span>{cfg.content.ctaLabel || 'Contact'}</span>
          </a>
        </div>

        {/* Mobile Toggle Button */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {resumeToast && (
        <div className="max-w-[1280px] mx-auto px-6 pb-2">
          <div className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2">
            {resumeToast}
          </div>
        </div>
      )}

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
              const isActive = activeSection === link.sectionAnchor;
              return (
                <a
                  key={link.id || link.label}
                  href={link.url}
                  target={link.isExternal ? '_blank' : '_self'}
                  rel={link.isExternal ? 'noreferrer' : undefined}
                  onClick={(e) => handleLinkClick(e, link.sectionAnchor, link.isExternal, link.url)}
                  aria-current={isActive ? 'page' : undefined}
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
              href="/resume"
              onClick={handleHeaderResumeAction}
              className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1]"
            >
              <FileText size={14} className="text-[#315EFB]" />
              <span>Resume</span>
            </a>
            <a
              href="/contact"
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

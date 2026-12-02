import React, { useState } from 'react';
import { ArrowRight, Download, MapPin, GraduationCap, Sparkles, ExternalLink, Mail } from 'lucide-react';
import { useProfile } from '../hooks/useProfile';
import { useResumes } from '../hooks/useResumes';
import { useCustomLinks } from '../context/CustomLinksContext';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';
import { HeroVisualCenterpiece } from './HeroVisualCenterpiece';
import { triggerResumeDownload } from '../utils/resumeDownload';
import { websiteEditorService } from '../services/websiteEditorService';

interface HeroProps {
  onExploreProjects: () => void;
  onContactClick: () => void;
  onReplayIntro?: () => void;
}

export const HeroSection: React.FC<HeroProps> = ({
  onExploreProjects,
  onContactClick,
}) => {
  const { profile } = useProfile();
  const { defaultResume } = useResumes();
  const { getLinksForLocation, trackClick } = useCustomLinks();
  const { getSectionFont, assignments } = useAppearance();
  const { getSection, isElementVisible } = useSiteConfig();
  const heroCfg = resolveSectionConfig(getSection('hero'), { paddingClass: 'pb-20' });

  const heroHeadingFont = getSectionFont('hero_heading');
  const heroDescFont = getSectionFont('hero_desc');
  const heroHeadlineAssign = assignments?.hero_headline;
  const brandNameAssign = assignments?.brand_name;
  const bodyAssign = assignments?.body;
  const resolvedFont =
    heroCfg.sectionStyle.fontFamily ||
    (heroHeadlineAssign?.fontFamily
      ? `'${heroHeadlineAssign.fontFamily}', system-ui, sans-serif`
      : heroHeadingFont.fontFamily
      ? `'${heroHeadingFont.fontFamily}', system-ui, sans-serif`
      : 'var(--font-hero-headline)');
  const heroLinks = getLinksForLocation('hero');

  const [isDownloadingResume, setIsDownloadingResume] = useState(false);
  const [resumeNotice, setResumeNotice] = useState<string | null>(null);

  const handleDownloadResume = async () => {
    if (isDownloadingResume) return;
    setIsDownloadingResume(true);
    setResumeNotice(null);
    const result = await triggerResumeDownload(defaultResume);
    setIsDownloadingResume(false);
    if (!result.ok) {
      setResumeNotice(result.message);
      const resumeElement = document.getElementById('resume');
      if (resumeElement) {
        resumeElement.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section
      id="hero"
      style={{
        backgroundColor: 'var(--color-background, #FFFFFF)',
        ...heroCfg.sectionStyle,
      }}
      className={`relative min-h-[92vh] pt-32 sm:pt-36 ${heroCfg.paddingClass} flex items-center overflow-hidden`}
    >
      {/* 1. Luminous Ambient Background Lighting (White canvas with rich colored light rays) */}
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-gradient-to-br from-[#315EFB]/8 via-[#A855F7]/8 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 -left-20 w-80 h-80 rounded-full bg-gradient-to-tr from-[#06B6D4]/7 via-[#3B82F6]/6 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-gradient-to-tl from-[#F59E0B]/5 to-transparent blur-3xl pointer-events-none -z-10" />

      {/* Modern, crisp subtle geometric pattern */}
      <div
        className="absolute inset-0 opacity-[0.45] pointer-events-none -z-10"
        style={{
          backgroundImage: 'radial-gradient(#E2E8F0 1.2px, transparent 1.2px)',
          backgroundSize: '32px 32px',
        }}
      />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          
          {/* Left Column: Editorial Typography, Personal Identity & CTAs (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            
            {/* Top Interactive Status Pill */}
            {isElementVisible('hero', 'badge') && (
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#F0FDF4] to-[#EFF6FF] border border-[#BFDBFE] text-xs font-mono font-medium text-[#1E3A8A] mb-6 shadow-xs hover:border-[#3B82F6] transition-all">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="font-semibold text-emerald-800">
                {heroCfg.content.availability || profile.availabilityStatus || 'Available for Projects & Internships'}
              </span>
              <span className="text-[#94A3B8]">·</span>
              <span className="text-[#3B82F6] font-bold">Class of {profile.graduationYear || '2029'}</span>
            </div>
            )}

            {/* Main Editorial Headline */}
            {isElementVisible('hero', 'headline') && (
            <h1
              style={{
                fontFamily: resolvedFont,
                fontWeight: heroHeadlineAssign?.fontWeight || heroHeadingFont.fontWeight || 800,
                letterSpacing: heroHeadlineAssign?.letterSpacing || heroHeadingFont.letterSpacing || '-0.035em',
                textTransform: heroHeadlineAssign?.textTransform || 'none',
                color:
                  (heroCfg.settings.headingColorOverride as string) ||
                  heroHeadlineAssign?.textColor ||
                  'var(--color-heading, #0F172A)',
              }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] mb-5"
            >
              {heroCfg.heading ? (
                heroCfg.heading
              ) : (
                <>
                  Building digital experiences that{' '}
                  <span
                    style={{
                      backgroundImage:
                        'linear-gradient(90deg, var(--color-gradient-start, #315EFB), var(--color-gradient-end, #7C3AED))',
                    }}
                    className="bg-clip-text text-transparent"
                  >
                    feel different.
                  </span>
                </>
              )}
            </h1>
            )}

            {/* Subtitle / Real Identity */}
            {isElementVisible('hero', 'subtitle') && (
            <div className="text-xl sm:text-2xl font-semibold text-[#334155] mb-4 flex flex-wrap items-center gap-2">
              <span>Hi, I&apos;m</span>
              <span
                data-hero-brand-name="true"
                style={{
                  fontFamily: brandNameAssign?.fontFamily
                    ? `'${brandNameAssign.fontFamily}', system-ui, sans-serif`
                    : 'var(--font-brand-name)',
                  fontWeight: brandNameAssign?.fontWeight || 700,
                  letterSpacing: brandNameAssign?.letterSpacing || '-0.02em',
                  textTransform: brandNameAssign?.textTransform || 'none',
                  color: brandNameAssign?.textColor || 'var(--color-heading, #0F172A)',
                  backgroundColor: 'var(--color-selection, #EEF2FF)',
                }}
                className="font-bold px-2.5 py-0.5 rounded-lg border border-[#C7D2FE]"
              >
                {heroCfg.content.nameBadge || profile.name || 'Naga Seshu Kumar'}
              </span>
              <span className="text-base text-[#64748B] font-normal">
                — {heroCfg.subtitle || 'Full Stack & Applied AI Developer'}
              </span>
            </div>
            )}

            {/* Editorial Bio */}
            {isElementVisible('hero', 'introDescription') && (
            <p
              style={{
                fontFamily: bodyAssign?.fontFamily
                  ? `'${bodyAssign.fontFamily}', system-ui, sans-serif`
                  : heroDescFont.fontFamily
                  ? `'${heroDescFont.fontFamily}', system-ui, sans-serif`
                  : 'var(--font-body)',
                color: bodyAssign?.textColor || 'var(--color-body, #64748B)',
              }}
              className="text-base sm:text-lg leading-relaxed mb-8 max-w-xl font-normal"
            >
              {heroCfg.content.summary ||
                profile.shortIntro ||
                'Computer Science & Machine Learning undergraduate with a passion for architecting resilient web applications, distributed APIs, and performant interactive interfaces.'}
            </p>
            )}

            {/* Action Buttons Strip */}
            <div className="flex flex-wrap items-center gap-3.5 mb-7 w-full sm:w-auto">
              {isElementVisible('hero', 'exploreButton') && (
              <button
                onClick={onExploreProjects}
                style={{
                  backgroundColor: 'var(--color-btn-bg, #315EFB)',
                  color: 'var(--color-btn-text, #FFFFFF)',
                  fontFamily: 'var(--font-button)',
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl hover:opacity-90 font-semibold text-sm transition-all duration-200 shadow-md hover:-translate-y-0.5 cursor-pointer"
              >
                <span>{heroCfg.content.primaryBtnText || 'Explore Projects'}</span>
                <ArrowRight size={16} />
              </button>
              )}

              {isElementVisible('hero', 'resumeButton') && (
              <button
                onClick={handleDownloadResume}
                disabled={isDownloadingResume}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] font-semibold text-sm transition-all duration-200 cursor-pointer shadow-xs hover:border-[#94A3B8] hover:-translate-y-0.5 disabled:opacity-60"
              >
                <Download size={15} className="text-[#315EFB]" />
                <span>{isDownloadingResume ? 'Preparing PDF...' : (heroCfg.content.secondaryBtnText || 'Download Resume')}</span>
              </button>
              )}

              {isElementVisible('hero', 'contactButton') && (
              <button
                onClick={onContactClick}
                className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl text-sm font-semibold text-[#315EFB] hover:text-[#1E40AF] hover:bg-[#EFF6FF] transition-all cursor-pointer"
              >
                <Mail size={16} />
                <span>Contact Me</span>
              </button>
              )}
            </div>
            {resumeNotice && (
              <p className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 inline-block">
                {resumeNotice}
              </p>
            )}

            {/* Dynamic Social & External Profiles */}
            {heroLinks.length > 0 && isElementVisible('hero', 'socialLinks') && (
              <div className="flex flex-wrap items-center gap-2 mb-8">
                <span className="text-xs font-mono uppercase tracking-wider text-[#94A3B8] mr-1">
                  Connect:
                </span>
                {heroLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target={link.openInNewTab ? '_blank' : '_self'}
                    rel="noreferrer"
                    onClick={() => trackClick(link.id)}
                    title={link.tooltipText || link.title || link.platform}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#315EFB]/40 text-xs font-semibold text-[#1E293B] hover:text-[#315EFB] transition shadow-xs group"
                  >
                    <span>{link.platform}</span>
                    {link.badgeText && (
                      <span className="px-1.5 py-0.2 bg-[#EFF6FF] text-[#315EFB] border border-[#BFDBFE] rounded text-[10px] font-mono">
                        {link.badgeText}
                      </span>
                    )}
                    {link.url.startsWith('http') && (
                      <ExternalLink size={10} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                    )}
                  </a>
                ))}
              </div>
            )}

            {/* Bottom Personal Information Pill Grid (Replacing boring gray row) */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex items-center gap-3 p-3 px-4 rounded-xl bg-white border border-[#E2E8F0] shadow-xs">
                <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#315EFB] flex items-center justify-center shrink-0">
                  <GraduationCap size={16} />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                    Academic Degree
                  </span>
                  <span className="block text-xs font-bold text-[#0F172A] truncate">
                    {profile.degree || 'B.Tech CSM'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 px-4 rounded-xl bg-white border border-[#E2E8F0] shadow-xs">
                <div className="w-8 h-8 rounded-lg bg-[#F5F3FF] text-[#8B5CF6] flex items-center justify-center shrink-0">
                  <Sparkles size={16} />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                    Current CGPA
                  </span>
                  <span className="block text-xs font-bold text-[#0F172A]">
                    {profile.cgpa || '9.2'} / 10.0 Standing
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 px-4 rounded-xl bg-white border border-[#E2E8F0] shadow-xs">
                <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-emerald-600 flex items-center justify-center shrink-0">
                  <MapPin size={16} />
                </div>
                <div className="min-w-0">
                  <span className="block text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                    Location
                  </span>
                  <span className="block text-xs font-bold text-[#0F172A] truncate">
                    {profile.location || 'Andhra Pradesh, India'}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Custom Uploaded Media or 3D Visual Centerpiece (5 cols) */}
          {isElementVisible('hero', 'illustrationCard') && (
          <div className="lg:col-span-5 flex justify-center items-center">
            {heroCfg.mediaUrl ? (
              <div className="w-full max-w-md rounded-3xl overflow-hidden border border-[#E2E8F0] shadow-xl bg-white p-3">
                <img
                  src={websiteEditorService.resolveMediaUrl(heroCfg.mediaUrl)}
                  alt={heroCfg.content.mediaAlt || heroCfg.content.nameBadge || 'Hero visual'}
                  className="w-full h-auto max-h-[420px] object-cover rounded-2xl"
                />
              </div>
            ) : (
              <HeroVisualCenterpiece
                cgpa={profile.cgpa || '9.2'}
                graduationYear={profile.graduationYear || '2029'}
                name={heroCfg.content.nameBadge || profile.name || 'Naga Seshu Kumar'}
              />
            )}
          </div>
          )}

        </div>
      </div>
    </section>
  );
};

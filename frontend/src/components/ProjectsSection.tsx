import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ExternalLink, ArrowRight, FolderKanban, Star, Layers, Code2 } from 'lucide-react';
import { GithubIcon } from './GithubIcon';
import TechIcon from './TechIcon';
import { useProjects } from '../hooks/useProjects';
import { analyticsTracker } from '../services/analyticsTracker';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';

const CARD_ACCENTS = [
  {
    borderHover: 'hover:border-blue-400',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    bar: 'from-blue-500 to-cyan-500',
    btnHover: 'hover:bg-blue-600',
  },
  {
    borderHover: 'hover:border-purple-400',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    bar: 'from-purple-500 to-indigo-500',
    btnHover: 'hover:bg-purple-600',
  },
  {
    borderHover: 'hover:border-emerald-400',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bar: 'from-emerald-500 to-teal-500',
    btnHover: 'hover:bg-emerald-600',
  },
  {
    borderHover: 'hover:border-amber-400',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    bar: 'from-amber-500 to-orange-500',
    btnHover: 'hover:bg-amber-600',
  },
  {
    borderHover: 'hover:border-rose-400',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    bar: 'from-rose-500 to-pink-500',
    btnHover: 'hover:bg-rose-600',
  },
];

export const ProjectsSection: React.FC = () => {
  const { pathname } = useLocation();
  const isDedicatedProjectsPage = pathname.toLowerCase().startsWith('/projects');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const { projects, categories, isLoading } = useProjects({
    category: activeCategory !== 'all' ? activeCategory : undefined,
    placement: isDedicatedProjectsPage ? 'projects' : 'homepage',
  });
  const { getSectionFont, assignments } = useAppearance();
  const { getSection, isElementVisible } = useSiteConfig();
  const projFont = getSectionFont('projects');
  const secHeadingAssign = assignments?.section_heading;
  const projTitleAssign = assignments?.project_title;
  const cfg = resolveSectionConfig(getSection('projects'), { paddingClass: 'py-28' });

  const featuredProject = projects.find((p) => p.is_featured) || projects[0];
  const supportingProjects = projects.filter((p) => p.id !== featuredProject?.id);

  return (
    <section
      id="projects"
      style={{
        fontFamily: projFont.fontFamily ? `'${projFont.fontFamily}', system-ui, sans-serif` : undefined,
        ...cfg.sectionStyle,
      }}
      className={`${cfg.paddingClass} bg-white border-t border-[#F1F5F9] relative overflow-hidden`}
    >
      {/* Ambient Lighting Gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-gradient-to-tr from-blue-500/6 via-indigo-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-gradient-to-bl from-purple-500/6 via-pink-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className={`max-w-3xl mb-12 ${cfg.alignmentClass}`}>
          {isElementVisible('projects', 'badge') && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <Layers size={12} className="text-indigo-600" />
            <span>{cfg.badge || '05 / Selected Engineering Work'}</span>
          </div>
          )}
          {isElementVisible('projects', 'heading') && (
          <h2
            style={{
              fontFamily: secHeadingAssign?.fontFamily
                ? `'${secHeadingAssign.fontFamily}', system-ui, sans-serif`
                : projTitleAssign?.fontFamily
                ? `'${projTitleAssign.fontFamily}', system-ui, sans-serif`
                : 'var(--font-section-heading)',
              color: secHeadingAssign?.textColor || 'var(--color-heading, #0F172A)',
            }}
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight"
          >
            {cfg.heading || (
              <>
                Engineered with precision.{' '}
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Built for real-world impact.
                </span>
              </>
            )}
          </h2>
          )}
          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 mt-5 mb-4" />
          {isElementVisible('projects', 'subtitle') && (
          <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
            {cfg.subtitle || 'Full-stack systems, architectural explorations, and modern applications with production rigor.'}
          </p>
          )}
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && isElementVisible('projects', 'categoryFilters') && (
          <div className="flex flex-wrap items-center gap-2.5 mb-14">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-[#0F172A] text-white shadow-md'
                  : 'bg-white text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0]'
              }`}
            >
              All Projects ({projects.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.slug || cat.name)}
                className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${
                  activeCategory === (cat.slug || cat.name)
                    ? 'bg-[#0F172A] text-white shadow-md'
                    : 'bg-white text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Projects Content */}
        {isLoading ? (
          <div className="py-24 text-center text-[#94A3B8] flex items-center justify-center gap-3">
            <div className="w-6 h-6 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-mono">Loading project portfolio...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-[#CBD5E1] rounded-3xl p-10 bg-[#F8FAFC]">
            <FolderKanban className="w-12 h-12 text-[#94A3B8] mx-auto mb-3" />
            <p className="text-[#64748B] text-base font-medium">No projects found in this category.</p>
          </div>
        ) : (
          <div className="space-y-10">
            
            {/* 1. Large Featured Hero Project Showcase */}
            {featuredProject && (
              <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-white to-[#F8FAFC] border border-[#CBD5E1] hover:border-indigo-400 hover:shadow-2xl transition-all duration-300 relative overflow-hidden group">
                <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  {/* Left Column: Details */}
                  <div className="lg:col-span-7 space-y-5 text-left">
                    <div className="flex items-center gap-2.5">
                      <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {featuredProject.category || 'Featured Application'}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold">
                        <Star size={12} className="fill-amber-500 text-amber-500" />
                        <span>Key Highlight</span>
                      </span>
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight group-hover:text-indigo-600 transition-colors">
                      <Link
                        to={`/projects/${featuredProject.slug || featuredProject.id}`}
                        onClick={() =>
                          analyticsTracker.trackProjectInteraction(
                            featuredProject.id || featuredProject.slug,
                            featuredProject.title,
                            'click'
                          )
                        }
                      >
                        {featuredProject.title}
                      </Link>
                    </h3>

                    <p className="text-base sm:text-lg text-[#475569] leading-relaxed line-clamp-3">
                      {featuredProject.tagline || featuredProject.description}
                    </p>

                    {/* Tech stack */}
                    <div className="flex flex-wrap gap-2 pt-2">
                      {(featuredProject.technologies || featuredProject.tech || []).map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono font-semibold text-[#1E293B] shadow-2xs"
                        >
                          <TechIcon name={t} className="w-3.5 h-3.5 text-[#0F172A]" />
                          <span>{t}</span>
                        </span>
                      ))}
                    </div>

                    {/* Action buttons */}
                    <div className="pt-4 flex flex-wrap items-center gap-3">
                      <Link
                        to={`/projects/${featuredProject.slug || featuredProject.id}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-indigo-600 text-white text-xs font-bold transition-all shadow-sm group/btn"
                      >
                        <span>Explore Case Study</span>
                        <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                      </Link>

                      {(featuredProject.live_url || featuredProject.liveUrl) && (
                        <a
                          href={featuredProject.live_url || featuredProject.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] text-xs font-bold transition-all shadow-2xs"
                        >
                          <ExternalLink size={14} className="text-indigo-600" />
                          <span>Live Demo</span>
                        </a>
                      )}

                      {(featuredProject.github_url || featuredProject.githubUrl) && (
                        <a
                          href={featuredProject.github_url || featuredProject.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] transition-all shadow-2xs"
                          title="GitHub Repository"
                        >
                          <GithubIcon size={16} />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Visual Thumbnail Mockup */}
                  <div className="lg:col-span-5">
                    <div className="w-full aspect-video rounded-2xl overflow-hidden bg-gradient-to-tr from-indigo-500/10 to-blue-500/10 border border-[#E2E8F0] shadow-md relative group/img">
                      {featuredProject.thumbnail_url || featuredProject.cover_image_url ? (
                        <img
                          src={featuredProject.thumbnail_url || featuredProject.cover_image_url}
                          alt={featuredProject.title}
                          className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-tr from-indigo-50 via-white to-blue-50">
                          <Code2 className="w-12 h-12 text-indigo-500 mb-2" />
                          <span className="text-sm font-bold text-[#0F172A]">{featuredProject.title}</span>
                          <span className="text-xs text-[#94A3B8] font-mono mt-1">Full-Stack Application</span>
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* 2. Supporting Projects Grid (Asymmetric) */}
            {supportingProjects.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {supportingProjects.map((p, idx) => {
                  const techList = p.technologies || p.tech || [];
                  const ghUrl = p.github_url || p.githubUrl;
                  const liveUrl = p.live_url || p.liveUrl;
                  const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];

                  return (
                    <div
                      key={p.id}
                      className={`flex flex-col justify-between p-7 rounded-3xl bg-white border border-[#E2E8F0] ${accent.borderHover} hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group shadow-xs relative overflow-hidden`}
                    >
                      {/* Top Accent Line */}
                      <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${accent.bar}`} />

                      <div>
                        {/* Top Row: Tag + Action Icons */}
                        <div className="flex items-center justify-between gap-3 mb-5">
                          <span className={`text-[11px] font-mono uppercase tracking-wider font-bold px-3 py-1 rounded-full border ${accent.badge}`}>
                            {p.category || 'Engineering'}
                          </span>

                          <div className="flex items-center gap-2 text-[#94A3B8]">
                            {ghUrl && (
                              <a
                                href={ghUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 rounded-lg hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
                                title="View GitHub Repository"
                              >
                                <GithubIcon size={16} />
                              </a>
                            )}
                            {liveUrl && (
                              <a
                                href={liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 rounded-lg hover:bg-[#F1F5F9] hover:text-indigo-600 transition-colors"
                                title="Live Preview"
                              >
                                <ExternalLink size={16} />
                              </a>
                            )}
                          </div>
                        </div>

                        {/* Thumbnail if present */}
                        {(p.thumbnail_url || p.cover_image_url) && (
                          <div className="w-full h-44 rounded-2xl overflow-hidden mb-5 bg-[#F8FAFC] border border-[#E2E8F0]">
                            <img
                              src={p.thumbnail_url || p.cover_image_url}
                              alt={p.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}

                        {/* Title */}
                        <h3 className="text-xl font-extrabold text-[#0F172A] mb-2.5 group-hover:text-indigo-600 transition-colors leading-snug">
                          <Link
                            to={`/projects/${p.slug || p.id}`}
                            onClick={() =>
                              analyticsTracker.trackProjectInteraction(
                                p.id || p.slug,
                                p.title,
                                'click'
                              )
                            }
                          >
                            {p.title}
                          </Link>
                        </h3>

                        {/* Description */}
                        <p className="text-[#64748B] text-sm leading-relaxed mb-6 line-clamp-3">
                          {p.tagline || p.description}
                        </p>
                      </div>

                      <div>
                        {/* Technologies */}
                        <div className="flex flex-wrap gap-1.5 mb-6">
                          {techList.slice(0, 4).map((t) => (
                            <span
                              key={t}
                              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#334155] px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                            >
                              <TechIcon name={t} className="w-3 h-3 text-[#0F172A]" />
                              {t}
                            </span>
                          ))}
                          {techList.length > 4 && (
                            <span className="text-[11px] text-[#94A3B8] font-mono self-center px-1">
                              +{techList.length - 4}
                            </span>
                          )}
                        </div>

                        {/* Link to case study */}
                        <Link
                          to={`/projects/${p.slug || p.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] hover:text-indigo-600 transition-colors"
                        >
                          <span>Read Case Study</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-indigo-600" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

      </div>
    </section>
  );
};

export default ProjectsSection;

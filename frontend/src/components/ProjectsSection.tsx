import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ArrowRight, FolderKanban, Star } from 'lucide-react';
import { GithubIcon } from './GithubIcon';
import TechIcon from './TechIcon';
import { useProjects } from '../hooks/useProjects';
import { analyticsTracker } from '../services/analyticsTracker';

export const ProjectsSection: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const { projects, categories, isLoading } = useProjects({
    category: activeCategory !== 'all' ? activeCategory : undefined,
  });

  return (
    <section id="projects" className="py-24 bg-white border-t border-[#E8E8E8] relative">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-12 text-left">
          <span className="text-xs uppercase font-mono tracking-widest text-[#8A8A8A] block mb-2">
            Portfolio
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            Selected projects.
          </h2>
          <div className="w-12 h-0.5 bg-[#315EFB] mt-4 mb-3" />
          <p className="text-base text-[#606060]">
            A collection of projects, experiments, and applications I&apos;ve built with modern technologies.
          </p>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-12">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-medium tracking-wide transition-all cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-[#111111] text-white shadow-xs'
                  : 'bg-white text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] border border-[#E8E8E8]'
              }`}
            >
              All Projects ({projects.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.slug || cat.name)}
                className={`px-4 py-2 rounded-xl text-xs font-medium tracking-wide transition-all cursor-pointer ${
                  activeCategory === (cat.slug || cat.name)
                    ? 'bg-[#111111] text-white shadow-xs'
                    : 'bg-white text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] border border-[#E8E8E8]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Projects Grid */}
        {isLoading ? (
          <div className="py-20 text-center text-[#8A8A8A] flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-[#315EFB] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-mono">Loading projects...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-[#E8E8E8] rounded-2xl p-8 bg-[#F7F8FA]">
            <FolderKanban className="w-10 h-10 text-[#8A8A8A] mx-auto mb-3" />
            <p className="text-[#606060] text-sm">No projects currently available under this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {projects.map((p) => {
              const techList = p.technologies || p.tech || [];
              const ghUrl = p.github_url || p.githubUrl;
              const liveUrl = p.live_url || p.liveUrl;

              return (
                <div
                  key={p.id}
                  className="flex flex-col justify-between p-6 rounded-2xl bg-white border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:shadow-md transition-all duration-200 group shadow-xs"
                >
                  <div>
                    {/* Top Row: Category tag + Links */}
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-[#606060] px-2.5 py-1 rounded-md bg-[#F7F8FA] border border-[#E8E8E8]">
                          {p.category || 'Engineering'}
                        </span>
                        {p.is_featured && (
                          <span className="p-1 rounded bg-[#EBF0FF] text-[#315EFB] border border-[#315EFB]/20" title="Featured Project">
                            <Star className="w-3 h-3 fill-current" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2.5 text-[#8A8A8A]">
                        {ghUrl && (
                          <a
                            href={ghUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg hover:bg-[#F7F8FA] hover:text-[#111111] transition-colors"
                            title="View GitHub Repository"
                          >
                            <GithubIcon size={17} />
                          </a>
                        )}
                        {liveUrl && (
                          <a
                            href={liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg hover:bg-[#F7F8FA] hover:text-[#315EFB] transition-colors"
                            title="Live Preview"
                          >
                            <ExternalLink size={17} />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Thumbnail if present */}
                    {(p.thumbnail_url || p.cover_image_url) && (
                      <div className="w-full h-44 rounded-xl overflow-hidden mb-4 bg-[#F7F8FA] border border-[#E8E8E8]">
                        <img
                          src={p.thumbnail_url || p.cover_image_url}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                        />
                      </div>
                    )}

                    {/* Title */}
                    <h3 className="text-lg font-bold text-[#111111] mb-2 group-hover:text-[#315EFB] transition-colors leading-snug">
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

                    {/* Tagline or Description */}
                    <p className="text-[#606060] text-sm leading-relaxed mb-6 line-clamp-3">
                      {p.tagline || p.description}
                    </p>
                  </div>

                  <div>
                    {/* Technologies list */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {techList.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#606060] px-2 py-0.5 rounded-md bg-[#F7F8FA] border border-[#E8E8E8]"
                        >
                          <TechIcon name={t} className="w-3 h-3 text-[#111111]" />
                          {t}
                        </span>
                      ))}
                      {techList.length > 4 && (
                        <span className="text-[11px] text-[#8A8A8A] font-mono self-center px-1">
                          +{techList.length - 4}
                        </span>
                      )}
                    </div>

                    {/* Case study link */}
                    <Link
                      to={`/projects/${p.slug || p.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:text-[#315EFB] transition-colors"
                    >
                      <span>Read Case Study</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default ProjectsSection;

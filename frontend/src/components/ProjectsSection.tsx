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
    <section id="projects" className="py-24 bg-[#050807] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            04. Practical Engineering
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Featured Projects & Case Studies
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
          <p className="text-sm text-zinc-400 mt-4 max-w-xl">
            Real code repositories, interactive WebGL experiences, and full-stack cloud applications. Fully manageable via the live Admin Portal.
          </p>
        </div>

        {/* Category Tabs */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
            <button
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
                activeCategory === 'all'
                  ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
                  : 'bg-zinc-900/80 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              All Projects ({projects.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.slug || cat.name)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
                  activeCategory === (cat.slug || cat.name)
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
                    : 'bg-zinc-900/80 text-zinc-400 hover:text-white border border-zinc-800'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Projects Grid */}
        {isLoading ? (
          <div className="py-20 text-center text-zinc-500 flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span>Loading showcase projects...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-zinc-800 rounded-2xl p-8 bg-zinc-950/40">
            <FolderKanban className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400 text-sm">No projects currently available under this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((p) => {
              const techList = p.technologies || p.tech || [];
              const ghUrl = p.github_url || p.githubUrl;
              const liveUrl = p.live_url || p.liveUrl;

              return (
                <div
                  key={p.id}
                  className="flex flex-col justify-between p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/70 hover:border-emerald-500/40 transition-all hover:translate-y-[-4px] group"
                >
                  <div>
                    {/* Top row: Category tag + Links */}
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 px-2.5 py-1 rounded bg-emerald-950/80 border border-emerald-500/20">
                          {p.category || 'Engineering'}
                        </span>
                        {p.is_featured && (
                          <span className="p-1 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30" title="Featured Project">
                            <Star className="w-3 h-3 fill-current" />
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-zinc-400">
                        {ghUrl && (
                          <a
                            href={ghUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-emerald-400 transition-colors"
                            title="View GitHub Repository"
                          >
                            <GithubIcon size={18} />
                          </a>
                        )}
                        {liveUrl && (
                          <a
                            href={liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-emerald-400 transition-colors"
                            title="Live Demo"
                          >
                            <ExternalLink size={18} />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Thumbnail if present */}
                    {(p.thumbnail_url || p.cover_image_url) && (
                      <div className="w-full h-40 rounded-xl overflow-hidden mb-4 bg-zinc-900 border border-zinc-800">
                        <img
                          src={p.thumbnail_url || p.cover_image_url}
                          alt={p.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}

                    {/* Title */}
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors">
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
                    <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                      {p.tagline || p.description}
                    </p>
                  </div>

                  <div>
                    {/* Technologies list */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {techList.slice(0, 5).map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-300 px-2 py-1 rounded bg-zinc-900 border border-zinc-800"
                        >
                          <TechIcon name={t} className="w-3 h-3 text-emerald-400" />
                          {t}
                        </span>
                      ))}
                      {techList.length > 5 && (
                        <span className="text-[11px] text-zinc-500 self-center">
                          +{techList.length - 5}
                        </span>
                      )}
                    </div>

                    {/* Case study link */}
                    <Link
                      to={`/projects/${p.slug || p.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                    >
                      <span>Read Full Case Study</span>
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

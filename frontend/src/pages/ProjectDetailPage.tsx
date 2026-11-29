import React from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ExternalLink,
  Calendar,
  CheckCircle2,
  FolderKanban,
  Sparkles,
  AlertTriangle,
  Layers,
  ChevronRight,
  RefreshCw,
  GitBranch,
} from 'lucide-react';
import { useProjectDetail, useProjects } from '../hooks/useProjects';
import TechIcon from '../components/TechIcon';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { project, isLoading, error } = useProjectDetail(slug || '');
  const { projects: allProjects } = useProjects();

  // Related projects in same category
  const relatedProjects = React.useMemo(() => {
    if (!project) return [];
    return allProjects
      .filter((p) => p.id !== project.id && (p.category_id === project.category_id || p.category === project.category))
      .slice(0, 3);
  }, [project, allProjects]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4">
        <RefreshCw className="w-10 h-10 animate-spin text-emerald-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-200">Loading Case Study...</h2>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-4 text-center">
        <AlertTriangle className="w-14 h-14 text-rose-500 mb-4" />
        <h1 className="text-3xl font-bold mb-2">Project Not Found</h1>
        <p className="text-gray-400 max-w-md mb-6">
          The requested project "{slug}" could not be located or may currently be in private draft status.
        </p>
        <Link
          to="/"
          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-white font-medium inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Portfolio
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200 selection:bg-emerald-500 selection:text-black">
      {/* Top Breadcrumb Header */}
      <header className="sticky top-0 z-40 bg-gray-950/80 backdrop-blur-md border-b border-gray-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 text-sm text-gray-400">
            <Link to="/" className="hover:text-emerald-400 transition-colors flex items-center gap-1.5 font-medium">
              <ArrowLeft className="w-4 h-4" /> Portfolio
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
            <span className="text-gray-500">{project.category || 'Projects'}</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
            <span className="text-white font-medium truncate max-w-[200px] sm:max-w-xs">{project.title}</span>
          </div>

          <div className="flex items-center gap-3">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-gray-300 hover:text-white border border-gray-800 transition-colors"
                title="View GitHub Repository"
              >
                <GitBranch className="w-4 h-4" />
              </a>
            )}
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-lg shadow-emerald-600/20 transition-all"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Live Demo
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* Hero Section */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {project.category || 'Creative Engineering'}
            </span>
            {project.show_status && (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-900 border border-gray-800 text-gray-300 capitalize">
                ● {project.project_status.replace('_', ' ')}
              </span>
            )}
            {project.start_date && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gray-500" />
                {project.start_date} {project.end_date ? `– ${project.end_date}` : '– Present'}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            {project.title}
          </h1>

          {project.tagline && (
            <p className="text-lg sm:text-xl text-emerald-400/90 font-medium leading-relaxed">
              {project.tagline}
            </p>
          )}

          {/* Cover Media Banner */}
          <div className="relative rounded-2xl overflow-hidden bg-gray-900 border border-gray-800 aspect-[16/9] shadow-2xl">
            {project.cover_image_url || project.thumbnail_url ? (
              <img
                src={project.cover_image_url || project.thumbnail_url}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-700">
                <FolderKanban className="w-16 h-16" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-transparent to-transparent opacity-80" />
          </div>
        </div>

        {/* Technical Overview & Stack Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Narrative & Details (2 Cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview */}
            <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                Project Narrative & Overview
              </h2>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                {project.detailed_description || project.description}
              </p>
            </div>

            {/* Key Features */}
            {project.features && project.features.length > 0 && (
              <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-6 sm:p-8 space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  Key Architectural Features
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {project.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-gray-950/70 border border-gray-800/80 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-gray-200"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Engineering Challenges & Solutions */}
            {(project.challenges || project.solutions) && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">Engineering Deep Dive</h3>
                <div className="grid grid-cols-1 gap-4">
                  {project.challenges && (
                    <div className="bg-amber-950/10 border border-amber-500/20 rounded-2xl p-6 space-y-2">
                      <h4 className="text-sm font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        The Technical Challenge
                      </h4>
                      <p className="text-sm text-gray-300 leading-relaxed">{project.challenges}</p>
                    </div>
                  )}

                  {project.solutions && (
                    <div className="bg-emerald-950/10 border border-emerald-500/20 rounded-2xl p-6 space-y-2">
                      <h4 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        The Architectural Solution
                      </h4>
                      <p className="text-sm text-gray-300 leading-relaxed">{project.solutions}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Responsibilities & Future Work */}
            {(project.responsibilities || project.future_improvements) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {project.responsibilities && (
                  <div className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 space-y-2">
                    <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      Role & Responsibilities
                    </h5>
                    <p className="text-xs text-gray-300 leading-relaxed">{project.responsibilities}</p>
                  </div>
                )}
                {project.future_improvements && (
                  <div className="bg-gray-900/30 border border-gray-800 rounded-xl p-5 space-y-2">
                    <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      Roadmap & Future Enhancements
                    </h5>
                    <p className="text-xs text-gray-300 leading-relaxed">{project.future_improvements}</p>
                  </div>
                )}
              </div>
            )}

            {/* Gallery Images */}
            {project.images && project.images.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">Visual Artifacts & Gallery</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.images.map((img) => (
                    <div
                      key={img.id}
                      className="rounded-xl overflow-hidden border border-gray-800 bg-gray-900 space-y-2"
                    >
                      <img src={img.image_url} alt={img.alt_text} className="w-full h-48 object-cover" />
                      {img.caption && (
                        <p className="px-3 pb-2 text-[11px] text-gray-400 italic text-center">{img.caption}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Meta Sidebar (1 Col) */}
          <div className="space-y-6">
            {/* Tech Stack Card */}
            <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                Technology Stack
              </h3>
              <div className="flex flex-wrap gap-2">
                {(project.technologies || []).map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs text-gray-200"
                  >
                    <TechIcon name={t} className="w-4 h-4 text-emerald-400" />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions Card */}
            <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-6 space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-2">
                Explore Project
              </h3>
              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-600/20"
                >
                  <ExternalLink className="w-4 h-4" /> Open Live Application
                </a>
              )}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-200 text-xs font-semibold inline-flex items-center justify-center gap-2 border border-gray-800 transition-colors"
                >
                  <GitBranch className="w-4 h-4 text-emerald-400" /> Source Code on GitHub
                </a>
              )}
            </div>

            {/* Related Projects */}
            {relatedProjects.length > 0 && (
              <div className="bg-gray-900/40 border border-gray-800 rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
                  Related Projects
                </h3>
                <div className="space-y-3">
                  {relatedProjects.map((rel) => (
                    <Link
                      key={rel.id}
                      to={`/projects/${rel.slug || rel.id}`}
                      className="block p-3 rounded-xl bg-gray-950/60 hover:bg-gray-950 border border-gray-800 hover:border-emerald-500/40 transition-all group"
                    >
                      <h4 className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                        {rel.title}
                      </h4>
                      <p className="text-[11px] text-gray-400 line-clamp-2 mt-1">{rel.description}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProjectDetailPage;

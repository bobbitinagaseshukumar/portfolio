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
} from 'lucide-react';
import { GithubIcon } from '../components/GithubIcon';
import { useProjectDetail, useProjects } from '../hooks/useProjects';
import TechIcon from '../components/TechIcon';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { project, isLoading, error } = useProjectDetail(slug || '');
  const { projects: allProjects } = useProjects();

  const relatedProjects = React.useMemo(() => {
    if (!project) return [];
    return allProjects
      .filter((p) => p.id !== project.id && (p.category_id === project.category_id || p.category === project.category))
      .slice(0, 3);
  }, [project, allProjects]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white text-[#111111] flex flex-col items-center justify-center p-4">
        <RefreshCw className="w-8 h-8 animate-spin text-[#315EFB] mb-4" />
        <h2 className="text-base font-semibold text-[#606060] font-mono">Loading Case Study...</h2>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-white text-[#111111] flex flex-col items-center justify-center p-4 text-center">
        <AlertTriangle className="w-12 h-12 text-rose-500 mb-4" />
        <h1 className="text-2xl font-bold mb-2">Project Not Found</h1>
        <p className="text-[#606060] max-w-md mb-6 text-sm">
          The requested project &quot;{slug}&quot; could not be located or may currently be in private draft status.
        </p>
        <Link
          to="/"
          className="px-6 py-2.5 bg-[#111111] hover:bg-[#315EFB] rounded-xl text-white font-medium text-xs inline-flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Portfolio
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#111111] selection:bg-[#315EFB] selection:text-white">
      {/* Top Breadcrumb Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E8E8E8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-xs text-[#8A8A8A] font-mono">
            <Link to="/" className="hover:text-[#111111] transition-colors flex items-center gap-1 font-medium text-[#111111]">
              <ArrowLeft className="w-3.5 h-3.5" /> Portfolio
            </Link>
            <ChevronRight className="w-3 h-3 text-[#CCCCCC]" />
            <span className="text-[#606060]">{project.category || 'Projects'}</span>
            <ChevronRight className="w-3 h-3 text-[#CCCCCC]" />
            <span className="text-[#111111] font-semibold truncate max-w-[180px] sm:max-w-xs">{project.title}</span>
          </div>

          <div className="flex items-center gap-2.5">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-[#F7F8FA] hover:bg-white text-[#606060] hover:text-[#111111] border border-[#E8E8E8] transition-colors"
                title="View GitHub Repository"
              >
                <GithubIcon size={16} />
              </a>
            )}
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-[#111111] hover:bg-[#315EFB] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all shadow-xs"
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
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#EBF0FF] text-[#315EFB] border border-[#315EFB]/20">
              {project.category || 'Engineering'}
            </span>
            {project.show_status && (
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-[#F7F8FA] border border-[#E8E8E8] text-[#606060] capitalize">
                ● {project.project_status.replace('_', ' ')}
              </span>
            )}
            {project.start_date && (
              <span className="text-xs text-[#8A8A8A] flex items-center gap-1 font-mono">
                <Calendar className="w-3 h-3 text-[#8A8A8A]" />
                {project.start_date} {project.end_date ? `– ${project.end_date}` : '– Present'}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#111111] tracking-tight leading-tight">
            {project.title}
          </h1>

          {project.tagline && (
            <p className="text-base sm:text-lg text-[#606060] font-medium leading-relaxed max-w-3xl">
              {project.tagline}
            </p>
          )}

          {/* Cover Media Banner */}
          <div className="relative rounded-2xl overflow-hidden bg-[#F7F8FA] border border-[#E8E8E8] aspect-[16/9] shadow-sm">
            {project.cover_image_url || project.thumbnail_url ? (
              <img
                src={project.cover_image_url || project.thumbnail_url}
                alt={project.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#8A8A8A]">
                <FolderKanban className="w-16 h-16" />
              </div>
            )}
          </div>
        </div>

        {/* Technical Overview & Stack Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Narrative & Details (2 Cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview */}
            <div className="bg-[#F7F8FA] border border-[#E8E8E8] rounded-2xl p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#315EFB]" />
                Project Narrative & Overview
              </h2>
              <p className="text-[#606060] text-sm sm:text-base leading-relaxed">
                {project.detailed_description || project.description}
              </p>
            </div>

            {/* Key Features */}
            {project.features && project.features.length > 0 && (
              <div className="bg-[#F7F8FA] border border-[#E8E8E8] rounded-2xl p-6 sm:p-8 space-y-4">
                <h3 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#315EFB]" />
                  Key Architectural Features
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {project.features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 bg-white border border-[#E8E8E8] rounded-xl flex items-start gap-2.5 text-xs sm:text-sm text-[#111111]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#315EFB] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Engineering Challenges & Solutions */}
            {(project.challenges || project.solutions) && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[#111111]">Engineering Deep Dive</h3>
                <div className="grid grid-cols-1 gap-4">
                  {project.challenges && (
                    <div className="bg-[#F7F8FA] border border-[#E8E8E8] rounded-2xl p-6 space-y-2">
                      <h4 className="text-xs font-semibold text-[#111111] uppercase tracking-wider flex items-center gap-2 font-mono">
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                        The Technical Challenge
                      </h4>
                      <p className="text-sm text-[#606060] leading-relaxed">{project.challenges}</p>
                    </div>
                  )}

                  {project.solutions && (
                    <div className="bg-[#F7F8FA] border border-[#E8E8E8] rounded-2xl p-6 space-y-2">
                      <h4 className="text-xs font-semibold text-[#111111] uppercase tracking-wider flex items-center gap-2 font-mono">
                        <CheckCircle2 className="w-4 h-4 text-[#315EFB]" />
                        The Architectural Solution
                      </h4>
                      <p className="text-sm text-[#606060] leading-relaxed">{project.solutions}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Gallery Images */}
            {project.images && project.images.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[#111111]">Visual Artifacts & Gallery</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.images.map((img) => (
                    <div
                      key={img.id}
                      className="rounded-xl overflow-hidden border border-[#E8E8E8] bg-[#F7F8FA] space-y-2"
                    >
                      <img src={img.image_url} alt={img.alt_text} className="w-full h-48 object-cover" />
                      {img.caption && (
                        <p className="px-3 pb-2 text-[11px] text-[#8A8A8A] italic text-center">{img.caption}</p>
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
            <div className="bg-[#F7F8FA] border border-[#E8E8E8] rounded-2xl p-6 space-y-4">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8A8A8A] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#315EFB]" />
                Technology Stack
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(project.technologies || []).map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E8E8E8] text-xs font-mono text-[#111111]"
                  >
                    <TechIcon name={t} className="w-3.5 h-3.5 text-[#111111]" />
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions Card */}
            <div className="bg-[#F7F8FA] border border-[#E8E8E8] rounded-2xl p-6 space-y-3">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8A8A8A] mb-2">
                Explore Project
              </h3>
              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#111111] hover:bg-[#315EFB] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open Live Application
                </a>
              )}
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#EEEEEE] text-[#111111] text-xs font-semibold inline-flex items-center justify-center gap-2 border border-[#E8E8E8] transition-colors"
                >
                  <GithubIcon size={14} /> Source Code on GitHub
                </a>
              )}
            </div>

            {/* Related Projects */}
            {relatedProjects.length > 0 && (
              <div className="bg-[#F7F8FA] border border-[#E8E8E8] rounded-2xl p-6 space-y-4">
                <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#8A8A8A]">
                  Related Projects
                </h3>
                <div className="space-y-2.5">
                  {relatedProjects.map((rel) => (
                    <Link
                      key={rel.id}
                      to={`/projects/${rel.slug || rel.id}`}
                      className="block p-3.5 rounded-xl bg-white hover:border-[#315EFB]/40 border border-[#E8E8E8] transition-all group shadow-2xs"
                    >
                      <h4 className="text-xs font-bold text-[#111111] group-hover:text-[#315EFB] transition-colors line-clamp-1">
                        {rel.title}
                      </h4>
                      <p className="text-[11px] text-[#606060] line-clamp-2 mt-1">{rel.description}</p>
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

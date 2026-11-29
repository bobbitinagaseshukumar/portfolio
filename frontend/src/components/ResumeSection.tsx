import React, { useState } from 'react';
import {
  FileText,
  Download,
  Eye,
  CheckCircle2,
  Calendar,
  Star,
  ExternalLink,
  X,
  ZoomIn,
  ZoomOut,
  Sparkles,
  FileSpreadsheet,
} from 'lucide-react';
import { useResumes } from '../hooks/useResumes';
import { resumeService, type ResumeItem } from '../services/resumeService';
import { analyticsTracker } from '../services/analyticsTracker';

export const ResumeSection: React.FC = () => {
  const { resumes, defaultResume, loading } = useResumes(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewResume, setPreviewResume] = useState<ResumeItem | null>(null);
  const [previewZoom, setPreviewZoom] = useState<number>(100);

  // Active resume being displayed: user-selected or default or first available
  const activeResume: ResumeItem | null =
    (selectedId ? resumes.find((r) => r.id === selectedId) : null) ||
    defaultResume ||
    resumes[0] ||
    null;

  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes === 0) return '240 KB';
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }
    return `${Math.round(bytes / 1024)} KB`;
  };

  return (
    <section id="resume" className="py-24 bg-[#070b09] relative border-t border-emerald-950/40">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-600/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-400 text-xs font-mono tracking-widest uppercase mb-3">
            <Sparkles size={12} />
            <span>09. Formal Dossier</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Curriculum Vitae & Technical Resumes
          </h2>
          <p className="text-sm text-zinc-400 max-w-xl mt-3 leading-relaxed">
            Verified academic credentials, genuine coursework at Vignan Lara Institute, core engineering proficiencies, and targeted specialization editions.
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
        </div>

        {/* Multi-Version Selector Tabs (if multiple published versions exist) */}
        {!loading && resumes.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
            {resumes.map((r) => {
              const isSelected = activeResume?.id === r.id;
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500/15 border border-emerald-500/50 text-emerald-300 shadow-md shadow-emerald-950/40 font-semibold'
                      : 'bg-zinc-950/80 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                  }`}
                >
                  <FileText size={14} className={isSelected ? 'text-emerald-400' : 'text-zinc-400'} />
                  <span>{r.category}</span>
                  {r.is_default && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Primary Default" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Main Resume Showcase Card */}
        {activeResume && (
          <div className="p-8 sm:p-12 rounded-3xl bg-zinc-950/90 border border-emerald-950/80 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 backdrop-blur-sm relative overflow-hidden">
            {/* Subtle Accent Glow Corner */}
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="space-y-4 max-w-2xl">
              {/* Header Badge */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                  <FileText size={13} />
                  <span>Naga Seshu Kumar • {activeResume.category}</span>
                </span>

                {activeResume.is_default && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold">
                    <Star size={11} className="fill-emerald-400 text-emerald-400" />
                    <span>Primary Dossier</span>
                  </span>
                )}

                <span className="px-2.5 py-0.5 rounded-md bg-blue-950/40 border border-blue-500/30 text-blue-300 text-[11px] font-mono">
                  {activeResume.version_label}
                </span>
              </div>

              {/* Title */}
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                {activeResume.title}
              </h3>

              {/* Description */}
              <p className="text-zinc-400 text-sm leading-relaxed">
                {activeResume.description}
              </p>

              {/* Verified Proof Points */}
              <div className="flex flex-wrap gap-4 text-xs text-zinc-300 pt-2 border-t border-zinc-900">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  <span>Verified 9.2 CGPA • B.Tech CSM</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  <span>Vignan Lara Institute Coursework</span>
                </span>
                <span className="flex items-center gap-1.5 text-zinc-400 font-mono">
                  <FileSpreadsheet size={14} className="text-emerald-400" />
                  <span>{formatFileSize(activeResume.file_size_bytes)}</span>
                </span>
                <span className="flex items-center gap-1.5 text-zinc-400">
                  <Calendar size={13} />
                  <span>Updated {new Date(activeResume.updated_at || activeResume.uploaded_at).toLocaleDateString()}</span>
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3.5 w-full lg:w-auto shrink-0">
              <a
                href={resumeService.getDownloadUrl(activeResume.id)}
                download={activeResume.file_name}
                onClick={() =>
                  analyticsTracker.trackDocumentDownload(
                    activeResume.id,
                    activeResume.title,
                    'resume'
                  )
                }
                className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-semibold text-sm transition-all glow-green cursor-pointer shadow-lg hover:scale-105"
              >
                <Download size={16} />
                <span>Download Resume (PDF)</span>
              </a>

              <button
                onClick={() => {
                  analyticsTracker.trackDocumentPreview(
                    activeResume.id,
                    activeResume.title,
                    'resume'
                  );
                  setPreviewResume(activeResume);
                }}
                className="flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 hover:border-emerald-500/40 text-zinc-200 text-xs font-semibold transition-all cursor-pointer"
              >
                <Eye size={15} className="text-emerald-400" />
                <span>Preview Document</span>
              </button>

              <a
                href="#contact"
                className="flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl text-zinc-400 hover:text-zinc-200 text-xs font-medium transition-colors"
              >
                <span>Have specific criteria? Get in touch →</span>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* PDF PREVIEW MODAL */}
      {previewResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-4xl h-[90vh] bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-850 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    {previewResume.title}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {previewResume.file_name} • {previewResume.version_label}
                  </p>
                </div>
              </div>

              {/* Modal Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewZoom((z) => Math.max(50, z - 15))}
                  className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                  title="Zoom Out"
                >
                  <ZoomOut size={16} />
                </button>
                <span className="text-xs font-mono text-zinc-400 w-12 text-center">{previewZoom}%</span>
                <button
                  onClick={() => setPreviewZoom((z) => Math.min(200, z + 15))}
                  className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                  title="Zoom In"
                >
                  <ZoomIn size={16} />
                </button>

                <a
                  href={previewResume.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium transition-colors"
                >
                  <ExternalLink size={14} />
                  <span className="hidden sm:inline">Fullscreen</span>
                </a>

                <a
                  href={resumeService.getDownloadUrl(previewResume.id)}
                  download={previewResume.file_name}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                >
                  <Download size={14} />
                  <span>Download</span>
                </a>

                <button
                  onClick={() => setPreviewResume(null)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors ml-2"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* PDF Viewer Body */}
            <div className="flex-1 mt-4 rounded-2xl bg-zinc-900 border border-zinc-850 overflow-hidden relative flex items-center justify-center">
              {previewResume.file_url ? (
                <iframe
                  src={`${previewResume.file_url}#zoom=${previewZoom}`}
                  title={previewResume.title}
                  className="w-full h-full border-0 rounded-2xl bg-zinc-900"
                />
              ) : (
                <div className="text-center p-8 text-zinc-400">
                  <p className="text-sm">Preview document is loading or unavailable.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ResumeSection;

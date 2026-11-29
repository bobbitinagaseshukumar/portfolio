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
    <section id="resume" className="py-20 bg-white border-t border-[#E8E8E8] relative">
      <div className="max-w-5xl mx-auto px-6">
        
        {/* Main Resume Container Card */}
        <div className="bg-[#F7F8FA] border border-[#E8E8E8] rounded-3xl p-8 sm:p-12 shadow-sm transition-all">
          
          {/* Header & Subtext */}
          <div className="max-w-2xl mb-8">
            <span className="text-xs uppercase font-mono tracking-widest text-[#8A8A8A] block mb-2">
              Curriculum Vitae
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Want to know more about my work?
            </h2>
            <div className="w-12 h-0.5 bg-[#315EFB] mt-3 mb-3" />
            <p className="text-base text-[#606060]">
              Explore my resume for a detailed overview of my education, technical proficiencies, selected projects, and engineering experience.
            </p>
          </div>

          {/* Multi-Version Selector Tabs (if multiple exist) */}
          {!loading && resumes.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 mb-8">
              {resumes.map((r) => {
                const isSelected = activeResume?.id === r.id;
                return (
                  <button
                    key={r.id}
                    onClick={() => setSelectedId(r.id)}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#111111] text-white shadow-xs'
                        : 'bg-white border border-[#E8E8E8] text-[#606060] hover:text-[#111111]'
                    }`}
                  >
                    <FileText size={13} />
                    <span>{r.category}</span>
                    {r.is_default && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#315EFB]" title="Primary Default" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {activeResume && (
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 pt-6 border-t border-[#E8E8E8]">
              <div className="space-y-4 max-w-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E8E8E8] text-[#111111] text-xs font-mono">
                    <FileText size={12} className="text-[#315EFB]" />
                    <span>Naga Seshu Kumar • {activeResume.category}</span>
                  </span>

                  {activeResume.is_default && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EBF0FF] text-[#315EFB] text-[11px] font-semibold">
                      <Star size={11} className="fill-current" />
                      <span>Primary Dossier</span>
                    </span>
                  )}

                  <span className="px-2 py-0.5 rounded-md bg-white border border-[#E8E8E8] text-[#606060] text-[11px] font-mono">
                    {activeResume.version_label}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-[#111111] tracking-tight">
                  {activeResume.title}
                </h3>

                <p className="text-sm text-[#606060] leading-relaxed">
                  {activeResume.description}
                </p>

                <div className="flex flex-wrap gap-4 text-xs text-[#606060] pt-2">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>Verified 9.2 CGPA • B.Tech CSM</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-mono text-[#8A8A8A]">
                    <FileSpreadsheet size={13} />
                    <span>{formatFileSize(activeResume.file_size_bytes)}</span>
                  </span>
                  <span className="flex items-center gap-1.5 text-[#8A8A8A]">
                    <Calendar size={13} />
                    <span>Updated {new Date(activeResume.updated_at || activeResume.uploaded_at).toLocaleDateString()}</span>
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0 w-full sm:w-auto">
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
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#111111] hover:bg-[#315EFB] text-white font-medium text-sm transition-all shadow-xs cursor-pointer flex-1 sm:flex-none"
                >
                  <Download size={15} />
                  <span>Download Resume</span>
                </a>

                <button
                  onClick={() => {
                    analyticsTracker.trackDocumentPreview(
                      activeResume.id,
                      activeResume.title,
                      'resume'
                    );
                    setPreviewResume(activeResume);
                    setPreviewZoom(100);
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#EEEEEE] border border-[#E8E8E8] text-[#111111] font-medium text-sm transition-all cursor-pointer flex-1 sm:flex-none shadow-2xs"
                >
                  <Eye size={15} />
                  <span>Preview</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Modal Document Preview */}
        {previewResume && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="bg-white border border-[#E8E8E8] rounded-2xl max-w-4xl w-full p-6 shadow-2xl relative max-h-[92vh] flex flex-col">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E8E8] mb-4">
                <div className="flex items-center gap-3">
                  <FileText className="text-[#315EFB]" size={20} />
                  <div>
                    <h3 className="text-base font-bold text-[#111111]">{previewResume.title}</h3>
                    <p className="text-xs text-[#8A8A8A] font-mono">{previewResume.version_label} • {formatFileSize(previewResume.file_size_bytes)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewZoom((z) => Math.max(50, z - 15))}
                    className="p-1.5 rounded-lg border border-[#E8E8E8] hover:bg-[#F7F8FA] text-[#606060] cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut size={16} />
                  </button>
                  <span className="text-xs font-mono text-[#606060] w-12 text-center">{previewZoom}%</span>
                  <button
                    onClick={() => setPreviewZoom((z) => Math.min(200, z + 15))}
                    className="p-1.5 rounded-lg border border-[#E8E8E8] hover:bg-[#F7F8FA] text-[#606060] cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn size={16} />
                  </button>
                  <button
                    onClick={() => setPreviewResume(null)}
                    className="p-1.5 rounded-lg border border-[#E8E8E8] hover:bg-[#F7F8FA] text-[#8A8A8A] hover:text-[#111111] cursor-pointer ml-2"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Viewer iframe / preview */}
              <div className="flex-1 overflow-auto rounded-xl border border-[#E8E8E8] bg-[#F7F8FA] min-h-[450px]">
                <iframe
                  src={previewResume.file_url}
                  title={previewResume.title}
                  className="w-full h-full min-h-[500px]"
                  style={{ transform: `scale(${previewZoom / 100})`, transformOrigin: 'top center' }}
                />
              </div>

              <div className="flex items-center justify-between pt-4 mt-2">
                <span className="text-xs text-[#8A8A8A] font-mono">Verified official PDF document</span>
                <div className="flex items-center gap-3">
                  <a
                    href={previewResume.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-[#315EFB] font-semibold hover:underline"
                  >
                    <span>Open in new tab</span>
                    <ExternalLink size={12} />
                  </a>
                  <button
                    onClick={() => setPreviewResume(null)}
                    className="px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

export default ResumeSection;

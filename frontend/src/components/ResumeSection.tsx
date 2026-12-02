import React, { useState } from 'react';
import {
  FileText,
  Download,
  Eye,
  CheckCircle2,
  Calendar,
  Star,
  X,
  ZoomIn,
  ZoomOut,
  FileSpreadsheet,
} from 'lucide-react';
import { useResumes } from '../hooks/useResumes';
import { type ResumeItem } from '../services/resumeService';
import { analyticsTracker } from '../services/analyticsTracker';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';
import { triggerResumeDownload, resolveAssetUrl } from '../utils/resumeDownload';

export const ResumeSection: React.FC = () => {
  const { resumes, defaultResume, loading } = useResumes(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewResume, setPreviewResume] = useState<ResumeItem | null>(null);
  const [previewZoom, setPreviewZoom] = useState<number>(100);
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadActive = async (target: ResumeItem) => {
    if (isDownloading) return;
    setIsDownloading(true);
    setDownloadMsg(null);
    analyticsTracker.trackDocumentDownload(target.id, target.title, 'resume');
    const res = await triggerResumeDownload(target);
    setIsDownloading(false);
    if (!res.ok) {
      setDownloadMsg(res.message);
    }
  };
  const { getSectionFont } = useAppearance();
  const { getSection, isElementVisible } = useSiteConfig();
  const resumeFont = getSectionFont('resume');
  const cfg = resolveSectionConfig(getSection('resume'), { paddingClass: 'py-28' });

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
    <section
      id="resume"
      style={{
        fontFamily: resumeFont.fontFamily ? `'${resumeFont.fontFamily}', system-ui, sans-serif` : undefined,
        ...cfg.sectionStyle,
      }}
      className={`${cfg.paddingClass} bg-white border-t border-[#F1F5F9] relative overflow-hidden`}
    >
      {/* Ambient Lighting Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] rounded-full bg-gradient-to-r from-blue-500/8 via-indigo-500/8 to-purple-500/8 blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        
        {/* Main Resume Container Card */}
        <div className="bg-gradient-to-br from-white via-white to-[#F8FAFC] border border-[#CBD5E1] rounded-3xl p-8 sm:p-12 shadow-xl hover:shadow-2xl transition-all duration-300 relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />

          {/* Header & Subtext */}
          <div className={`max-w-3xl mb-8 ${cfg.alignmentClass}`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-bold uppercase tracking-wider mb-3">
              <FileText size={12} className="text-indigo-600" />
              <span>{cfg.badge || '09 / Verified Curriculum Vitae'}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
              {cfg.heading || (
                <>
                  Ready to review my{' '}
                  <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    credentials and coursework?
                  </span>
                </>
              )}
            </h2>
            <div className="w-16 h-1 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 mt-4 mb-4" />
            <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
              {cfg.subtitle || 'Download my official resume detailing my undergraduate academic distinction (9.20 CGPA), full-stack software architecture, and technical competencies.'}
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
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F172A] text-white shadow-md'
                        : 'bg-white border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <FileText size={13} />
                    <span>{r.category}</span>
                    {r.is_default && (
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" title="Primary Default" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {activeResume && (
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 pt-6 border-t border-[#F1F5F9]">
              <div className="space-y-4 max-w-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-bold">
                    <FileText size={12} />
                    <span>Naga Seshu Kumar · {activeResume.category}</span>
                  </span>

                  {activeResume.is_default && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold">
                      <Star size={11} className="fill-amber-500 text-amber-500" />
                      <span>Primary Dossier</span>
                    </span>
                  )}

                  <span className="px-2.5 py-0.5 rounded-md bg-[#F1F5F9] text-[#475569] text-[11px] font-mono font-bold">
                    {activeResume.version_label}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                  {activeResume.title}
                </h3>

                <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                  {activeResume.description ||
                    'Comprehensive resume covering full-stack web applications, database schema designs, algorithms coursework, and undergraduate achievements.'}
                </p>

                <div className="flex flex-wrap gap-4 text-xs font-medium text-[#64748B] pt-2">
                  <span className="flex items-center gap-1.5 text-emerald-600 font-bold">
                    <CheckCircle2 size={14} />
                    <span>Verified 9.20 CGPA · Vignan Lara</span>
                  </span>
                  <span className="flex items-center gap-1.5 font-mono text-[#94A3B8]">
                    <FileSpreadsheet size={13} />
                    <span>{formatFileSize(activeResume.file_size_bytes)}</span>
                  </span>
                  <span className="flex items-center gap-1.5 text-[#94A3B8]">
                    <Calendar size={13} />
                    <span>Updated {new Date(activeResume.updated_at || activeResume.uploaded_at).toLocaleDateString()}</span>
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0 w-full sm:w-auto">
                {isElementVisible('resume', 'downloadButton') && (
                <button
                  type="button"
                  onClick={() => handleDownloadActive(activeResume)}
                  disabled={isDownloading}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm transition-all shadow-md shadow-indigo-500/25 cursor-pointer flex-1 sm:flex-none hover:-translate-y-0.5 disabled:opacity-60"
                >
                  <Download size={16} />
                  <span>{isDownloading ? 'Preparing PDF...' : 'Download Resume (PDF)'}</span>
                </button>
                )}

                {isElementVisible('resume', 'previewCard') && (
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
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] hover:border-[#94A3B8] text-[#0F172A] font-bold text-sm transition-all cursor-pointer flex-1 sm:flex-none shadow-xs hover:-translate-y-0.5"
                >
                  <Eye size={16} className="text-indigo-600" />
                  <span>Preview in Browser</span>
                </button>
                )}
              </div>
            </div>
          )}

          {downloadMsg && (
            <div className="mt-4 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
              {downloadMsg}
            </div>
          )}
        </div>

      </div>

      {/* Modal Preview */}
      {previewResume && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#0F172A]">{previewResume.title}</h3>
                  <p className="text-xs text-[#64748B] font-mono">{previewResume.file_name}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewZoom((z) => Math.max(60, z - 15))}
                  className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
                  title="Zoom Out"
                >
                  <ZoomOut size={16} />
                </button>
                <span className="text-xs font-mono text-[#64748B] w-12 text-center">{previewZoom}%</span>
                <button
                  onClick={() => setPreviewZoom((z) => Math.min(150, z + 15))}
                  className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
                  title="Zoom In"
                >
                  <ZoomIn size={16} />
                </button>
                <button
                  onClick={() => setPreviewResume(null)}
                  className="p-2 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] ml-2"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-center p-4">
              {resolveAssetUrl(previewResume.file_url) ? (
                <iframe
                  src={resolveAssetUrl(previewResume.file_url) || ''}
                  title={previewResume.title}
                  className="w-full h-full min-h-[500px] rounded-xl"
                  style={{ transform: `scale(${previewZoom / 100})`, transformOrigin: 'top center' }}
                />
              ) : (
                <div className="text-center p-8 text-[#64748B]">
                  <FileText className="w-12 h-12 text-[#94A3B8] mx-auto mb-2" />
                  <p>Document preview is rendered when published with a valid file URL.</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] mt-4 flex items-center justify-between">
              <span className="text-xs font-mono text-[#94A3B8]">
                {formatFileSize(previewResume.file_size_bytes)} · PDF Document
              </span>
              <button
                type="button"
                onClick={() => handleDownloadActive(previewResume)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-indigo-600 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Download size={13} />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ResumeSection;

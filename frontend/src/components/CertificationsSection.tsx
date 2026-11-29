import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle,
  ExternalLink,
  Eye,
  Award,
  X,
  Star,
} from 'lucide-react';
import { useCertifications } from '../hooks/useCertifications';
import type { CertificationRecord } from '../services/certificationsService';
import TechIcon from './TechIcon';
import { analyticsTracker } from '../services/analyticsTracker';

export const CertificationsSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewCert, setPreviewCert] = useState<CertificationRecord | null>(null);
  const { certifications, isLoading } = useCertifications({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
  });

  const categories = [
    'all',
    'Programming',
    'Web Development',
    'Database',
    'Software Engineering',
  ];

  return (
    <section id="certifications" className="py-24 bg-white border-t border-[#E8E8E8] relative">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-12 text-left">
          <span className="text-xs uppercase font-mono tracking-widest text-[#8A8A8A] block mb-2">
            Credentials
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            Certifications.
          </h2>
          <div className="w-12 h-0.5 bg-[#315EFB] mt-4 mb-3" />
          <p className="text-base text-[#606060]">
            Verified technical certifications, coursework completions, and professional credentials.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-medium tracking-wide transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#111111] text-white shadow-xs'
                  : 'bg-white text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] border border-[#E8E8E8]'
              }`}
            >
              {cat === 'all' ? `All Credentials (${certifications.length})` : cat}
            </button>
          ))}
        </div>

        {/* Certifications Grid */}
        {isLoading ? (
          <div className="py-16 text-center text-[#8A8A8A] flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-[#315EFB] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-mono">Loading verified credentials...</span>
          </div>
        ) : certifications.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-[#E8E8E8] rounded-2xl p-8 bg-[#F7F8FA]">
            <Award className="w-10 h-10 text-[#8A8A8A] mx-auto mb-3" />
            <p className="text-[#606060] text-sm">No certifications found under this filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {certifications.map((c) => (
              <div
                key={c.id}
                className="p-6 rounded-2xl bg-white border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between group shadow-xs"
              >
                <div>
                  {/* Top Bar: Icon + Category + Badge */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] flex items-center justify-center text-[#315EFB] overflow-hidden shrink-0">
                      {c.issuer_logo_url ? (
                        <img src={c.issuer_logo_url} alt={c.issuer_name} className="w-full h-full object-cover" />
                      ) : (
                        <ShieldCheck size={22} />
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono uppercase tracking-wider bg-[#F7F8FA] text-[#606060] border border-[#E8E8E8]">
                        {c.category}
                      </span>
                      {c.is_featured && (
                        <span className="p-1 rounded bg-[#EBF0FF] text-[#315EFB] border border-[#315EFB]/20" title="Featured Credential">
                          <Star className="w-3 h-3 fill-current" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Issuer */}
                  <h3 className="text-base font-bold text-[#111111] mb-1 group-hover:text-[#315EFB] transition-colors line-clamp-2">
                    {c.title}
                  </h3>
                  <p className="text-xs text-[#315EFB] font-semibold mb-3">{c.issuer_name}</p>

                  {/* Description */}
                  {c.description && (
                    <p className="text-xs text-[#606060] leading-relaxed line-clamp-3 mb-4">{c.description}</p>
                  )}

                  {/* Skills Badges */}
                  {c.related_skills && c.related_skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {c.related_skills.slice(0, 3).map((sk) => (
                        <span
                          key={sk}
                          className="inline-flex items-center gap-1 text-[10px] font-mono text-[#606060] px-2 py-0.5 rounded-md bg-[#F7F8FA] border border-[#E8E8E8]"
                        >
                          <TechIcon name={sk} className="w-2.5 h-2.5 text-[#111111]" />
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Meta & Actions */}
                <div className="pt-4 border-t border-[#F1F3F6] mt-2 flex items-center justify-between text-xs text-[#606060]">
                  <div className="flex items-center gap-1.5 font-mono text-[11px]">
                    <CheckCircle size={13} className="text-emerald-600" />
                    <span>{c.does_not_expire ? 'Permanent' : (c.issue_date ? `Issued ${c.issue_date.slice(0, 4)}` : 'Verified')}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {c.certificate_image_url && (
                      <button
                        onClick={() => {
                          analyticsTracker.trackDocumentPreview(c.id, c.title, 'certificate');
                          setPreviewCert(c);
                        }}
                        className="p-1.5 text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] rounded-md transition-colors cursor-pointer border border-[#E8E8E8]"
                        title="View Certificate Document"
                      >
                        <Eye size={14} />
                      </button>
                    )}

                    {c.credential_url && (
                      <a
                        href={c.credential_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#315EFB] hover:text-[#2249D4] font-medium text-xs"
                        title="Verify at Issuer Website"
                      >
                        <span>Verify</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Certificate Preview Modal */}
        {previewCert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="bg-white border border-[#E8E8E8] rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E8E8] mb-4">
                <div>
                  <h3 className="text-lg font-bold text-[#111111]">{previewCert.title}</h3>
                  <p className="text-xs text-[#315EFB] font-medium font-mono">{previewCert.issuer_name}</p>
                </div>
                <button
                  onClick={() => setPreviewCert(null)}
                  className="p-2 text-[#8A8A8A] hover:text-[#111111] rounded-xl hover:bg-[#F7F8FA] transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {previewCert.certificate_image_url && (
                <div className="rounded-xl overflow-hidden border border-[#E8E8E8] bg-[#F7F8FA] mb-4">
                  <img
                    src={previewCert.certificate_image_url}
                    alt={previewCert.title}
                    className="w-full h-auto max-h-[60vh] object-contain mx-auto"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                {previewCert.credential_url && (
                  <a
                    href={previewCert.credential_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#111111] hover:bg-[#315EFB] text-white text-xs font-semibold transition-colors"
                  >
                    <span>Verify Credential</span>
                    <ExternalLink size={13} />
                  </a>
                )}
                <button
                  onClick={() => setPreviewCert(null)}
                  className="px-4 py-2 rounded-xl bg-[#F7F8FA] hover:bg-[#EEEEEE] text-[#111111] text-xs font-semibold transition-colors cursor-pointer border border-[#E8E8E8]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};

export default CertificationsSection;

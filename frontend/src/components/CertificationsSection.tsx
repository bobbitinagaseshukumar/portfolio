import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ExternalLink,
  Eye,
  Award,
  X,
  Star,
} from 'lucide-react';
import { useCertifications } from '../hooks/useCertifications';
import type { CertificationRecord } from '../services/certificationsService';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';

export const CertificationsSection: React.FC = () => {
  const { pathname } = useLocation();
  const isDedicatedPage = pathname.toLowerCase().startsWith('/certifications');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewCert, setPreviewCert] = useState<CertificationRecord | null>(null);
  const { certifications, isLoading } = useCertifications({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    placement: isDedicatedPage ? 'section' : 'homepage',
  });
  const { getSectionFont } = useAppearance();
  const { getSection, isElementVisible } = useSiteConfig();
  const certFont = getSectionFont('certifications');
  const cfg = resolveSectionConfig(getSection('certifications'), { paddingClass: 'py-28' });

  const categories = [
    'all',
    'Programming',
    'Web Development',
    'Database',
    'Software Engineering',
  ];

  return (
    <section
      id="certifications"
      style={{
        fontFamily: certFont.fontFamily ? `'${certFont.fontFamily}', system-ui, sans-serif` : undefined,
        ...cfg.sectionStyle,
      }}
      className={`${cfg.paddingClass} bg-white border-t border-[#F1F5F9] relative overflow-hidden`}
    >
      {/* Ambient Lighting Background */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 rounded-full bg-gradient-to-bl from-purple-500/6 via-indigo-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className={`max-w-3xl mb-12 ${cfg.alignmentClass}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <Award size={12} className="text-purple-600" />
            <span>{cfg.badge || '08 / Verified Credentials'}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            {cfg.heading || (
              <>
                Professional certifications &amp;{' '}
                <span className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent">
                  technical credentials.
                </span>
              </>
            )}
          </h2>
          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 mt-5 mb-4" />
          <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
            {cfg.subtitle || 'Verified course completions, specialized credentials, and professional assessments.'}
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2.5 mb-14">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#0F172A] text-white shadow-md'
                  : 'bg-white text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0]'
              }`}
            >
              {cat === 'all' ? `All Credentials (${certifications.length})` : cat}
            </button>
          ))}
        </div>

        {/* Certifications Grid */}
        {isLoading ? (
          <div className="py-20 text-center text-[#94A3B8] flex items-center justify-center gap-3">
            <div className="w-6 h-6 border-3 border-purple-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-mono">Loading verified credentials...</span>
          </div>
        ) : certifications.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-[#CBD5E1] rounded-3xl p-10 bg-[#F8FAFC]">
            <Award className="w-12 h-12 text-[#94A3B8] mx-auto mb-3" />
            <p className="text-[#64748B] text-base font-medium">No certifications found under this filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {certifications.map((c) => (
              <div
                key={c.id}
                className="p-7 rounded-3xl bg-white border border-[#E2E8F0] hover:border-purple-400 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 shadow-xs flex flex-col justify-between group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600" />

                <div>
                  {/* Top Badge Row */}
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
                      {c.category}
                    </span>
                    {c.is_featured && (
                      <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-200" title="Featured Credential">
                        <Star size={13} className="fill-amber-500" />
                      </span>
                    )}
                  </div>

                  {/* Thumbnail / Issuer icon */}
                  {isElementVisible('certifications', 'issuerLogos') && c.display_settings?.showIssuer !== false && (
                  <div className="flex items-center gap-3.5 mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500/10 to-indigo-500/10 border border-purple-200/60 flex items-center justify-center text-purple-600 font-bold shrink-0 shadow-2xs">
                      {c.issuer_logo_url ? (
                        <img src={c.issuer_logo_url} alt={c.issuer_name} className="w-8 h-8 object-contain" />
                      ) : (
                        <Award size={22} />
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#64748B] uppercase tracking-wider font-mono">
                        {c.issuer_name}
                      </h4>
                      {isElementVisible('certifications', 'issueDates') && c.display_settings?.showDate !== false && (
                        <p className="text-[11px] text-[#94A3B8] font-mono">
                          {c.issue_date}
                        </p>
                      )}
                    </div>
                  </div>
                  )}

                  {isElementVisible('certifications', 'certificateImages') && c.display_settings?.showImage !== false && c.certificate_image_url && (
                    <div className="w-full h-36 rounded-2xl overflow-hidden mb-4 border border-[#E2E8F0] bg-[#F8FAFC]">
                      <img src={c.certificate_image_url} alt={c.title} className="w-full h-full object-cover" />
                    </div>
                  )}

                  <h3 className="text-lg font-extrabold text-[#0F172A] mb-2.5 leading-snug group-hover:text-purple-600 transition-colors">
                    {c.title}
                  </h3>

                  {c.description && (
                    <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed line-clamp-2 mb-4">
                      {c.description}
                    </p>
                  )}

                  {/* Credential ID */}
                  {isElementVisible('certifications', 'verificationLinks') && c.display_settings?.showVerification !== false && c.credential_id && (
                    <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-mono text-[#475569] mb-4 truncate">
                      <span className="text-[#94A3B8]">ID:</span> {c.credential_id}
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                  {((isElementVisible('certifications', 'certificateImages') && c.certificate_image_url) ||
                    (isElementVisible('certifications', 'certificatePdfs') && c.certificate_pdf_url) ||
                    c.credential_url) && (
                    <button
                      onClick={() => setPreviewCert(c)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] hover:text-purple-600 transition-colors cursor-pointer"
                    >
                      <Eye size={14} className="text-purple-600" />
                      <span>Preview</span>
                    </button>
                  )}

                  {isElementVisible('certifications', 'verificationLinks') && c.display_settings?.showVerification !== false && c.credential_url && (
                    <a
                      href={c.credential_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-800 transition-colors"
                    >
                      <span>Verify</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

      {/* Certificate Modal Preview */}
      {previewCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setPreviewCert(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Award size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">{previewCert.title}</h3>
                <p className="text-xs text-[#64748B] font-mono">{previewCert.issuer_name} · {previewCert.issue_date}</p>
              </div>
            </div>

            {(previewCert.certificate_image_url || previewCert.certificate_pdf_url) && (
              <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] my-4 bg-[#F8FAFC]">
                {previewCert.certificate_image_url ? (
                  <img
                    src={previewCert.certificate_image_url}
                    alt={previewCert.title}
                    className="w-full h-auto max-h-[60vh] object-contain"
                  />
                ) : (
                  <iframe
                    src={previewCert.certificate_pdf_url}
                    title={previewCert.title}
                    className="w-full h-80 rounded-xl"
                  />
                )}
              </div>
            )}

            <div className="pt-4 border-t border-[#F1F5F9] flex items-center justify-between">
              {previewCert.credential_id && (
                <span className="text-xs font-mono text-[#94A3B8]">
                  Credential ID: {previewCert.credential_id}
                </span>
              )}
              {previewCert.credential_url && (
                <a
                  href={previewCert.credential_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors"
                >
                  <span>Verify on Official Site</span>
                  <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default CertificationsSection;

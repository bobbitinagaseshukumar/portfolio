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
    <section id="certifications" className="py-24 bg-[#050807] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            08. Verified Credentials
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Technical Certifications & Training
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
          <p className="text-sm text-zinc-400 mt-4 max-w-xl">
            Verified academic accreditations, software engineering competencies, and professional credentials.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
                selectedCategory === cat
                  ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
                  : 'bg-zinc-900/80 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {cat === 'all' ? `All Credentials (${certifications.length})` : cat}
            </button>
          ))}
        </div>

        {/* Certifications Grid */}
        {isLoading ? (
          <div className="py-16 text-center text-zinc-500 flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span>Loading verified credentials...</span>
          </div>
        ) : certifications.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-zinc-800 rounded-2xl p-8 bg-zinc-950/40">
            <Award className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400 text-sm">No certifications found under this filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {certifications.map((c) => (
              <div
                key={c.id}
                className="p-6 rounded-2xl bg-zinc-950/90 border border-emerald-950/70 hover:border-emerald-500/40 transition-all flex flex-col justify-between group hover:translate-y-[-3px] shadow-lg"
              >
                <div>
                  {/* Top Bar: Icon + Category + Badge */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-950/70 border border-emerald-500/20 flex items-center justify-center text-emerald-400 overflow-hidden flex-shrink-0">
                      {c.issuer_logo_url ? (
                        <img src={c.issuer_logo_url} alt={c.issuer_name} className="w-full h-full object-cover" />
                      ) : (
                        <ShieldCheck size={24} />
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-emerald-950/80 text-emerald-400 border border-emerald-500/20">
                        {c.category}
                      </span>
                      {c.is_featured && (
                        <span className="p-1 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30" title="Featured Credential">
                          <Star className="w-3 h-3 fill-current" />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Issuer */}
                  <h3 className="text-base font-bold text-white mb-1 group-hover:text-emerald-300 transition-colors line-clamp-2">
                    {c.title}
                  </h3>
                  <p className="text-xs text-emerald-400/90 font-medium mb-3">{c.issuer_name}</p>

                  {/* Description */}
                  {c.description && (
                    <p className="text-xs text-zinc-400 leading-relaxed line-clamp-3 mb-4">{c.description}</p>
                  )}

                  {/* Skills Badges */}
                  {c.related_skills && c.related_skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {c.related_skills.slice(0, 3).map((sk) => (
                        <span
                          key={sk}
                          className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-300 px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800"
                        >
                          <TechIcon name={sk} className="w-2.5 h-2.5 text-emerald-400" />
                          {sk}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer Meta & Actions */}
                <div className="pt-4 border-t border-zinc-900 mt-2 flex items-center justify-between text-xs text-zinc-400">
                  <div className="flex items-center gap-1.5 font-mono text-[11px]">
                    <CheckCircle size={13} className="text-emerald-400" />
                    <span>{c.does_not_expire ? 'Permanent' : (c.issue_date ? `Issued ${c.issue_date.slice(0, 4)}` : 'Verified')}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {c.certificate_image_url && (
                      <button
                        onClick={() => {
                          analyticsTracker.trackDocumentPreview(c.id, c.title, 'certificate');
                          setPreviewCert(c);
                        }}
                        className="p-1.5 text-zinc-400 hover:text-white rounded bg-zinc-900 hover:bg-zinc-800 transition-colors"
                        title="View Certificate Document"
                      >
                        <Eye size={14} />
                      </button>
                    )}
                    {c.credential_url && (
                      <a
                        href={c.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => analyticsTracker.trackExternalLink(c.credential_url!, 'certificate_verify')}
                        className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white text-[11px] font-semibold inline-flex items-center gap-1 border border-emerald-500/30 transition-all"
                      >
                        Verify <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Certificate Document Preview Modal */}
        {previewCert && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white">{previewCert.title}</h3>
                  <p className="text-xs text-emerald-400">{previewCert.issuer_name}</p>
                </div>
                <button
                  onClick={() => setPreviewCert(null)}
                  className="p-1.5 text-zinc-400 hover:text-white rounded-lg bg-zinc-900"
                >
                  <X size={18} />
                </button>
              </div>

              {previewCert.certificate_image_url && (
                <div className="w-full max-h-[60vh] overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
                  <img
                    src={previewCert.certificate_image_url}
                    alt={previewCert.title}
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <div className="flex items-center justify-between pt-2 text-xs text-zinc-400">
                <span className="font-mono">
                  {previewCert.credential_id && `ID: ${previewCert.credential_id}`}
                </span>
                {previewCert.credential_url && (
                  <a
                    href={previewCert.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium inline-flex items-center gap-1.5"
                  >
                    Verify Credential <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CertificationsSection;

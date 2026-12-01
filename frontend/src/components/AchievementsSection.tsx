import React, { useEffect, useState } from 'react';
import { Trophy, Award, Sparkles, ExternalLink } from 'lucide-react';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';
import { sectionsService } from '../services/sectionsService';
import { apiClient } from '../api/client';

export interface PublicAchievement {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  year: string;
  issuer: string;
  description: string;
  credentialUrl?: string;
  highlightMetric?: string;
}

const FALLBACK_ACHIEVEMENTS: PublicAchievement[] = [
  {
    id: 'ach-cgpa',
    title: '9.20 / 10.0 Academic CGPA Excellence',
    subtitle: 'B.Tech in Computer Science & Machine Learning (CSM)',
    category: 'Academic Honor',
    year: '2025 - Present',
    issuer: "Vignan's Lara Institute of Technology & Science",
    description:
      'Consistent first-class academic distinction across algorithms, data structures, AI foundations, and modern full-stack software systems.',
    highlightMetric: '9.20 CGPA',
  },
  {
    id: 'ach-hackathon',
    title: 'Hackathon Finalist & Systems Builder',
    subtitle: 'Full-Stack & 3D Web Engineering',
    category: 'Competition',
    year: '2025',
    issuer: 'Regional Engineering Symposium',
    description:
      'Engineered real-time interactive WebGL and cloud-backed full-stack applications under competitive 24-hour constraints.',
    highlightMetric: 'Finalist',
  },
];

const CARD_PALETTES = [
  {
    gradient: 'from-amber-500 via-orange-500 to-rose-500',
    iconBg: 'bg-amber-50 border-amber-200 text-amber-600',
    pill: 'bg-amber-50 border-amber-200 text-amber-800',
    hover: 'hover:border-amber-300',
  },
  {
    gradient: 'from-indigo-600 via-blue-600 to-cyan-500',
    iconBg: 'bg-indigo-50 border-indigo-200 text-indigo-600',
    pill: 'bg-indigo-50 border-indigo-200 text-indigo-800',
    hover: 'hover:border-indigo-300',
  },
  {
    gradient: 'from-emerald-500 via-teal-500 to-sky-500',
    iconBg: 'bg-emerald-50 border-emerald-200 text-emerald-600',
    pill: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    hover: 'hover:border-emerald-300',
  },
];

export const AchievementsSection: React.FC = () => {
  const { getSectionFont } = useAppearance();
  const { getSection } = useSiteConfig();
  const achFont = getSectionFont('achievements');
  const cfg = resolveSectionConfig(getSection('achievements'), { paddingClass: 'py-24' });
  const [achievements, setAchievements] = useState<PublicAchievement[]>(FALLBACK_ACHIEVEMENTS);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const sections = await sectionsService.getPublicSections();
        const achSection = sections.find((s) => s.sectionKey === 'achievements');
        const customItems = achSection?.settings?.items;
        if (mounted && Array.isArray(customItems) && customItems.length > 0) {
          setAchievements(customItems);
          return;
        }
        const res = await apiClient.get<any>('/v1/achievements');
        const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
        if (mounted && list.length > 0) {
          setAchievements(
            list.map((r: any, idx: number) => ({
              id: r.id || `ach-${idx + 1}`,
              title: r.title,
              subtitle: r.subtitle,
              category: r.category || 'Academic Honor',
              year: r.year || '2025',
              issuer: r.issuer || "Vignan's Lara Institute of Technology & Science",
              description: r.description || '',
              credentialUrl: r.credentialUrl,
              highlightMetric: r.highlightMetric,
            }))
          );
        }
      } catch {
        // Keep curated fallback silently on network hiccup
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section
      id="achievements"
      style={{
        fontFamily: achFont.fontFamily ? `'${achFont.fontFamily}', system-ui, sans-serif` : undefined,
        ...cfg.sectionStyle,
      }}
      className={`${cfg.paddingClass} bg-[#F8FAFC] border-t border-[#E2E8F0] relative overflow-hidden`}
    >
      <div className="absolute -top-16 right-12 w-80 h-80 rounded-full bg-gradient-to-br from-amber-400/10 via-orange-400/5 to-transparent blur-3xl pointer-events-none" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 text-left">
          <div className={`max-w-2xl ${cfg.alignmentClass}`}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-mono font-bold uppercase tracking-wider mb-3">
              <Trophy size={12} className="text-amber-600" />
              <span>{cfg.badge || 'Honors & Distinctions'}</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
              {cfg.heading || (
                <>
                  Recognized{' '}
                  <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent">
                    milestones &amp; excellence
                  </span>
                </>
              )}
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#475569] leading-relaxed">
              {cfg.subtitle || 'Verified academic standings, hackathon performances, and technical awards backed by reproducible engineering output.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements.map((item, idx) => {
            const pal = CARD_PALETTES[idx % CARD_PALETTES.length];
            const isHeroSpan = idx === 0 && achievements.length % 2 === 0;
            return (
              <div
                key={item.id}
                className={`relative p-7 rounded-3xl bg-white border border-[#E2E8F0] ${pal.hover} shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between text-left ${
                  isHeroSpan ? 'lg:col-span-2' : ''
                }`}
              >
                <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${pal.gradient}`} />

                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${pal.iconBg}`}>
                        {idx === 0 ? <Trophy size={20} /> : <Award size={20} />}
                      </div>
                      <div>
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-mono font-bold ${pal.pill}`}>
                          {item.category}
                        </span>
                        <span className="block text-xs font-mono text-[#64748B] mt-1">{item.year}</span>
                      </div>
                    </div>

                    {item.highlightMetric && (
                      <span className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold font-mono shrink-0">
                        {item.highlightMetric}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-xl font-extrabold text-[#0F172A] leading-snug">{item.title}</h3>
                    {item.subtitle && (
                      <p className="text-xs font-bold text-indigo-600 mt-1">{item.subtitle}</p>
                    )}
                    <p className="text-sm text-[#475569] leading-relaxed mt-2.5">{item.description}</p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#64748B] flex items-center gap-1.5 truncate">
                    <Sparkles size={13} className="text-amber-500 shrink-0" />
                    <span className="truncate">{item.issuer}</span>
                  </span>

                  {item.credentialUrl && (
                    <a
                      href={item.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800 shrink-0"
                    >
                      <span>Verify</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AchievementsSection;

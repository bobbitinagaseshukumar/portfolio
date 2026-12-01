import React from 'react';
import { Star, FolderGit2, Cpu, CheckCircle2 } from 'lucide-react';
import { useSkills } from '../hooks/useSkills';
import { TechIcon } from './TechIcon';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';

interface CategoryStyle {
  borderHover: string;
  badge: string;
  iconBg: string;
  gradientText: string;
  accentBar: string;
}

const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  languages: {
    borderHover: 'hover:border-amber-400',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    iconBg: 'bg-gradient-to-tr from-amber-500 to-orange-500 text-white',
    gradientText: 'from-amber-600 to-orange-600',
    accentBar: 'bg-amber-500',
  },
  frontend: {
    borderHover: 'hover:border-blue-400',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    iconBg: 'bg-gradient-to-tr from-blue-600 to-cyan-500 text-white',
    gradientText: 'from-blue-600 to-cyan-600',
    accentBar: 'bg-blue-500',
  },
  backend: {
    borderHover: 'hover:border-emerald-400',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBg: 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white',
    gradientText: 'from-emerald-600 to-teal-600',
    accentBar: 'bg-emerald-500',
  },
  database: {
    borderHover: 'hover:border-indigo-400',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconBg: 'bg-gradient-to-tr from-indigo-600 to-purple-500 text-white',
    gradientText: 'from-indigo-600 to-purple-600',
    accentBar: 'bg-indigo-500',
  },
  tools: {
    borderHover: 'hover:border-purple-400',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    iconBg: 'bg-gradient-to-tr from-purple-600 to-pink-500 text-white',
    gradientText: 'from-purple-600 to-pink-600',
    accentBar: 'bg-purple-500',
  },
};

const DEFAULT_STYLE: CategoryStyle = {
  borderHover: 'hover:border-indigo-400',
  badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  iconBg: 'bg-gradient-to-tr from-indigo-600 to-blue-500 text-white',
  gradientText: 'from-indigo-600 to-blue-600',
  accentBar: 'bg-indigo-500',
};

export const SkillsSection: React.FC = () => {
  const { groupedSkills, isLoading } = useSkills();
  const { getSectionFont } = useAppearance();
  const { getSection } = useSiteConfig();
  const skillsFont = getSectionFont('skills');
  const cfg = resolveSectionConfig(getSection('skills'), { paddingClass: 'py-24' });

  if (!isLoading && groupedSkills.length === 0) {
    return null;
  }

  return (
    <section
      id="skills"
      style={{
        fontFamily: skillsFont.fontFamily ? `'${skillsFont.fontFamily}', system-ui, sans-serif` : undefined,
        ...cfg.sectionStyle,
      }}
      className={`${cfg.paddingClass} bg-[#F8FAFC] border-t border-[#E2E8F0] relative overflow-hidden`}
    >
      {/* Ambient Lighting Gradients */}
      <div className="absolute top-1/4 right-0 w-96 h-96 rounded-full bg-gradient-to-bl from-cyan-500/6 via-blue-500/5 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-80 h-80 rounded-full bg-gradient-to-tr from-purple-500/6 via-indigo-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className={`max-w-3xl mb-16 ${cfg.alignmentClass}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <Cpu size={12} className="text-blue-600" />
            <span>{cfg.badge || '03 / Technical Matrix'}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            {cfg.heading || (
              <>
                Tools, technologies &amp;{' '}
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  engineering proficiencies.
                </span>
              </>
            )}
          </h2>
          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 mt-5 mb-4" />
          <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
            {cfg.subtitle || 'Technologies I leverage to architect full-stack applications, scalable backend microservices, and applied AI systems.'}
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {groupedSkills.map(({ category, skills }) => {
            const catKey = (category.slug || category.name || '').toLowerCase();
            const style =
              Object.entries(CATEGORY_STYLES).find(([k]) => catKey.includes(k))?.[1] || DEFAULT_STYLE;

            return (
              <div
                key={category.id}
                className={`p-7 rounded-3xl bg-white border border-[#E2E8F0] ${style.borderHover} hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group shadow-xs relative overflow-hidden`}
              >
                {/* Top Subtle Gradient Bar */}
                <div className={`absolute top-0 left-0 right-0 h-1.5 ${style.accentBar} opacity-80`} />

                <div>
                  {/* Category Header */}
                  <div className="flex items-center gap-3.5 mb-6 pb-4 border-b border-[#F1F5F9]">
                    <div className={`w-11 h-11 rounded-2xl ${style.iconBg} flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform`}>
                      <TechIcon iconKey={category.iconKey} size={20} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
                        {category.name}
                      </h3>
                      {category.description && (
                        <p className="text-xs text-[#64748B] line-clamp-1">
                          {category.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Skills Chips Matrix */}
                  <div className="space-y-2.5">
                    {skills.map((skill) => (
                      <div
                        key={skill.id}
                        className="p-3 px-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-white hover:border-[#CBD5E1] hover:shadow-xs transition-all flex items-center justify-between gap-3 group/item"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center shrink-0 shadow-2xs">
                            <TechIcon
                              iconKey={skill.iconKey}
                              iconUrl={skill.iconUrl}
                              name={skill.name}
                              size={16}
                            />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs sm:text-sm font-bold text-[#0F172A] truncate">
                                {skill.name}
                              </span>
                              {skill.isFeatured && (
                                <Star size={11} className="text-amber-500 fill-amber-500 shrink-0" />
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Badges / Metrics */}
                        <div className="shrink-0 flex items-center gap-2">
                          {skill.showProficiency && skill.proficiencyLevel && (
                            <span className="text-[10px] font-mono font-bold text-indigo-700 px-2 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 capitalize">
                              {skill.proficiencyLevel}
                            </span>
                          )}

                          {skill.relatedProjects && skill.relatedProjects.length > 0 && (
                            <span
                              title={`Implemented in ${skill.relatedProjects.length} project(s)`}
                              className="flex items-center gap-1 text-[10px] font-mono text-[#64748B] bg-white px-2 py-0.5 rounded border border-[#E2E8F0]"
                            >
                              <FolderGit2 size={11} className="text-indigo-600" />
                              <span>{skill.relatedProjects.length}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Category Status Strip */}
                <div className="mt-6 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#94A3B8] font-mono">
                  <span>{skills.length} Technologies</span>
                  <div className="flex items-center gap-1 text-emerald-600 font-semibold">
                    <CheckCircle2 size={12} />
                    <span>Verified</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default SkillsSection;

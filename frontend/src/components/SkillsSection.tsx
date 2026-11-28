import React from 'react';
import { Star, FolderGit2 } from 'lucide-react';
import { useSkills } from '../hooks/useSkills';
import { TechIcon } from './TechIcon';

export const SkillsSection: React.FC = () => {
  const { groupedSkills, isLoading } = useSkills();

  // If loading and no cached data, or empty catalog, hide gracefully
  if (!isLoading && groupedSkills.length === 0) {
    return null;
  }

  return (
    <section id="skills" className="py-24 bg-[#050807] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            02. Technical Arsenal
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Skills & Technologies
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
          <p className="text-sm text-zinc-400 mt-4 max-w-xl font-mono">
            Only confirmed skills I have practiced and built with. Zero inflated titles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groupedSkills.map(({ category, skills }) => (
            <div
              key={category.id}
              className="p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/70 hover:border-emerald-500/40 transition-all hover:translate-y-[-2px] group flex flex-col justify-between"
            >
              <div>
                {/* Category Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/20 flex items-center justify-center group-hover:border-emerald-400/50 transition-colors">
                    <TechIcon iconKey={category.iconKey} size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-white tracking-wide">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-[11px] font-mono text-zinc-400 line-clamp-1">
                        {category.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Skills List */}
                <div className="space-y-3">
                  {skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80 hover:border-zinc-700/80 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0">
                          <TechIcon
                            iconKey={skill.iconKey}
                            iconUrl={skill.iconUrl}
                            name={skill.name}
                            size={16}
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-semibold text-zinc-200 truncate font-mono">
                              {skill.name}
                            </span>
                            {skill.isFeatured && (
                              <Star size={11} className="text-purple-400 fill-purple-400 shrink-0" />
                            )}
                          </div>

                          {skill.description && (
                            <p className="text-[10px] text-zinc-400 truncate font-mono">
                              {skill.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Optional public proficiency or duration */}
                      <div className="shrink-0 flex items-center gap-2">
                        {skill.showProficiency && skill.proficiencyLevel && (
                          <span className="text-[11px] text-emerald-400/90 font-mono font-semibold px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-500/20 capitalize">
                            {skill.proficiencyLevel}
                          </span>
                        )}

                        {skill.relatedProjects && skill.relatedProjects.length > 0 && (
                          <span
                            title={`Used in ${skill.relatedProjects.length} project(s)`}
                            className="flex items-center gap-1 text-[10px] font-mono text-zinc-400 bg-zinc-950 px-2 py-0.5 rounded border border-zinc-800"
                          >
                            <FolderGit2 size={11} className="text-emerald-400" />
                            <span>{skill.relatedProjects.length}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsSection;

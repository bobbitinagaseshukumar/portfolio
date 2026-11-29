import React from 'react';
import { Star, FolderGit2 } from 'lucide-react';
import { useSkills } from '../hooks/useSkills';
import { TechIcon } from './TechIcon';

export const SkillsSection: React.FC = () => {
  const { groupedSkills, isLoading } = useSkills();

  if (!isLoading && groupedSkills.length === 0) {
    return null;
  }

  return (
    <section id="skills" className="py-24 bg-[#F7F8FA] border-t border-[#E8E8E8] relative">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-16 text-left">
          <span className="text-xs uppercase font-mono tracking-widest text-[#8A8A8A] block mb-2">
            Skills & Stack
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            Technologies I work with.
          </h2>
          <div className="w-12 h-0.5 bg-[#315EFB] mt-4 mb-3" />
          <p className="text-base text-[#606060]">
            Tools and technologies I use to build scalable web applications and continue learning.
          </p>
        </div>

        {/* 3-Column Grid of Clean White Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groupedSkills.map(({ category, skills }) => (
            <div
              key={category.id}
              className="p-6 rounded-2xl bg-white border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between group shadow-xs"
            >
              <div>
                {/* Category Header */}
                <div className="flex items-center gap-3.5 mb-6 pb-4 border-b border-[#F1F3F6]">
                  <div className="w-10 h-10 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] flex items-center justify-center text-[#111111] group-hover:bg-[#EBF0FF] group-hover:border-[#315EFB]/30 group-hover:text-[#315EFB] transition-colors">
                    <TechIcon iconKey={category.iconKey} size={19} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#111111] tracking-tight">
                      {category.name}
                    </h3>
                    {category.description && (
                      <p className="text-xs text-[#8A8A8A] line-clamp-1">
                        {category.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Skills List */}
                <div className="space-y-2.5">
                  {skills.map((skill) => (
                    <div
                      key={skill.id}
                      className="p-2.5 px-3 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] hover:bg-white hover:border-[#315EFB]/30 transition-all flex items-center justify-between gap-3 group/item"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center shrink-0 shadow-2xs">
                          <TechIcon
                            iconKey={skill.iconKey}
                            iconUrl={skill.iconUrl}
                            name={skill.name}
                            size={15}
                          />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-semibold text-[#111111] truncate">
                              {skill.name}
                            </span>
                            {skill.isFeatured && (
                              <Star size={11} className="text-[#315EFB] fill-[#315EFB] shrink-0" />
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Proficiency Badge */}
                      <div className="shrink-0 flex items-center gap-2">
                        {skill.showProficiency && skill.proficiencyLevel && (
                          <span className="text-[10px] font-mono font-medium text-[#315EFB] px-2 py-0.5 rounded-full bg-[#EBF0FF] capitalize">
                            {skill.proficiencyLevel}
                          </span>
                        )}

                        {skill.relatedProjects && skill.relatedProjects.length > 0 && (
                          <span
                            title={`Used in ${skill.relatedProjects.length} project(s)`}
                            className="flex items-center gap-1 text-[10px] font-mono text-[#606060] bg-white px-2 py-0.5 rounded border border-[#E8E8E8]"
                          >
                            <FolderGit2 size={11} className="text-[#315EFB]" />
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

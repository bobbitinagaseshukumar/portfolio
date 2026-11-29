import React, { useState } from 'react';
import {
  Briefcase,
  Calendar,
  MapPin,
  CheckCircle2,
  Star,
  Building2,
} from 'lucide-react';
import { useExperience } from '../hooks/useExperience';
import TechIcon from './TechIcon';

export const ExperienceSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { experiences, isLoading } = useExperience({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
  });

  const categories = ['all', 'Professional', 'Leadership & Community', 'Research & Open Source'];

  return (
    <section id="experience" className="py-24 bg-[#050807] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            05. Experience & Engineering Roles
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Work Experience & Leadership
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
          <p className="text-sm text-zinc-400 mt-4 max-w-xl">
            Practical leadership roles, student developer chapters, open-source research, and full-stack engineering.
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
              {cat === 'all' ? `All Experience (${experiences.length})` : cat}
            </button>
          ))}
        </div>

        {/* Experience Timeline */}
        {isLoading ? (
          <div className="py-16 text-center text-zinc-500 flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span>Loading experience records...</span>
          </div>
        ) : experiences.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-zinc-800 rounded-2xl p-8 bg-zinc-950/40">
            <Briefcase className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400 text-sm">No experience entries currently published.</p>
          </div>
        ) : (
          <div className="space-y-8 relative before:absolute before:inset-0 before:left-8 md:before:left-1/2 before:w-0.5 before:bg-emerald-950/80">
            {experiences.map((exp, idx) => {
              const isEven = idx % 2 === 0;

              return (
                <div
                  key={exp.id}
                  className={`relative flex flex-col md:flex-row items-start ${
                    isEven ? 'md:flex-row-reverse' : ''
                  } group`}
                >
                  {/* Timeline Central Pin */}
                  <div className="absolute left-8 md:left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-zinc-950 border-2 border-emerald-500 flex items-center justify-center z-10 group-hover:scale-125 transition-transform duration-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  </div>

                  {/* Experience Card */}
                  <div className="w-full md:w-[calc(50%-2.5rem)] ml-14 md:ml-0 bg-zinc-950/90 border border-emerald-950/70 hover:border-emerald-500/40 rounded-2xl p-6 transition-all hover:translate-y-[-2px] shadow-xl">
                    {/* Top Row: Category + Type + Dates */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase tracking-wider bg-emerald-950/80 text-emerald-400 border border-emerald-500/20">
                          {exp.category}
                        </span>
                        <span className="text-[11px] font-mono text-zinc-400 px-2 py-0.5 bg-zinc-900 rounded">
                          {exp.experience_type}
                        </span>
                      </div>

                      {exp.is_current ? (
                        <span className="px-2 py-0.5 text-[11px] font-semibold text-cyan-400 bg-cyan-950/40 border border-cyan-500/30 rounded-full">
                          ● Active
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-400 flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3 text-zinc-500" />
                          {exp.start_date} – {exp.end_date || 'Present'}
                        </span>
                      )}
                    </div>

                    {/* Role Title & Organization */}
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 flex items-center justify-center flex-shrink-0 mt-0.5">
                        {exp.organization_logo_url ? (
                          <img
                            src={exp.organization_logo_url}
                            alt={exp.company_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Building2 className="w-5 h-5 text-emerald-400" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-lg font-bold text-white tracking-tight group-hover:text-emerald-300 transition-colors">
                          {exp.title}
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mt-0.5">
                          <span className="text-emerald-400/90 font-medium">{exp.company_name}</span>
                          {exp.location && (
                            <span className="flex items-center gap-1 text-zinc-500">
                              • <MapPin className="w-3 h-3 text-zinc-600" /> {exp.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-zinc-300 leading-relaxed mb-4">{exp.description}</p>

                    {/* Responsibilities */}
                    {exp.responsibilities && exp.responsibilities.length > 0 && (
                      <div className="mb-4 space-y-1.5">
                        {exp.responsibilities.slice(0, 3).map((r, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-zinc-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Achievements */}
                    {exp.achievements && exp.achievements.length > 0 && (
                      <div className="mb-4 p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl space-y-1">
                        {exp.achievements.slice(0, 2).map((a, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-emerald-200/90">
                            <Star className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5 fill-current" />
                            <span>{a}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Technologies */}
                    {exp.technologies && exp.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-zinc-900">
                        {exp.technologies.map((t) => (
                          <span
                            key={t}
                            className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-300 px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800"
                          >
                            <TechIcon name={t} className="w-3 h-3 text-emerald-400" />
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Related Projects Link */}
                    {exp.related_projects && exp.related_projects.length > 0 && (
                      <div className="mt-3 pt-2 text-[11px] text-zinc-500 flex items-center gap-1.5">
                        <span className="text-zinc-400 font-medium">Linked Project:</span>
                        <span className="text-emerald-400">{exp.related_projects[0]}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default ExperienceSection;

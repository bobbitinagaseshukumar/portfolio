import React from 'react';
import { Calendar, Award, CheckCircle2, GraduationCap, MapPin, Sparkles } from 'lucide-react';
import { useEducation } from '../hooks/useEducation';
import { RelatedDocuments } from './RelatedDocuments';

export const EducationSection: React.FC = () => {
  const { records } = useEducation();

  // If there are no published education records, omit rendering
  if (!records || records.length === 0) {
    return null;
  }

  return (
    <section id="education" className="py-24 bg-[#070b09] relative border-t border-emerald-950/40">
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            03. Academic Credibility
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Education & Qualifications
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
        </div>

        {/* Education Timeline */}
        <div className="relative pl-8 sm:pl-10 border-l-2 border-emerald-500/40 space-y-12">
          {records.map((rec) => {
            const startYear = rec.startDate ? rec.startDate.split('-')[0] : '2025';
            const endYear = rec.isCurrent
              ? 'Present (Expected 2029)'
              : rec.endDate
              ? rec.endDate.split('-')[0]
              : '2029';

            return (
              <div key={rec.id} className="relative group">
                {/* Pulsing indicator node */}
                <div className="absolute -left-[41px] sm:-left-[49px] top-1.5 w-6 h-6 rounded-full bg-[#050807] border-2 border-emerald-400 flex items-center justify-center glow-green">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>

                <div className="p-8 rounded-2xl bg-zinc-950/90 border border-emerald-950/80 hover:border-emerald-500/40 transition-all shadow-xl space-y-6">
                  {/* Top Bar: Institution and Duration */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {rec.institutionLogoUrl ? (
                        <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
                          <img
                            src={rec.institutionLogoUrl}
                            alt={rec.institution}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                          <GraduationCap size={22} />
                        </div>
                      )}

                      <div>
                        <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                          {rec.institution}
                        </h3>
                        <p className="text-emerald-400 font-medium text-sm mt-0.5">
                          {rec.degree} — {rec.fieldOfStudy}
                        </p>
                        {rec.location && (
                          <p className="text-xs text-zinc-500 font-mono flex items-center gap-1.5 mt-1">
                            <MapPin size={12} className="text-zinc-400" />
                            <span>{rec.location}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/70 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
                      <Calendar size={14} />
                      <span>
                        {startYear} – {endYear}
                      </span>
                    </div>
                  </div>

                  {/* CGPA / Result Badge */}
                  {rec.gradeScore && (
                    <div>
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-sm font-semibold">
                        <Award size={16} />
                        <span>
                          Academic Score: {rec.gradingSystem} {rec.gradeScore}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Description */}
                  {rec.description && (
                    <p className="text-zinc-300 text-sm leading-relaxed">
                      {rec.description}
                    </p>
                  )}

                  {/* Relevant Subjects & Coursework */}
                  {rec.relevantSubjects && rec.relevantSubjects.length > 0 && (
                    <div className="pt-4 border-t border-zinc-800/80">
                      <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider block mb-2">
                        Core Curricula & Specialization:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {rec.relevantSubjects.map((subject) => (
                          <div key={subject} className="flex items-center gap-2 text-xs text-zinc-300">
                            <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                            <span>{subject}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Published Honors & Academic Achievements */}
                  {rec.achievements && rec.achievements.length > 0 && (
                    <div className="pt-4 border-t border-zinc-800/80 space-y-3">
                      <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles size={13} className="text-emerald-400" />
                        <span>Academic Distinctions & Recognitions:</span>
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {rec.achievements.map((ach) => (
                          <div
                            key={ach.id}
                            className="p-3.5 rounded-xl bg-zinc-900/80 border border-zinc-800/80 hover:border-emerald-500/30 transition-colors space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-white tracking-tight">
                                {ach.title}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                {ach.category}
                              </span>
                            </div>

                            {ach.description && (
                              <p className="text-[11px] text-zinc-400 leading-relaxed">
                                {ach.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Attached Academic Documents & Transcripts */}
                  <RelatedDocuments relationType="education" relationId={rec.id} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { Calendar, Award, CheckCircle2, GraduationCap, MapPin, Sparkles } from 'lucide-react';
import { useEducation } from '../hooks/useEducation';
import { RelatedDocuments } from './RelatedDocuments';

export const EducationSection: React.FC = () => {
  const { records } = useEducation();

  if (!records || records.length === 0) {
    return null;
  }

  return (
    <section id="education" className="py-24 bg-[#F7F8FA] border-t border-[#E8E8E8] relative">
      <div className="max-w-5xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-16 text-left">
          <span className="text-xs uppercase font-mono tracking-widest text-[#8A8A8A] block mb-2">
            Academics
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            Education.
          </h2>
          <div className="w-12 h-0.5 bg-[#315EFB] mt-4 mb-3" />
          <p className="text-base text-[#606060]">
            Academic foundation and formal computer science qualifications.
          </p>
        </div>

        {/* Education Timeline / Cards */}
        <div className="relative pl-6 sm:pl-8 border-l-2 border-[#E8E8E8] space-y-10">
          {records.map((rec) => {
            const startYear = rec.startDate ? rec.startDate.split('-')[0] : '2025';
            const endYear = rec.isCurrent
              ? 'Present (Expected 2029)'
              : rec.endDate
              ? rec.endDate.split('-')[0]
              : '2029';

            return (
              <div key={rec.id} className="relative group">
                {/* Node indicator */}
                <div className="absolute -left-[31px] sm:-left-[39px] top-2 w-5 h-5 rounded-full bg-white border-2 border-[#315EFB] flex items-center justify-center shadow-xs">
                  <div className="w-2 h-2 rounded-full bg-[#315EFB]" />
                </div>

                <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:shadow-md transition-all duration-200 shadow-xs space-y-5">
                  {/* Top Bar: Institution and Duration */}
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      {rec.institutionLogoUrl ? (
                        <div className="w-12 h-12 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] p-1 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                          <img
                            src={rec.institutionLogoUrl}
                            alt={rec.institution}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#EBF0FF] border border-[#315EFB]/20 flex items-center justify-center text-[#315EFB] shrink-0">
                          <GraduationCap size={22} />
                        </div>
                      )}

                      <div>
                        <h3 className="text-xl font-bold text-[#111111] tracking-tight">
                          {rec.institution}
                        </h3>
                        <p className="text-[#315EFB] font-semibold text-sm mt-0.5">
                          {rec.degree} — {rec.fieldOfStudy}
                        </p>
                        {rec.location && (
                          <p className="text-xs text-[#8A8A8A] font-mono flex items-center gap-1.5 mt-1">
                            <MapPin size={12} className="text-[#8A8A8A]" />
                            <span>{rec.location}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F7F8FA] border border-[#E8E8E8] text-[#606060] text-xs font-mono">
                      <Calendar size={13} className="text-[#8A8A8A]" />
                      <span>
                        {startYear} – {endYear}
                      </span>
                    </div>
                  </div>

                  {/* CGPA / Result Badge */}
                  {rec.gradeScore && (
                    <div>
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#EBF0FF] border border-[#315EFB]/20 text-[#315EFB] text-xs font-semibold">
                        <Award size={15} />
                        <span>
                          Academic Score: {rec.gradingSystem} {rec.gradeScore}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Description */}
                  {rec.description && (
                    <p className="text-[#606060] text-sm leading-relaxed">
                      {rec.description}
                    </p>
                  )}

                  {/* Relevant Subjects & Coursework */}
                  {rec.relevantSubjects && rec.relevantSubjects.length > 0 && (
                    <div className="pt-4 border-t border-[#F1F3F6]">
                      <span className="text-xs font-mono text-[#8A8A8A] uppercase tracking-wider block mb-2.5">
                        Core Curricula & Specialization:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {rec.relevantSubjects.map((subject) => (
                          <div key={subject} className="flex items-center gap-2 text-xs text-[#606060]">
                            <CheckCircle2 size={14} className="text-[#315EFB] shrink-0" />
                            <span>{subject}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Published Distinctions */}
                  {rec.achievements && rec.achievements.length > 0 && (
                    <div className="pt-4 border-t border-[#F1F3F6] space-y-3">
                      <span className="text-xs font-mono text-[#8A8A8A] uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles size={13} className="text-[#315EFB]" />
                        <span>Academic Distinctions:</span>
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {rec.achievements.map((ach) => (
                          <div
                            key={ach.id}
                            className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#111111]">
                                {ach.title}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#EBF0FF] text-[#315EFB]">
                                {ach.category}
                              </span>
                            </div>

                            {ach.description && (
                              <p className="text-xs text-[#606060] leading-relaxed">
                                {ach.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Document Attachment Evidence */}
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

export default EducationSection;

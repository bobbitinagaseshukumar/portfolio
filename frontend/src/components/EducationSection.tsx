import React from 'react';
import { Calendar, Award, GraduationCap, MapPin, Sparkles, BookOpen, Check } from 'lucide-react';
import { useEducation } from '../hooks/useEducation';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';

export const EducationSection: React.FC = () => {
  const { records } = useEducation();
  const { getSectionFont } = useAppearance();
  const { getSection, isElementVisible } = useSiteConfig();
  const eduFont = getSectionFont('education');
  const cfg = resolveSectionConfig(getSection('education'), { paddingClass: 'py-24' });

  if (!records || records.length === 0) {
    return null;
  }

  return (
    <section
      id="education"
      style={{
        fontFamily: eduFont.fontFamily ? `'${eduFont.fontFamily}', system-ui, sans-serif` : undefined,
        ...cfg.sectionStyle,
      }}
      className={`${cfg.paddingClass} bg-[#F8FAFC] border-t border-[#E2E8F0] relative overflow-hidden`}
    >
      {/* Ambient Lighting Background */}
      <div className="absolute top-1/3 left-10 w-96 h-96 rounded-full bg-gradient-to-tr from-blue-500/5 via-indigo-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className={`max-w-3xl mb-16 ${cfg.alignmentClass}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <GraduationCap size={12} className="text-indigo-600" />
            <span>{cfg.badge || '04 / Academic Qualifications'}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            {cfg.heading || (
              <>
                Academic foundation &amp;{' '}
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  theoretical excellence.
                </span>
              </>
            )}
          </h2>
          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 mt-5 mb-4" />
          <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
            {cfg.subtitle || 'Formal undergraduate education in computer science, algorithm analysis, and artificial intelligence.'}
          </p>
        </div>

        {/* Education Timeline */}
        <div className="relative pl-6 sm:pl-10 border-l-2 border-indigo-100 space-y-12">
          {records.map((rec) => {
            const startYear = rec.startDate ? rec.startDate.split('-')[0] : '2025';
            const endYear = rec.isCurrent
              ? 'Present (Class of 2029)'
              : rec.endDate
              ? rec.endDate.split('-')[0]
              : '2029';

            return (
              <div key={rec.id} className="relative group">
                {/* Node indicator */}
                <div className="absolute -left-[31px] sm:-left-[47px] top-4 w-6 h-6 rounded-full bg-white border-4 border-indigo-600 flex items-center justify-center shadow-md">
                  <div className="w-2 h-2 rounded-full bg-indigo-600 animate-ping opacity-75" />
                </div>

                {/* Main Academic Card */}
                <div className="p-7 sm:p-9 rounded-3xl bg-white border border-[#E2E8F0] hover:border-indigo-400 hover:shadow-xl transition-all duration-300 shadow-xs space-y-6">
                  
                  {/* Top Bar: Institution and Duration */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#F1F5F9]">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 via-blue-600 to-cyan-500 flex items-center justify-center text-white shrink-0 shadow-md">
                        <GraduationCap size={28} />
                      </div>

                      <div>
                        <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                          {rec.institution}
                        </h3>
                        <p className="text-indigo-600 font-bold text-base mt-0.5">
                          {rec.degree} — {rec.fieldOfStudy}
                        </p>
                        {rec.location && (
                          <p className="text-xs text-[#64748B] font-mono flex items-center gap-1.5 mt-1.5">
                            <MapPin size={13} className="text-[#94A3B8]" />
                            <span>{rec.location}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-bold">
                      <Calendar size={13} />
                      <span>{startYear} – {endYear}</span>
                    </div>
                  </div>

                    {/* CGPA & Academic Standing Strip */}
                    {isElementVisible('education', 'cgpaBadge') && rec.displaySettings?.showCgpa !== false && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-extrabold text-sm font-mono shadow-xs">
                          {rec.gradeScore || '9.2'}
                        </div>
                        <div>
                          <span className="block text-[10px] font-mono uppercase tracking-wider text-emerald-800 font-bold">
                            Academic Standing
                          </span>
                          <span className="block text-xs font-bold text-[#0F172A]">
                            {rec.gradeScore || '9.2'} {rec.gradingSystem || 'CGPA'}
                          </span>
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200 flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                          <Sparkles size={18} />
                        </div>
                        <div>
                          <span className="block text-[10px] font-mono uppercase tracking-wider text-blue-800 font-bold">
                            Program Level
                          </span>
                          <span className="block text-xs font-bold text-[#0F172A]">
                            {rec.degree} ({rec.educationLevel})
                          </span>
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200 flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs">
                          <Award size={18} />
                        </div>
                        <div>
                          <span className="block text-[10px] font-mono uppercase tracking-wider text-purple-800 font-bold">
                            Status
                          </span>
                          <span className="block text-xs font-bold text-[#0F172A]">
                            {rec.isCurrent ? 'In Progress' : 'Completed'}
                          </span>
                        </div>
                      </div>
                    </div>
                    )}

                    {/* Semester & Subject Performance Breakdown (when visible) */}
                    {isElementVisible('education', 'semesterMarks') &&
                      rec.displaySettings?.showSemesterMarks !== false &&
                      rec.semesters &&
                      rec.semesters.length > 0 && (
                        <div className="pt-4 border-t border-[#F1F5F9] space-y-3">
                          <h4 className="text-xs uppercase font-mono tracking-wider font-bold text-[#64748B]">
                            Semester Performance Summary ({rec.semesters.length})
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {rec.semesters.map((sem: any) => (
                              <div key={sem.id} className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5">
                                <div className="flex items-center justify-between text-xs font-bold text-[#0F172A]">
                                  <span>{sem.title}</span>
                                  {sem.gpaSgpa > 0 && (
                                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[11px]">
                                      SGPA: {sem.gpaSgpa}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11px] font-mono text-[#64748B]">
                                  {sem.obtainedMarks}/{sem.maximumMarks} Marks ({sem.percentage}%) • {sem.resultStatus}
                                </div>
                                {isElementVisible('education', 'subjectMarks') &&
                                  rec.displaySettings?.showSubjectMarks !== false &&
                                  sem.subjects &&
                                  sem.subjects.length > 0 && (
                                    <div className="flex flex-wrap gap-1 pt-1">
                                      {sem.subjects.map((sub: any) => (
                                        <span key={sub.id} className="px-2 py-0.5 rounded bg-white border border-[#E2E8F0] text-[10px] font-mono text-[#334155]">
                                          {sub.subjectName}: {sub.obtainedMarks}/{sub.maxMarks}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                  {/* Coursework & Subjects */}
                  {rec.relevantSubjects && rec.relevantSubjects.length > 0 && (
                    <div className="space-y-3 pt-2">
                      <h4 className="text-xs uppercase font-mono tracking-wider font-bold text-[#64748B] flex items-center gap-2">
                        <BookOpen size={14} className="text-indigo-600" />
                        <span>Core Coursework &amp; Key Subjects</span>
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {rec.relevantSubjects.map((sub: string) => (
                          <span
                            key={sub}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#1E293B] hover:border-indigo-300 transition-colors"
                          >
                            <Check size={12} className="text-indigo-600" />
                            <span>{sub}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Academic Honors / Recognition */}
                  {rec.achievements && rec.achievements.length > 0 && (
                    <div className="pt-4 border-t border-[#F1F5F9] space-y-3">
                      <h4 className="text-xs uppercase font-mono tracking-wider font-bold text-[#64748B] flex items-center gap-2">
                        <Award size={14} className="text-amber-500" />
                        <span>Institutional Recognitions</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {rec.achievements.map((ach: any) => (
                          <div
                            key={ach.id}
                            className="p-3.5 rounded-xl bg-amber-50/40 border border-amber-200/80 flex items-start gap-3"
                          >
                            <div className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                            <div>
                              <p className="text-xs font-bold text-[#0F172A]">{ach.title}</p>
                              <p className="text-[11px] text-[#64748B] mt-0.5">{ach.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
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

export default EducationSection;

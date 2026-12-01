import React, { useState } from 'react';
import {
  Briefcase,
  Calendar,
  MapPin,
  Building2,
} from 'lucide-react';
import { useExperience } from '../hooks/useExperience';
import TechIcon from './TechIcon';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';

const DEFAULT_DEV_JOURNEY = [
  {
    id: 'dev-journey-1',
    title: 'Full-Stack Web Systems & Cloud Architect',
    company_name: 'Independent Engineering & Open Source',
    category: 'Engineering & Open Source',
    experience_type: 'Self-Directed / Projects',
    location: 'Remote',
    start_date: '2025-01-01',
    end_date: null,
    is_current: true,
    description:
      'Designing and developing end-to-end full stack applications using React, Node.js, Express, and PostgreSQL with a focus on type safety, RESTful APIs, and responsive design systems.',
    responsibilities: [
      'Architected modular database systems with role-based access control and real-time state synchronization.',
      'Developed 3D interactive web engines utilizing Three.js and modern WebGL standards.',
      'Built and deployed containerized REST APIs with high uptime and automated regression test coverage.',
    ],
    achievements: [
      'Engineered an administrative control center supporting real-time typography, theme building, and dynamic links.',
    ],
    technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS', 'Three.js'],
  },
  {
    id: 'dev-journey-2',
    title: 'Competitive Programmer & Algorithm Solver',
    company_name: 'LeetCode & CodeChef',
    category: 'Problem Solving',
    experience_type: 'Competitive Coding',
    location: 'Online',
    start_date: '2025-06-01',
    end_date: null,
    is_current: true,
    description:
      'Active algorithmic problem solving covering data structures, dynamic programming, graph traversal, and mathematical optimization.',
    responsibilities: [
      'Solved complex algorithmic challenges with optimal time and space complexity constraints.',
      'Participated in regular coding contests, honing speed, edge-case reasoning, and debugging efficiency.',
    ],
    achievements: [
      'Maintained consistent first-class performance in undergraduate algorithm analysis and coursework.',
    ],
    technologies: ['C++', 'Python', 'Data Structures', 'Algorithms'],
  },
];

export const ExperienceSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { experiences, isLoading } = useExperience({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
  });
  const { getSectionFont } = useAppearance();
  const { getSection } = useSiteConfig();
  const expFont = getSectionFont('experience');
  const cfg = resolveSectionConfig(getSection('experience'), { paddingClass: 'py-28' });

  const categories = ['all', 'Professional', 'Engineering & Open Source', 'Problem Solving', 'Leadership'];
  const rawList = experiences.length > 0
    ? experiences
    : selectedCategory === 'all'
    ? DEFAULT_DEV_JOURNEY
    : DEFAULT_DEV_JOURNEY.filter(
        (exp) => (exp.category || '').toLowerCase() === selectedCategory.toLowerCase()
      );
  const displayList = rawList;

  return (
    <section
      id="experience"
      style={{
        fontFamily: expFont.fontFamily ? `'${expFont.fontFamily}', system-ui, sans-serif` : undefined,
        ...cfg.sectionStyle,
      }}
      className={`${cfg.paddingClass} bg-white border-t border-[#F1F5F9] relative overflow-hidden`}
    >
      {/* Ambient Glow */}
      <div className="absolute top-1/3 right-10 w-96 h-96 rounded-full bg-gradient-to-bl from-indigo-500/5 via-blue-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className={`max-w-3xl mb-12 ${cfg.alignmentClass}`}>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <Briefcase size={12} className="text-indigo-600" />
            <span>{cfg.badge || '06 / Practical Journey'}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            {cfg.heading || (
              <>
                Engineering experience &amp;{' '}
                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  development journey.
                </span>
              </>
            )}
          </h2>
          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 mt-5 mb-4" />
          <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
            {cfg.subtitle || 'Hands-on software development, competitive problem solving, and practical technical leadership.'}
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
              {cat === 'all' ? `All Experience (${displayList.length})` : cat}
            </button>
          ))}
        </div>

        {/* Experience Cards */}
        {isLoading ? (
          <div className="py-20 text-center text-[#94A3B8] flex items-center justify-center gap-3">
            <div className="w-6 h-6 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-mono">Loading development history...</span>
          </div>
        ) : (
          <div className="space-y-7">
            {displayList.map((exp: any) => {
              const startYear = exp.start_date ? exp.start_date.split('-')[0] : '2025';
              const endYear = exp.is_current ? 'Present' : exp.end_date ? exp.end_date.split('-')[0] : 'Present';

              return (
                <div
                  key={exp.id}
                  className="bg-white border border-[#E2E8F0] hover:border-indigo-400 rounded-3xl p-7 sm:p-9 transition-all duration-300 hover:shadow-xl shadow-xs space-y-6 relative overflow-hidden group"
                >
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 to-indigo-600" />

                  {/* Header Row: Title, Company, Category, Dates */}
                  <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#F1F5F9]">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform">
                        <Building2 size={22} />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {exp.category}
                          </span>
                          <span className="text-xs text-[#94A3B8] font-mono">
                            {exp.experience_type}
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight group-hover:text-indigo-600 transition-colors">
                          {exp.title}
                        </h3>
                        <p className="text-sm font-semibold text-[#475569] mt-0.5">
                          {exp.company_name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {exp.location && (
                        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#64748B] font-mono">
                          <MapPin size={13} className="text-[#94A3B8]" />
                          <span>{exp.location}</span>
                        </span>
                      )}
                      <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono font-bold text-[#0F172A]">
                        <Calendar size={13} className="text-indigo-600" />
                        <span>{startYear} – {endYear}</span>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  {exp.description && (
                    <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                      {exp.description}
                    </p>
                  )}

                  {/* Responsibilities */}
                  {exp.responsibilities && exp.responsibilities.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#64748B]">
                        Key Responsibilities &amp; Impact
                      </h4>
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs sm:text-sm text-[#475569]">
                        {exp.responsibilities.map((resp: string, rIdx: number) => (
                          <li key={rIdx} className="flex items-start gap-2.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-2 shrink-0" />
                            <span>{resp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Technologies used */}
                  {exp.technologies && exp.technologies.length > 0 && (
                    <div className="pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-[#94A3B8] mr-1">Stack:</span>
                      {exp.technologies.map((tech: string) => (
                        <span
                          key={tech}
                          className="inline-flex items-center gap-1.5 text-xs font-mono text-[#1E293B] px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                        >
                          <TechIcon name={tech} className="w-3 h-3 text-[#0F172A]" />
                          <span>{tech}</span>
                        </span>
                      ))}
                    </div>
                  )}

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

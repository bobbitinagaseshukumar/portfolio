import React from 'react';
import { Award, Trophy, Star, CheckCircle2 } from 'lucide-react';
import { useAppearance } from '../context/AppearanceContext';

export const AchievementsSection: React.FC = () => {
  const { getSectionFont } = useAppearance();
  const achFont = getSectionFont('achievements');

  const achievements = [
    {
      id: 'ach-1',
      title: 'Top Academic Standing — 9.20 CGPA',
      subtitle: 'Vignan Lara Institute of Technology & Science',
      desc: 'Ranked among top students across core computer science, algorithm analysis, mathematical foundations, and machine learning coursework.',
      badge: 'Academic Distinction',
      highlight: 'First Class Honor',
      icon: <Award size={24} className="text-amber-500" />,
      color: 'from-amber-500 to-orange-500',
      borderHover: 'hover:border-amber-400',
    },
    {
      id: 'ach-2',
      title: 'Active Competitive Problem Solver',
      subtitle: 'Data Structures & Algorithms',
      desc: 'Consistent computational problem solver across LeetCode and CodeChef, maintaining high runtime efficiency and sound edge-case handling.',
      badge: 'Competitive Coding',
      highlight: 'High Efficiency',
      icon: <Trophy size={24} className="text-amber-600" />,
      color: 'from-orange-500 to-amber-600',
      borderHover: 'hover:border-orange-400',
    },
    {
      id: 'ach-3',
      title: 'Full-Stack Architecture & Cloud Systems',
      subtitle: 'Distributed Systems & Modern Web',
      desc: 'Designed and deployed modular full-stack web applications featuring PostgreSQL relational schemas, authentication, and 3D WebGL interfaces.',
      badge: 'Software Engineering',
      highlight: 'Production Rigor',
      icon: <Star size={24} className="text-yellow-500" />,
      color: 'from-yellow-500 to-amber-500',
      borderHover: 'hover:border-yellow-400',
    },
  ];

  return (
    <section
      id="achievements"
      style={{
        fontFamily: achFont.fontFamily ? `'${achFont.fontFamily}', system-ui, sans-serif` : undefined,
      }}
      className="py-28 bg-white border-t border-[#F1F5F9] relative overflow-hidden"
    >
      {/* Radiant Warm Ambient Glows */}
      <div className="absolute top-1/3 left-1/3 w-96 h-96 rounded-full bg-gradient-to-tr from-amber-500/6 via-orange-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mb-16 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <Trophy size={12} className="text-amber-600" />
            <span>07 / Recognitions &amp; Milestones</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            Key honors &amp;{' '}
            <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-600 bg-clip-text text-transparent">
              engineering milestones.
            </span>
          </h2>
          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 mt-5 mb-4" />
          <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
            Recognitions in academic excellence, algorithmic problem solving, and modern software architecture.
          </p>
        </div>

        {/* 3-Column Asymmetric Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {achievements.map((item) => (
            <div
              key={item.id}
              className={`p-8 rounded-3xl bg-white border border-[#E2E8F0] ${item.borderHover} hover:shadow-xl hover:-translate-y-1 transition-all duration-300 shadow-xs flex flex-col justify-between group relative overflow-hidden`}
            >
              <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${item.color}`} />

              <div>
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                    {item.icon}
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-mono font-bold">
                    {item.badge}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] mb-1.5 leading-snug group-hover:text-amber-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-amber-700 font-mono font-semibold mb-3">
                  {item.subtitle}
                </p>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#F1F5F9] flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                <span className="text-[#94A3B8] font-mono">{item.highlight}</span>
                <div className="flex items-center gap-1 text-emerald-600">
                  <CheckCircle2 size={13} />
                  <span>Verified</span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default AchievementsSection;

import React from 'react';
import { Award, Trophy, Star } from 'lucide-react';

export const AchievementsSection: React.FC = () => {
  const achievements = [
    {
      title: 'Top Academic Standing — 9.2 CGPA',
      subtitle: 'Vignan Lara Institute of Technology & Science',
      desc: 'Consistent first-class performance across computer science foundations, algorithm analysis, and machine learning coursework.',
      icon: <Award size={22} className="text-[#315EFB]" />,
    },
    {
      title: 'Active Technical Problem Solver',
      subtitle: 'Competitive Coding & DSA',
      desc: 'Regular computational problem solving across data structures and algorithmic challenges with high runtime efficiency.',
      icon: <Trophy size={22} className="text-[#315EFB]" />,
    },
    {
      title: 'Full-Stack Cloud Engineering',
      subtitle: 'Modern Web Architecture',
      desc: 'Architecting scalable cloud backends, secure multi-factor authentication, PostgreSQL databases, and reactive frontend experiences.',
      icon: <Star size={22} className="text-[#315EFB]" />,
    },
  ];

  return (
    <section id="achievements" className="py-24 bg-[#F7F8FA] border-t border-[#E8E8E8] relative">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-16 text-left">
          <span className="text-xs uppercase font-mono tracking-widest text-[#8A8A8A] block mb-2">
            Milestones
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            Achievements & milestones.
          </h2>
          <div className="w-12 h-0.5 bg-[#315EFB] mt-4 mb-3" />
          <p className="text-base text-[#606060]">
            Recognitions, academic honors, and engineering accomplishments.
          </p>
        </div>

        {/* 3-Column Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {achievements.map((item) => (
            <div
              key={item.title}
              className="p-7 rounded-2xl bg-white border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:shadow-md transition-all duration-200 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-[#EBF0FF] border border-[#315EFB]/20 flex items-center justify-center mb-5 shadow-2xs">
                  {item.icon}
                </div>
                <h3 className="text-base font-bold text-[#111111] mb-1 leading-snug">{item.title}</h3>
                <p className="text-xs text-[#315EFB] font-mono mb-3">{item.subtitle}</p>
                <p className="text-sm text-[#606060] leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AchievementsSection;

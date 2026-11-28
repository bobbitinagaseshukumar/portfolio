import React from 'react';
import { Award, Trophy, Star } from 'lucide-react';

export const AchievementsSection: React.FC = () => {
  const achievements = [
    {
      title: 'Top Academic Standing — 9.2 CGPA',
      subtitle: 'Vignan Lara Institute of Technology & Science',
      desc: 'Consistent first-class performance in computer science, mathematics, and machine learning coursework.',
      icon: <Award size={20} className="text-emerald-400" />,
    },
    {
      title: 'Active Technical Problem Solver',
      subtitle: 'Competitive Coding & DSA',
      desc: 'Continuous problem-solving on algorithmic platforms, applying object-oriented design and optimization.',
      icon: <Trophy size={20} className="text-emerald-400" />,
    },
    {
      title: 'Full-Stack Portfolio Engineering',
      subtitle: 'Creative Web Technology',
      desc: 'Self-architected 3D WebGL engine foundation, real-time audio synthesis, and custom admin CMS.',
      icon: <Star size={20} className="text-emerald-400" />,
    },
  ];

  return (
    <section id="achievements" className="py-24 bg-[#070b09] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            07. Verified Milestones
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Academic Achievements
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {achievements.map((item) => (
            <div
              key={item.title}
              className="p-8 rounded-2xl bg-zinc-950/90 border border-emerald-950/80 hover:border-emerald-500/40 transition-all shadow-xl flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center mb-6">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{item.title}</h3>
                <p className="text-xs text-emerald-400 font-mono mb-4">{item.subtitle}</p>
                <p className="text-xs text-zinc-400 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

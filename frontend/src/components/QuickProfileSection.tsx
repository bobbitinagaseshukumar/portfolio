import React from 'react';
import { GraduationCap, Building2, Calendar, Target } from 'lucide-react';
import { useProfile } from '../hooks/useProfile';

export const QuickProfileSection: React.FC = () => {
  const { profile } = useProfile();

  const cards = [
    {
      id: 'degree',
      icon: <GraduationCap size={18} className="text-[#315EFB]" />,
      label: 'Academic Program',
      value: profile.degree || 'B.Tech — CSM',
      supporting: 'Computer Science & Machine Learning',
    },
    {
      id: 'institution',
      icon: <Building2 size={18} className="text-[#315EFB]" />,
      label: 'University / Institution',
      value: profile.college || "Vignan's Lara Institute of Tech & Science",
      supporting: profile.location || 'Andhra Pradesh, India',
    },
    {
      id: 'graduation',
      icon: <Calendar size={18} className="text-[#315EFB]" />,
      label: 'Graduation Year & Standing',
      value: `Class of ${profile.graduationYear || '2029'}`,
      supporting: profile.cgpa ? `Current Academic CGPA: ${profile.cgpa} / 10.0` : 'Undergraduate Standing',
    },
    {
      id: 'focus',
      icon: <Target size={18} className="text-[#315EFB]" />,
      label: 'Current Technical Focus',
      value: 'Full-Stack & Cloud Architecture',
      supporting: 'Distributed APIs, React & Modern Databases',
    },
  ];

  return (
    <section className="py-12 bg-white border-y border-[#E8E8E8]">
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {cards.map((card) => (
            <div
              key={card.id}
              className="p-6 rounded-2xl bg-white border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:shadow-subtle transition-all duration-200 flex flex-col justify-between group"
            >
              <div>
                <div className="w-9 h-9 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] flex items-center justify-center mb-4 group-hover:bg-[#EBF0FF] group-hover:border-[#315EFB]/20 transition-colors">
                  {card.icon}
                </div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#8A8A8A] block mb-1.5">
                  {card.label}
                </span>
                <h3 className="text-base font-bold text-[#111111] leading-snug tracking-tight mb-1">
                  {card.value}
                </h3>
              </div>
              <p className="text-xs text-[#606060] leading-relaxed mt-2 pt-2 border-t border-[#F1F3F6]">
                {card.supporting}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default QuickProfileSection;

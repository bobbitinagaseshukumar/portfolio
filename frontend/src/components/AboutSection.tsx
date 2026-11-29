import React from 'react';
import { GraduationCap, Code, Layers, Sparkles } from 'lucide-react';
import { useProfile } from '../hooks/useProfile';

export const AboutSection: React.FC = () => {
  const { profile } = useProfile();

  if (!profile.aboutVisible) {
    return null;
  }

  return (
    <section id="about" className="py-24 bg-white border-t border-[#E8E8E8] relative">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-16 text-left">
          <span className="text-xs uppercase font-mono tracking-widest text-[#8A8A8A] block mb-2">
            About Me
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            A little about my journey.
          </h2>
          <div className="w-12 h-0.5 bg-[#315EFB] mt-4" />
        </div>

        {/* Editorial Content & Bio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-16">
          <div className="lg:col-span-7 space-y-6 text-[#606060] text-base sm:text-lg leading-relaxed">
            <p>
              I am <strong className="text-[#111111] font-semibold">{profile.name}</strong>, a computer science student specializing in Artificial Intelligence & Machine Learning at <span className="text-[#111111] font-medium">{profile.college || 'Vignan Lara Institute of Technology & Science'}</span>.
            </p>
            <p>
              {profile.aboutDescription ||
                'My engineering journey focuses on the intersection of intuitive human interfaces and performant backend systems. I enjoy architecting reliable APIs, crafting responsive user interfaces, and solving real-world computational challenges.'}
            </p>
            <p>
              {profile.detailedBio ||
                profile.bio ||
                `Maintaining an academic CGPA of ${profile.cgpa || '9.2'}, I balance rigorous academic foundations in algorithms, data structures, and mathematics with continuous, practical hands-on software development.`}
            </p>
          </div>

          <div className="lg:col-span-5 bg-[#F7F8FA] border border-[#E8E8E8] rounded-2xl p-6 sm:p-7 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-[#111111]">
              Core Principles
            </h3>
            <ul className="space-y-3 text-sm text-[#606060]">
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#315EFB] mt-2 shrink-0" />
                <span><strong className="text-[#111111]">Clean Architecture:</strong> Prioritizing maintainability, type safety, and modularity in every project.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#315EFB] mt-2 shrink-0" />
                <span><strong className="text-[#111111]">User Centricity:</strong> Clean, uncluttered UI with high legibility and thoughtful interactions.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-[#315EFB] mt-2 shrink-0" />
                <span><strong className="text-[#111111]">Continuous Growth:</strong> Deep exploration into scalable backend microservices and applied AI.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* 4 Info Cards Below */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="p-5 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:bg-white transition-all shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center text-[#315EFB] mb-3.5 shadow-2xs">
              <GraduationCap size={18} />
            </div>
            <h4 className="text-xs uppercase font-mono tracking-wider text-[#8A8A8A] mb-1">Education</h4>
            <p className="text-sm font-bold text-[#111111]">B.Tech in CSE (AI & ML)</p>
            <p className="text-xs text-[#606060] mt-1">{profile.college || 'Vignan Lara Institute'}</p>
          </div>

          <div className="p-5 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:bg-white transition-all shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center text-[#315EFB] mb-3.5 shadow-2xs">
              <Code size={18} />
            </div>
            <h4 className="text-xs uppercase font-mono tracking-wider text-[#8A8A8A] mb-1">Current Focus</h4>
            <p className="text-sm font-bold text-[#111111]">Full Stack & AI Systems</p>
            <p className="text-xs text-[#606060] mt-1">Modern Web Architectures</p>
          </div>

          <div className="p-5 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:bg-white transition-all shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center text-[#315EFB] mb-3.5 shadow-2xs">
              <Layers size={18} />
            </div>
            <h4 className="text-xs uppercase font-mono tracking-wider text-[#8A8A8A] mb-1">Key Technologies</h4>
            <p className="text-sm font-bold text-[#111111]">React, Node.js, SQL</p>
            <p className="text-xs text-[#606060] mt-1">TypeScript & Tailwind CSS</p>
          </div>

          <div className="p-5 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] hover:border-[#315EFB]/40 hover:bg-white transition-all shadow-xs">
            <div className="w-9 h-9 rounded-lg bg-white border border-[#E8E8E8] flex items-center justify-center text-[#315EFB] mb-3.5 shadow-2xs">
              <Sparkles size={18} />
            </div>
            <h4 className="text-xs uppercase font-mono tracking-wider text-[#8A8A8A] mb-1">Academic Standing</h4>
            <p className="text-sm font-bold text-[#111111] font-mono">{profile.cgpa || '9.2'} / 10.0 CGPA</p>
            <p className="text-xs text-[#606060] mt-1">Graduation Target {profile.graduationYear || '2029'}</p>
          </div>
        </div>

      </div>
    </section>
  );
};

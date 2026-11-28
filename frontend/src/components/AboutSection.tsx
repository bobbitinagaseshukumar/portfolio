import React from 'react';
import { BookOpen, Cpu, Target, Compass } from 'lucide-react';
import { useProfile } from '../hooks/useProfile';

export const AboutSection: React.FC = () => {
  const { profile } = useProfile();

  if (!profile.aboutVisible) {
    return null;
  }

  return (
    <section id="about" className="py-24 bg-[#070b09] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            01. Background & Journey
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            {profile.aboutHeading}
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Biography text */}
          <div className="space-y-6 text-zinc-300 leading-relaxed text-base font-sans">
            <p>
              I am <span className="text-emerald-400 font-semibold">{profile.name}</span>, a dedicated student of {profile.degree} at <span className="text-zinc-100 font-medium">{profile.college}</span>.
            </p>
            <p>
              {profile.aboutDescription}
            </p>
            <p>
              {profile.detailedBio || profile.bio}
            </p>
            <p>
              Currently maintaining an academic CGPA of <span className="text-emerald-400 font-mono font-bold">{profile.cgpa}</span>, I balance rigorous academic principles with active hands-on building.
            </p>
          </div>

          {/* Core Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/80 hover:border-emerald-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 flex items-center justify-center text-emerald-400 mb-4">
                <BookOpen size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">CSM Degree</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Focused on algorithms, data structures, machine learning mathematics, and artificial intelligence.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/80 hover:border-emerald-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 flex items-center justify-center text-emerald-400 mb-4">
                <Cpu size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Full-Stack Tech</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                End-to-end development using modern React, TypeScript, Node.js, and relational SQL databases.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/80 hover:border-emerald-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 flex items-center justify-center text-emerald-400 mb-4">
                <Target size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Academic Excellence</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {profile.cgpa} CGPA at {profile.college} with proven consistency in core computer science subjects.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/80 hover:border-emerald-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 flex items-center justify-center text-emerald-400 mb-4">
                <Compass size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Vision {profile.graduationYear}</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                {profile.careerObjectives}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

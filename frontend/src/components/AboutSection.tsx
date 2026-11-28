import React from 'react';
import { BookOpen, Cpu, Target, Compass } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="py-24 bg-[#070b09] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            01. Background & Journey
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            About Me
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          {/* Biography text */}
          <div className="space-y-6 text-zinc-300 leading-relaxed text-base">
            <p>
              I am <span className="text-emerald-400 font-semibold">Naga Seshu Kumar</span>, a dedicated student of Computer Science and Machine Learning at <span className="text-zinc-100 font-medium">Vignan Lara Institute of Technology & Science</span>.
            </p>
            <p>
              My goal is to evolve into a world-class full-stack software engineer and machine learning practitioner. I have built a solid foundation across both low-level algorithmic problem solving and high-level web engineering.
            </p>
            <p>
              Rather than surface-level hype, I believe in deep understanding: writing clean code in Python and Java, architecting resilient backends with Node.js and SQL, creating modern reactive interfaces with React, and pushing creative boundaries using real-time WebGL.
            </p>
            <p>
              Currently maintaining an academic CGPA of <span className="text-emerald-400 font-mono font-bold">9.2</span>, I balance rigorous academic principles with active hands-on building.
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
                9.2 CGPA at Vignan Lara Institute with proven consistency in core computer science subjects.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/80 hover:border-emerald-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-emerald-950 flex items-center justify-center text-emerald-400 mb-4">
                <Compass size={20} />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Vision 2029</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Continuously building production-grade projects, participating in code challenges, and expanding AI capabilities.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

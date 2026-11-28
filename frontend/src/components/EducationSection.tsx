import React from 'react';
import { Calendar, Award, CheckCircle2 } from 'lucide-react';

export const EducationSection: React.FC = () => {
  return (
    <section id="education" className="py-24 bg-[#070b09] relative border-t border-emerald-950/40">
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            03. Academic Credibility
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Education
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
        </div>

        {/* Education Timeline Card */}
        <div className="relative pl-8 sm:pl-10 border-l-2 border-emerald-500/40 space-y-12">
          {/* Main University Card */}
          <div className="relative group">
            {/* Pulsing indicator node */}
            <div className="absolute -left-[41px] sm:-left-[49px] top-1.5 w-6 h-6 rounded-full bg-[#050807] border-2 border-emerald-400 flex items-center justify-center glow-green">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            <div className="p-8 rounded-2xl bg-zinc-950/90 border border-emerald-950/80 hover:border-emerald-500/40 transition-all shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    Vignan Lara Institute of Technology & Science
                  </h3>
                  <p className="text-emerald-400 font-medium text-sm mt-1">
                    Bachelor of Technology — B.Tech in CSM (Computer Science & Machine Learning)
                  </p>
                </div>

                <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/70 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
                  <Calendar size={14} />
                  <span>2025 – 2029 (Expected)</span>
                </div>
              </div>

              {/* CGPA Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-sm font-semibold mb-6">
                <Award size={16} />
                <span>Academic Score: 9.2 CGPA</span>
              </div>

              <p className="text-zinc-300 text-sm leading-relaxed mb-6">
                Pursuing rigorous foundational education in Computer Science with specialization in Machine Learning. Focus areas include discrete mathematics, object-oriented software engineering, relational database schemas, algorithm design, and modern web application development.
              </p>

              {/* Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-zinc-800/80">
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                  <span>Data Structures & Algorithms in Java & Python</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                  <span>Full-Stack Web Development Architectures</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                  <span>Relational Database Management with SQL</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                  <span>Machine Learning Mathematical Foundations</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

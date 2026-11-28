import React from 'react';
import { GitCommit, Sparkles } from 'lucide-react';

export const LearningJourneySection: React.FC = () => {
  const milestones = [
    {
      phase: 'Phase 01',
      title: 'Programming Foundations',
      desc: 'Mastered core algorithms, logic building, and object-oriented paradigms using Python and Java.',
      status: 'Mastered',
    },
    {
      phase: 'Phase 02',
      title: 'Data Structures & Algorithms',
      desc: 'Deep study of arrays, linked lists, trees, graphs, sorting, and dynamic programming.',
      status: 'Active Practice',
    },
    {
      phase: 'Phase 03',
      title: 'Full-Stack Web Engineering',
      desc: 'Modern reactive frontend development with React & TypeScript, resilient Node.js backends, and SQL schemas.',
      status: 'Active Building',
    },
    {
      phase: 'Phase 04',
      title: 'Machine Learning Specialization',
      desc: 'Exploring mathematical foundations, supervised/unsupervised algorithms, and neural networks at Vignan Lara.',
      status: 'Current Focus (B.Tech CSM)',
    },
  ];

  return (
    <section id="learning" className="py-24 bg-[#050807] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            06. Continuous Progression
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Learning Journey & Roadmap
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
          <p className="text-sm text-zinc-400 mt-4 max-w-xl">
            My structured growth pathway from undergraduate foundations to advanced software engineering.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {milestones.map((m) => (
            <div
              key={m.phase}
              className="p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/80 hover:border-emerald-500/40 transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-mono uppercase text-emerald-400/90 tracking-wider">
                    {m.phase}
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-emerald-950/80 flex items-center justify-center text-emerald-400">
                    <GitCommit size={16} />
                  </div>
                </div>
                <h3 className="text-base font-bold text-white mb-2 group-hover:text-emerald-300 transition-colors">
                  {m.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed mb-6">
                  {m.desc}
                </p>
              </div>
              <div className="pt-4 border-t border-zinc-900 flex items-center gap-2 text-[11px] font-mono text-emerald-400">
                <Sparkles size={13} />
                <span>{m.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

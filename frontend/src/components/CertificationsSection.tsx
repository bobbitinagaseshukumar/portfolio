import React from 'react';
import { CheckCircle, ShieldCheck } from 'lucide-react';

export const CertificationsSection: React.FC = () => {
  const certs = [
    {
      title: 'Python Programming Foundations',
      issuer: 'Technical Coursework & Practice',
      focus: 'Syntax, Data Structures, OOP, Scripting',
    },
    {
      title: 'Java & Object-Oriented Principles',
      issuer: 'Academic Specialization',
      focus: 'Inheritance, Polymorphism, Collections Framework',
    },
    {
      title: 'Modern Web Development & React',
      issuer: 'Full-Stack Practical Building',
      focus: 'Component Lifecycle, Hooks, Asynchronous State',
    },
    {
      title: 'Database Management Systems (SQL)',
      issuer: 'Academic Curriculum',
      focus: 'Relational Schemas, Normalization, Complex Queries',
    },
  ];

  return (
    <section id="certifications" className="py-24 bg-[#050807] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            08. Verified Credentials
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Technical Certifications & Training
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
          <p className="text-sm text-zinc-400 mt-4 max-w-xl">
            Coursework and competency areas developed during my degree program.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {certs.map((c) => (
            <div
              key={c.title}
              className="p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/80 hover:border-emerald-500/30 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                  <ShieldCheck size={20} />
                </div>
                <h3 className="text-sm font-bold text-white mb-1">{c.title}</h3>
                <p className="text-[11px] text-emerald-400/90 font-mono mb-3">{c.issuer}</p>
                <p className="text-xs text-zinc-400">{c.focus}</p>
              </div>
              <div className="pt-4 border-t border-zinc-900 mt-4 flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
                <CheckCircle size={14} className="text-emerald-400" />
                <span>Verified Curriculum</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

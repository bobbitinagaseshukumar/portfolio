import React from 'react';
import { FileText, Download, Mail, CheckCircle2 } from 'lucide-react';

export const ResumeSection: React.FC = () => {
  return (
    <section id="resume" className="py-24 bg-[#070b09] relative border-t border-emerald-950/40">
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            09. Formal Dossier
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Curriculum Vitae / Resume
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
        </div>

        <div className="p-8 sm:p-12 rounded-3xl bg-zinc-950/90 border border-emerald-950/80 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
              <FileText size={14} />
              <span>Naga Seshu Kumar • B.Tech CSM Resume</span>
            </div>
            <h3 className="text-2xl font-bold text-white">
              Undergraduate Resume & Academic Credentials
            </h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Contains confirmed academic details, university coursework at Vignan Lara Institute, verified CGPA of 9.2, core technical proficiencies in Python/Java/Web, and project links.
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-zinc-300 pt-2">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-400" />
                <span>Zero Fabricated Data</span>
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-400" />
                <span>Verified 2029 Graduation Target</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3.5 w-full md:w-auto">
            <a
              href="mailto:nagaseshukumarbobbiti@gmail.com?subject=Resume%20Inquiry%20-%20Naga%20Seshu%20Kumar"
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-all glow-green cursor-pointer shadow-lg"
            >
              <Download size={16} />
              <span>Request Full Resume</span>
            </a>
            <a
              href="#contact"
              className="flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-medium transition-colors"
            >
              <Mail size={14} className="text-emerald-400" />
              <span>Direct Contact</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

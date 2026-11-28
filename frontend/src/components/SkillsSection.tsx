import React from 'react';
import { Code, Terminal, Layers, Database, Cpu, Wrench } from 'lucide-react';

interface SkillItem {
  name: string;
  level: string;
}

interface SkillCategory {
  title: string;
  icon: React.ReactNode;
  skills: SkillItem[];
}

export const SkillsSection: React.FC = () => {
  const categories: SkillCategory[] = [
    {
      title: 'Programming Languages',
      icon: <Code size={20} className="text-emerald-400" />,
      skills: [
        { name: 'Python', level: 'Advanced Core & Data' },
        { name: 'Java', level: 'Object-Oriented & DSA' },
        { name: 'JavaScript (ES6+)', level: 'Modern Asynchronous' },
      ],
    },
    {
      title: 'Frontend Engineering',
      icon: <Layers size={20} className="text-emerald-400" />,
      skills: [
        { name: 'React', level: 'Hooks, Architecture' },
        { name: 'HTML5 & CSS3', level: 'Semantic, Responsive' },
        { name: 'Tailwind CSS', level: 'Utility-First Styling' },
        { name: 'Three.js / WebGL', level: '3D Real-Time Graphics' },
      ],
    },
    {
      title: 'Backend & Systems',
      icon: <Terminal size={20} className="text-emerald-400" />,
      skills: [
        { name: 'Node.js', level: 'Event-Driven Runtime' },
        { name: 'Express.js', level: 'RESTful API Architecture' },
        { name: 'TypeScript', level: 'Type Safety & Interfaces' },
      ],
    },
    {
      title: 'Databases & Storage',
      icon: <Database size={20} className="text-emerald-400" />,
      skills: [
        { name: 'SQL', level: 'Relational Queries & Joins' },
        { name: 'PostgreSQL', level: 'Relational Schema Design' },
        { name: 'Supabase', level: 'Auth, Database, Storage' },
      ],
    },
    {
      title: 'AI & Machine Learning',
      icon: <Cpu size={20} className="text-emerald-400" />,
      skills: [
        { name: 'ML Algorithms', level: 'Supervised & Unsupervised' },
        { name: 'Data Preprocessing', level: 'Feature Engineering' },
        { name: 'Python Data Stack', level: 'NumPy, Pandas Foundations' },
      ],
    },
    {
      title: 'Tools & DevOps',
      icon: <Wrench size={20} className="text-emerald-400" />,
      skills: [
        { name: 'Git', level: 'Branching & Collaboration' },
        { name: 'GitHub', level: 'Version Control & Repos' },
        { name: 'VS Code & Linux CLI', level: 'Development Workflow' },
      ],
    },
  ];

  return (
    <section id="skills" className="py-24 bg-[#050807] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            02. Technical Arsenal
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Skills & Technologies
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
          <p className="text-sm text-zinc-400 mt-4 max-w-xl">
            Only confirmed skills I have practiced and built with. Zero inflated titles.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.title}
              className="p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/70 hover:border-emerald-500/40 transition-all hover:translate-y-[-2px] group"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-emerald-950/70 border border-emerald-500/20 flex items-center justify-center group-hover:border-emerald-400/50 transition-colors">
                  {cat.icon}
                </div>
                <h3 className="text-base font-semibold text-white tracking-wide">
                  {cat.title}
                </h3>
              </div>

              <div className="space-y-4">
                {cat.skills.map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/80"
                  >
                    <span className="text-sm font-medium text-zinc-200">{s.name}</span>
                    <span className="text-xs text-emerald-400/90 font-mono">{s.level}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

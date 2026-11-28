import React from 'react';
import { ExternalLink } from 'lucide-react';
import { GithubIcon } from './GithubIcon';

interface Project {
  id: string;
  title: string;
  description: string;
  tech: string[];
  githubUrl: string;
  liveUrl?: string;
  category: string;
}

export const ProjectsSection: React.FC = () => {
  const projects: Project[] = [
    {
      id: '1',
      title: 'Real-Time 3D Hulk Cinematic Portfolio',
      description:
        'A full-screen interactive 3D WebGL cinematic featuring a procedural green titan ground-smash, physics-driven debris erupting toward the camera, procedural Web Audio sound design, and custom admin CMS.',
      tech: ['React', 'Three.js', 'WebGL', 'TypeScript', 'Tailwind CSS', 'Web Audio API'],
      githubUrl: 'https://github.com/bobbitinagaseshukumar/portfolio',
      liveUrl: '#',
      category: 'Creative Engineering',
    },
    {
      id: '2',
      title: 'Full-Stack Developer CMS & Admin Portal',
      description:
        'Secure multi-tier content management portal powered by Supabase PostgreSQL, featuring real-time state synchronization, encrypted authentication, and visual 3D controls.',
      tech: ['React', 'Node.js', 'Express', 'Supabase', 'PostgreSQL'],
      githubUrl: 'https://github.com/bobbitinagaseshukumar',
      category: 'Full-Stack Web',
    },
    {
      id: '3',
      title: 'Python Machine Learning Explorations',
      description:
        'Data analysis and predictive modeling notebooks exploring classification algorithms, regression, and data pre-processing pipelines.',
      tech: ['Python', 'NumPy', 'Pandas', 'Scikit-Learn'],
      githubUrl: 'https://github.com/bobbitinagaseshukumar',
      category: 'Machine Learning',
    },
  ];

  return (
    <section id="projects" className="py-24 bg-[#050807] relative border-t border-emerald-950/40">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-xs uppercase font-mono tracking-widest text-emerald-400 mb-2">
            04. Practical Engineering
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Featured Projects
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-green-400 rounded-full mt-4" />
          <p className="text-sm text-zinc-400 mt-4 max-w-xl">
            Real code repositories and interactive applications. Manageable live via the Admin Portal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((p) => (
            <div
              key={p.id}
              className="flex flex-col justify-between p-6 rounded-2xl bg-zinc-950/80 border border-emerald-950/70 hover:border-emerald-500/40 transition-all hover:translate-y-[-4px] group"
            >
              <div>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 px-2.5 py-1 rounded bg-emerald-950/80 border border-emerald-500/20">
                    {p.category}
                  </span>
                  <div className="flex items-center gap-3 text-zinc-400">
                    <a
                      href={p.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-emerald-400 transition-colors"
                      title="View GitHub Repository"
                    >
                      <GithubIcon size={18} />
                    </a>
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        className="hover:text-emerald-400 transition-colors"
                        title="Live Demo"
                      >
                        <ExternalLink size={18} />
                      </a>
                    )}
                  </div>
                </div>

                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-emerald-300 transition-colors">
                  {p.title}
                </h3>
                <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                  {p.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-4 border-t border-zinc-900">
                {p.tech.map((t) => (
                  <span
                    key={t}
                    className="text-xs px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 border border-zinc-800"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

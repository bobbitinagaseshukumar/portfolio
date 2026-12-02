import React from 'react';
import { GraduationCap, Code2, Layers, Sparkles, Compass, Cpu, BookOpen, Terminal } from 'lucide-react';
import { useProfile } from '../hooks/useProfile';
import { useAppearance } from '../context/AppearanceContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';

export const AboutSection: React.FC = () => {
  const { profile } = useProfile();
  const { getSectionFont } = useAppearance();
  const { getSection, isElementVisible } = useSiteConfig();
  const aboutFont = getSectionFont('about');
  const cfg = resolveSectionConfig(getSection('about'), { paddingClass: 'py-28' });

  if (!profile.aboutVisible) {
    return null;
  }

  return (
    <section
      id="about"
      style={{
        fontFamily: aboutFont.fontFamily ? `'${aboutFont.fontFamily}', system-ui, sans-serif` : undefined,
        ...cfg.sectionStyle,
      }}
      className={`${cfg.paddingClass} bg-white border-t border-[#F1F5F9] relative overflow-hidden`}
    >
      {/* Soft Ambient Colorful Aura */}
      <div className="absolute top-1/2 left-0 w-80 h-80 rounded-full bg-gradient-to-tr from-[#F43F5E]/6 via-[#FB7185]/4 to-transparent blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-0 w-96 h-96 rounded-full bg-gradient-to-bl from-[#6366F1]/7 via-[#818CF8]/4 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        
        {/* Section Header with Accent Pill */}
        <div className={`max-w-3xl mb-16 ${cfg.alignmentClass}`}>
          {isElementVisible('about', 'badge') && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-mono font-bold uppercase tracking-wider mb-3">
            <Compass size={12} className="text-rose-600" />
            <span>{cfg.badge || '01 / Perspective & Journey'}</span>
          </div>
          )}
          {isElementVisible('about', 'heading') && (
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
            {cfg.heading || (
              <>
                Architecting the future of software with{' '}
                <span className="bg-gradient-to-r from-rose-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                  curiosity and craft.
                </span>
              </>
            )}
          </h2>
          )}
          <div className="w-16 h-1 rounded-full bg-gradient-to-r from-rose-500 to-indigo-500 mt-5 mb-4" />
        </div>

        {/* Editorial Story Grid (Asymmetric) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start mb-16">
          
          {/* Main Story Narrative (7 cols) */}
          {isElementVisible('about', 'biography') && (
          <div className="lg:col-span-7 space-y-6 text-[#475569] text-base sm:text-lg leading-relaxed">
            <p className="font-medium text-[#1E293B] text-lg sm:text-xl leading-relaxed">
              I am <strong className="text-[#0F172A] font-bold">{profile.name}</strong>, a computer science student specializing in Artificial Intelligence &amp; Machine Learning at{' '}
              <span className="text-indigo-600 font-semibold">{cfg.content.college || profile.college || 'Vignan Lara Institute of Technology & Science'}</span>.
            </p>
            <p>
              {cfg.content.summary ||
                profile.aboutDescription ||
                'My engineering philosophy centers around the union of resilient backend systems and delightful user interactions. I love writing clean, declarative TypeScript, designing relational schemas in PostgreSQL, and deploying cloud services that stand up to real workloads.'}
            </p>
            <p>
              {profile.detailedBio ||
                profile.bio ||
                `Maintaining an academic standing of ${profile.cgpa || '9.2'} / 10.0 CGPA, I combine rigorous theoretical foundations in algorithms, distributed systems, and mathematics with relentless, practical hands-on software development.`}
            </p>

            {/* Technical & Software Development Interests */}
            {Array.isArray(profile.interests) && profile.interests.length > 0 && (
              <div className="pt-2 space-y-2">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] block">
                  Technical &amp; Software Interests
                </span>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest) => (
                    <span
                      key={interest}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50/80 border border-indigo-200 text-indigo-800 text-xs font-semibold"
                    >
                      <Cpu size={12} className="text-indigo-600" />
                      <span>{interest}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Career Goals Callout */}
            {profile.careerObjectives && (
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-700 block mb-1">
                  Career Goals &amp; Engineering Direction
                </span>
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                  {String(profile.careerObjectives)
                    .replace(/^\{|\}$/g, '')
                    .replace(/"/g, '')
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
            )}

            {/* Personal Strengths Badges */}
            <div className="pt-2 flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold">
                <Terminal size={13} />
                <span>Analytical Problem Solving</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                <Sparkles size={13} />
                <span>Clean Maintainable Code</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
                <BookOpen size={13} />
                <span>{profile.cgpa || '9.2'} / 10.0 Academic Standing</span>
              </span>
            </div>
          </div>
          )}

          {/* Core Philosophy Card (5 cols) */}
          {isElementVisible('about', 'philosophy') && (
          <div className="lg:col-span-5 bg-gradient-to-br from-white to-[#F8FAFC] border border-[#E2E8F0] rounded-3xl p-7 sm:p-8 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-bl-full pointer-events-none" />
            
            <h3 className="text-sm font-bold uppercase tracking-wider font-mono text-[#0F172A] mb-5 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-rose-500 to-indigo-500" />
              <span>Engineering Principles</span>
            </h3>

            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs hover:border-indigo-300 transition-colors">
                <h4 className="text-sm font-bold text-[#0F172A] flex items-center gap-2 mb-1">
                  <span className="text-indigo-600 font-mono">01.</span> Modularity &amp; Clean Architecture
                </h4>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Decoupled layers, type safety, deterministic schemas, and predictable state transitions.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs hover:border-rose-300 transition-colors">
                <h4 className="text-sm font-bold text-[#0F172A] flex items-center gap-2 mb-1">
                  <span className="text-rose-600 font-mono">02.</span> User Centricity &amp; Ergonomics
                </h4>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Clean whitespace, high contrast, smooth 60fps micro-interactions, and accessible controls.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-white border border-[#E2E8F0] shadow-2xs hover:border-emerald-300 transition-colors">
                <h4 className="text-sm font-bold text-[#0F172A] flex items-center gap-2 mb-1">
                  <span className="text-emerald-600 font-mono">03.</span> Relentless Curiosity
                </h4>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Continuous deep-dives into modern web protocols, real-time distributed backends, and AI pipelines.
                </p>
              </div>
            </div>
          </div>
          )}
        </div>

        {/* 4 Asymmetric Highlight Cards (Clean White + Colorful Micro-Accents) */}
        {isElementVisible('about', 'stats') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-blue-400 hover:shadow-md transition-all duration-300 group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <GraduationCap size={20} />
            </div>
            <span className="text-[11px] uppercase font-mono tracking-wider text-[#94A3B8] block mb-1">
              Education
            </span>
            <h4 className="text-base font-bold text-[#0F172A] mb-1">B.Tech CSM</h4>
            <p className="text-xs text-[#64748B] leading-relaxed">
              {profile.college || 'Vignan Lara Institute of Technology & Science'}
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-purple-400 hover:shadow-md transition-all duration-300 group">
            <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Code2 size={20} />
            </div>
            <span className="text-[11px] uppercase font-mono tracking-wider text-[#94A3B8] block mb-1">
              Current Focus
            </span>
            <h4 className="text-base font-bold text-[#0F172A] mb-1">Full-Stack &amp; AI</h4>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Modern React, Node.js, distributed APIs, and intelligent services.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-emerald-400 hover:shadow-md transition-all duration-300 group">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Layers size={20} />
            </div>
            <span className="text-[11px] uppercase font-mono tracking-wider text-[#94A3B8] block mb-1">
              Core Stack
            </span>
            <h4 className="text-base font-bold text-[#0F172A] mb-1">React, Node, SQL</h4>
            <p className="text-xs text-[#64748B] leading-relaxed">
              TypeScript, PostgreSQL, Python, and Tailwind CSS.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-amber-400 hover:shadow-md transition-all duration-300 group">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Sparkles size={20} />
            </div>
            <span className="text-[11px] uppercase font-mono tracking-wider text-[#94A3B8] block mb-1">
              Academic Standing
            </span>
            <h4 className="text-base font-bold text-[#0F172A] font-mono mb-1">
              {profile.cgpa || '9.2'} / 10.0 CGPA
            </h4>
            <p className="text-xs text-[#64748B] leading-relaxed">
              First-class performance · Graduation {profile.graduationYear || '2029'}
            </p>
          </div>

        </div>
        )}

      </div>
    </section>
  );
};

export default AboutSection;

import React from 'react';
import { ArrowRight, Download, MapPin, GraduationCap, CheckCircle2 } from 'lucide-react';
import { useProfile } from '../hooks/useProfile';
import { useResumes } from '../hooks/useResumes';

interface HeroProps {
  onExploreProjects: () => void;
  onContactClick: () => void;
  onReplayIntro?: () => void;
}

export const HeroSection: React.FC<HeroProps> = ({
  onExploreProjects,
  onContactClick,
}) => {
  const { profile } = useProfile();
  const { defaultResume } = useResumes();

  const handleDownloadResume = () => {
    if (defaultResume?.file_url) {
      window.open(defaultResume.file_url, '_blank');
    } else {
      const resumeElement = document.getElementById('resume');
      if (resumeElement) {
        resumeElement.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <section id="hero" className="relative min-h-[90vh] pt-36 pb-20 flex items-center bg-white overflow-hidden">
      {/* Subtle background grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.4] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#E8E8E8 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="max-w-6xl mx-auto px-6 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column (approx 58% -> 7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F7F8FA] border border-[#E8E8E8] text-xs font-mono tracking-wider text-[#606060] uppercase mb-6">
              <span className="w-2 h-2 rounded-full bg-[#315EFB]" />
              <span>Full Stack Developer · Student Developer</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#111111] tracking-tight leading-[1.1] mb-5">
              Hi, I&apos;m <span className="text-[#111111] underline decoration-[#315EFB] decoration-wavy decoration-2 underline-offset-8">{profile.name}</span>.
            </h1>

            {/* Subtext */}
            <p className="text-lg sm:text-xl font-medium text-[#606060] leading-relaxed mb-4">
              I build modern web experiences with clean design, powerful technology, and thoughtful interactions.
            </p>

            {/* Editorial Bio */}
            <p className="text-sm sm:text-base text-[#8A8A8A] leading-relaxed mb-8 max-w-xl">
              {profile.shortIntro ||
                'Computer Science & Machine Learning undergraduate with a passion for building robust full-stack applications, scalable backend architectures, and elegant user interfaces.'}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 mb-10 w-full sm:w-auto">
              <button
                onClick={onExploreProjects}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#111111] hover:bg-[#315EFB] text-white font-medium text-sm transition-all duration-200 shadow-sm cursor-pointer"
              >
                <span>Explore My Projects</span>
                <ArrowRight size={16} />
              </button>

              <button
                onClick={handleDownloadResume}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#F7F8FA] border border-[#E8E8E8] text-[#111111] font-medium text-sm transition-all duration-200 cursor-pointer shadow-xs"
              >
                <Download size={15} className="text-[#606060]" />
                <span>Download Resume</span>
              </button>

              <button
                onClick={onContactClick}
                className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[#111111] hover:text-[#315EFB] transition-colors cursor-pointer ml-1"
              >
                <span>Contact Me</span>
                <span className="text-base">→</span>
              </button>
            </div>

            {/* Bottom Horizontal Info Strip */}
            <div className="w-full bg-[#F7F8FA] border border-[#E8E8E8] rounded-xl p-3.5 px-5 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-[#606060]">
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-[#8A8A8A]" />
                <span>{profile.location || 'Guntur, AP, India'}</span>
              </div>
              <div className="flex items-center gap-2">
                <GraduationCap size={14} className="text-[#8A8A8A]" />
                <span>B.Tech CSM (CGPA {profile.cgpa || '9.2'})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-[#111111] font-medium">{profile.availabilityStatus || 'Available for Projects'}</span>
              </div>
            </div>
          </div>

          {/* Right Column (approx 42% -> 5 cols) Showcase Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md rounded-2xl bg-[#F7F8FA] border border-[#E8E8E8] p-6 shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md">
              {/* Card Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#E8E8E8] mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-white border border-[#E8E8E8] flex items-center justify-center text-sm font-bold text-[#111111] shadow-xs">
                    NS
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#111111]">Naga Seshu Kumar</h3>
                    <p className="text-xs text-[#8A8A8A] font-mono">Full Stack Engineer</p>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBF0FF] text-[#315EFB] text-[11px] font-mono font-medium">
                  <CheckCircle2 size={12} />
                  <span>Verified</span>
                </div>
              </div>

              {/* Card Interactive Code / Technical Composition */}
              <div className="rounded-xl bg-white border border-[#E8E8E8] p-4 text-xs font-mono text-[#606060] mb-5 shadow-inner space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[#8A8A8A] border-b border-[#F1F3F6] pb-2">
                  <span>developer.profile.ts</span>
                  <span className="text-emerald-600 font-bold">● Active 2026</span>
                </div>
                <div className="pt-1 space-y-1 text-[11px] leading-relaxed">
                  <p><span className="text-[#315EFB]">const</span> engineer = &#123;</p>
                  <p className="pl-4">name: <span className="text-[#111111]">&apos;Naga Seshu Kumar&apos;</span>,</p>
                  <p className="pl-4">education: <span className="text-[#111111]">&apos;B.Tech CSM @ Vignan&apos;</span>,</p>
                  <p className="pl-4">cgpa: <span className="text-[#315EFB]">9.2</span>,</p>
                  <p className="pl-4">stack: [<span className="text-[#111111]">&apos;React&apos;</span>, <span className="text-[#111111]">&apos;Node.js&apos;</span>, <span className="text-[#111111]">&apos;PostgreSQL&apos;</span>],</p>
                  <p className="pl-4">status: <span className="text-emerald-600">&apos;Open for Opportunities&apos;</span></p>
                  <p>&#125;;</p>
                </div>
              </div>

              {/* Quick Metrics in Card */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 rounded-xl bg-white border border-[#E8E8E8]">
                  <span className="block text-lg font-bold text-[#111111] font-mono">9.2</span>
                  <span className="text-[10px] uppercase tracking-wider text-[#8A8A8A]">CGPA</span>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#E8E8E8]">
                  <span className="block text-lg font-bold text-[#111111] font-mono">2029</span>
                  <span className="text-[10px] uppercase tracking-wider text-[#8A8A8A]">Graduation</span>
                </div>
                <div className="p-3 rounded-xl bg-white border border-[#E8E8E8]">
                  <span className="block text-lg font-bold text-[#315EFB] font-mono">15+</span>
                  <span className="text-[10px] uppercase tracking-wider text-[#8A8A8A]">Technologies</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

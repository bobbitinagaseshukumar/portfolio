import React from 'react';
import { ExternalLink, Terminal, Code2, ArrowUpRight } from 'lucide-react';
import { useCustomLinks } from '../context/CustomLinksContext';
import { useSiteConfig } from '../context/SiteConfigContext';
import { resolveSectionConfig } from '../utils/sectionOverrides';
import { GithubIcon } from './GithubIcon';

interface PlatformTheme {
  border: string;
  badge: string;
  bgLight: string;
  iconBg: string;
  textColor: string;
}

const PLATFORM_THEMES: Record<string, PlatformTheme> = {
  github: {
    border: 'hover:border-[#0F172A]',
    badge: 'bg-[#F1F5F9] text-[#0F172A] border-[#E2E8F0]',
    bgLight: 'from-[#F8FAFC] to-[#F1F5F9]',
    iconBg: 'bg-[#0F172A] text-white',
    textColor: 'text-[#0F172A]',
  },
  leetcode: {
    border: 'hover:border-[#F59E0B]',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    bgLight: 'from-amber-50/40 to-orange-50/20',
    iconBg: 'bg-[#FFA116] text-white',
    textColor: 'text-[#D97706]',
  },
  codechef: {
    border: 'hover:border-[#78350F]',
    badge: 'bg-amber-50 text-amber-900 border-amber-200',
    bgLight: 'from-amber-50/30 to-yellow-50/20',
    iconBg: 'bg-[#5B4638] text-white',
    textColor: 'text-[#78350F]',
  },
  hackerrank: {
    border: 'hover:border-[#059669]',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bgLight: 'from-emerald-50/40 to-teal-50/20',
    iconBg: 'bg-[#00EA64] text-black',
    textColor: 'text-[#059669]',
  },
  linkedin: {
    border: 'hover:border-[#0A66C2]',
    badge: 'bg-blue-50 text-[#0A66C2] border-blue-200',
    bgLight: 'from-blue-50/40 to-indigo-50/20',
    iconBg: 'bg-[#0A66C2] text-white',
    textColor: 'text-[#0A66C2]',
  },
};

export const QuickProfileSection: React.FC = () => {
  const { links, trackClick } = useCustomLinks();
  const { getSection } = useSiteConfig();
  const cfg = resolveSectionConfig(getSection('quick-profile'), { paddingClass: 'py-20' });

  // If no links configured in DB yet, provide verified default platforms
  const displayLinks = links.length > 0 ? links : [
    {
      id: 'default-github',
      platform: 'GitHub',
      title: 'GitHub Repositories',
      url: 'https://github.com',
      description: 'Explore my open-source code, microservices, and experiments.',
      badgeText: 'Active',
      openInNewTab: true,
      categorySlug: 'coding',
    },
    {
      id: 'default-leetcode',
      platform: 'LeetCode',
      title: 'LeetCode Problem Solving',
      url: 'https://leetcode.com',
      description: 'Competitive coding, algorithm efficiency, and data structures.',
      badgeText: 'DSA',
      openInNewTab: true,
      categorySlug: 'coding',
    },
    {
      id: 'default-linkedin',
      platform: 'LinkedIn',
      title: 'LinkedIn Network',
      url: 'https://linkedin.com',
      description: 'Professional engineering network and industry updates.',
      badgeText: 'Connect',
      openInNewTab: true,
      categorySlug: 'social',
    },
    {
      id: 'default-codechef',
      platform: 'CodeChef',
      title: 'CodeChef Contests',
      url: 'https://codechef.com',
      description: 'Algorithmic competitions and contest problem solving.',
      badgeText: 'Contests',
      openInNewTab: true,
      categorySlug: 'coding',
    },
  ];

  return (
    <section
      id="quick-profile"
      style={cfg.sectionStyle}
      className={`${cfg.paddingClass} bg-[#F8FAFC] border-y border-[#E2E8F0] relative overflow-hidden`}
    >
      {/* Subtle Ambient Glow */}
      <div className="absolute top-0 right-1/3 w-80 h-80 rounded-full bg-gradient-to-br from-blue-500/5 via-indigo-500/5 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-[1240px] mx-auto px-6 sm:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-bold uppercase tracking-wider mb-2.5">
              <Terminal size={12} className="text-indigo-600" />
              <span>{cfg.badge || '02 / Developer Presence'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              {cfg.heading || 'Coding Profiles & Online Footprint'}
            </h2>
          </div>
          <p className="text-sm text-[#64748B] max-w-md">
            {cfg.subtitle || 'Direct access to my code repositories, competitive coding platforms, and professional profiles.'}
          </p>
        </div>

        {/* Dynamic Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayLinks.map((item: any) => {
            const platformKey = (item.platform || '').toLowerCase();
            const theme = PLATFORM_THEMES[platformKey] || {
              border: 'hover:border-indigo-400',
              badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
              bgLight: 'from-indigo-50/30 to-purple-50/20',
              iconBg: 'bg-[#315EFB] text-white',
              textColor: 'text-indigo-600',
            };

            return (
              <a
                key={item.id}
                href={item.url}
                target={item.openInNewTab !== false ? '_blank' : '_self'}
                rel="noreferrer"
                onClick={() => trackClick(item.id)}
                className={`p-6 rounded-2xl bg-white border border-[#E2E8F0] ${theme.border} hover:shadow-lg transition-all duration-300 flex flex-col justify-between group relative overflow-hidden`}
              >
                {/* Background Hover Tint */}
                <div className={`absolute inset-0 bg-gradient-to-br ${theme.bgLight} opacity-0 group-hover:opacity-100 transition-opacity -z-10`} />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className={`w-10 h-10 rounded-xl ${theme.iconBg} flex items-center justify-center font-bold shadow-xs group-hover:scale-105 transition-transform`}>
                      {platformKey === 'github' ? (
                        <GithubIcon size={20} />
                      ) : (
                        <Code2 size={20} />
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.badgeText && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${theme.badge}`}>
                          {item.badgeText}
                        </span>
                      )}
                      <ArrowUpRight size={16} className="text-[#94A3B8] group-hover:text-[#0F172A] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>
                  </div>

                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] block mb-1">
                    {item.platform}
                  </span>
                  <h3 className="text-base font-bold text-[#0F172A] mb-2 group-hover:text-indigo-600 transition-colors">
                    {item.title || item.platform}
                  </h3>
                  <p className="text-xs text-[#64748B] leading-relaxed line-clamp-2">
                    {item.description || `Visit my verified profile on ${item.platform}.`}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs font-semibold text-[#315EFB]">
                  <span>Explore Profile</span>
                  <ExternalLink size={12} className="opacity-60 group-hover:opacity-100" />
                </div>
              </a>
            );
          })}
        </div>

      </div>
    </section>
  );
};

export default QuickProfileSection;

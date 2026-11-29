import React, { useState } from 'react';
import {
  Briefcase,
  Calendar,
  MapPin,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { useExperience } from '../hooks/useExperience';
import TechIcon from './TechIcon';

export const ExperienceSection: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { experiences, isLoading } = useExperience({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
  });

  const categories = ['all', 'Professional', 'Leadership & Community', 'Research & Open Source'];

  return (
    <section id="experience" className="py-24 bg-white border-t border-[#E8E8E8] relative">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="max-w-2xl mb-12 text-left">
          <span className="text-xs uppercase font-mono tracking-widest text-[#8A8A8A] block mb-2">
            Experience
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            Experience & learning.
          </h2>
          <div className="w-12 h-0.5 bg-[#315EFB] mt-4 mb-3" />
          <p className="text-base text-[#606060]">
            Practical engineering roles, student leadership, and project building.
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-medium tracking-wide transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#111111] text-white shadow-xs'
                  : 'bg-white text-[#606060] hover:text-[#111111] hover:bg-[#F7F8FA] border border-[#E8E8E8]'
              }`}
            >
              {cat === 'all' ? `All Experience (${experiences.length})` : cat}
            </button>
          ))}
        </div>

        {/* Experience List */}
        {isLoading ? (
          <div className="py-16 text-center text-[#8A8A8A] flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-[#315EFB] border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-mono">Loading experience entries...</span>
          </div>
        ) : experiences.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-[#E8E8E8] rounded-2xl p-8 bg-[#F7F8FA]">
            <Briefcase className="w-10 h-10 text-[#8A8A8A] mx-auto mb-3" />
            <p className="text-[#606060] text-sm">No experience entries currently published.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {experiences.map((exp) => (
              <div
                key={exp.id}
                className="bg-white border border-[#E8E8E8] hover:border-[#315EFB]/40 rounded-2xl p-6 sm:p-7 transition-all duration-200 hover:shadow-md shadow-xs space-y-4"
              >
                {/* Top Row: Category + Type + Dates */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-mono uppercase tracking-wider bg-[#F7F8FA] text-[#606060] border border-[#E8E8E8]">
                      {exp.category}
                    </span>
                    <span className="text-[11px] font-mono text-[#8A8A8A] px-2 py-0.5 bg-[#F7F8FA] rounded">
                      {exp.experience_type}
                    </span>
                  </div>

                  {exp.is_current ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Active</span>
                    </span>
                  ) : (
                    <span className="text-xs text-[#606060] flex items-center gap-1.5 font-mono">
                      <Calendar className="w-3.5 h-3.5 text-[#8A8A8A]" />
                      <span>{exp.start_date} – {exp.end_date || 'Present'}</span>
                    </span>
                  )}
                </div>

                {/* Role Title & Organization */}
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#F7F8FA] border border-[#E8E8E8] flex items-center justify-center shrink-0 mt-0.5 overflow-hidden">
                    {exp.organization_logo_url ? (
                      <img
                        src={exp.organization_logo_url}
                        alt={exp.company_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Building2 className="w-5 h-5 text-[#315EFB]" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-[#111111] tracking-tight">
                      {exp.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-sm mt-0.5">
                      <span className="text-[#315EFB] font-semibold">{exp.company_name}</span>
                      {exp.location && (
                        <span className="flex items-center gap-1 text-xs text-[#8A8A8A] font-mono">
                          • <MapPin className="w-3 h-3" /> {exp.location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Description */}
                {exp.description && (
                  <p className="text-sm text-[#606060] leading-relaxed">{exp.description}</p>
                )}

                {/* Responsibilities */}
                {exp.responsibilities && exp.responsibilities.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    {exp.responsibilities.slice(0, 3).map((r, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs text-[#606060]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#315EFB] shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Technologies */}
                {exp.technologies && exp.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#F1F3F6]">
                    {exp.technologies.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1.5 text-xs font-mono text-[#606060] px-2 py-0.5 rounded-md bg-[#F7F8FA] border border-[#E8E8E8]"
                      >
                        <TechIcon name={t} className="w-3 h-3 text-[#111111]" />
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ExperienceSection;

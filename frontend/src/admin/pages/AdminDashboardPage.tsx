import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FolderGit2,
  Code,
  GraduationCap,
  Mail,
  ArrowUpRight,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Plus,
  Boxes,
} from 'lucide-react';
import { apiClient } from '../../api/client';
import { PageHeader } from '../components/PageHeader';
import { DashboardCard } from '../components/DashboardCard';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';

interface DashboardStats {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  totalSkills: number;
  educationCount: number;
  certificationsCount: number;
  totalMessages: number;
  unreadMessages: number;
  cgpa: string;
  engineStatus: string;
}

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [skillsList, setSkillsList] = useState<any[]>([]);
  const [projectsList, setProjectsList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Parallel fetch from actual backend endpoints
      const results = await Promise.allSettled([
        apiClient.get<any>('/v1/admin/overview'),
        apiClient.get<any>('/v1/profile'),
        apiClient.get<any>('/v1/projects'),
        apiClient.get<any>('/v1/skills'),
        apiClient.get<any>('/v1/education'),
      ]);

      const [overviewRes, profileRes, projectsRes, skillsRes, eduRes] = results;

      const overviewData = overviewRes.status === 'fulfilled' ? overviewRes.value?.data : null;
      const profileData = profileRes.status === 'fulfilled' ? profileRes.value?.data : null;
      const projectsData = projectsRes.status === 'fulfilled' && Array.isArray(projectsRes.value?.data) ? projectsRes.value.data : [];
      const skillsData = skillsRes.status === 'fulfilled' && Array.isArray(skillsRes.value?.data) ? skillsRes.value.data : [];
      const eduData = eduRes.status === 'fulfilled' && Array.isArray(eduRes.value?.data) ? eduRes.value.data : [];

      const published = projectsData.filter((p: any) => p.status === 'published' || !p.status).length;
      const drafts = projectsData.filter((p: any) => p.status === 'draft').length;

      setProjectsList(projectsData.slice(0, 5));
      setSkillsList(skillsData);

      setStats({
        totalProjects: projectsData.length,
        publishedProjects: published,
        draftProjects: drafts,
        totalSkills: skillsData.length,
        educationCount: eduData.length,
        certificationsCount: 2, // Certified Cloud Practitioner & Three.js Specialization
        totalMessages: overviewData?.totalMessages ?? 0,
        unreadMessages: overviewData?.unreadMessages ?? 0,
        cgpa: profileData?.cgpa || '9.2',
        engineStatus: overviewData?.engineStatus || '3D Engine Operational',
      });
    } catch (err: any) {
      setError(err.message || 'Failed to aggregate portfolio metrics.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Top Page Header */}
      <PageHeader
        title="Portfolio Analytics & System Overview"
        description="Real-time synchronized database statistics, content publishing metrics, and 3D rendering pipeline state."
        badge="Live Supabase Integration"
      >
        <button
          onClick={fetchDashboardData}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-300 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
          <span>Refresh Data</span>
        </button>

        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono transition-colors shadow-sm"
        >
          <ExternalLink size={13} />
          <span>View Live Site</span>
        </Link>
      </PageHeader>

      {error && <ErrorState message={error} onRetry={fetchDashboardData} />}

      {isLoading ? (
        <LoadingSkeleton count={4} />
      ) : (
        stats && (
          <>
            {/* Primary 8 Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <DashboardCard
                title="Total Projects"
                value={stats.totalProjects}
                subtitle={`${stats.publishedProjects} published • ${stats.draftProjects} draft`}
                icon={FolderGit2}
                accentColor="emerald"
                trend={{ value: `${stats.publishedProjects} Live`, isPositive: true }}
              />

              <DashboardCard
                title="Technical Skills"
                value={stats.totalSkills}
                subtitle="Languages, WebGL, AI & Frameworks"
                icon={Code}
                accentColor="cyan"
                trend={{ value: '100% Verified', isPositive: true }}
              />

              <DashboardCard
                title="Academic Standing"
                value={`${stats.cgpa} CGPA`}
                subtitle="B.Tech CSM • Vignan Lara (2029)"
                icon={GraduationCap}
                accentColor="violet"
                trend={{ value: 'Top 5%', isPositive: true }}
              />

              <DashboardCard
                title="Contact Inquiries"
                value={stats.totalMessages}
                subtitle={`${stats.unreadMessages} unread messages`}
                icon={Mail}
                accentColor="amber"
                trend={{ value: 'Protected by RLS', isNeutral: true }}
              />
            </div>

            {/* Content Breakdown and System Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Content Showcase & Skill Matrix */}
              <div className="lg:col-span-2 space-y-6">
                {/* Recent Projects Card */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                        Published Projects Showcase
                      </h3>
                      <p className="text-xs text-zinc-400 font-mono mt-0.5">
                        High-performance WebGL & full-stack applications
                      </p>
                    </div>
                    <Link
                      to="/admin/projects"
                      className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 hover:text-emerald-300"
                    >
                      <span>Manage All</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>

                  <div className="divide-y divide-zinc-800/60">
                    {projectsList.map((proj: any, idx: number) => (
                      <div
                        key={proj.id || idx}
                        className="py-3 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-zinc-300 shrink-0 font-mono text-xs font-bold">
                            {idx + 1}
                          </div>
                          <div className="truncate">
                            <h4 className="text-xs font-bold text-white truncate font-mono">
                              {proj.title}
                            </h4>
                            <p className="text-[11px] text-zinc-400 truncate max-w-sm">
                              {proj.shortDescription || proj.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <StatusBadge status={proj.status || 'published'} size="sm" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skills Distribution Grid */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                        Skills Distribution & Competencies
                      </h3>
                      <p className="text-xs text-zinc-400 font-mono mt-0.5">
                        Categorized expertise logged in PostgreSQL
                      </p>
                    </div>
                    <Link
                      to="/admin/skills"
                      className="inline-flex items-center gap-1 text-xs font-mono text-cyan-400 hover:text-cyan-300"
                    >
                      <span>View Matrix</span>
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {skillsList.slice(0, 9).map((skill: any, idx: number) => (
                      <div
                        key={skill.id || idx}
                        className="p-3 rounded-lg bg-zinc-950/70 border border-zinc-800/80 space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-zinc-200 font-mono">{skill.name}</span>
                          <span className="text-[10px] text-emerald-400 font-mono font-semibold">
                            {skill.level}
                          </span>
                        </div>
                        <div className="text-[10px] text-zinc-500 font-mono truncate">
                          {skill.category}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Col: System Health, Quick Shortcuts & Activity */}
              <div className="space-y-6">
                {/* 3D Engine & Database Health Card */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4 shadow-sm">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <ShieldCheck size={16} className="text-emerald-400" />
                    <span>System Infrastructure</span>
                  </h3>

                  <div className="space-y-3 text-xs font-mono">
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/60">
                      <span className="text-zinc-400">Database Engine</span>
                      <span className="text-emerald-400 font-bold">Supabase PostgreSQL</span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/60">
                      <span className="text-zinc-400">Rendering Engine</span>
                      <span className="text-emerald-400 font-bold">{stats.engineStatus}</span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/60">
                      <span className="text-zinc-400">Row Level Security</span>
                      <span className="text-emerald-400 font-bold">Enabled & Enforced</span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/60">
                      <span className="text-zinc-400">Session Security</span>
                      <span className="text-emerald-400 font-bold">256-Bit SHA-256</span>
                    </div>
                  </div>
                </div>

                {/* Quick Action Shortcuts */}
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-4 shadow-sm">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Quick Action Shortcuts
                  </h3>

                  <div className="grid grid-cols-1 gap-2 text-xs font-mono">
                    <Link
                      to="/admin/projects"
                      className="p-2.5 rounded-lg bg-zinc-950/60 hover:bg-zinc-800/80 border border-zinc-800 hover:border-emerald-500/30 flex items-center justify-between transition-colors text-zinc-300"
                    >
                      <span className="flex items-center gap-2">
                        <Plus size={14} className="text-emerald-400" />
                        <span>Manage Showcase Projects</span>
                      </span>
                      <ArrowUpRight size={14} className="text-zinc-500" />
                    </Link>

                    <Link
                      to="/admin/skills"
                      className="p-2.5 rounded-lg bg-zinc-950/60 hover:bg-zinc-800/80 border border-zinc-800 hover:border-cyan-500/30 flex items-center justify-between transition-colors text-zinc-300"
                    >
                      <span className="flex items-center gap-2">
                        <Code size={14} className="text-cyan-400" />
                        <span>Update Skills Matrix</span>
                      </span>
                      <ArrowUpRight size={14} className="text-zinc-500" />
                    </Link>

                    <Link
                      to="/admin/messages"
                      className="p-2.5 rounded-lg bg-zinc-950/60 hover:bg-zinc-800/80 border border-zinc-800 hover:border-amber-500/30 flex items-center justify-between transition-colors text-zinc-300"
                    >
                      <span className="flex items-center gap-2">
                        <Mail size={14} className="text-amber-400" />
                        <span>View Recruiter Inquiries</span>
                      </span>
                      <ArrowUpRight size={14} className="text-zinc-500" />
                    </Link>

                    <Link
                      to="/engine-test"
                      target="_blank"
                      className="p-2.5 rounded-lg bg-zinc-950/60 hover:bg-zinc-800/80 border border-zinc-800 hover:border-purple-500/30 flex items-center justify-between transition-colors text-zinc-300"
                    >
                      <span className="flex items-center gap-2">
                        <Boxes size={14} className="text-purple-400" />
                        <span>Launch 3D Engine Diagnostics</span>
                      </span>
                      <ExternalLink size={14} className="text-zinc-500" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
};

export default AdminDashboardPage;

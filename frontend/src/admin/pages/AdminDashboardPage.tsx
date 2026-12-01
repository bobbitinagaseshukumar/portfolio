import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  ExternalLink,
  ShieldCheck,
  Plus,
  Wand2,
  Palette,
  Type,
  FileText,
  Share2,
  Layers,
  Radio,
  Image,
  Database,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowRight,
  Server,
  Globe,
  Sliders,
  Award,
  Monitor,
  Smartphone,
  RefreshCw,
  Eye,
  EyeOff,
} from 'lucide-react';
import { apiClient, type HealthResponse } from '../../api/client';
import { useAppearance } from '../../context/AppearanceContext';
import { useCustomLinks } from '../../context/CustomLinksContext';
import { useProfile } from '../../hooks/useProfile';
import { documentsService } from '../../services/documentsService';
import { resumeService, type ResumeItem } from '../../services/resumeService';
import { sectionsService } from '../../services/sectionsService';

interface DashboardMetrics {
  sections: number | null;
  projects: number | null;
  skills: number | null;
  certifications: number | null;
  achievements: number | null;
  experiences: number | null;
  education: number | null;
  links: number;
  media: number | null;
  resumes: number | null;
  inquiries: number | null;
  unreadInquiries: number | null;
}

interface RecentInquiryItem {
  id: string;
  name: string;
  email: string;
  inquiryType: string;
  subject: string;
  status: string;
  createdAt: string;
}

export const AdminDashboardPage: React.FC = () => {
  const { activeTheme, typography } = useAppearance();
  const { links } = useCustomLinks();
  const { profile } = useProfile();

  const [metrics, setMetrics] = useState<DashboardMetrics>({
    sections: null,
    projects: null,
    skills: null,
    certifications: null,
    achievements: null,
    experiences: null,
    education: null,
    links: links.length,
    media: null,
    resumes: null,
    inquiries: null,
    unreadInquiries: null,
  });

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [defaultResume, setDefaultResume] = useState<ResumeItem | null>(null);
  const [recentInquiries, setRecentInquiries] = useState<RecentInquiryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showEmbeddedPreview, setShowEmbeddedPreview] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [previewKey, setPreviewKey] = useState(1);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        healthRes,
        projRes,
        skillRes,
        certRes,
        eduRes,
        expRes,
        achRes,
        secRes,
        docsRes,
        resumesRes,
        inqRes,
      ] = await Promise.allSettled([
        apiClient.get<any>('/v1/health'),
        apiClient.get<any>('/v1/projects'),
        apiClient.get<any>('/v1/skills'),
        apiClient.get<any>('/v1/certifications'),
        apiClient.get<any>('/v1/education'),
        apiClient.get<any>('/v1/experience'),
        apiClient.get<any>('/v1/achievements'),
        sectionsService.getAllSections().catch(() => apiClient.get<any>('/v1/sections')),
        documentsService.getAllDocumentsAdmin(),
        resumeService.getAllResumesAdmin(),
        apiClient.get<any>('/v1/admin/emails/inquiries'),
      ]);

      if (healthRes.status === 'fulfilled') {
        const h = healthRes.value?.data || healthRes.value;
        if (h && typeof h === 'object') {
          setHealth(h as HealthResponse);
          setHealthError(null);
        } else {
          setHealth(null);
          setHealthError('Health check unavailable');
        }
      } else {
        setHealth(null);
        setHealthError('Unable to reach backend API');
      }

      const countOf = (r: PromiseSettledResult<any>): number | null => {
        if (r.status !== 'fulfilled') return null;
        if (Array.isArray(r.value)) return r.value.length;
        if (Array.isArray(r.value?.data)) return r.value.data.length;
        return null;
      };

      const docsCount =
        docsRes.status === 'fulfilled' && Array.isArray(docsRes.value?.documents)
          ? docsRes.value.documents.length
          : null;

      let resumesCount: number | null = null;
      if (resumesRes.status === 'fulfilled' && Array.isArray(resumesRes.value?.resumes)) {
        resumesCount = resumesRes.value.resumes.length;
        const active =
          resumesRes.value.resumes.find((r) => r.is_default && r.status === 'published') ||
          resumesRes.value.resumes.find((r) => r.status === 'published') ||
          null;
        setDefaultResume(active);
      }

      let inquiriesTotal: number | null = null;
      let unreadCount: number | null = null;
      if (inqRes.status === 'fulfilled' && inqRes.value) {
        const raw = inqRes.value?.data ?? inqRes.value;
        const list: RecentInquiryItem[] = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.inquiries)
          ? raw.inquiries
          : [];
        inquiriesTotal = list.length;
        unreadCount = list.filter((i) => i.status === 'new' || i.status === 'unread').length;
        setRecentInquiries(list.slice(0, 4));
      }

      setMetrics({
        sections: countOf(secRes),
        projects: countOf(projRes),
        skills: countOf(skillRes),
        certifications: countOf(certRes),
        achievements: countOf(achRes),
        experiences: countOf(expRes),
        education: countOf(eduRes),
        links: links.length,
        media: docsCount,
        resumes: resumesCount,
        inquiries: inquiriesTotal,
        unreadInquiries: unreadCount,
      });
    } finally {
      setIsLoading(false);
    }
  }, [links.length]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isHealthy = Boolean(health && !healthError);

  const fmt = (val: number | null) => (val === null ? '—' : String(val));

  return (
    <div className="space-y-8 animate-in fade-in duration-200 text-left pb-16">
      {/* 1. Studio Hero Control Banner */}
      <div className="p-6 sm:p-9 rounded-3xl bg-white border border-[#E2E8F0] shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600" />
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-indigo-500/10 to-sky-500/10 blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-mono font-bold">
              <Sparkles size={12} className="text-indigo-600" />
              <span>Portfolio Control Center</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
              Welcome back,{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 bg-clip-text text-transparent">
                {profile.name || 'Naga Seshu Kumar'}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
              Manage every section, typography token, color theme, project, resume PDF, media asset, and visitor inquiry in real time.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border text-xs font-bold font-mono ${
                  isHealthy
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isHealthy ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                <span>{isHealthy ? 'API & DB Online' : 'Backend Status Pending'}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs font-bold font-mono">
                <Palette size={12} className="text-blue-600" />
                <span>Theme: {activeTheme?.name || 'Pure White Minimal'}</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-violet-50 border border-violet-200 text-violet-800 text-xs font-bold font-mono">
                <Type size={12} className="text-violet-600" />
                <span>Font: {typography?.fontFamilyBody?.split(',')[0] || typography?.globalFontFamily?.split(',')[0] || 'Inter'}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <Link
              to="/admin/dashboard/website-editor"
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-[#315EFB] hover:from-indigo-700 hover:to-blue-700 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md"
            >
              <Wand2 size={16} />
              <span>Open Visual Website Editor</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowEmbeddedPreview((v) => !v)}
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#0F172A] text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                {showEmbeddedPreview ? <EyeOff size={14} /> : <Eye size={14} className="text-indigo-600" />}
                <span>{showEmbeddedPreview ? 'Hide Preview' : 'Inline Preview'}</span>
              </button>

              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2.5 rounded-xl bg-white hover:border-indigo-400 border border-[#CBD5E1] text-[#0F172A] text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
              >
                <span>Open Site</span>
                <ExternalLink size={13} className="text-[#64748B]" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Embedded Live Preview */}
      {showEmbeddedPreview && (
        <div className="rounded-3xl bg-white border border-[#CBD5E1] shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Globe size={15} className="text-indigo-600" />
              <span className="text-xs font-bold text-[#0F172A]">Live Public Portfolio Viewport</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewDevice('desktop')}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                  previewDevice === 'desktop'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-[#CBD5E1] text-[#475569]'
                }`}
              >
                <Monitor size={13} />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice('mobile')}
                className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                  previewDevice === 'mobile'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white border border-[#CBD5E1] text-[#475569]'
                }`}
              >
                <Smartphone size={13} />
                <span>Mobile</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewKey((k) => k + 1)}
                className="p-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[#475569] hover:text-[#0F172A] cursor-pointer"
                title="Refresh preview"
              >
                <RefreshCw size={13} />
              </button>
            </div>
          </div>
          <div className="bg-[#EEF2F7] p-4 flex justify-center">
            <div
              className={`bg-white border border-[#CBD5E1] rounded-2xl overflow-hidden shadow-lg transition-all duration-300 ${
                previewDevice === 'mobile' ? 'w-[375px] h-[640px]' : 'w-full h-[640px]'
              }`}
            >
              <iframe
                key={previewKey}
                src="/"
                title="Portfolio Live Preview"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}

      {/* 2. Quick Control Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight">
            Quick Customization Actions
          </h2>
          <button
            type="button"
            onClick={loadData}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
          >
            <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
            <span>Refresh Counts</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          <Link to="/admin/appearance/themes" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-purple-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Palette size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-purple-700">Theme Builder</span>
              <span className="text-[11px] text-[#64748B]">Colors &amp; accents</span>
            </div>
          </Link>

          <Link to="/admin/appearance/fonts" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-blue-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Type size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-blue-700">Typography</span>
              <span className="text-[11px] text-[#64748B]">Global &amp; sections</span>
            </div>
          </Link>

          <Link to="/admin/projects" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-emerald-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Plus size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-emerald-700">Projects</span>
              <span className="text-[11px] text-[#64748B]">Manage showcase</span>
            </div>
          </Link>

          <Link to="/admin/certifications" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-amber-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Award size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-amber-700">Certificates</span>
              <span className="text-[11px] text-[#64748B]">Verify credentials</span>
            </div>
          </Link>

          <Link to="/admin/content/social-links" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-cyan-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Share2 size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-cyan-700">Social Links</span>
              <span className="text-[11px] text-[#64748B]">Profiles &amp; URLs</span>
            </div>
          </Link>

          <Link to="/admin/resumes" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-rose-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <FileText size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-rose-700">Resumes</span>
              <span className="text-[11px] text-[#64748B]">PDF &amp; active CV</span>
            </div>
          </Link>

          <Link to="/admin/sections" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-indigo-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Layers size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-indigo-700">Sections</span>
              <span className="text-[11px] text-[#64748B]">Order &amp; visibility</span>
            </div>
          </Link>

          <Link to="/admin/navigation" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-sky-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Sliders size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-sky-700">Navigation</span>
              <span className="text-[11px] text-[#64748B]">Header &amp; footer</span>
            </div>
          </Link>

          <Link to="/admin/messages" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-teal-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Mail size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-teal-700">Inquiries</span>
              <span className="text-[11px] text-[#64748B]">
                {metrics.unreadInquiries !== null ? `${metrics.unreadInquiries} unread` : 'Contact inbox'}
              </span>
            </div>
          </Link>

          <Link to="/admin/files" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-orange-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Image size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-orange-700">Media Library</span>
              <span className="text-[11px] text-[#64748B]">Images &amp; assets</span>
            </div>
          </Link>

          <Link to="/admin/website-settings" className="p-4 rounded-2xl bg-white border border-[#E2E8F0] hover:border-violet-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Globe size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-[#0F172A] group-hover:text-violet-700">Site Settings</span>
              <span className="text-[11px] text-[#64748B]">SEO &amp; metadata</span>
            </div>
          </Link>

          <Link to="/admin/publishing" className="p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 hover:border-indigo-400 hover:shadow-md transition-all group flex flex-col justify-between">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Radio size={18} />
            </div>
            <div>
              <span className="block text-xs font-bold text-indigo-950">Publishing</span>
              <span className="text-[11px] text-indigo-700">Snapshots &amp; live</span>
            </div>
          </Link>
        </div>
      </div>

      {/* 3. Live System Telemetry Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex items-center gap-4">
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${isHealthy ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
            <Server size={20} />
          </div>
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#64748B] font-bold">
              Backend API
            </span>
            <span className="block text-sm font-extrabold text-[#0F172A] mt-0.5">
              {isHealthy ? `Online (${health?.status || 'ok'})` : healthError || 'Checking...'}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Database size={20} />
          </div>
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#64748B] font-bold">
              Neon PostgreSQL
            </span>
            <span className="block text-sm font-extrabold text-[#0F172A] mt-0.5">
              {isHealthy ? 'Connected & Synced' : 'Awaiting API Health'}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <FileText size={20} />
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#64748B] font-bold">
              Active Resume
            </span>
            <span className="block text-sm font-extrabold text-[#0F172A] truncate mt-0.5">
              {defaultResume ? defaultResume.title : 'Not uploaded yet'}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
            <Mail size={20} />
          </div>
          <div>
            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#64748B] font-bold">
              Visitor Inquiries
            </span>
            <span className="block text-sm font-extrabold text-[#0F172A] mt-0.5">
              {metrics.inquiries !== null ? `${metrics.inquiries} Total Received` : 'View Inbox'}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Real Database Content Counts */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight">
          Database Content Inventory
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {[
            { label: 'Sections', count: fmt(metrics.sections), to: '/admin/sections', accent: 'hover:border-indigo-400' },
            { label: 'Projects', count: fmt(metrics.projects), to: '/admin/projects', accent: 'hover:border-emerald-400' },
            { label: 'Skills', count: fmt(metrics.skills), to: '/admin/skills', accent: 'hover:border-blue-400' },
            { label: 'Certifications', count: fmt(metrics.certifications), to: '/admin/certifications', accent: 'hover:border-purple-400' },
            { label: 'Social Links', count: String(metrics.links), to: '/admin/content/social-links', accent: 'hover:border-cyan-400' },
            { label: 'Media Files', count: fmt(metrics.media), to: '/admin/files', accent: 'hover:border-orange-400' },
          ].map((stat) => (
            <Link
              key={stat.label}
              to={stat.to}
              className={`p-5 rounded-2xl bg-white border border-[#E2E8F0] ${stat.accent} transition-all shadow-xs hover:shadow-md`}
            >
              <span className="block text-2xl font-black text-[#0F172A] font-mono mb-1">
                {stat.count}
              </span>
              <span className="block text-xs font-bold text-[#64748B]">{stat.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* 5. Recent Inquiries & Real Readiness Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
            <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
              <Clock size={16} className="text-indigo-600" />
              <span>Recent Visitor Inquiries</span>
            </h3>
            <Link
              to="/admin/messages"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
            >
              Open Inbox →
            </Link>
          </div>

          {recentInquiries.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-center space-y-2">
              <Activity size={20} className="mx-auto text-[#94A3B8]" />
              <p className="text-xs font-semibold text-[#475569]">
                {metrics.inquiries === 0
                  ? 'No visitor inquiries have been submitted yet.'
                  : 'Open the Inquiries Inbox or Activity Logs to view recent communications.'}
              </p>
              <Link
                to="/admin/activity-logs"
                className="inline-block text-xs font-bold text-indigo-600 hover:underline"
              >
                View Activity Logs
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentInquiries.map((inq) => (
                <Link
                  key={inq.id}
                  to="/admin/messages"
                  className="p-3.5 rounded-2xl bg-[#F8FAFC] hover:bg-indigo-50/40 border border-[#E2E8F0] flex items-center justify-between gap-4 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="block text-xs font-bold text-[#0F172A] truncate">
                      {inq.subject || `${inq.inquiryType} inquiry`} — {inq.name}
                    </span>
                    <span className="block text-[11px] text-[#64748B] font-mono truncate">
                      {inq.email}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono font-bold text-indigo-600 capitalize shrink-0">
                    {inq.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
            <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
              <ShieldCheck size={16} className="text-emerald-600" />
              <span>Live Readiness Diagnostics</span>
            </h3>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[#0F172A] block">Published Default Resume</span>
                <span className="text-[11px] text-[#64748B]">
                  {defaultResume
                    ? `Active: ${defaultResume.file_name || defaultResume.title}`
                    : 'Upload & set a default published PDF in Resumes Manager.'}
                </span>
              </div>
              {defaultResume ? (
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[#0F172A] block">Social &amp; Coding Profiles</span>
                <span className="text-[11px] text-[#64748B]">
                  {metrics.links} active link{metrics.links === 1 ? '' : 's'} configured across Header, Hero &amp; Footer.
                </span>
              </div>
              {metrics.links > 0 ? (
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[#0F172A] block">Projects Showcase Populated</span>
                <span className="text-[11px] text-[#64748B]">
                  {metrics.projects !== null
                    ? `${metrics.projects} projects loaded from Neon database.`
                    : 'Checking project catalog...'}
                </span>
              </div>
              {metrics.projects && metrics.projects > 0 ? (
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle size={16} className="text-amber-500 shrink-0 mt-0.5" />
              )}
            </div>
          </div>

          <Link
            to="/admin/quality"
            className="w-full py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] hover:border-indigo-400 text-[#0F172A] text-xs font-bold flex items-center justify-center gap-2 transition-all"
          >
            <span>Open Quality &amp; Responsive Inspector</span>
            <ArrowRight size={13} className="text-indigo-600" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;

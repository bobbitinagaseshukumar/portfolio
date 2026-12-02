import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity,
  Users,
  Eye,
  Clock,
  Download,
  AlertTriangle,
  Zap,
  Globe,
  Smartphone,
  Monitor,
  Tablet,
  RefreshCw,
  Search,
  BarChart3,
  Radio,
  MousePointerClick,
  ChevronLeft,
  ChevronRight,
  Lock,
  Layers,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  analyticsService,
  type AnalyticsOverviewData,
  type ProjectInsight,
  type DocumentAnalyticsData,
  type PerformanceReportData,
  type SystemErrorItem,
  type MonitoringAlertItem,
  type AnalyticsSettingsData,
} from '../../services/analyticsService';

type ActiveTab =
  | 'overview'
  | 'pages'
  | 'devices'
  | 'events'
  | 'live'
  | 'projects'
  | 'performance'
  | 'errors'
  | 'settings';

const TAB_LIST: Array<{ id: ActiveTab; label: string; icon: React.ElementType }> = [
  { id: 'overview', label: 'Traffic Overview', icon: BarChart3 },
  { id: 'pages', label: 'Page Views', icon: Eye },
  { id: 'devices', label: 'Devices & Sources', icon: Smartphone },
  { id: 'events', label: 'Events Explorer', icon: MousePointerClick },
  { id: 'live', label: 'Live Activity', icon: Radio },
  { id: 'projects', label: 'Projects & Docs', icon: Layers },
  { id: 'performance', label: 'Web Vitals', icon: Zap },
  { id: 'errors', label: 'Errors', icon: AlertTriangle },
  { id: 'settings', label: 'Privacy Settings', icon: Lock },
];

const SOURCE_COLORS: Record<string, string> = {
  direct: '#4F46E5',
  search: '#0EA5E9',
  social: '#8B5CF6',
  referral: '#10B981',
  internal: '#94A3B8',
};

const DEVICE_COLORS: Record<string, string> = {
  desktop: '#315EFB',
  mobile: '#10B981',
  tablet: '#F59E0B',
  unknown: '#94A3B8',
};

function TrendSvgChart({
  data,
}: {
  data: Array<{ date: string; pageViews: number; visitors: number }>;
}) {
  if (!data || data.length === 0) {
    return (
      <div className="h-56 flex flex-col items-center justify-center text-xs font-mono text-[#64748B] bg-[#F8FAFC] rounded-xl border border-dashed border-[#CBD5E1]">
        <BarChart3 className="w-7 h-7 text-[#94A3B8] mb-2" />
        <span>No traffic trend data recorded in this date window.</span>
      </div>
    );
  }

  const width = 680;
  const height = 220;
  const padX = 36;
  const padY = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.pageViews, d.visitors)));

  const toX = (idx: number) =>
    data.length === 1 ? padX + innerW / 2 : padX + (idx / (data.length - 1)) * innerW;
  const toY = (val: number) => padY + innerH - (val / maxVal) * innerH;

  const pageViewPoints = data.map((d, i) => `${toX(i)},${toY(d.pageViews)}`).join(' ');
  const visitorPoints = data.map((d, i) => `${toX(i)},${toY(d.visitors)}`).join(' ');
  const areaPoints = `${toX(0)},${padY + innerH} ${pageViewPoints} ${toX(data.length - 1)},${padY + innerH}`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 select-none">
        <defs>
          <linearGradient id="pvGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padY + innerH * frac;
          const label = Math.round(maxVal * (1 - frac));
          return (
            <g key={frac}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
              <text x={4} y={y + 4} fontSize="10" fill="#64748B" fontFamily="monospace">
                {label}
              </text>
            </g>
          );
        })}

        <polygon points={areaPoints} fill="url(#pvGrad)" />
        <polyline fill="none" stroke="#4F46E5" strokeWidth="2.5" strokeLinejoin="round" points={pageViewPoints} />
        <polyline fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinejoin="round" points={visitorPoints} />

        {data.map((d, idx) => (
          <g key={d.date}>
            <circle cx={toX(idx)} cy={toY(d.pageViews)} r="3.5" fill="#4F46E5" />
            <circle cx={toX(idx)} cy={toY(d.visitors)} r="3.5" fill="#10B981" />
            {(idx === 0 || idx === data.length - 1 || idx % Math.max(1, Math.ceil(data.length / 6)) === 0) && (
              <text
                x={toX(idx)}
                y={height - 4}
                textAnchor="middle"
                fontSize="9.5"
                fill="#64748B"
                fontFamily="monospace"
              >
                {d.date.length > 10 ? d.date.slice(11) : d.date.slice(5)}
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="flex items-center gap-5 px-2 text-[11px] font-mono text-[#475569]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" /> Page Views
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Unique Visitors
        </span>
      </div>
    </div>
  );
}

export const AdminAnalyticsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTabParam = searchParams.get('tab') as ActiveTab | null;
  const resolvedInitialTab =
    initialTabParam && TAB_LIST.some((t) => t.id === initialTabParam) ? initialTabParam : 'overview';

  const [activeTab, setActiveTab] = useState<ActiveTab>(resolvedInitialTab);
  useEffect(() => {
    if (initialTabParam && TAB_LIST.some((t) => t.id === initialTabParam)) {
      setActiveTab(initialTabParam);
    }
  }, [initialTabParam]);

  const [timeRange, setTimeRange] = useState<string>('7d');
  const [customStart, setCustomStart] = useState<string>('');
  const [customEnd, setCustomEnd] = useState<string>('');
  const [deviceFilter, setDeviceFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');

  const [overview, setOverview] = useState<
    (AnalyticsOverviewData & { customEvents?: Array<{ eventType: string; count: number; uniqueVisitors: number }>; lastUpdated?: string }) | null
  >(null);
  const [isLoadingOverview, setIsLoadingOverview] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Paginated Events Explorer state
  const [eventsData, setEventsData] = useState<{
    items: any[];
    total: number;
    page: number;
    totalPages: number;
  }>({ items: [], total: 0, page: 1, totalPages: 1 });
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsSearch, setEventsSearch] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState('all');
  const [eventsPage, setEventsPage] = useState(1);

  // Live Activity state
  const [liveData, setLiveData] = useState<{
    activeVisitors15m: number;
    activeSessions15m: number;
    eventsLast15m: number;
    recentEvents: any[];
    lastUpdated: string;
  } | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);

  // Secondary tabs state (loaded strictly on-demand)
  const [projects, setProjects] = useState<ProjectInsight[]>([]);
  const [documents, setDocuments] = useState<DocumentAnalyticsData | null>(null);
  const [performance, setPerformance] = useState<PerformanceReportData | null>(null);
  const [errors, setErrors] = useState<SystemErrorItem[]>([]);
  const [alerts, setAlerts] = useState<MonitoringAlertItem[]>([]);
  const [settings, setSettings] = useState<AnalyticsSettingsData | null>(null);
  const [resolvingError, setResolvingError] = useState<SystemErrorItem | null>(null);
  const [resolutionStatus, setResolutionStatus] = useState<string>('resolved');
  const [resolutionNotes, setResolutionNotes] = useState<string>('');

  const overviewAbortRef = useRef<AbortController | null>(null);
  const eventsAbortRef = useRef<AbortController | null>(null);

  const fetchOverview = useCallback(async () => {
    if (timeRange === 'custom' && (!customStart || !customEnd)) return;
    overviewAbortRef.current?.abort();
    const controller = new AbortController();
    overviewAbortRef.current = controller;

    setIsLoadingOverview(true);
    setErrorMessage(null);
    try {
      const data = await analyticsService.getOverview(
        timeRange,
        timeRange === 'custom' ? customStart : undefined,
        timeRange === 'custom' ? customEnd : undefined,
        { device: deviceFilter, source: sourceFilter, signal: controller.signal }
      );
      setOverview(data);
    } catch (err: any) {
      if (err?.status === 499 || err?.message === 'Request aborted') return;
      setErrorMessage(err?.message || 'Failed to load analytics overview');
    } finally {
      if (overviewAbortRef.current === controller) {
        setIsLoadingOverview(false);
      }
    }
  }, [timeRange, customStart, customEnd, deviceFilter, sourceFilter]);

  // Debounced overview fetch when filters change
  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchOverview();
    }, 180);
    return () => {
      window.clearTimeout(timer);
      overviewAbortRef.current?.abort();
    };
  }, [fetchOverview]);

  const fetchEvents = useCallback(async () => {
    if (activeTab !== 'events') return;
    eventsAbortRef.current?.abort();
    const controller = new AbortController();
    eventsAbortRef.current = controller;

    setEventsLoading(true);
    try {
      const data = await analyticsService.getEventsPaginated({
        timeRange,
        startDate: timeRange === 'custom' ? customStart : undefined,
        endDate: timeRange === 'custom' ? customEnd : undefined,
        device: deviceFilter,
        source: sourceFilter,
        eventType: eventTypeFilter,
        search: eventsSearch,
        page: eventsPage,
        limit: 20,
        signal: controller.signal,
      });
      setEventsData(data);
    } catch (err: any) {
      if (err?.status === 499 || err?.message === 'Request aborted') return;
      setErrorMessage(err?.message || 'Failed to load events');
    } finally {
      if (eventsAbortRef.current === controller) {
        setEventsLoading(false);
      }
    }
  }, [activeTab, timeRange, customStart, customEnd, deviceFilter, sourceFilter, eventTypeFilter, eventsSearch, eventsPage]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchEvents();
    }, 200);
    return () => {
      window.clearTimeout(timer);
      eventsAbortRef.current?.abort();
    };
  }, [fetchEvents]);

  const fetchLive = useCallback(async () => {
    setLiveLoading(true);
    try {
      const data = await analyticsService.getLiveActivity();
      setLiveData(data);
    } catch {
      // non-blocking
    } finally {
      setLiveLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'live') fetchLive();
  }, [activeTab, fetchLive]);

  // Lazy-load secondary tabs only when opened
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        if (activeTab === 'projects') {
          const [p, d] = await Promise.all([
            analyticsService.getProjectInsights(),
            analyticsService.getDocumentInsights(),
          ]);
          if (active) {
            setProjects(p);
            setDocuments(d);
          }
        } else if (activeTab === 'performance') {
          const perf = await analyticsService.getPerformanceReport();
          if (active) setPerformance(perf);
        } else if (activeTab === 'errors') {
          const errRes = await analyticsService.getErrorsReport();
          if (active) setErrors(errRes.errors);
        } else if (activeTab === 'settings') {
          const [s, a] = await Promise.all([
            analyticsService.getSettings(),
            analyticsService.getAlerts(),
          ]);
          if (active) {
            setSettings(s);
            setAlerts(a);
          }
        }
      } catch (err: any) {
        if (active) setErrorMessage(err?.message || 'Failed to load tab details');
      }
    })();
    return () => {
      active = false;
    };
  }, [activeTab]);

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const handleExport = async (format: 'json' | 'csv') => {
    try {
      const blob = await analyticsService.exportReport(format, timeRange);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `portfolio-analytics-${timeRange}-${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      setSuccessNotice(`Analytics exported as ${format.toUpperCase()}`);
      setTimeout(() => setSuccessNotice(null), 3000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Export failed');
    }
  };

  const summary = overview?.summary;
  const totalSourcesCount = Math.max(
    1,
    Object.values(overview?.trafficSources || {}).reduce((acc, v) => acc + v, 0)
  );
  const totalDevicesCount = Math.max(
    1,
    Object.values(overview?.deviceDistribution || {}).reduce((acc, v) => acc + v, 0)
  );

  return (
    <div className="space-y-6">
      {/* Top Executive Header & Fast Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 font-mono text-xs uppercase tracking-wider mb-1">
            <Activity size={14} />
            <span>Traffic &amp; Events • Neon PostgreSQL SQL Engine</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A]">
            Traffic &amp; Visitor Analytics
          </h1>
          <p className="text-xs font-mono text-[#64748B] mt-1">
            Privacy-first Neon PG telemetry with fast SQL aggregations &amp; instant request cancellation
            {overview?.lastUpdated && (
              <span> • Updated {new Date(overview.lastUpdated).toLocaleTimeString()}</span>
            )}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <select
            aria-label="Date range"
            value={timeRange}
            onChange={(e) => {
              setTimeRange(e.target.value);
              setEventsPage(1);
            }}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
          >
            <option value="today">Today (Hourly)</option>
            <option value="yesterday">Yesterday</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="custom">Custom Range</option>
          </select>

          {timeRange === 'custom' && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono"
              />
              <span className="text-xs text-[#64748B]">→</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono"
              />
            </div>
          )}

          <select
            aria-label="Device filter"
            value={deviceFilter}
            onChange={(e) => {
              setDeviceFilter(e.target.value);
              setEventsPage(1);
            }}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
          >
            <option value="all">All Devices</option>
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
            <option value="tablet">Tablet</option>
          </select>

          <select
            aria-label="Traffic source filter"
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value);
              setEventsPage(1);
            }}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
          >
            <option value="all">All Sources</option>
            <option value="direct">Direct</option>
            <option value="search">Search</option>
            <option value="social">Social</option>
            <option value="referral">Referral</option>
          </select>

          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#334155] inline-flex items-center gap-1 cursor-pointer"
          >
            <Download size={13} className="text-indigo-600" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('json')}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono text-[#334155] inline-flex items-center gap-1 cursor-pointer"
          >
            <Download size={13} className="text-indigo-600" />
            JSON
          </button>
          <button
            type="button"
            onClick={() => {
              fetchOverview();
              if (activeTab === 'live') fetchLive();
              if (activeTab === 'events') fetchEvents();
            }}
            className="p-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={14} className={isLoadingOverview ? 'animate-spin text-indigo-600' : ''} />
          </button>
        </div>
      </div>

      {/* Notices */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between">
          <span>{errorMessage}</span>
          <button type="button" onClick={() => setErrorMessage(null)}>
            <X size={14} />
          </button>
        </div>
      )}
      {successNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 size={14} />
          <span>{successNotice}</span>
        </div>
      )}

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        {[
          { label: 'Total Visitors', value: summary?.uniqueVisitors ?? 0, icon: Users, color: 'text-indigo-600 bg-indigo-50' },
          { label: 'Page Views', value: summary?.pageViews ?? 0, icon: Eye, color: 'text-blue-600 bg-blue-50' },
          { label: 'Sessions', value: summary?.totalSessions ?? 0, icon: Globe, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Avg Duration', value: `${summary?.avgEngagementSeconds ?? 0}s`, icon: Clock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Project Clicks', value: summary?.projectClicks ?? 0, icon: Layers, color: 'text-purple-600 bg-purple-50' },
          { label: 'Resume & Events', value: summary?.totalEvents ?? 0, icon: MousePointerClick, color: 'text-cyan-600 bg-cyan-50' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#64748B] font-bold">
                {kpi.label}
              </span>
              <span className={`p-1.5 rounded-lg ${kpi.color}`}>
                <kpi.icon size={13} />
              </span>
            </div>
            <div className="text-2xl font-extrabold text-[#0F172A]">
              {isLoadingOverview && !overview ? '—' : kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Tab Navigation Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#E2E8F0]">
        {TAB_LIST.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => handleSelectTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all ${
              activeTab === t.id
                ? 'bg-[#0F172A] text-white shadow-2xs'
                : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
            }`}
          >
            <t.icon size={13} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-[#0F172A]">Visitor &amp; Page-View Trend</h2>
                <p className="text-[11px] font-mono text-[#64748B]">Aggregated directly in Neon PostgreSQL</p>
              </div>
            </div>
            <TrendSvgChart data={overview?.timeSeries || []} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Traffic Sources */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0F172A]">Traffic Sources</h3>
              {Object.entries(overview?.trafficSources || { direct: 0, search: 0, social: 0, referral: 0 }).map(
                ([src, count]) => {
                  const pct = Math.round(((count || 0) / totalSourcesCount) * 100);
                  return (
                    <div key={src} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="capitalize font-semibold text-[#334155]">{src}</span>
                        <span className="text-[#64748B]">{count} ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: SOURCE_COLORS[src] || '#4F46E5' }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            {/* Devices Breakdown */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0F172A]">Device Distribution</h3>
              {Object.entries(overview?.deviceDistribution || { desktop: 0, mobile: 0, tablet: 0 }).map(
                ([dev, count]) => {
                  const pct = Math.round(((count || 0) / totalDevicesCount) * 100);
                  const Icon = dev === 'mobile' ? Smartphone : dev === 'tablet' ? Tablet : Monitor;
                  return (
                    <div key={dev} className="space-y-1">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="inline-flex items-center gap-1.5 capitalize font-semibold text-[#334155]">
                          <Icon size={13} /> {dev}
                        </span>
                        <span className="text-[#64748B]">{count} ({pct}%)</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F1F5F9] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: DEVICE_COLORS[dev] || '#315EFB' }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>

            {/* Top Pages Compact */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0F172A]">Most Viewed Pages</h3>
              {(overview?.topPages || []).length === 0 ? (
                <p className="text-xs font-mono text-[#64748B] py-6 text-center">No page views in this window.</p>
              ) : (
                <div className="space-y-2">
                  {(overview?.topPages || []).slice(0, 6).map((p) => (
                    <div key={p.path} className="flex items-center justify-between text-xs font-mono py-1.5 border-b border-[#F1F5F9] last:border-0">
                      <span className="truncate font-semibold text-[#0F172A] pr-2">{p.path}</span>
                      <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold shrink-0">
                        {p.views}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: PAGE VIEWS */}
      {activeTab === 'pages' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">Popular Portfolio Pages</h3>
            {(overview?.topPages || []).length === 0 ? (
              <p className="text-xs font-mono text-[#64748B] py-8 text-center">No page views recorded yet.</p>
            ) : (
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B] text-[10px] uppercase">
                    <th className="py-2">Route Path</th>
                    <th className="py-2 text-right">Page Views</th>
                    <th className="py-2 text-right">Unique Visitors</th>
                  </tr>
                </thead>
                <tbody>
                  {(overview?.topPages || []).map((row) => (
                    <tr key={row.path} className="border-b border-[#F1F5F9]">
                      <td className="py-2.5 font-semibold text-[#0F172A]">{row.path}</td>
                      <td className="py-2.5 text-right font-bold text-indigo-600">{row.views}</td>
                      <td className="py-2.5 text-right text-[#64748B]">{row.uniqueVisitors}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">Top Sections Viewed</h3>
            {(overview?.topSections || []).length === 0 ? (
              <p className="text-xs font-mono text-[#64748B] py-8 text-center">No section scroll impressions yet.</p>
            ) : (
              <div className="space-y-2.5">
                {(overview?.topSections || []).map((s) => (
                  <div key={s.section} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono">
                    <span className="font-semibold capitalize text-[#0F172A]">{s.section}</span>
                    <span className="font-bold text-emerald-700">{s.views} views</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: DEVICES & SOURCES */}
      {activeTab === 'devices' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">Devices</h3>
            {Object.entries(overview?.deviceDistribution || {}).map(([k, v]) => (
              <div key={k} className="flex justify-between p-2.5 rounded-xl bg-[#F8FAFC] text-xs font-mono">
                <span className="capitalize font-semibold">{k}</span>
                <span className="font-bold text-indigo-700">{v}</span>
              </div>
            ))}
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">Browsers</h3>
            {Object.entries(overview?.browserDistribution || {}).length === 0 ? (
              <p className="text-xs font-mono text-[#64748B]">No browser telemetry yet.</p>
            ) : (
              Object.entries(overview?.browserDistribution || {}).map(([k, v]) => (
                <div key={k} className="flex justify-between p-2.5 rounded-xl bg-[#F8FAFC] text-xs font-mono">
                  <span className="font-semibold">{k}</span>
                  <span className="font-bold text-emerald-700">{v}</span>
                </div>
              ))
            )}
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">Traffic Sources</h3>
            {Object.entries(overview?.trafficSources || {}).map(([k, v]) => (
              <div key={k} className="flex justify-between p-2.5 rounded-xl bg-[#F8FAFC] text-xs font-mono">
                <span className="capitalize font-semibold">{k}</span>
                <span className="font-bold text-purple-700">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: EVENTS EXPLORER (SERVER-SIDE PAGINATED) */}
      {activeTab === 'events' && (
        <div className="space-y-4">
          {overview?.customEvents && overview.customEvents.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {overview.customEvents.slice(0, 4).map((ce) => (
                <div key={ce.eventType} className="bg-white border border-[#E2E8F0] rounded-xl p-3.5">
                  <div className="text-[10px] font-mono uppercase text-[#64748B] truncate">{ce.eventType}</div>
                  <div className="text-lg font-extrabold text-[#0F172A] mt-0.5">{ce.count}</div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  placeholder="Search events by path or entity..."
                  value={eventsSearch}
                  onChange={(e) => {
                    setEventsSearch(e.target.value);
                    setEventsPage(1);
                  }}
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                />
              </div>

              <select
                value={eventTypeFilter}
                onChange={(e) => {
                  setEventTypeFilter(e.target.value);
                  setEventsPage(1);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono"
              >
                <option value="all">All Event Types</option>
                <option value="page_view">page_view</option>
                <option value="section_view">section_view</option>
                <option value="project_click">project_click</option>
                <option value="resume_download">resume_download</option>
                <option value="certificate_preview">certificate_preview</option>
                <option value="contact_submit">contact_submit</option>
              </select>
            </div>

            {eventsLoading ? (
              <p className="text-xs font-mono text-[#64748B] py-8 text-center">Loading paginated events...</p>
            ) : eventsData.items.length === 0 ? (
              <p className="text-xs font-mono text-[#64748B] py-8 text-center">No matching events found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] text-[#64748B] text-[10px] uppercase">
                      <th className="py-2 pr-3">Time</th>
                      <th className="py-2 pr-3">Event</th>
                      <th className="py-2 pr-3">Path / Entity</th>
                      <th className="py-2 pr-3">Source</th>
                      <th className="py-2">Device / Browser</th>
                    </tr>
                  </thead>
                  <tbody>
                    {eventsData.items.map((ev) => (
                      <tr key={ev.id} className="border-b border-[#F1F5F9]">
                        <td className="py-2 pr-3 text-[#64748B] whitespace-nowrap">
                          {new Date(ev.created_at).toLocaleString()}
                        </td>
                        <td className="py-2 pr-3">
                          <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold">
                            {ev.event_type}
                          </span>
                        </td>
                        <td className="py-2 pr-3 font-semibold text-[#0F172A]">
                          {ev.entity_title || ev.path}
                        </td>
                        <td className="py-2 pr-3 capitalize">{ev.traffic_source}</td>
                        <td className="py-2 text-[#64748B]">
                          {ev.device_type} • {ev.browser}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 text-xs font-mono text-[#64748B]">
              <span>
                Page {eventsData.page} of {eventsData.totalPages} ({eventsData.total} events)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={eventsPage <= 1}
                  onClick={() => setEventsPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  disabled={eventsPage >= eventsData.totalPages}
                  onClick={() => setEventsPage((p) => p + 1)}
                  className="p-1.5 rounded-lg border border-[#E2E8F0] disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: LIVE ACTIVITY */}
      {activeTab === 'live' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Live Activity Snapshot (Last 15 Minutes)</h3>
                <p className="text-[11px] font-mono text-[#64748B]">
                  {liveData?.lastUpdated ? `Snapshot at ${new Date(liveData.lastUpdated).toLocaleTimeString()}` : 'Fetching live snapshot...'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={fetchLive}
              disabled={liveLoading}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={13} className={liveLoading ? 'animate-spin' : ''} />
              Refresh Live Feed
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
              <div className="text-[10px] font-mono uppercase text-[#64748B]">Active Visitors (15m)</div>
              <div className="text-2xl font-extrabold text-emerald-600 mt-1">{liveData?.activeVisitors15m ?? 0}</div>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
              <div className="text-[10px] font-mono uppercase text-[#64748B]">Active Sessions (15m)</div>
              <div className="text-2xl font-extrabold text-indigo-600 mt-1">{liveData?.activeSessions15m ?? 0}</div>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4">
              <div className="text-[10px] font-mono uppercase text-[#64748B]">Events Captured (15m)</div>
              <div className="text-2xl font-extrabold text-[#0F172A] mt-1">{liveData?.eventsLast15m ?? 0}</div>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-2">
            <h4 className="text-xs font-mono font-bold uppercase text-[#64748B]">Latest Visitor Events</h4>
            {(liveData?.recentEvents || []).length === 0 ? (
              <p className="text-xs font-mono text-[#64748B] py-6 text-center">No recent events recorded yet.</p>
            ) : (
              (liveData?.recentEvents || []).map((ev) => (
                <div key={ev.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-bold">{ev.event_type}</span>
                    <span className="truncate font-semibold text-[#0F172A]">{ev.entity_title || ev.path}</span>
                  </div>
                  <span className="text-[#64748B] shrink-0">
                    {ev.device_type} • {new Date(ev.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB: PROJECTS & DOCS */}
      {activeTab === 'projects' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">Project Engagement</h3>
            {projects.length === 0 ? (
              <p className="text-xs font-mono text-[#64748B]">No project click telemetry recorded yet.</p>
            ) : (
              projects.map((p) => (
                <div key={p.projectId} className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-mono">
                  <span className="font-bold text-[#0F172A]">{p.title}</span>
                  <span className="text-indigo-700 font-bold">
                    {p.detailViews} clicks • {p.impressions} views
                  </span>
                </div>
              ))
            )}
          </div>
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">Documents &amp; Resume Engagement</h3>
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="text-[#64748B]">Resume Downloads</div>
                <div className="text-lg font-extrabold text-indigo-700">{documents?.resumeDownloads ?? 0}</div>
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="text-[#64748B]">Certificate Previews</div>
                <div className="text-lg font-extrabold text-purple-700">{documents?.certificatePreviews ?? 0}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PERFORMANCE */}
      {activeTab === 'performance' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#0F172A]">Core Web Vitals &amp; API Latency</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {Object.entries(performance?.webVitals || {}).map(([metric, stats]) => (
              <div key={metric} className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] font-mono">
                <div className="text-[11px] font-bold text-[#64748B]">{metric}</div>
                <div className="text-xl font-extrabold text-[#0F172A] mt-1">{stats.avgValue}</div>
                <div className="text-[10px] text-emerald-700 uppercase">{stats.rating}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ERRORS */}
      {activeTab === 'errors' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#0F172A]">Diagnostic Error Logs ({errors.length})</h3>
          {errors.length === 0 ? (
            <p className="text-xs font-mono text-[#64748B] py-6 text-center">Zero unresolved runtime errors recorded.</p>
          ) : (
            errors.map((err) => (
              <div key={err.id} className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs font-mono">
                <div className="min-w-0 pr-3">
                  <div className="font-bold text-rose-700 truncate">{err.message}</div>
                  <div className="text-[#64748B]">
                    {err.route} • {err.severity} • x{err.frequency} ({err.status})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setResolvingError(err);
                    setResolutionStatus(err.status);
                    setResolutionNotes(err.resolution_notes || '');
                  }}
                  className="px-3 py-1 rounded-lg bg-white border border-[#CBD5E1] text-xs font-semibold shrink-0"
                >
                  Manage
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: SETTINGS */}
      {activeTab === 'settings' && settings && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const updated = await analyticsService.updateSettings(settings);
            setSettings(updated);
            setSuccessNotice('Privacy & retention settings saved to Neon PG.');
            setTimeout(() => setSuccessNotice(null), 3000);
          }}
          className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4 max-w-2xl"
        >
          <h3 className="text-sm font-bold text-[#0F172A]">Analytics &amp; Privacy Configuration</h3>
          <label className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold">
            <span>Enable Public Visitor Analytics Collection</span>
            <input
              type="checkbox"
              checked={settings.is_enabled}
              onChange={(e) => setSettings({ ...settings, is_enabled: e.target.checked })}
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold">
            <span>Exclude Admin Session Traffic Automatically</span>
            <input
              type="checkbox"
              checked={settings.exclude_admin_traffic}
              onChange={(e) => setSettings({ ...settings, exclude_admin_traffic: e.target.checked })}
            />
          </label>
          <label className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-semibold">
            <span>Anonymize IPs / Strip Sensitive Headers</span>
            <input
              type="checkbox"
              checked={settings.anonymize_ip}
              onChange={(e) => setSettings({ ...settings, anonymize_ip: e.target.checked })}
            />
          </label>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
            >
              Save Analytics Settings
            </button>
          </div>
          {alerts.length > 0 && (
            <div className="text-[11px] font-mono text-[#64748B]">Active Alerts: {alerts.length}</div>
          )}
        </form>
      )}

      {/* Resolve Error Modal */}
      {resolvingError && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#0F172A]">Update Error Resolution</h3>
            <select
              value={resolutionStatus}
              onChange={(e) => setResolutionStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
            >
              <option value="unresolved">Unresolved</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
              <option value="ignored">Ignored</option>
            </select>
            <textarea
              rows={3}
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              placeholder="Resolution notes..."
              className="w-full px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResolvingError(null)}
                className="px-3 py-1.5 rounded-lg bg-[#F1F5F9] text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await analyticsService.updateErrorStatus(resolvingError.id, resolutionStatus as any, resolutionNotes);
                  setResolvingError(null);
                  const errRes = await analyticsService.getErrorsReport();
                  setErrors(errRes.errors);
                }}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAnalyticsPage;

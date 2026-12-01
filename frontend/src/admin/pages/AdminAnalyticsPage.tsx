import React, { useState, useEffect, useCallback } from 'react';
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
  CheckCircle2,
  RefreshCw,
  FileText,
  ExternalLink,
  Search,
  Filter,
  Check,
  X,
  Lock,
  Layers,
  BarChart3,
  Cpu,
  AlertCircle
} from 'lucide-react';
import { analyticsService } from '../../services/analyticsService';
import type {
  AnalyticsOverviewData,
  ProjectInsight,
  DocumentAnalyticsData,
  PerformanceReportData,
  SystemErrorItem,
  MonitoringAlertItem,
  AnalyticsSettingsData,
} from '../../services/analyticsService';

type ActiveTab = 'overview' | 'projects' | 'performance' | 'errors' | 'settings';

export const AdminAnalyticsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [timeRange, setTimeRange] = useState<string>('7d');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Data states
  const [overview, setOverview] = useState<AnalyticsOverviewData | null>(null);
  const [projects, setProjects] = useState<ProjectInsight[]>([]);
  const [documents, setDocuments] = useState<DocumentAnalyticsData | null>(null);
  const [performance, setPerformance] = useState<PerformanceReportData | null>(null);
  const [errors, setErrors] = useState<SystemErrorItem[]>([]);
  const [unresolvedErrorCount, setUnresolvedErrorCount] = useState<number>(0);
  const [alerts, setAlerts] = useState<MonitoringAlertItem[]>([]);
  const [settings, setSettings] = useState<AnalyticsSettingsData | null>(null);

  // Error filters
  const [errorStatusFilter, setErrorStatusFilter] = useState<string>('all');
  const [errorSeverityFilter, setErrorSeverityFilter] = useState<string>('all');
  const [errorSearch, setErrorSearch] = useState<string>('');

  // Selected error for resolution modal
  const [resolvingError, setResolvingError] = useState<SystemErrorItem | null>(null);
  const [resolutionStatus, setResolutionStatus] = useState<string>('resolved');
  const [resolutionNotes, setResolutionNotes] = useState<string>('');
  const [isResolving, setIsResolving] = useState<boolean>(false);

  // Settings form saving
  const [isSavingSettings, setIsSavingSettings] = useState<boolean>(false);

  const fetchOverviewData = useCallback(async () => {
    try {
      const data = await analyticsService.getOverview(timeRange);
      setOverview(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to fetch overview analytics');
    }
  }, [timeRange]);

  const fetchTabSpecificData = useCallback(async (tab: ActiveTab) => {
    try {
      if (tab === 'projects') {
        const [projData, docData] = await Promise.all([
          analyticsService.getProjectInsights(),
          analyticsService.getDocumentInsights(),
        ]);
        setProjects(projData);
        setDocuments(docData);
      } else if (tab === 'performance') {
        const perfData = await analyticsService.getPerformanceReport();
        setPerformance(perfData);
      } else if (tab === 'errors') {
        const errReport = await analyticsService.getErrorsReport({
          status: errorStatusFilter === 'all' ? undefined : errorStatusFilter,
          severity: errorSeverityFilter === 'all' ? undefined : errorSeverityFilter,
          search: errorSearch.trim() || undefined,
        });
        setErrors(errReport.errors);
        setUnresolvedErrorCount(errReport.unresolvedCount);
      } else if (tab === 'settings') {
        const [settingsData, alertsData] = await Promise.all([
          analyticsService.getSettings(),
          analyticsService.getAlerts(),
        ]);
        setSettings(settingsData);
        setAlerts(alertsData);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to fetch tab data');
    }
  }, [errorStatusFilter, errorSeverityFilter, errorSearch]);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await fetchOverviewData();
      await fetchTabSpecificData(activeTab);
      const alertsData = await analyticsService.getAlerts();
      setAlerts(alertsData.filter((a) => a.status === 'active'));
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, fetchOverviewData, fetchTabSpecificData]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Handle Export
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
      setTimeout(() => setSuccessNotice(null), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Export failed');
    }
  };

  // Handle Error Resolution
  const handleSaveResolution = async () => {
    if (!resolvingError) return;
    setIsResolving(true);
    try {
      await analyticsService.updateErrorStatus(
        resolvingError.id,
        resolutionStatus as any,
        resolutionNotes
      );
      setSuccessNotice(`Error status updated to ${resolutionStatus}`);
      setTimeout(() => setSuccessNotice(null), 3000);
      setResolvingError(null);
      fetchTabSpecificData('errors');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update error status');
    } finally {
      setIsResolving(false);
    }
  };

  // Handle Alert status
  const handleAlertStatus = async (alertId: string, status: 'acknowledged' | 'resolved') => {
    try {
      await analyticsService.updateAlertStatus(alertId, status);
      setAlerts((prev) => prev.filter((a) => a.id !== alertId));
      setSuccessNotice(`Alert marked as ${status}`);
      setTimeout(() => setSuccessNotice(null), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update alert');
    }
  };

  // Handle Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setIsSavingSettings(true);
    try {
      const updated = await analyticsService.updateSettings(settings);
      setSettings(updated);
      setSuccessNotice('Analytics and privacy configuration saved successfully');
      setTimeout(() => setSuccessNotice(null), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update analytics settings');
    } finally {
      setIsSavingSettings(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-600 font-mono text-xs uppercase tracking-wider mb-1">
            <Activity size={14} />
            <span>Telemetry & Performance Intelligence</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] flex items-center gap-3">
            <span>Website Analytics & Monitoring</span>
          </h1>
          <p className="text-xs font-mono text-[#64748B] mt-1">
            Real visitor interactions, Core Web Vitals, API latency, and privacy-first error diagnostics
          </p>
        </div>

        {/* Global Action Toolbar */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Time Range Selector */}
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A] focus:outline-none focus:border-emerald-500"
          >
            <option value="today">Today (Hourly)</option>
            <option value="yesterday">Yesterday</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>

          {/* Export Buttons */}
          <button
            onClick={() => handleExport('csv')}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-mono text-[#334155] flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export CSV Report"
          >
            <Download size={13} className="text-emerald-600" />
            <span>CSV</span>
          </button>
          <button
            onClick={() => handleExport('json')}
            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-mono text-[#334155] flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export JSON Payload"
          >
            <Download size={13} className="text-emerald-600" />
            <span>JSON</span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={loadAll}
            disabled={isLoading}
            className="p-1.5 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#334155] transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin text-emerald-600' : ''} />
          </button>
        </div>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-500/40 flex items-center justify-between text-xs font-mono text-rose-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={15} className="text-rose-600" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-[#64748B] hover:text-[#334155]">
            <X size={14} />
          </button>
        </div>
      )}

      {successNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-500/40 flex items-center justify-between text-xs font-mono text-emerald-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-600" />
            <span>{successNotice}</span>
          </div>
          <button onClick={() => setSuccessNotice(null)} className="text-[#64748B] hover:text-[#334155]">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Active Alerts Banner */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-4 text-xs font-mono ${
                alert.severity === 'critical'
                  ? 'bg-rose-50 border-rose-500/50 text-rose-200'
                  : 'bg-amber-50 border-amber-500/50 text-amber-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <AlertTriangle size={16} className={alert.severity === 'critical' ? 'text-rose-600' : 'text-amber-600'} />
                <div>
                  <span className="font-bold uppercase tracking-wider">{alert.title}</span>
                  <p className="text-[11px] opacity-80 mt-0.5">{alert.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleAlertStatus(alert.id, 'acknowledged')}
                  className="px-2.5 py-1 rounded-lg bg-black/40 hover:bg-slate-900/45 border border-white/10 text-[11px] font-mono transition-colors"
                >
                  Acknowledge
                </button>
                <button
                  onClick={() => handleAlertStatus(alert.id, 'resolved')}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-700 text-[11px] font-mono transition-colors"
                >
                  Resolve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-[#E2E8F0] overflow-x-auto pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30'
              : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <BarChart3 size={14} />
          <span>Overview & Traffic</span>
        </button>

        <button
          onClick={() => setActiveTab('projects')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
            activeTab === 'projects'
              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30'
              : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <Layers size={14} />
          <span>Projects & Documents</span>
        </button>

        <button
          onClick={() => setActiveTab('performance')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
            activeTab === 'performance'
              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30'
              : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <Zap size={14} />
          <span>Web Vitals & Latency</span>
        </button>

        <button
          onClick={() => setActiveTab('errors')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
            activeTab === 'errors'
              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30'
              : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <Cpu size={14} />
          <span>Errors & Diagnostics</span>
          {unresolvedErrorCount > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-600 text-[10px] font-bold">
              {unresolvedErrorCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30'
              : 'text-[#64748B] hover:text-[#0F172A] hover:bg-white'
          }`}
        >
          <Lock size={14} />
          <span>Privacy & Thresholds</span>
        </button>
      </div>

      {/* TAB 1: OVERVIEW & TRAFFIC */}
      {activeTab === 'overview' && overview && (
        <div className="space-y-6">
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center justify-between text-[#64748B]">
                <span className="text-[11px] font-mono uppercase tracking-wider">Unique Visitors</span>
                <Users size={16} className="text-emerald-600" />
              </div>
              <div className="text-2xl font-bold font-mono text-[#0F172A]">
                {overview.summary.uniqueVisitors.toLocaleString()}
              </div>
              <p className="text-[10px] font-mono text-[#64748B]">
                {overview.summary.totalSessions} active sessions
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center justify-between text-[#64748B]">
                <span className="text-[11px] font-mono uppercase tracking-wider">Page Views</span>
                <Eye size={16} className="text-teal-400" />
              </div>
              <div className="text-2xl font-bold font-mono text-[#0F172A]">
                {overview.summary.pageViews.toLocaleString()}
              </div>
              <p className="text-[10px] font-mono text-[#64748B]">
                {overview.summary.totalEvents} total captured events
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center justify-between text-[#64748B]">
                <span className="text-[11px] font-mono uppercase tracking-wider">Avg Session Time</span>
                <Clock size={16} className="text-blue-600" />
              </div>
              <div className="text-2xl font-bold font-mono text-[#0F172A]">
                {overview.summary.avgEngagementSeconds > 60
                  ? `${Math.floor(overview.summary.avgEngagementSeconds / 60)}m ${overview.summary.avgEngagementSeconds % 60}s`
                  : `${overview.summary.avgEngagementSeconds}s`}
              </div>
              <p className="text-[10px] font-mono text-[#64748B]">
                Continuous engagement duration
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
              <div className="flex items-center justify-between text-[#64748B]">
                <span className="text-[11px] font-mono uppercase tracking-wider">Interactions</span>
                <ExternalLink size={16} className="text-violet-600" />
              </div>
              <div className="text-2xl font-bold font-mono text-[#0F172A]">
                {(
                  overview.summary.projectClicks +
                  overview.summary.resumeDownloads +
                  overview.summary.contactInteractions
                ).toLocaleString()}
              </div>
              <p className="text-[10px] font-mono text-[#64748B]">
                {overview.summary.resumeDownloads} resumes • {overview.summary.contactInteractions} contacts
              </p>
            </div>
          </div>

          {/* Interactive Chart: Visitors & Page Views Over Time */}
          <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-mono text-[#0F172A] flex items-center gap-2">
                  <Activity size={16} className="text-emerald-600" />
                  <span>Traffic Trends ({timeRange.toUpperCase()})</span>
                </h3>
                <p className="text-[11px] font-mono text-[#64748B] mt-0.5">
                  Page views and unique visitor volume over the selected timeframe
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="text-[#64748B]">Page Views</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
                  <span className="text-[#64748B]">Visitors</span>
                </div>
              </div>
            </div>

            {/* SVG Visual Chart */}
            <div className="h-44 w-full relative pt-4">
              {overview.timeSeries.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs font-mono text-[#94A3B8]">
                  No traffic activity recorded in this date range.
                </div>
              ) : (
                <div className="h-full flex items-end gap-2 px-2 border-b border-[#E2E8F0]">
                  {overview.timeSeries.map((point, idx) => {
                    const maxVal = Math.max(
                      1,
                      ...overview.timeSeries.map((p) => Math.max(p.pageViews, p.visitors))
                    );
                    const viewHeight = Math.max(8, (point.pageViews / maxVal) * 120);
                    const visitorHeight = Math.max(6, (point.visitors / maxVal) * 120);

                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                        {/* Tooltip */}
                        <div className="absolute -top-10 hidden group-hover:flex flex-col items-center bg-white border border-[#CBD5E1] p-1.5 rounded-lg shadow-xl text-[10px] font-mono z-20 pointer-events-none whitespace-nowrap">
                          <span className="text-[#0F172A] font-bold">{point.date}</span>
                          <span className="text-emerald-600">{point.pageViews} views • {point.visitors} visitors</span>
                        </div>

                        {/* Dual Bars */}
                        <div className="w-full flex items-end justify-center gap-1">
                          <div
                            style={{ height: `${viewHeight}px` }}
                            className="w-1/2 max-w-[12px] bg-emerald-500 rounded-t-sm transition-all group-hover:bg-emerald-400"
                          />
                          <div
                            style={{ height: `${visitorHeight}px` }}
                            className="w-1/2 max-w-[12px] bg-teal-500/70 rounded-t-sm transition-all group-hover:bg-teal-400"
                          />
                        </div>
                        <span className="text-[9px] font-mono text-[#64748B] truncate max-w-full">
                          {point.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Breakdown Grids: Traffic Sources, Devices, Top Pages */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Traffic Sources */}
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <h4 className="text-xs font-bold font-mono text-[#0F172A] flex items-center gap-2">
                <Globe size={14} className="text-emerald-600" />
                <span>Traffic Sources</span>
              </h4>
              <div className="space-y-2.5">
                {Object.entries(overview.trafficSources).map(([source, count]) => {
                  const total = Object.values(overview.trafficSources).reduce((a, b) => a + b, 0) || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={source} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="capitalize text-[#334155]">{source}</span>
                        <span className="text-[#64748B]">{count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                        <div style={{ width: `${pct}%` }} className="h-full bg-emerald-500" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Device Distribution */}
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <h4 className="text-xs font-bold font-mono text-[#0F172A] flex items-center gap-2">
                <Monitor size={14} className="text-blue-600" />
                <span>Device Categories</span>
              </h4>
              <div className="space-y-2.5">
                {Object.entries(overview.deviceDistribution).map(([device, count]) => {
                  const total = Object.values(overview.deviceDistribution).reduce((a, b) => a + b, 0) || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={device} className="space-y-1">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="capitalize text-[#334155] flex items-center gap-1.5">
                          {device === 'desktop' && <Monitor size={12} />}
                          {device === 'mobile' && <Smartphone size={12} />}
                          {device === 'tablet' && <Tablet size={12} />}
                          <span>{device}</span>
                        </span>
                        <span className="text-[#64748B]">{count} ({pct}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                        <div style={{ width: `${pct}%` }} className="h-full bg-blue-500" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top Visited Pages */}
            <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
              <h4 className="text-xs font-bold font-mono text-[#0F172A] flex items-center gap-2">
                <FileText size={14} className="text-teal-400" />
                <span>Top Visited Routes</span>
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {overview.topPages.length === 0 ? (
                  <p className="text-xs font-mono text-[#94A3B8]">No page views recorded.</p>
                ) : (
                  overview.topPages.map((p, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs font-mono py-1 border-b border-[#E2E8F0]">
                      <span className="text-[#334155] truncate max-w-[140px]">{p.path}</span>
                      <span className="text-emerald-600 font-bold">{p.views} views</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Recent Real-Time Activity Log */}
          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <h4 className="text-xs font-bold font-mono text-[#0F172A] flex items-center gap-2">
              <Clock size={14} className="text-emerald-600" />
              <span>Recent Visitor Activity Stream</span>
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="pb-2">Timestamp</th>
                    <th className="pb-2">Event</th>
                    <th className="pb-2">Path / Target</th>
                    <th className="pb-2">Source</th>
                    <th className="pb-2">Device & OS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {overview.recentActivity.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-4 text-center text-[#94A3B8]">
                        No activity stream events available yet.
                      </td>
                    </tr>
                  ) : (
                    overview.recentActivity.map((act) => (
                      <tr key={act.id} className="hover:bg-white">
                        <td className="py-2.5 text-[#64748B]">{new Date(act.created_at).toLocaleTimeString()}</td>
                        <td className="py-2.5">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] border border-emerald-500/20">
                            {act.event_type}
                          </span>
                        </td>
                        <td className="py-2.5 text-[#334155]">{act.entity_title || act.path}</td>
                        <td className="py-2.5 text-[#64748B] capitalize">{act.traffic_source}</td>
                        <td className="py-2.5 text-[#64748B]">
                          {act.device_type} • {act.browser} ({act.os})
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROJECTS & DOCUMENTS */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          {/* Projects Table */}
          <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
            <h3 className="text-sm font-bold font-mono text-[#0F172A] flex items-center gap-2">
              <Layers size={16} className="text-emerald-600" />
              <span>Project Engagement Insights</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="pb-2.5">Project Title</th>
                    <th className="pb-2.5">Impressions</th>
                    <th className="pb-2.5">Detail Clicks</th>
                    <th className="pb-2.5">Live Demo</th>
                    <th className="pb-2.5">GitHub Clicks</th>
                    <th className="pb-2.5">Engagement Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {projects.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-[#94A3B8]">
                        No project interaction data recorded yet.
                      </td>
                    </tr>
                  ) : (
                    projects.map((proj) => {
                      const totalActions = proj.detailViews + proj.liveDemoClicks + proj.githubClicks;
                      const rate = proj.impressions > 0 ? Math.round((totalActions / proj.impressions) * 100) : 0;
                      return (
                        <tr key={proj.projectId} className="hover:bg-white">
                          <td className="py-3 font-semibold text-[#0F172A]">{proj.title}</td>
                          <td className="py-3 text-[#64748B]">{proj.impressions}</td>
                          <td className="py-3 text-emerald-600">{proj.detailViews}</td>
                          <td className="py-3 text-blue-600">{proj.liveDemoClicks}</td>
                          <td className="py-3 text-violet-600">{proj.githubClicks}</td>
                          <td className="py-3 font-bold text-[#0F172A]">{rate}%</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Document & Resume Downloads */}
          {documents && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <span className="text-[11px] font-mono text-[#64748B] uppercase">Resume Downloads</span>
                <div className="text-2xl font-bold font-mono text-emerald-600">{documents.resumeDownloads}</div>
                <p className="text-[10px] font-mono text-[#64748B]">Direct PDF curriculum downloads</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <span className="text-[11px] font-mono text-[#64748B] uppercase">Resume Previews</span>
                <div className="text-2xl font-bold font-mono text-teal-400">{documents.resumePreviews}</div>
                <p className="text-[10px] font-mono text-[#64748B]">In-browser modal document views</p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                <span className="text-[11px] font-mono text-[#64748B] uppercase">Certificate Views</span>
                <div className="text-2xl font-bold font-mono text-blue-600">{documents.certificatePreviews}</div>
                <p className="text-[10px] font-mono text-[#64748B]">Credential verifications inspected</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: WEB VITALS & LATENCY */}
      {activeTab === 'performance' && performance && (
        <div className="space-y-6">
          {/* Core Web Vitals Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {Object.entries(performance.webVitals).map(([name, data]) => {
              const ratingColor =
                data.rating === 'good'
                  ? 'text-emerald-600 border-emerald-500/30 bg-emerald-500/10'
                  : data.rating === 'needs-improvement'
                  ? 'text-amber-600 border-amber-500/30 bg-amber-500/10'
                  : 'text-rose-600 border-rose-500/30 bg-rose-500/10';

              return (
                <div key={name} className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#0F172A]">{name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${ratingColor} uppercase`}>
                      {data.rating}
                    </span>
                  </div>
                  <div className="text-xl font-bold font-mono text-[#0F172A]">
                    {name === 'CLS' ? data.avgValue : `${data.avgValue}ms`}
                  </div>
                  <p className="text-[10px] font-mono text-[#64748B]">
                    {data.count} browser measurements
                  </p>
                </div>
              );
            })}
          </div>

          {/* Backend API Latency & Slow Endpoints */}
          <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-mono text-[#0F172A] flex items-center gap-2">
                  <Zap size={16} className="text-amber-600" />
                  <span>Backend API Latency Telemetry</span>
                </h3>
                <p className="text-[11px] font-mono text-[#64748B] mt-0.5">
                  Real-time server execution metrics collected across all endpoints
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="text-[#64748B]">
                  Avg Latency: <strong className="text-emerald-600">{performance.apiLatency.avgMs}ms</strong>
                </span>
                <span className="text-[#64748B]">
                  p95 Latency: <strong className="text-amber-600">{performance.apiLatency.p95Ms}ms</strong>
                </span>
              </div>
            </div>

            {/* Slow Endpoints Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="pb-2.5">API Endpoint</th>
                    <th className="pb-2.5">Average Response Time</th>
                    <th className="pb-2.5">Total Invocations</th>
                    <th className="pb-2.5">Health Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {performance.slowEndpoints.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-[#94A3B8]">
                        All endpoints operating within optimal latency boundaries.
                      </td>
                    </tr>
                  ) : (
                    performance.slowEndpoints.map((ep, idx) => (
                      <tr key={idx} className="hover:bg-white">
                        <td className="py-2.5 text-[#334155] font-semibold">{ep.route}</td>
                        <td className="py-2.5">
                          <span
                            className={
                              ep.avgLatencyMs > 2000
                                ? 'text-rose-600'
                                : ep.avgLatencyMs > 800
                                ? 'text-amber-600'
                                : 'text-emerald-600'
                            }
                          >
                            {ep.avgLatencyMs}ms
                          </span>
                        </td>
                        <td className="py-2.5 text-[#64748B]">{ep.count}</td>
                        <td className="py-2.5">
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                            <span className={`w-2 h-2 rounded-full ${ep.avgLatencyMs > 2000 ? 'bg-rose-500' : 'bg-emerald-500'}`} />
                            {ep.avgLatencyMs > 2000 ? 'Throttled / Cold' : 'Optimal'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ERRORS & DIAGNOSTICS */}
      {activeTab === 'errors' && (
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <Search size={14} className="text-[#64748B]" />
              <input
                type="text"
                placeholder="Search error message or route..."
                value={errorSearch}
                onChange={(e) => setErrorSearch(e.target.value)}
                className="w-full bg-transparent text-xs font-mono text-[#0F172A] placeholder-[#94A3B8] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter size={14} className="text-[#64748B]" />
              <select
                value={errorStatusFilter}
                onChange={(e) => setErrorStatusFilter(e.target.value)}
                className="px-2.5 py-1 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono text-[#334155] focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="unresolved">Unresolved</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
                <option value="ignored">Ignored</option>
              </select>

              <select
                value={errorSeverityFilter}
                onChange={(e) => setErrorSeverityFilter(e.target.value)}
                className="px-2.5 py-1 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono text-[#334155] focus:outline-none"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="error">Error</option>
                <option value="warning">Warning</option>
              </select>
            </div>
          </div>

          {/* System Errors Table */}
          <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4">
            <h3 className="text-sm font-bold font-mono text-[#0F172A] flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Cpu size={16} className="text-rose-600" />
                <span>Captured Technical Errors</span>
              </span>
              <span className="text-xs font-mono text-[#64748B]">
                {unresolvedErrorCount} unresolved issues
              </span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="pb-2.5">Error Type</th>
                    <th className="pb-2.5">Message</th>
                    <th className="pb-2.5">Route</th>
                    <th className="pb-2.5">Severity</th>
                    <th className="pb-2.5">Frequency</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {errors.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-6 text-center text-[#94A3B8]">
                        No errors recorded matching the filter criteria.
                      </td>
                    </tr>
                  ) : (
                    errors.map((err) => (
                      <tr key={err.id} className="hover:bg-white">
                        <td className="py-3">
                          <span className="px-2 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[10px] text-[#334155]">
                            {err.error_type}
                          </span>
                        </td>
                        <td className="py-3 text-[#0F172A] max-w-xs truncate" title={err.message}>
                          {err.message}
                        </td>
                        <td className="py-3 text-[#64748B]">{err.route}</td>
                        <td className="py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              err.severity === 'critical'
                                ? 'bg-rose-500/20 text-rose-600 border border-rose-500/30'
                                : err.severity === 'error'
                                ? 'bg-amber-500/20 text-amber-600 border border-amber-500/30'
                                : 'bg-blue-500/20 text-blue-600 border border-blue-500/30'
                            }`}
                          >
                            {err.severity}
                          </span>
                        </td>
                        <td className="py-3 text-[#334155] font-bold">{err.frequency}x</td>
                        <td className="py-3 capitalize text-[#64748B]">{err.status}</td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => {
                              setResolvingError(err);
                              setResolutionStatus(err.status === 'unresolved' ? 'resolved' : err.status);
                              setResolutionNotes(err.resolution_notes || '');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] hover:text-[#0F172A] text-[11px] transition-colors cursor-pointer"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PRIVACY & THRESHOLDS */}
      {activeTab === 'settings' && settings && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-6">
            <h3 className="text-sm font-bold font-mono text-[#0F172A] flex items-center gap-2">
              <Lock size={16} className="text-emerald-600" />
              <span>Privacy Controls & Data Governance</span>
            </h3>

            <div className="space-y-4">
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-[#E2E8F0] cursor-pointer">
                <div>
                  <span className="text-xs font-mono font-bold text-[#0F172A]">Enable Public Analytics</span>
                  <p className="text-[11px] font-mono text-[#64748B] mt-0.5">
                    Permit ingestion of client events, page visits, and Web Vitals
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.is_enabled}
                  onChange={(e) => setSettings({ ...settings, is_enabled: e.target.checked })}
                  className="w-4 h-4 text-emerald-500 rounded bg-[#F8FAFC] border-[#CBD5E1] focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-[#E2E8F0] cursor-pointer">
                <div>
                  <span className="text-xs font-mono font-bold text-[#0F172A]">Anonymize Client IPs</span>
                  <p className="text-[11px] font-mono text-[#64748B] mt-0.5">
                    Never store raw IP addresses in permanent analytics databases
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.anonymize_ip}
                  onChange={(e) => setSettings({ ...settings, anonymize_ip: e.target.checked })}
                  className="w-4 h-4 text-emerald-500 rounded bg-[#F8FAFC] border-[#CBD5E1] focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-[#E2E8F0] cursor-pointer">
                <div>
                  <span className="text-xs font-mono font-bold text-[#0F172A]">Exclude Internal Admin Traffic</span>
                  <p className="text-[11px] font-mono text-[#64748B] mt-0.5">
                    Automatically filter out page hits from authenticated administrators
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.exclude_admin_traffic}
                  onChange={(e) =>
                    setSettings({ ...settings, exclude_admin_traffic: e.target.checked })
                  }
                  className="w-4 h-4 text-emerald-500 rounded bg-[#F8FAFC] border-[#CBD5E1] focus:ring-0"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-[#E2E8F0]">
              <h4 className="text-xs font-bold font-mono text-[#0F172A] mb-3">Monitoring & Alert Thresholds</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-[#64748B]">Slow API Response Threshold (ms)</label>
                  <input
                    type="number"
                    value={settings.alert_slow_api_threshold_ms}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        alert_slow_api_threshold_ms: parseInt(e.target.value, 10) || 3000,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-[#64748B]">High Error Frequency Threshold (occurrences)</label>
                  <input
                    type="number"
                    value={settings.alert_high_error_frequency_threshold}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        alert_high_error_frequency_threshold: parseInt(e.target.value, 10) || 25,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-[#64748B]">Data Retention Window (days)</label>
                  <input
                    type="number"
                    value={settings.retention_days}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        retention_days: parseInt(e.target.value, 10) || 90,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-xs font-mono text-[#0F172A]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={isSavingSettings}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold font-mono transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
              >
                {isSavingSettings ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check size={14} />
                    <span>Save Analytics Configuration</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Error Resolution Modal */}
      {resolvingError && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-sm font-bold font-mono text-[#0F172A] flex items-center gap-2">
                <AlertCircle size={16} className="text-amber-600" />
                <span>Error Resolution Diagnostic</span>
              </h3>
              <button
                onClick={() => setResolvingError(null)}
                className="text-[#64748B] hover:text-[#334155]"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono">
              <div>
                <span className="text-[#64748B]">Route & Type:</span>
                <p className="text-[#0F172A] mt-0.5">{resolvingError.route} ({resolvingError.error_type})</p>
              </div>

              <div>
                <span className="text-[#64748B]">Message:</span>
                <p className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] text-rose-700 break-words mt-1">
                  {resolvingError.message}
                </p>
              </div>

              {resolvingError.stack_trace && (
                <div>
                  <span className="text-[#64748B]">Sanitized Stack Trace:</span>
                  <pre className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] text-[11px] text-[#64748B] max-h-32 overflow-y-auto mt-1">
                    {resolvingError.stack_trace}
                  </pre>
                </div>
              )}

              <div className="space-y-1.5 pt-2">
                <label className="text-[#64748B]">Update Status:</label>
                <select
                  value={resolutionStatus}
                  onChange={(e) => setResolutionStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A]"
                >
                  <option value="unresolved">Unresolved</option>
                  <option value="investigating">Investigating</option>
                  <option value="resolved">Resolved</option>
                  <option value="ignored">Ignored</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[#64748B]">Resolution Notes:</label>
                <textarea
                  rows={2}
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Describe cause or fix applied..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] placeholder-[#94A3B8] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setResolvingError(null)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-[#F1F5F9] text-xs font-mono text-[#334155] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isResolving}
                onClick={handleSaveResolution}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold transition-all disabled:opacity-50"
              >
                {isResolving ? 'Saving...' : 'Save Resolution'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAnalyticsPage;

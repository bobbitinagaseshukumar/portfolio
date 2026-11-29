import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Layers,
  Wrench,
  Download,
  RefreshCw,
  Search,
  Check,
  X,
  Sliders,
  Activity,
} from 'lucide-react';
import {
  qualityService,
  type QualityInspectionRecord,
  type QualityIssueRecord,
  type QualitySettingsRecord,
} from '../../services/qualityService';
import QualityResponsiveTester from '../components/QualityResponsiveTester';
import QualityIssueModal from '../components/QualityIssueModal';

type ActiveTab = 'issues' | 'responsive' | 'history' | 'settings';

export const AdminQualityPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('issues');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Data states
  const [inspection, setInspection] = useState<QualityInspectionRecord | null>(null);
  const [issues, setIssues] = useState<QualityIssueRecord[]>([]);
  const [history, setHistory] = useState<QualityInspectionRecord[]>([]);
  const [settings, setSettings] = useState<QualitySettingsRecord | null>(null);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('unresolved');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected issue for modal
  const [selectedIssue, setSelectedIssue] = useState<QualityIssueRecord | null>(null);

  // Settings saving state
  const [isSavingSettings, setIsSavingSettings] = useState<boolean>(false);

  const loadLatest = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [latestRes, historyRes, settingsRes] = await Promise.all([
        qualityService.getLatest(),
        qualityService.getHistory(10),
        qualityService.getSettings(),
      ]);
      setInspection(latestRes.inspection);
      setIssues(latestRes.issues);
      setHistory(historyRes);
      setSettings(settingsRes);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to retrieve quality inspection');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLatest();
  }, [loadLatest]);

  const handleRunScan = async () => {
    setIsScanning(true);
    setErrorMessage(null);
    try {
      const result = await qualityService.runScan();
      setInspection(result.inspection);
      setIssues(result.issues);
      setSuccessNotice(
        `Full-site inspection completed! Overall Score: ${result.inspection.overall_score}/100`
      );
      setTimeout(() => setSuccessNotice(null), 4000);
      const updatedHistory = await qualityService.getHistory(10);
      setHistory(updatedHistory);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to complete quality inspection');
    } finally {
      setIsScanning(false);
    }
  };

  const handleExport = async (format: 'json' | 'csv') => {
    try {
      const blob = await qualityService.exportReport(format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `portfolio-quality-audit-${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      setSuccessNotice(`Audit report downloaded as ${format.toUpperCase()}`);
      setTimeout(() => setSuccessNotice(null), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Export failed');
    }
  };

  const handleResolveIssue = async (id: string, status: string, notes: string) => {
    try {
      const updated = await qualityService.resolveIssue(id, status as any, notes);
      setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)));
      setSuccessNotice(`Issue marked as ${status}`);
      setTimeout(() => setSuccessNotice(null), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update issue');
    }
  };

  const handleApplyAutoFix = async (id: string) => {
    try {
      const updated = await qualityService.applyAutoFix(id);
      setIssues((prev) => prev.map((i) => (i.id === id ? updated : i)));
      setSuccessNotice('Automated correction successfully applied!');
      setTimeout(() => setSuccessNotice(null), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to apply auto-fix');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setIsSavingSettings(true);
    try {
      const updated = await qualityService.updateSettings(settings);
      setSettings(updated);
      setSuccessNotice('Quality control thresholds updated successfully');
      setTimeout(() => setSuccessNotice(null), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to save settings');
    } finally {
      setIsSavingSettings(false);
    }
  };

  // Filtered issues
  const filteredIssues = issues.filter((iss) => {
    if (categoryFilter !== 'all' && iss.category !== categoryFilter) return false;
    if (severityFilter !== 'all' && iss.severity !== severityFilter) return false;
    if (statusFilter !== 'all' && iss.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        iss.title.toLowerCase().includes(q) ||
        iss.description.toLowerCase().includes(q) ||
        iss.rule_id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider mb-1">
            <ShieldCheck size={14} />
            <span>WCAG 2.2 AA & Multi-Viewport Assurance</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            <span>Website Quality Control</span>
          </h1>
          <p className="text-xs font-mono text-zinc-400 mt-1">
            Live inspection across all public routes, responsive breakpoints, accessibility, and typography
          </p>
        </div>

        {/* Global Action Toolbar */}
        <div className="flex items-center flex-wrap gap-2.5">
          <button
            onClick={() => handleExport('csv')}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-300 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Download CSV Audit"
          >
            <Download size={13} className="text-emerald-400" />
            <span>CSV</span>
          </button>

          <button
            onClick={() => handleExport('json')}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-300 flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Download JSON Audit"
          >
            <Download size={13} className="text-emerald-400" />
            <span>JSON</span>
          </button>

          <button
            onClick={handleRunScan}
            disabled={isScanning}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={13} className={isScanning ? 'animate-spin' : ''} />
            <span>{isScanning ? 'INSPECTING SITE...' : 'RUN FULL SCAN'}</span>
          </button>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && !inspection && (
        <div className="flex items-center justify-center p-12 text-zinc-400 font-mono text-xs gap-3">
          <RefreshCw size={16} className="animate-spin text-emerald-400" />
          <span>Loading site quality metrics...</span>
        </div>
      )}

      {/* Notifications */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-center justify-between text-xs font-mono text-rose-300">
          <div className="flex items-center gap-2">
            <AlertCircle size={15} className="text-rose-400" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)} className="text-zinc-500 hover:text-zinc-300">
            <X size={14} />
          </button>
        </div>
      )}

      {successNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between text-xs font-mono text-emerald-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-emerald-400" />
            <span>{successNotice}</span>
          </div>
          <button onClick={() => setSuccessNotice(null)} className="text-zinc-500 hover:text-zinc-300">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Top Scorecard Rings */}
      {inspection && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {/* Overall Quality Score */}
          <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 space-y-2 col-span-2 md:col-span-1">
            <div className="flex items-center justify-between text-zinc-500">
              <span className="text-[10px] font-mono uppercase tracking-wider">Overall Score</span>
              <ShieldCheck size={16} className="text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold font-mono text-white">
                {inspection.overall_score}
              </span>
              <span className="text-xs font-mono text-zinc-500">/100</span>
            </div>
            <div className="text-[10px] font-mono font-bold text-emerald-400">
              {inspection.overall_score >= 90 ? 'Grade A+ Optimal' : inspection.overall_score >= 80 ? 'Grade B Good' : 'Needs Attention'}
            </div>
          </div>

          {/* Accessibility Score */}
          <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 space-y-1">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Accessibility</span>
            <div className="text-2xl font-bold font-mono text-emerald-400">
              {inspection.accessibility_score}%
            </div>
            <p className="text-[10px] font-mono text-zinc-500">WCAG 2.2 AA Standard</p>
          </div>

          {/* Responsive Score */}
          <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 space-y-1">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Responsive</span>
            <div className="text-2xl font-bold font-mono text-teal-400">
              {inspection.responsive_score}%
            </div>
            <p className="text-[10px] font-mono text-zinc-500">375px to 1920px viewports</p>
          </div>

          {/* Typography Score */}
          <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 space-y-1">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Typography</span>
            <div className="text-2xl font-bold font-mono text-blue-400">
              {inspection.typography_score}%
            </div>
            <p className="text-[10px] font-mono text-zinc-500">Contrast & Heading scale</p>
          </div>

          {/* Media & Video Score */}
          <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 space-y-1">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Media & Assets</span>
            <div className="text-2xl font-bold font-mono text-purple-400">
              {inspection.media_score}%
            </div>
            <p className="text-[10px] font-mono text-zinc-500">Images, PDFs & 3D Assets</p>
          </div>

          {/* Links & Navigation */}
          <div className="p-4 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 space-y-1">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Links & Nav</span>
            <div className="text-2xl font-bold font-mono text-green-400">
              {inspection.links_score}%
            </div>
            <p className="text-[10px] font-mono text-zinc-500">Anchor & URL Integrity</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('issues')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
            activeTab === 'issues'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
          }`}
        >
          <Layers size={14} />
          <span>Issues & Compliance Audit</span>
          {issues.filter((i) => i.status === 'unresolved').length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-bold">
              {issues.filter((i) => i.status === 'unresolved').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('responsive')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
            activeTab === 'responsive'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
          }`}
        >
          <Smartphone size={14} />
          <span>Responsive Device Testing</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
            activeTab === 'history'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
          }`}
        >
          <Activity size={14} />
          <span>Inspection History & Trends</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
          }`}
        >
          <Sliders size={14} />
          <span>Standards & Thresholds</span>
        </button>
      </div>

      {/* TAB 1: ISSUES & AUDIT */}
      {activeTab === 'issues' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="p-3.5 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-1 min-w-[200px]">
              <Search size={14} className="text-zinc-500" />
              <input
                type="text"
                placeholder="Search rule ID, title, or section..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs font-mono text-white placeholder-zinc-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center flex-wrap gap-2 text-xs font-mono">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 focus:outline-none"
              >
                <option value="all">All Categories</option>
                <option value="ACCESSIBILITY">Accessibility</option>
                <option value="RESPONSIVE">Responsive</option>
                <option value="TYPOGRAPHY">Typography</option>
                <option value="MEDIA">Media & Assets</option>
                <option value="LINKS">Links & Nav</option>
                <option value="PERFORMANCE">Performance</option>
                <option value="DESIGN_CONSISTENCY">Design Consistency</option>
              </select>

              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value)}
                className="px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 focus:outline-none"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="unresolved">Unresolved</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="ignored">Ignored</option>
              </select>
            </div>
          </div>

          {/* Issues Table */}
          <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold font-mono text-white flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-400" />
                <span>Detected Findings & Recommendations</span>
              </h3>
              <span className="text-xs font-mono text-zinc-500">
                Showing {filteredIssues.length} of {issues.length} issues
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-500">
                    <th className="pb-2.5">Severity</th>
                    <th className="pb-2.5">Category</th>
                    <th className="pb-2.5">Issue Title & Rule ID</th>
                    <th className="pb-2.5">Affected Section</th>
                    <th className="pb-2.5">Auto-Fix</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {filteredIssues.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-zinc-600">
                        {issues.length === 0
                          ? 'No quality issues detected. Run a scan to inspect the website.'
                          : 'No issues match the selected filter criteria.'}
                      </td>
                    </tr>
                  ) : (
                    filteredIssues.map((iss) => {
                      const sevBadge =
                        iss.severity === 'critical'
                          ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                          : iss.severity === 'warning'
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-400 border-blue-500/30';

                      return (
                        <tr key={iss.id} className="hover:bg-zinc-900/40">
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${sevBadge}`}>
                              {iss.severity}
                            </span>
                          </td>
                          <td className="py-3 text-zinc-400">{iss.category}</td>
                          <td className="py-3">
                            <div className="font-semibold text-zinc-200">{iss.title}</div>
                            <span className="text-[10px] text-zinc-500">{iss.rule_id}</span>
                          </td>
                          <td className="py-3 text-emerald-400">
                            {iss.affected_section ? `#${iss.affected_section}` : iss.affected_page}
                          </td>
                          <td className="py-3">
                            {iss.can_auto_fix ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                <Wrench size={10} />
                                <span>Supported</span>
                              </span>
                            ) : (
                              <span className="text-zinc-600 text-[10px]">Manual</span>
                            )}
                          </td>
                          <td className="py-3 capitalize text-zinc-400">{iss.status}</td>
                          <td className="py-3 text-right">
                            <button
                              onClick={() => setSelectedIssue(iss)}
                              className="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white text-[11px] transition-colors cursor-pointer"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RESPONSIVE DEVICE SIMULATOR */}
      {activeTab === 'responsive' && <QualityResponsiveTester />}

      {/* TAB 3: INSPECTION HISTORY */}
      {activeTab === 'history' && (
        <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 space-y-4">
          <h3 className="text-sm font-bold font-mono text-white flex items-center gap-2">
            <Activity size={16} className="text-emerald-400" />
            <span>Inspection Run History & Score Progression</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500">
                  <th className="pb-2.5">Scan Date</th>
                  <th className="pb-2.5">Overall Score</th>
                  <th className="pb-2.5">Checks Passed</th>
                  <th className="pb-2.5">Critical</th>
                  <th className="pb-2.5">Warnings</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-zinc-600">
                      No historical inspection runs recorded yet.
                    </td>
                  </tr>
                ) : (
                  history.map((h) => (
                    <tr key={h.id} className="hover:bg-zinc-900/40">
                      <td className="py-3 text-zinc-300">{new Date(h.created_at).toLocaleString()}</td>
                      <td className="py-3 font-bold text-emerald-400">{h.overall_score}/100</td>
                      <td className="py-3 text-zinc-400">{h.passed_checks} / {h.total_checks}</td>
                      <td className="py-3 text-rose-400 font-bold">{h.critical_count}</td>
                      <td className="py-3 text-amber-400 font-bold">{h.warning_count}</td>
                      <td className="py-3 capitalize text-zinc-400">{h.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: SETTINGS & THRESHOLDS */}
      {activeTab === 'settings' && settings && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800/80 space-y-6">
            <h3 className="text-sm font-bold font-mono text-white flex items-center gap-2">
              <Sliders size={16} className="text-emerald-400" />
              <span>Automated QA Standards & Viewport Configuration</span>
            </h3>

            <div className="space-y-4">
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 cursor-pointer">
                <div>
                  <span className="text-xs font-mono font-bold text-white">Auto-Scan on Publishing</span>
                  <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
                    Automatically trigger a full-site quality audit whenever changes are published
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.auto_scan_on_publish}
                  onChange={(e) => setSettings({ ...settings, auto_scan_on_publish: e.target.checked })}
                  className="w-4 h-4 text-emerald-500 rounded bg-zinc-950 border-zinc-700 focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 cursor-pointer">
                <div>
                  <span className="text-xs font-mono font-bold text-white">Enforce WCAG 2.2 AA Standard</span>
                  <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
                    Audit contrast ratios, accessible form controls, and aria attributes
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.enforce_wcag_22_aa}
                  onChange={(e) => setSettings({ ...settings, enforce_wcag_22_aa: e.target.checked })}
                  className="w-4 h-4 text-emerald-500 rounded bg-zinc-950 border-zinc-700 focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 cursor-pointer">
                <div>
                  <span className="text-xs font-mono font-bold text-white">Validate Outbound Social & Project Links</span>
                  <p className="text-[11px] font-mono text-zinc-500 mt-0.5">
                    Check external URLs against HTTPS security and correct repository mapping
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.check_external_links}
                  onChange={(e) => setSettings({ ...settings, check_external_links: e.target.checked })}
                  className="w-4 h-4 text-emerald-500 rounded bg-zinc-950 border-zinc-700 focus:ring-0"
                />
              </label>
            </div>

            <div className="pt-4 border-t border-zinc-800/80 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-zinc-400">Minimum Acceptable Score (Threshold)</label>
                <input
                  type="number"
                  min="50"
                  max="100"
                  value={settings.min_acceptable_score}
                  onChange={(e) =>
                    setSettings({ ...settings, min_acceptable_score: parseInt(e.target.value, 10) || 85 })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono text-zinc-400">Simulated Viewport Widths (Pixels)</label>
                <input
                  type="text"
                  readOnly
                  value={settings.test_viewports.join(', ')}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-900/50 border border-zinc-800 text-xs font-mono text-zinc-400"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={isSavingSettings}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono transition-all disabled:opacity-50 cursor-pointer flex items-center gap-2"
              >
                {isSavingSettings ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Check size={14} />
                    <span>Save Quality Standards</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Issue Modal */}
      {selectedIssue && (
        <QualityIssueModal
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
          onResolve={handleResolveIssue}
          onApplyAutoFix={handleApplyAutoFix}
        />
      )}
    </div>
  );
};

export default AdminQualityPage;

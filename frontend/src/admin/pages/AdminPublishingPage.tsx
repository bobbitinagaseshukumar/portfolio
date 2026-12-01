import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  GitCompare,
  Eye,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  RotateCcw,
  RefreshCw,
  Trash2,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Globe,
  Radio,
  FileCheck,
} from 'lucide-react';
import {
  publishingService,
  type PublishingDashboardOverview,
  type DraftItem,
  type ScheduledItem,
  type ContentRevision,
  type ValidationIssue,
  type MaintenanceConfig,
} from '../../services/publishingService';
import { ChangeComparisonModal } from '../components/ChangeComparisonModal';
import { LivePreviewModal } from '../components/LivePreviewModal';
import { SchedulePublishModal } from '../components/SchedulePublishModal';
import { RollbackModal } from '../components/RollbackModal';

export const AdminPublishingPage: React.FC = () => {
  const [overview, setOverview] = useState<PublishingDashboardOverview | null>(null);
  const [drafts, setDrafts] = useState<DraftItem[]>([]);
  const [schedules, setSchedules] = useState<ScheduledItem[]>([]);
  const [history, setHistory] = useState<ContentRevision[]>([]);
  const [maintenance, setMaintenance] = useState<MaintenanceConfig | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Validation State
  const [validationResult, setValidationResult] = useState<{
    isValid: boolean;
    errorCount: number;
    warningCount: number;
    issues: ValidationIssue[];
  } | null>(null);
  const [isValidating, setIsValidating] = useState<boolean>(false);

  // Modals State
  const [previewModal, setPreviewModal] = useState<{ isOpen: boolean; title: string; url: string }>({
    isOpen: false,
    title: '',
    url: '/',
  });

  const [compareModal, setCompareModal] = useState<{
    isOpen: boolean;
    title: string;
    previousData: any;
    newData: any;
    summary?: string;
    draftItem?: DraftItem;
  }>({
    isOpen: false,
    title: '',
    previousData: {},
    newData: {},
  });

  const [scheduleModal, setScheduleModal] = useState<{
    isOpen: boolean;
    entityType: string;
    entityId?: string;
    title: string;
    payload: any;
  }>({
    isOpen: false,
    entityType: '',
    title: '',
    payload: {},
  });

  const [rollbackModal, setRollbackModal] = useState<{
    isOpen: boolean;
    revision: ContentRevision | null;
  }>({
    isOpen: false,
    revision: null,
  });

  const loadAllData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [statusData, draftsData, schedulesData, historyData, maintData] = await Promise.all([
        publishingService.getDashboardStatus(),
        publishingService.getAllDrafts(),
        publishingService.getScheduledPublications(),
        publishingService.getPublishingHistory(),
        publishingService.getMaintenanceConfig(),
      ]);

      setOverview(statusData);
      setDrafts(draftsData);
      setSchedules(schedulesData);
      setHistory(historyData);
      setMaintenance(maintData);
    } catch (err: any) {
      setError(err.message || 'Failed to load publishing dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleRunValidation = async () => {
    try {
      setIsValidating(true);
      const res = await publishingService.validateContent();
      setValidationResult(res);
      if (res.isValid) {
        setSuccessMessage('Pre-flight validation passed: Zero blocking errors detected.');
        setTimeout(() => setSuccessMessage(null), 4000);
      }
    } catch (err: any) {
      setError(err.message || 'Validation failed to run');
    } finally {
      setIsValidating(false);
    }
  };

  const handlePublishDraft = async (draft: DraftItem) => {
    try {
      setIsLoading(true);
      setError(null);
      await publishingService.executePublish({
        entityType: draft.entity_type,
        entityId: draft.entity_id,
        changeSummary: draft.change_summary || `Published ${draft.title}`,
        dataToPublish: draft.draft_data,
        previousSnapshot: draft.published_snapshot,
      });

      setSuccessMessage(`Successfully published: ${draft.title}`);
      setTimeout(() => setSuccessMessage(null), 4000);
      await loadAllData();
    } catch (err: any) {
      setError(err.message || 'Publish operation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDiscardDraft = async (draft: DraftItem) => {
    if (!window.confirm(`Are you sure you want to discard staged changes for "${draft.title}"?`)) return;

    try {
      setIsLoading(true);
      await publishingService.discardDraft(draft.entity_type, draft.entity_id);
      setSuccessMessage('Draft discarded successfully.');
      setTimeout(() => setSuccessMessage(null), 3000);
      await loadAllData();
    } catch (err: any) {
      setError(err.message || 'Failed to discard draft');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelSchedule = async (id: string) => {
    try {
      setIsLoading(true);
      await publishingService.cancelScheduledPublication(id);
      setSuccessMessage('Scheduled publication cancelled.');
      setTimeout(() => setSuccessMessage(null), 3000);
      await loadAllData();
    } catch (err: any) {
      setError(err.message || 'Failed to cancel schedule');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublishScheduleNow = async (id: string) => {
    try {
      setIsLoading(true);
      await publishingService.publishScheduledNow(id);
      setSuccessMessage('Scheduled change released live immediately.');
      setTimeout(() => setSuccessMessage(null), 3000);
      await loadAllData();
    } catch (err: any) {
      setError(err.message || 'Failed to publish scheduled change');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleMaintenance = async () => {
    if (!maintenance) return;
    try {
      const updated = await publishingService.updateMaintenanceConfig({
        is_maintenance_mode: !maintenance.is_maintenance_mode,
      });
      setMaintenance(updated);
      setSuccessMessage(
        `Website maintenance mode ${updated.is_maintenance_mode ? 'ACTIVATED' : 'DEACTIVATED'}`
      );
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to toggle maintenance mode');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
              <Radio size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0F172A] flex items-center gap-2">
                <span>Publishing & Release Orchestration</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 font-mono">
                  Safe Pipeline
                </span>
              </h1>
              <p className="text-xs text-[#64748B] mt-0.5">
                Staged drafts, live responsive previews, pre-flight verification, scheduled releases & rollbacks
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadAllData}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-[#F1F5F9] text-[#334155] text-xs font-medium rounded-xl border border-[#E2E8F0] transition"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={handleRunValidation}
            disabled={isValidating}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0F172A] text-xs font-semibold rounded-xl border border-[#CBD5E1] transition"
          >
            <FileCheck size={14} className={isValidating ? 'animate-pulse text-amber-600' : 'text-emerald-600'} />
            <span>{isValidating ? 'Running Checks...' : 'Run Pre-Flight Audit'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setPreviewModal({
                isOpen: true,
                title: 'Full Production Homepage Preview',
                url: '/',
              })
            }
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition shadow-lg shadow-emerald-950/40"
          >
            <Eye size={14} />
            <span>Live Preview</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-center justify-between p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-xs text-rose-600 animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} />
            <span>{error}</span>
          </div>
          <button type="button" onClick={() => setError(null)}>
            ×
          </button>
        </div>
      )}

      {successMessage && (
        <div className="flex items-center justify-between p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-600 animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} />
            <span>{successMessage}</span>
          </div>
          <button type="button" onClick={() => setSuccessMessage(null)}>
            ×
          </button>
        </div>
      )}

      {/* Maintenance Mode Alert Banner */}
      {maintenance && (
        <div
          className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            maintenance.is_maintenance_mode
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-700'
              : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                maintenance.is_maintenance_mode
                  ? 'bg-amber-500/20 text-amber-700'
                  : 'bg-white text-[#64748B]'
              }`}
            >
              <ShieldAlert size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-xs text-[#0F172A]">
                  Maintenance Gateway:{' '}
                  <span
                    className={
                      maintenance.is_maintenance_mode
                        ? 'text-amber-600 font-bold'
                        : 'text-[#64748B]'
                    }
                  >
                    {maintenance.is_maintenance_mode ? 'ACTIVATED (Website Gated)' : 'NORMAL OPERATION'}
                  </span>
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] mt-0.5 max-w-xl truncate">
                {maintenance.maintenance_message}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleMaintenance}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                maintenance.is_maintenance_mode
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-amber-600/80 hover:bg-amber-600 text-white'
              }`}
            >
              {maintenance.is_maintenance_mode ? 'Restore Public Traffic' : 'Enable Maintenance Gate'}
            </button>
          </div>
        </div>
      )}

      {/* Overview Metrics Cards */}
      {overview && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Staged Drafts</span>
              <Layers size={14} className="text-amber-600" />
            </div>
            <div className="text-lg font-bold text-amber-600 font-mono">{overview.draftCount}</div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Published Items</span>
              <Globe size={14} className="text-emerald-600" />
            </div>
            <div className="text-lg font-bold text-emerald-600 font-mono">
              {overview.publishedCount}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Scheduled Queue</span>
              <Clock size={14} className="text-sky-600" />
            </div>
            <div className="text-lg font-bold text-sky-600 font-mono">
              {overview.scheduledCount}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Unpublished Delta</span>
              <Sparkles size={14} className="text-violet-600" />
            </div>
            <div className="text-lg font-bold text-[#0F172A] font-mono">
              {overview.unpublishedChangesCount}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Failed Releases</span>
              <AlertCircle size={14} className="text-rose-600" />
            </div>
            <div className="text-lg font-bold text-[#64748B] font-mono">
              {overview.failedOperationsCount}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0]">
            <div className="flex items-center justify-between text-[#64748B] text-xs mb-1">
              <span>Pending Reviews</span>
              <Calendar size={14} className="text-blue-600" />
            </div>
            <div className="text-lg font-bold text-[#0F172A] font-mono">
              {overview.pendingReviewsCount}
            </div>
          </div>
        </div>
      )}

      {/* Pre-Flight Audit Report (if run) */}
      {validationResult && (
        <div
          className={`p-4 rounded-2xl border transition-all ${
            validationResult.isValid
              ? 'bg-emerald-500/5 border-emerald-500/30'
              : 'bg-red-500/5 border-red-500/30'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {validationResult.isValid ? (
                <CheckCircle2 size={18} className="text-emerald-600" />
              ) : (
                <AlertTriangle size={18} className="text-rose-600" />
              )}
              <h3 className="text-xs font-bold text-[#0F172A]">
                Pre-Flight Validation Audit:{' '}
                <span className={validationResult.isValid ? 'text-emerald-600' : 'text-rose-600'}>
                  {validationResult.isValid
                    ? 'All Clear (Ready to Publish)'
                    : `${validationResult.errorCount} Blocking Error(s), ${validationResult.warningCount} Warning(s)`}
                </span>
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setValidationResult(null)}
              className="text-[#64748B] hover:text-[#334155] text-xs"
            >
              Dismiss
            </button>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
            {validationResult.issues.map((issue, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
              >
                <div className="flex items-center gap-2 min-w-0 mr-3">
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold shrink-0 ${
                      issue.severity === 'error'
                        ? 'bg-red-500/20 text-rose-600 border border-red-500/30'
                        : 'bg-amber-500/20 text-amber-600 border border-amber-500/30'
                    }`}
                  >
                    {issue.severity.toUpperCase()}
                  </span>
                  <span className="font-semibold text-[#334155] shrink-0">[{issue.section}]</span>
                  <span className="text-[#64748B] truncate">{issue.message}</span>
                </div>

                <Link
                  to={issue.editorRoute}
                  className="text-emerald-600 hover:text-emerald-700 flex items-center gap-1 font-medium shrink-0"
                >
                  <span>Fix in Editor</span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Section: Active Staged Drafts */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[#0F172A]">Staged Content Drafts</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B] font-mono">
              {drafts.length}
            </span>
          </div>
          <span className="text-xs text-[#64748B]">Unsaved work is protected by local autosave</span>
        </div>

        {drafts.length === 0 ? (
          <div className="p-8 text-center bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0]">
            <CheckCircle2 size={32} className="mx-auto mb-2 text-emerald-600" />
            <h3 className="text-xs font-semibold text-[#0F172A]">All Content is In Sync</h3>
            <p className="text-[11px] text-[#64748B] mt-1">
              No draft changes are currently pending publication. Edit any portfolio section to stage new changes.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {drafts.map((draft) => (
              <div
                key={draft.id}
                className="flex flex-col justify-between p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-all shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded-md bg-white border border-[#E2E8F0] text-[10px] font-mono text-emerald-600 uppercase font-semibold">
                      {draft.entity_type}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {draft.is_autosaved && (
                        <span className="text-[10px] text-[#64748B] font-mono">Autosaved</span>
                      )}
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                          draft.validation_status === 'valid'
                            ? 'bg-emerald-500/15 text-emerald-600 border border-emerald-500/30'
                            : 'bg-red-500/15 text-rose-600 border border-red-500/30'
                        }`}
                      >
                        {draft.validation_status === 'valid' ? 'Valid' : 'Errors'}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-xs font-semibold text-[#0F172A] truncate">{draft.title}</h3>
                  <p className="text-[11px] text-[#64748B] mt-1 line-clamp-2">
                    {draft.change_summary || 'Staged content changes awaiting review and publication.'}
                  </p>

                  <div className="text-[10px] text-[#64748B] font-mono mt-2.5">
                    Saved: {new Date(draft.last_saved_at).toLocaleTimeString()}
                  </div>
                </div>

                {/* Draft Actions */}
                <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#E2E8F0] text-xs">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setCompareModal({
                          isOpen: true,
                          title: draft.title,
                          previousData: draft.published_snapshot,
                          newData: draft.draft_data,
                          summary: draft.change_summary,
                          draftItem: draft,
                        })
                      }
                      className="p-1.5 text-[#64748B] hover:text-emerald-600 hover:bg-white rounded-lg transition"
                      title="Compare Changes"
                    >
                      <GitCompare size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setPreviewModal({
                          isOpen: true,
                          title: `Draft Preview: ${draft.title}`,
                          url: '/',
                        })
                      }
                      className="p-1.5 text-[#64748B] hover:text-sky-600 hover:bg-white rounded-lg transition"
                      title="Live Preview"
                    >
                      <Eye size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setScheduleModal({
                          isOpen: true,
                          entityType: draft.entity_type,
                          entityId: draft.entity_id,
                          title: draft.title,
                          payload: draft.draft_data,
                        })
                      }
                      className="p-1.5 text-[#64748B] hover:text-amber-600 hover:bg-white rounded-lg transition"
                      title="Schedule Publication"
                    >
                      <Calendar size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDiscardDraft(draft)}
                      className="p-1.5 text-[#64748B] hover:text-rose-600 hover:bg-white rounded-lg transition"
                      title="Discard Draft"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePublishDraft(draft)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs transition shadow-sm"
                  >
                    <Send size={12} />
                    <span>Publish</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Scheduled Releases Queue */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[#0F172A]">Scheduled Publications Queue</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B] font-mono">
              {schedules.length}
            </span>
          </div>
        </div>

        {schedules.length === 0 ? (
          <div className="p-6 text-center bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] text-xs text-[#64748B]">
            No releases currently scheduled.
          </div>
        ) : (
          <div className="bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-white text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-3">Title / Target</th>
                  <th className="p-3">Target Date & Time</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {schedules.map((item) => (
                  <tr key={item.id} className="hover:bg-white">
                    <td className="p-3">
                      <span className="font-semibold text-[#0F172A] block">{item.title}</span>
                      <span className="text-[11px] text-[#64748B] font-mono uppercase">
                        {item.entity_type}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-[#334155]">
                      {new Date(item.scheduled_at).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                          item.status === 'scheduled'
                            ? 'bg-cyan-500/15 text-sky-600 border border-cyan-500/30'
                            : item.status === 'published'
                              ? 'bg-emerald-500/15 text-emerald-600'
                              : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {item.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {item.status === 'scheduled' && (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handlePublishScheduleNow(item.id)}
                            className="text-emerald-600 hover:text-emerald-700 font-medium text-[11px]"
                          >
                            Publish Now
                          </button>
                          <span className="text-[#94A3B8]">|</span>
                          <button
                            type="button"
                            onClick={() => handleCancelSchedule(item.id)}
                            className="text-rose-600 hover:text-rose-700 text-[11px]"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Revision History & Rollback Logs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-[#0F172A]">Publication History & Version Revisions</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#F1F5F9] text-[#64748B] font-mono">
              {history.length}
            </span>
          </div>
        </div>

        <div className="bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-3">Version</th>
                  <th className="p-3">Target Scope</th>
                  <th className="p-3">Summary of Changes</th>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3 text-right">Restore Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {history.map((rev) => (
                  <tr key={rev.id} className="hover:bg-white">
                    <td className="p-3 font-mono font-semibold text-emerald-600">
                      v{rev.version_number}
                    </td>
                    <td className="p-3 font-mono text-[#334155] uppercase">{rev.entity_type}</td>
                    <td className="p-3 text-[#64748B] max-w-sm truncate">
                      {rev.revision_summary || 'Updated content release'}
                    </td>
                    <td className="p-3 text-[#64748B] font-mono">
                      {new Date(rev.created_at).toLocaleString()}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => setRollbackModal({ isOpen: true, revision: rev })}
                        className="flex items-center gap-1 ml-auto text-amber-600 hover:text-amber-700 font-medium text-xs px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg transition border border-amber-500/20"
                      >
                        <RotateCcw size={12} />
                        <span>Rollback</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Comparison Modal */}
      {compareModal.isOpen && (
        <ChangeComparisonModal
          isOpen={compareModal.isOpen}
          onClose={() => setCompareModal({ ...compareModal, isOpen: false })}
          title={compareModal.title}
          previousData={compareModal.previousData}
          newData={compareModal.newData}
          summary={compareModal.summary}
          onConfirmPublish={
            compareModal.draftItem ? () => handlePublishDraft(compareModal.draftItem!) : undefined
          }
        />
      )}

      {/* Live Responsive Preview Modal */}
      {previewModal.isOpen && (
        <LivePreviewModal
          isOpen={previewModal.isOpen}
          onClose={() => setPreviewModal({ ...previewModal, isOpen: false })}
          title={previewModal.title}
          previewUrl={previewModal.url}
        />
      )}

      {/* Schedule Modal */}
      {scheduleModal.isOpen && (
        <SchedulePublishModal
          isOpen={scheduleModal.isOpen}
          onClose={() => setScheduleModal({ ...scheduleModal, isOpen: false })}
          entityType={scheduleModal.entityType}
          entityId={scheduleModal.entityId}
          defaultTitle={scheduleModal.title}
          payload={scheduleModal.payload}
          onSuccess={() => {
            setSuccessMessage('Release successfully queued in background schedule.');
            setTimeout(() => setSuccessMessage(null), 3000);
            loadAllData();
          }}
        />
      )}

      {/* Rollback Modal */}
      {rollbackModal.isOpen && rollbackModal.revision && (
        <RollbackModal
          isOpen={rollbackModal.isOpen}
          onClose={() => setRollbackModal({ isOpen: false, revision: null })}
          revision={rollbackModal.revision}
          onSuccess={() => {
            setSuccessMessage('State restored successfully. New rollback audit event recorded.');
            setTimeout(() => setSuccessMessage(null), 4000);
            loadAllData();
          }}
        />
      )}
    </div>
  );
};

export default AdminPublishingPage;

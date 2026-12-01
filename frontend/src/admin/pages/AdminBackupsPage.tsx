import React, { useState, useEffect, useCallback } from 'react';
import {
  Database,
  RotateCcw,
  ShieldCheck,
  Calendar,
  History,
  Download,
  Trash2,
  RefreshCw,
  Plus,
  AlertTriangle,
  CheckCircle2,
  X,
  FileCheck,
  Server,
} from 'lucide-react';
import {
  backupService,
  type BackupRecord,
  type BackupStatsRecord,
  type BackupScheduleRecord,
  type BackupAuditLogRecord,
} from '../../services/backupService';
import CreateBackupModal from '../components/CreateBackupModal';
import RestoreConfirmModal from '../components/RestoreConfirmModal';
import ExportCenterModal from '../components/ExportCenterModal';

type ActiveTab = 'backups' | 'restores' | 'schedule' | 'audit';

export const AdminBackupsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('backups');
  const [stats, setStats] = useState<BackupStatsRecord | null>(null);
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<BackupAuditLogRecord[]>([]);
  const [schedule, setSchedule] = useState<BackupScheduleRecord | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isTriggeringSchedule, setIsTriggeringSchedule] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [restoreTargetBackup, setRestoreTargetBackup] = useState<BackupRecord | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  // Filters for backups tab
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Load all initial data
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [statsRes, backupsRes, schedRes, auditRes] = await Promise.all([
        backupService.getStats(),
        backupService.getBackups({ limit: 50 }),
        backupService.getSchedule(),
        backupService.getAuditLogs(30),
      ]);
      setStats(statsRes);
      setBackups(backupsRes);
      setSchedule(schedRes);
      setAuditLogs(auditRes);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to load backup and recovery data');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle Verify Integrity
  const handleVerify = async (backupId: string) => {
    setVerifyingId(backupId);
    setErrorMessage(null);
    try {
      const res = await backupService.verifyBackup(backupId);
      setSuccessNotice(
        res.isValid
          ? 'Backup integrity verified: SHA-256 checksum and relational checks passed.'
          : 'Integrity check complete: review warnings in details.'
      );
      await loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Verification failed');
    } finally {
      setVerifyingId(null);
    }
  };

  // Handle Delete Backup
  const handleDelete = async (backup: BackupRecord) => {
    const isRecoveryPoint = backup.is_recovery_point;
    const confirmPrompt = isRecoveryPoint
      ? `Warning: "${backup.title}" is flagged as a disaster recovery point. Are you sure you want to delete it?`
      : `Are you sure you want to permanently delete backup "${backup.title}"?`;

    if (!window.confirm(confirmPrompt)) return;

    setErrorMessage(null);
    try {
      await backupService.deleteBackup(backup.id, false);
      setSuccessNotice(`Backup "${backup.title}" was permanently removed.`);
      await loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to delete backup');
    }
  };

  // Handle Trigger Scheduled Job
  const handleTriggerSchedule = async () => {
    setIsTriggeringSchedule(true);
    setErrorMessage(null);
    try {
      const b = await backupService.triggerScheduledBackup();
      setSuccessNotice(`Automated scheduled backup completed (ID: ${b.id.slice(0, 8)}).`);
      await loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to execute scheduled backup.');
    } finally {
      setIsTriggeringSchedule(false);
    }
  };

  // Handle Schedule Save
  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedule) return;
    setErrorMessage(null);
    try {
      const updated = await backupService.updateSchedule(schedule);
      setSchedule(updated);
      setSuccessNotice('Backup schedule policy successfully updated.');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update schedule');
    }
  };

  // Format bytes helper
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
  };

  // Filtered backups list
  const filteredBackups = backups.filter((b) => {
    if (typeFilter !== 'all' && b.backup_type !== typeFilter) return false;
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-600 border border-emerald-500/30">
              Module 10 • Disaster Recovery
            </span>
            <span className="text-[#64748B] text-xs font-mono">• Cryptographic Checksums</span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold font-mono text-[#0F172A] mt-1">
            Backup, Restore & Migration System
          </h1>
          <p className="text-xs font-mono text-[#64748B] mt-0.5">
            Snapshot database states, verify SHA-256 integrity, execute atomic restores & export bundles
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsExportOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-mono text-[#334155] flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Download size={13} className="text-sky-600" />
            <span>Export Center</span>
          </button>

          <button
            onClick={handleTriggerSchedule}
            disabled={isTriggeringSchedule}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-mono text-[#334155] flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            title="Execute scheduled backup job right now"
          >
            <Calendar size={13} className={`text-violet-600 ${isTriggeringSchedule ? 'animate-spin' : ''}`} />
            <span>{isTriggeringSchedule ? 'Running...' : 'Run Scheduled Job'}</span>
          </button>

          <button
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold font-mono flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            <Plus size={14} />
            <span>CREATE BACKUP</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-500/40 flex items-center justify-between text-xs font-mono text-rose-700">
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} className="text-rose-600" />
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

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-mono">
            <span>Total Backups</span>
            <Database size={14} className="text-emerald-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-[#0F172A]">{stats?.total_backups ?? 0}</p>
          <div className="text-[11px] font-mono text-[#64748B]">
            {stats?.available_recovery_points_count ?? 0} Recovery Points
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-mono">
            <span>Latest Backup</span>
            <ShieldCheck size={14} className="text-sky-600" />
          </div>
          <p className="text-sm font-bold font-mono text-[#0F172A] truncate">
            {stats?.latest_successful_backup
              ? new Date(stats.latest_successful_backup.created_at).toLocaleDateString()
              : 'None'}
          </p>
          <div className="text-[11px] font-mono text-emerald-600">
            {stats?.latest_successful_backup ? formatBytes(stats.latest_successful_backup.file_size_bytes) : '0 B'} • Verified
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-mono">
            <span>Storage Usage</span>
            <Server size={14} className="text-violet-600" />
          </div>
          <p className="text-2xl font-bold font-mono text-[#0F172A]">
            {stats ? formatBytes(stats.total_storage_bytes) : '0 B'}
          </p>
          <div className="text-[11px] font-mono text-[#64748B]">
            DB: {stats?.database_status || 'connected'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
          <div className="flex items-center justify-between text-[#64748B] text-xs font-mono">
            <span>Scheduled Cycle</span>
            <Calendar size={14} className="text-amber-600" />
          </div>
          <p className="text-sm font-bold font-mono text-[#0F172A] capitalize">
            {schedule?.frequency || 'daily'} ({schedule?.is_enabled ? 'Active' : 'Paused'})
          </p>
          <div className="text-[11px] font-mono text-[#64748B] truncate">
            Next: {schedule?.next_run_at ? new Date(schedule.next_run_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending'}
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-1.5 border-b border-[#E2E8F0] pb-px text-xs font-mono">
        <button
          onClick={() => setActiveTab('backups')}
          className={`px-4 py-2.5 rounded-t-xl transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'backups'
              ? 'border-emerald-400 text-[#0F172A] bg-white font-bold'
              : 'border-transparent text-[#64748B] hover:text-[#334155]'
          }`}
        >
          <Database size={13} />
          <span>Backups & Recovery Points ({backups.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('schedule')}
          className={`px-4 py-2.5 rounded-t-xl transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'schedule'
              ? 'border-emerald-400 text-[#0F172A] bg-white font-bold'
              : 'border-transparent text-[#64748B] hover:text-[#334155]'
          }`}
        >
          <Calendar size={13} />
          <span>Schedule & Retention</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2.5 rounded-t-xl transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'audit'
              ? 'border-emerald-400 text-[#0F172A] bg-white font-bold'
              : 'border-transparent text-[#64748B] hover:text-[#334155]'
          }`}
        >
          <History size={13} />
          <span>Recovery Audit Log ({auditLogs.length})</span>
        </button>
      </div>

      {/* Tab 1: Backups Table */}
      {activeTab === 'backups' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-3">
              <span className="text-[#64748B] font-bold">Filter By:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] focus:outline-none"
              >
                <option value="all">All Types</option>
                <option value="full">Full Backups</option>
                <option value="selective">Selective</option>
                <option value="scheduled">Scheduled</option>
                <option value="recovery_point">Recovery Points</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="verified">Verified</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            <div className="text-[#64748B]">
              Showing {filteredBackups.length} of {backups.length} backups
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]">
            <table className="w-full text-left text-xs font-mono">
              <thead className="border-b border-[#E2E8F0] bg-white text-[#64748B]">
                <tr>
                  <th className="p-3.5">Backup Title</th>
                  <th className="p-3.5">Scope & Type</th>
                  <th className="p-3.5">Size</th>
                  <th className="p-3.5">Integrity</th>
                  <th className="p-3.5">Created At</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {isLoading && backups.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[#64748B]">
                      <RefreshCw size={18} className="animate-spin inline-block text-emerald-600 mr-2" />
                      Loading backups registry...
                    </td>
                  </tr>
                ) : filteredBackups.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-[#64748B]">
                      No backups found matching criteria. Click &quot;CREATE BACKUP&quot; to generate one.
                    </td>
                  </tr>
                ) : (
                  filteredBackups.map((b) => {
                    const isVerifyingThis = verifyingId === b.id;
                    const isRecPoint = b.is_recovery_point;

                    return (
                      <tr key={b.id} className="hover:bg-white transition-colors">
                        <td className="p-3.5">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              {isRecPoint && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-rose-500/20 text-rose-700 border border-rose-500/30">
                                  Recovery Point
                                </span>
                              )}
                              <span className="font-bold text-[#0F172A] text-xs">{b.title}</span>
                            </div>
                            <div className="text-[10px] text-[#64748B] truncate max-w-xs font-mono">
                              SHA: {b.checksum_sha256 ? `${b.checksum_sha256.slice(0, 16)}...` : 'N/A'}
                            </div>
                          </div>
                        </td>

                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white border border-[#E2E8F0] text-[#334155]">
                              {b.backup_type}
                            </span>
                            <span className="text-[#64748B] text-[11px]">
                              ({b.categories?.length || 0} cats)
                            </span>
                          </div>
                        </td>

                        <td className="p-3.5 text-[#334155]">{formatBytes(b.file_size_bytes)}</td>

                        <td className="p-3.5">
                          {b.integrity_status === 'verified' ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-700 border border-emerald-500/40 flex items-center gap-1 w-fit">
                              <ShieldCheck size={11} />
                              <span>Verified</span>
                            </span>
                          ) : b.integrity_status === 'corrupt' ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-rose-500/20 text-rose-700 border border-rose-500/40 flex items-center gap-1 w-fit">
                              <AlertTriangle size={11} />
                              <span>Corrupt</span>
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-700 border border-amber-500/40 flex items-center gap-1 w-fit">
                              <FileCheck size={11} />
                              <span>Unverified</span>
                            </span>
                          )}
                        </td>

                        <td className="p-3.5 text-[#64748B] text-[11px]">
                          {new Date(b.created_at).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>

                        <td className="p-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleVerify(b.id)}
                              disabled={isVerifyingThis}
                              className="p-1.5 rounded-lg bg-white hover:bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0] transition-colors"
                              title="Verify Cryptographic Integrity"
                            >
                              <ShieldCheck size={13} className={isVerifyingThis ? 'animate-spin text-emerald-600' : 'text-[#64748B]'} />
                            </button>

                            <button
                              type="button"
                              onClick={() => setRestoreTargetBackup(b)}
                              className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 border border-rose-500/30 text-[11px] font-bold flex items-center gap-1 transition-all"
                              title="Restore Database from this backup"
                            >
                              <RotateCcw size={11} />
                              <span>Restore</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(b)}
                              className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-[#64748B] hover:text-rose-600 border border-[#E2E8F0] transition-colors"
                              title="Delete Backup"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Schedule & Policy Form */}
      {activeTab === 'schedule' && schedule && (
        <form onSubmit={handleSaveSchedule} className="p-5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-4 max-w-xl text-xs font-mono">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <Calendar size={16} className="text-emerald-600" />
              <span>Automated Backup & Retention Policy</span>
            </h3>
            <p className="text-[#64748B] text-[11px] mt-0.5">
              Backend background scheduler preserves state without requiring browser presence
            </p>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E2E8F0]">
            <div>
              <p className="text-[#0F172A] font-medium">Enable Scheduled Backups</p>
              <p className="text-[11px] text-[#64748B]">Run background snapshot cycles automatically</p>
            </div>
            <input
              type="checkbox"
              checked={schedule.is_enabled}
              onChange={(e) => setSchedule({ ...schedule, is_enabled: e.target.checked })}
              className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[#334155] font-medium">Execution Frequency</label>
              <select
                value={schedule.frequency}
                onChange={(e) => setSchedule({ ...schedule, frequency: e.target.value as any })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] focus:outline-none"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[#334155] font-medium">Retention Period (Days)</label>
              <input
                type="number"
                min={1}
                max={365}
                value={schedule.retention_days}
                onChange={(e) => setSchedule({ ...schedule, retention_days: parseInt(e.target.value, 10) || 30 })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[#334155] font-medium">Maximum Retained Backups Count</label>
            <input
              type="number"
              min={3}
              max={100}
              value={schedule.max_backup_count}
              onChange={(e) => setSchedule({ ...schedule, max_backup_count: parseInt(e.target.value, 10) || 15 })}
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#E2E8F0]">
            <div>
              <p className="text-[#0F172A] font-medium">Auto-Verify Integrity on Scheduled Snapshot</p>
              <p className="text-[11px] text-[#64748B]">Computes SHA-256 checksum and tests table integrity</p>
            </div>
            <input
              type="checkbox"
              checked={schedule.auto_verify}
              onChange={(e) => setSchedule({ ...schedule, auto_verify: e.target.checked })}
              className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-mono font-bold transition-all cursor-pointer"
          >
            Save Schedule Policy
          </button>
        </form>
      )}

      {/* Tab 3: Security Audit Log Table */}
      {activeTab === 'audit' && (
        <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-mono">
          <table className="w-full text-left">
            <thead className="border-b border-[#E2E8F0] bg-white text-[#64748B]">
              <tr>
                <th className="p-3.5">Action</th>
                <th className="p-3.5">Operator</th>
                <th className="p-3.5">Details</th>
                <th className="p-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {auditLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-[#64748B]">
                    No recovery audit events recorded yet.
                  </td>
                </tr>
              ) : (
                auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white transition-colors">
                    <td className="p-3.5 font-bold text-[#0F172A]">
                      <span className="px-2 py-0.5 rounded-full text-[10px] uppercase bg-white border border-[#E2E8F0] text-[#334155]">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3.5 text-emerald-600">{log.performed_by}</td>
                    <td className="p-3.5 text-[#64748B] font-mono text-[11px]">
                      {JSON.stringify(log.details)}
                    </td>
                    <td className="p-3.5 text-[#64748B] text-[11px]">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      {isCreateOpen && (
        <CreateBackupModal
          onClose={() => setIsCreateOpen(false)}
          onSubmit={async (payload) => {
            const res = await backupService.createBackup(payload);
            setSuccessNotice(`Backup "${res.title}" created successfully.`);
            await loadData();
            return res;
          }}
        />
      )}

      {restoreTargetBackup && (
        <RestoreConfirmModal
          backup={restoreTargetBackup}
          onClose={() => setRestoreTargetBackup(null)}
          onSuccess={async (res) => {
            setSuccessNotice(`Restoration complete: restored ${res.validation_report?.total_records_restored || 0} records.`);
            await loadData();
          }}
        />
      )}

      {isExportOpen && (
        <ExportCenterModal onClose={() => setIsExportOpen(false)} />
      )}
    </div>
  );
};

export default AdminBackupsPage;

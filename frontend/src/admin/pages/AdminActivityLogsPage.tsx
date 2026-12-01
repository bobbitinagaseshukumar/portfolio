import React, { useState, useEffect } from 'react';
import { PageHeader } from '../components/PageHeader';
import { DataTable, type Column } from '../components/DataTable';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';
import { RefreshCw } from 'lucide-react';
import { publishingService } from '../../services/publishingService';
import { apiClient } from '../../api/client';

interface AuditLogEntry {
  id: string;
  action: string;
  resourceType: string;
  actor: string;
  summary: string;
  createdAt: string;
}

export const AdminActivityLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [pubStatus, emailLogsRes] = await Promise.allSettled([
        publishingService.getDashboardStatus(),
        apiClient.get<any>('/v1/admin/emails/logs?limit=25'),
      ]);

      const merged: AuditLogEntry[] = [];

      if (pubStatus.status === 'fulfilled' && Array.isArray(pubStatus.value?.recentRevisions)) {
        for (const rev of pubStatus.value.recentRevisions) {
          merged.push({
            id: `rev-${rev.id}`,
            action: `CONTENT_REVISION_V${rev.version_number}`,
            resourceType: rev.entity_type || 'portfolio',
            actor: rev.changed_by || 'admin',
            summary: rev.revision_summary || `Updated ${rev.entity_type}`,
            createdAt: rev.created_at,
          });
        }
      }

      if (emailLogsRes.status === 'fulfilled') {
        const rawLogs = Array.isArray(emailLogsRes.value)
          ? emailLogsRes.value
          : Array.isArray(emailLogsRes.value?.data)
          ? emailLogsRes.value.data
          : [];
        for (const eLog of rawLogs) {
          merged.push({
            id: `email-${eLog.id}`,
            action: `EMAIL_${String(eLog.status || 'DISPATCHED').toUpperCase()}`,
            resourceType: 'email_system',
            actor: eLog.recipientEmail || eLog.recipient_email || 'system',
            summary: eLog.subject || eLog.templateId || 'Email event',
            createdAt: eLog.createdAt || eLog.created_at || new Date().toISOString(),
          });
        }
      }

      merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setLogs(merged);
    } catch (err: any) {
      setError(err.message || 'Unable to load activity trail.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const columns: Column<AuditLogEntry>[] = [
    {
      key: 'action',
      header: 'Event Action',
      sortable: true,
      render: (log) => (
        <span className="font-mono font-bold text-indigo-700 text-xs">
          {log.action}
        </span>
      ),
    },
    {
      key: 'summary',
      header: 'Details',
      render: (log) => (
        <span className="text-xs font-medium text-[#0F172A] max-w-sm truncate block">
          {log.summary}
        </span>
      ),
    },
    {
      key: 'actor',
      header: 'Actor / Target',
      sortable: true,
      render: (log) => (
        <span className="font-mono text-[#475569] text-xs">
          {log.actor}
        </span>
      ),
    },
    {
      key: 'resourceType',
      header: 'Module',
      render: (log) => (
        <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] text-[#475569] font-mono text-[10px] font-semibold">
          {log.resourceType}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Timestamp',
      sortable: true,
      render: (log) => (
        <span className="font-mono text-[#64748B] text-[11px]">
          {new Date(log.createdAt).toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <PageHeader
        title="Activity & Change Audit Trail"
        description="Live history of content revisions and email dispatches recorded in Neon PostgreSQL."
        badge="Database Trail"
      >
        <button
          onClick={fetchLogs}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-bold text-[#0F172A] transition-colors disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
          <span>Refresh Trail</span>
        </button>
      </PageHeader>

      {error && <ErrorState message={error} onRetry={fetchLogs} />}

      {isLoading ? (
        <LoadingSkeleton type="row" count={4} />
      ) : (
        <DataTable
          columns={columns}
          data={logs}
          searchKey="action"
          searchPlaceholder="Search event actions..."
          emptyTitle="No recorded events yet"
          emptyMessage="Content edits, publishing snapshots, and email dispatches will appear here automatically."
        />
      )}
    </div>
  );
};

export default AdminActivityLogsPage;

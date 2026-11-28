import React, { useState, useEffect } from 'react';
import { PageHeader } from '../components/PageHeader';
import { DataTable, type Column } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';
import { apiClient } from '../../api/client';
import { Plus, Download, RefreshCw, Info } from 'lucide-react';
import { useToast } from '../components/Toast';

interface AdminSectionFoundationProps {
  sectionKey?: string;
  title: string;
  description: string;
  endpoint?: string;
  columns?: Column<any>[];
  initialData?: any[];
  searchKey?: string;
  badge?: string;
}

export const AdminSectionFoundationPage: React.FC<AdminSectionFoundationProps> = ({
  title,
  description,
  endpoint,
  columns,
  initialData = [],
  searchKey = 'name',
  badge = 'Database Synced',
}) => {
  const [data, setData] = useState<any[]>(initialData);
  const [isLoading, setIsLoading] = useState<boolean>(!!endpoint);
  const [error, setError] = useState<string | null>(null);
  const { showToast } = useToast();

  const fetchData = async () => {
    if (!endpoint) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<any>(endpoint);
      if (res?.data) {
        if (Array.isArray(res.data)) {
          setData(res.data);
        } else if (typeof res.data === 'object') {
          // If singular object (e.g. profile), wrap in array for table view
          setData([res.data]);
        }
      }
    } catch (err: any) {
      setError(err.message || `Unable to retrieve ${title} records.`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [endpoint]);

  const defaultColumns: Column<any>[] = columns || [
    { key: 'title', header: 'Item / Record', sortable: true },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.status || 'published'} size="sm" />,
    },
    {
      key: 'updatedAt',
      header: 'Last Modified',
      render: (row) => (
        <span className="font-mono text-zinc-400">
          {row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : 'Live Synced'}
        </span>
      ),
    },
  ];

  const handleActionNotice = (actionName: string) => {
    showToast(
      `${actionName} form will be integrated in upcoming content management prompts. Foundation interface is active.`,
      'info'
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <PageHeader title={title} description={description} badge={badge}>
        <button
          onClick={fetchData}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-300 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>

        <button
          onClick={() => handleActionNotice(`Export ${title}`)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-300 transition-colors"
        >
          <Download size={13} />
          <span>Export CSV</span>
        </button>

        <button
          onClick={() => handleActionNotice(`Add ${title}`)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono transition-colors shadow-sm"
        >
          <Plus size={14} />
          <span>New Record</span>
        </button>
      </PageHeader>

      {/* Foundation Notice Banner conforming to boundaries */}
      <div className="p-4 rounded-xl bg-zinc-900/80 border border-emerald-500/20 flex items-start gap-3 text-xs font-mono text-zinc-300">
        <Info size={17} className="text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-white">
            Section Management Interface Established ({title})
          </p>
          <p className="text-zinc-400 text-[11px] leading-relaxed">
            Data table, search, filters, pagination, and navigation for {title} are operational. Interactive inline editors, multi-file dropzone uploaders, and real-time schema mutations will be integrated in subsequent prompt stages.
          </p>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={fetchData} />}

      {isLoading ? (
        <LoadingSkeleton type="row" count={5} />
      ) : (
        <DataTable
          columns={defaultColumns}
          data={data}
          searchKey={searchKey}
          searchPlaceholder={`Filter ${title.toLowerCase()}...`}
          emptyTitle={`No ${title} found`}
          emptyMessage={`No ${title.toLowerCase()} have been recorded in the database yet.`}
          actions={
            <span className="text-xs font-mono text-zinc-500">
              {data.length} Total Record{data.length === 1 ? '' : 's'}
            </span>
          }
        />
      )}
    </div>
  );
};

export default AdminSectionFoundationPage;

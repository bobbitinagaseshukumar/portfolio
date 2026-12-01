import React, { useState, useEffect } from 'react';
import { PageHeader } from '../components/PageHeader';
import { DataTable, type Column } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';
import { apiClient } from '../../api/client';
import { Download, RefreshCw } from 'lucide-react';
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
        <span className="font-mono text-[#64748B]">
          {row.updatedAt ? new Date(row.updatedAt).toLocaleDateString() : 'Live Synced'}
        </span>
      ),
    },
  ];

  const handleExportCsv = () => {
    if (data.length === 0) {
      showToast(`No ${title.toLowerCase()} records to export.`, 'info');
      return;
    }
    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map((row) =>
        headers.map((h) => JSON.stringify(row[h] ?? '')).join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${data.length} ${title.toLowerCase()} records.`, 'success');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <PageHeader title={title} description={description} badge={badge}>
        <button
          onClick={fetchData}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-bold text-[#334155] transition-colors disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>

        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white transition-colors cursor-pointer"
        >
          <Download size={13} />
          <span>Export CSV</span>
        </button>
      </PageHeader>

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
            <span className="text-xs font-mono text-[#64748B]">
              {data.length} Total Record{data.length === 1 ? '' : 's'}
            </span>
          }
        />
      )}
    </div>
  );
};

export default AdminSectionFoundationPage;

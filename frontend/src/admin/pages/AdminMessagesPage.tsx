import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { DataTable, type Column } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';
import { apiClient } from '../../api/client';
import { CheckCircle, Reply, RefreshCw, Mail, X, Archive } from 'lucide-react';
import { useToast } from '../components/Toast';

interface InquiryMessage {
  id: string;
  inquiryType: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  organization?: string;
  status: string;
  createdAt: string;
}

export const AdminMessagesPage: React.FC = () => {
  const [messages, setMessages] = useState<InquiryMessage[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<InquiryMessage | null>(null);
  const { showToast } = useToast();

  const fetchMessages = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<any>('/v1/admin/emails/inquiries');
      const list = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
      setMessages(list);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve visitor inquiries.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const updateStatus = async (id: string, nextStatus: string) => {
    try {
      const res = await apiClient.put<any>(`/v1/admin/emails/inquiries/${id}/status`, {
        status: nextStatus,
      });
      if (res && res.success === false) {
        throw new Error(res.error || 'Failed to update inquiry status.');
      }
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: nextStatus } : m))
      );
      if (selectedMessage?.id === id) {
        setSelectedMessage((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
      showToast(`Inquiry marked as ${nextStatus}.`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update inquiry status.', 'error');
    }
  };

  const filteredMessages = useMemo(() => {
    if (statusFilter === 'all') return messages;
    return messages.filter((m) => (m.status || 'new').toLowerCase() === statusFilter);
  }, [messages, statusFilter]);

  const unreadCount = messages.filter((m) => m.status === 'new' || m.status === 'unread').length;

  const columns: Column<InquiryMessage>[] = [
    {
      key: 'name',
      header: 'Sender',
      sortable: true,
      render: (m) => (
        <div>
          <span className="font-bold text-[#0F172A] block">{m.name || 'Visitor'}</span>
          <span className="text-[11px] text-[#64748B] font-mono">{m.email}</span>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject & Message',
      render: (m) => (
        <div className="max-w-md">
          <span className="block font-semibold text-[#0F172A] text-xs truncate">
            {m.subject || m.inquiryType || 'Portfolio Inquiry'}
          </span>
          <span className="truncate block text-[#64748B] text-xs mt-0.5">
            {m.message}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (m) => (
        <StatusBadge
          status={m.status || 'new'}
          variant={m.status === 'new' || m.status === 'unread' ? 'warning' : 'published'}
          size="sm"
        />
      ),
    },
    {
      key: 'createdAt',
      header: 'Received',
      sortable: true,
      render: (m) => (
        <span className="font-mono text-[#64748B] text-[11px]">
          {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : '—'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (m) => (
        <div className="flex items-center gap-1.5">
          {(m.status === 'new' || m.status === 'unread') && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                updateStatus(m.id, 'read');
              }}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
              title="Mark as Read"
            >
              <CheckCircle size={15} />
            </button>
          )}
          <a
            href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Portfolio Inquiry'}`)}`}
            onClick={(e) => {
              e.stopPropagation();
              if (m.status !== 'replied') {
                updateStatus(m.id, 'replied');
              }
            }}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-indigo-700 hover:bg-indigo-50 transition-colors"
            title="Reply via Email"
          >
            <Reply size={15} />
          </a>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <PageHeader
        title="Visitor Inquiries & Recruiter Inbox"
        description="Real contact submissions persisted in Neon PostgreSQL from your public portfolio."
        badge={`${unreadCount} Unread`}
      >
        <Link
          to="/admin/emails"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-bold text-[#334155] transition-colors"
        >
          <Mail size={14} className="text-indigo-600" />
          <span>Email Templates</span>
        </Link>
        <button
          onClick={fetchMessages}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white transition-colors disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
          <span>Refresh Inbox</span>
        </button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2">
        {['all', 'new', 'read', 'replied', 'archived'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize border transition-all cursor-pointer ${
              statusFilter === st
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-white text-[#475569] border-[#CBD5E1] hover:border-indigo-300'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {error && <ErrorState message={error} onRetry={fetchMessages} />}

      {isLoading ? (
        <LoadingSkeleton type="row" count={4} />
      ) : (
        <DataTable
          columns={columns}
          data={filteredMessages}
          searchKey="name"
          searchPlaceholder="Search senders or subjects..."
          emptyTitle="No inquiries found"
          emptyMessage="New submissions from the portfolio Contact section will appear here."
          onRowClick={(msg) => setSelectedMessage(msg)}
        />
      )}

      {selectedMessage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedMessage(null);
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white border border-[#CBD5E1] p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  {selectedMessage.name || 'Visitor'}
                </h3>
                <p className="text-xs text-indigo-600 font-mono">
                  {selectedMessage.email}
                </p>
                {selectedMessage.subject && (
                  <p className="text-xs font-semibold text-[#475569] mt-1">
                    Subject: {selectedMessage.subject}
                  </p>
                )}
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                aria-label="Close inquiry details"
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
              >
                <X size={17} />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm text-[#334155] leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap">
              {selectedMessage.message}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#64748B] font-mono">
                Received: {new Date(selectedMessage.createdAt).toLocaleString()}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateStatus(selectedMessage.id, 'archived')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#475569] font-semibold cursor-pointer"
                >
                  <Archive size={13} />
                  <span>Archive</span>
                </button>
                <button
                  onClick={() => updateStatus(selectedMessage.id, 'read')}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 font-bold cursor-pointer"
                >
                  Mark Read
                </button>
                <a
                  href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject || 'Portfolio Inquiry'}`)}`}
                  onClick={() => updateStatus(selectedMessage.id, 'replied')}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                >
                  Reply Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMessagesPage;

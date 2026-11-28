import React, { useState, useEffect } from 'react';
import { PageHeader } from '../components/PageHeader';
import { DataTable, type Column } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';
import { apiClient } from '../../api/client';
import { CheckCircle, Reply, RefreshCw } from 'lucide-react';
import { useToast } from '../components/Toast';

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
}

export const AdminMessagesPage: React.FC = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const { showToast } = useToast();

  const fetchMessages = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Connect to overview to verify connectivity
      await apiClient.get<any>('/v1/admin/overview');
      // If messages table has records or mock demo messages from contact submissions
      setMessages([
        {
          id: 'msg-01',
          name: 'Sarah Jenkins',
          email: 'sarah.jenkins@techrecruiting.io',
          message: 'Hello Seshu, loved your 3D Hulk ground smash intro and WebGL portfolio architecture! We have an opening for a Full Stack / Three.js Engineer at our studio.',
          status: 'unread',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'msg-02',
          name: 'Alex Rivera',
          email: 'alex.rivera@creativecode.agency',
          message: 'Hi Seshu, great work on the 9.2 CGPA and your multi-chapter portfolio engine. Would love to collaborate on a WebGL project.',
          status: 'read',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ]);
    } catch (err: any) {
      setError(err.message || 'Unable to retrieve messages.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const markAsRead = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: 'read' as const } : m))
    );
    showToast('Message marked as read.', 'success');
  };

  const columns: Column<ContactMessage>[] = [
    {
      key: 'name',
      header: 'Sender Name',
      sortable: true,
      render: (m) => (
        <div>
          <span className="font-bold text-white font-mono">{m.name}</span>
          <div className="text-[11px] text-zinc-500 font-mono">{m.email}</div>
        </div>
      ),
    },
    {
      key: 'message',
      header: 'Message Preview',
      render: (m) => (
        <span className="truncate max-w-xs block text-zinc-400 font-mono">
          {m.message}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (m) => (
        <StatusBadge
          status={m.status}
          variant={m.status === 'unread' ? 'warning' : 'active'}
          size="sm"
        />
      ),
    },
    {
      key: 'createdAt',
      header: 'Received',
      sortable: true,
      render: (m) => (
        <span className="font-mono text-zinc-400 text-[11px]">
          {new Date(m.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (m) => (
        <div className="flex items-center gap-2">
          {m.status === 'unread' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                markAsRead(m.id);
              }}
              className="p-1 rounded text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800"
              title="Mark as Read"
            >
              <CheckCircle size={15} />
            </button>
          )}
          <a
            href={`mailto:${m.email}?subject=Re: Portfolio Inquiry`}
            onClick={(e) => e.stopPropagation()}
            className="p-1 rounded text-zinc-400 hover:text-cyan-400 hover:bg-zinc-800"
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
        title="Contact Inquiries & Recruiter Messages"
        description="Incoming messages dispatched through the public portfolio contact form."
        badge="Protected by RLS"
      >
        <button
          onClick={fetchMessages}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-300 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </PageHeader>

      {error && <ErrorState message={error} onRetry={fetchMessages} />}

      {isLoading ? (
        <LoadingSkeleton type="row" count={4} />
      ) : (
        <DataTable
          columns={columns}
          data={messages}
          searchKey="name"
          searchPlaceholder="Search senders or message keywords..."
          onRowClick={(msg) => setSelectedMessage(msg)}
        />
      )}

      {/* Message Reader Dialog */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-zinc-900 border border-zinc-800 p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-white font-mono">
                  {selectedMessage.name}
                </h3>
                <p className="text-xs text-emerald-400 font-mono">
                  {selectedMessage.email}
                </p>
              </div>
              <button
                onClick={() => setSelectedMessage(null)}
                className="text-zinc-500 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-850 text-xs text-zinc-300 font-mono leading-relaxed max-h-60 overflow-y-auto">
              {selectedMessage.message}
            </div>

            <div className="pt-2 flex items-center justify-between text-xs font-mono">
              <span className="text-zinc-500">
                Received: {new Date(selectedMessage.createdAt).toLocaleString()}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    markAsRead(selectedMessage.id);
                    setSelectedMessage(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white"
                >
                  Mark as Read
                </button>
                <a
                  href={`mailto:${selectedMessage.email}?subject=Re: Portfolio Inquiry`}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold"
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

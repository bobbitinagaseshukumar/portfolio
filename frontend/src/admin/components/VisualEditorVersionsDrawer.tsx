import React from 'react';
import { X, History, RotateCcw, CheckCircle2, Clock } from 'lucide-react';
import type {
  PublishVersionSummary,
  WebsiteChangeLogItem,
} from '../../services/websiteEditorService';

interface VisualEditorVersionsDrawerProps {
  open: boolean;
  onClose: () => void;
  versions: PublishVersionSummary[];
  recentLogs: WebsiteChangeLogItem[];
  onRollback: (versionId: string, versionTag: string) => void;
  isBusy: boolean;
}

export const VisualEditorVersionsDrawer: React.FC<VisualEditorVersionsDrawerProps> = ({
  open,
  onClose,
  versions,
  recentLogs,
  onRollback,
  isBusy,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white h-full border-l border-[#E2E8F0] shadow-2xl flex flex-col text-left">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <History size={16} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#0F172A]">Publish History &amp; Rollback</h3>
              <p className="text-[11px] font-mono text-[#64748B]">
                Immutable snapshots stored in Neon PostgreSQL
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div>
            <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
              Published Releases ({versions.length})
            </h4>
            {versions.length === 0 ? (
              <p className="text-xs text-[#64748B] p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                No published snapshots yet. Click Publish Live to create your first release.
              </p>
            ) : (
              <div className="space-y-2.5">
                {versions.map((ver) => (
                  <div
                    key={ver.id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      ver.isCurrent
                        ? 'bg-teal-50/50 border-teal-200'
                        : 'bg-white border-[#E2E8F0] hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-extrabold text-[#0F172A]">
                          {ver.versionTag}
                        </span>
                        {ver.isCurrent && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-mono font-bold">
                            <CheckCircle2 size={10} />
                            <span>LIVE</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-[#64748B]">
                        {new Date(ver.publishedAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#475569] mb-2.5">
                      {ver.changeSummary || 'Published portfolio snapshot'}
                    </p>
                    {!ver.isCurrent && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onRollback(ver.id, ver.versionTag)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50 border border-[#CBD5E1] hover:border-indigo-400 text-[#0F172A] hover:text-indigo-700 text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <RotateCcw size={11} />
                        <span>Restore {ver.versionTag} Live</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
              Recent Change Logs
            </h4>
            <div className="space-y-2">
              {recentLogs.slice(0, 12).map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5"
                >
                  <Clock size={13} className="text-indigo-500 mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold uppercase text-indigo-700">
                        {log.action.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] font-mono text-[#94A3B8]">
                        {new Date(log.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-xs text-[#334155] truncate">{log.summary}</p>
                  </div>
                </div>
              ))}
              {recentLogs.length === 0 && (
                <p className="text-xs text-[#64748B]">No recent editor activity logged yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualEditorVersionsDrawer;

import React, { useState } from 'react';
import { X, RotateCcw, AlertTriangle } from 'lucide-react';
import { publishingService, type ContentRevision } from '../../services/publishingService';

interface RollbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  revision: ContentRevision;
  onSuccess: () => void;
}

export const RollbackModal: React.FC<RollbackModalProps> = ({
  isOpen,
  onClose,
  revision,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleRollback = async () => {
    try {
      setIsSubmitting(true);
      setError(null);
      await publishingService.executeRollback(revision.id);
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Rollback failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-zinc-900 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <RotateCcw size={16} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Confirm Version Rollback</h3>
              <p className="text-xs text-zinc-400">Safe state restoration with audit tracking</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg transition"
          >
            <X size={17} />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border-b border-red-500/20 text-xs text-red-400 flex items-center gap-2">
            <AlertTriangle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-5 space-y-4 text-xs">
          <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl space-y-1 text-amber-300">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertTriangle size={14} />
              <span>Restoration Warning</span>
            </p>
            <p className="text-[11px] text-amber-400/90">
              Restoring this snapshot will overwrite currently live data for{' '}
              <strong className="text-zinc-200">{revision.entity_type}</strong>. A new rollback change event will be recorded in the audit history.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-zinc-400">
              <span>Target Revision ID:</span>
              <span className="font-mono text-zinc-200">{revision.id}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Version Number:</span>
              <span className="font-mono text-emerald-400 font-semibold">v{revision.version_number}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Original Timestamp:</span>
              <span className="text-zinc-300">{new Date(revision.created_at).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Change Summary:</span>
              <span className="text-zinc-300 text-right max-w-[200px] truncate">
                {revision.revision_summary || 'Standard update'}
              </span>
            </div>
          </div>

          {/* JSON Snapshot Preview */}
          <div>
            <label className="text-zinc-400 block mb-1 font-medium">State Being Restored:</label>
            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 max-h-44 overflow-y-auto font-mono text-[11px] text-emerald-400">
              <pre className="whitespace-pre-wrap break-all">
                {JSON.stringify(revision.previous_state || revision.new_state, null, 2)}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-zinc-900 border-t border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs rounded-xl transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleRollback}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-xl transition shadow-md disabled:opacity-50"
          >
            <RotateCcw size={14} />
            <span>{isSubmitting ? 'Restoring State...' : 'Confirm Rollback'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default RollbackModal;

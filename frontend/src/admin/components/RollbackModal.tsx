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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white border border-[#CBD5E1] rounded-2xl shadow-2xl overflow-hidden text-[#0F172A]">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <RotateCcw size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">Confirm Version Rollback</h3>
              <p className="text-xs text-[#64748B]">Safe state restoration with audit tracking</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rollback dialog"
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 rounded-lg transition cursor-pointer"
          >
            <X size={17} />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border-b border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertTriangle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="p-5 space-y-4 text-xs">
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-1 text-amber-900">
            <p className="font-bold flex items-center gap-1.5">
              <AlertTriangle size={14} className="text-amber-600" />
              <span>Restoration Warning</span>
            </p>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              Restoring this snapshot will overwrite currently live data for{' '}
              <strong className="text-amber-950">{revision.entity_type}</strong>. A new rollback change event will be recorded in the audit history.
            </p>
          </div>

          <div className="space-y-2 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="flex justify-between text-[#64748B]">
              <span>Target Revision ID:</span>
              <span className="font-mono font-semibold text-[#0F172A]">{revision.id}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Version Number:</span>
              <span className="font-mono text-indigo-600 font-bold">v{revision.version_number}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Original Timestamp:</span>
              <span className="text-[#334155] font-medium">{new Date(revision.created_at).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Change Summary:</span>
              <span className="text-[#0F172A] font-medium text-right max-w-[220px] truncate">
                {revision.revision_summary || 'Standard update'}
              </span>
            </div>
          </div>

          <div>
            <label className="text-[#475569] block mb-1.5 font-bold">State Being Restored:</label>
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] max-h-44 overflow-y-auto font-mono text-[11px] text-indigo-700">
              <pre className="whitespace-pre-wrap break-all">
                {JSON.stringify(revision.previous_state || revision.new_state, null, 2)}
              </pre>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] font-semibold text-xs rounded-xl transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleRollback}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition shadow-xs disabled:opacity-50 cursor-pointer"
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

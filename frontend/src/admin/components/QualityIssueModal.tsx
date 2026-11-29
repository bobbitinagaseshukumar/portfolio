import React, { useState } from 'react';
import {
  X,
  Wrench,
  RefreshCw,
} from 'lucide-react';
import type { QualityIssueRecord } from '../../services/qualityService';

interface QualityIssueModalProps {
  issue: QualityIssueRecord;
  onClose: () => void;
  onResolve: (id: string, status: string, notes: string) => Promise<void>;
  onApplyAutoFix: (id: string) => Promise<void>;
}

export const QualityIssueModal: React.FC<QualityIssueModalProps> = ({
  issue,
  onClose,
  onResolve,
  onApplyAutoFix,
}) => {
  const [status, setStatus] = useState<string>(issue.status === 'unresolved' ? 'resolved' : issue.status);
  const [notes, setNotes] = useState<string>(issue.resolution_notes || '');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isAutoFixing, setIsAutoFixing] = useState<boolean>(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onResolve(issue.id, status, notes);
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handleAutoFix = async () => {
    setIsAutoFixing(true);
    try {
      await onApplyAutoFix(issue.id);
      onClose();
    } finally {
      setIsAutoFixing(false);
    }
  };

  const severityBadge =
    issue.severity === 'critical'
      ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
      : issue.severity === 'warning'
      ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
      : 'bg-blue-500/20 text-blue-400 border-blue-500/40';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-zinc-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${severityBadge}`}>
                {issue.severity}
              </span>
              <span className="text-xs font-mono text-zinc-500">{issue.rule_id}</span>
            </div>
            <h3 className="text-base font-bold font-mono text-white mt-1">{issue.title}</h3>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 p-1">
            <X size={18} />
          </button>
        </div>

        {/* Issue Metadata */}
        <div className="grid grid-cols-2 gap-3 text-xs font-mono p-3 rounded-xl bg-zinc-900/60 border border-zinc-850">
          <div>
            <span className="text-zinc-500">Category:</span>
            <p className="text-zinc-200 font-semibold">{issue.category}</p>
          </div>
          <div>
            <span className="text-zinc-500">Affected Route & Section:</span>
            <p className="text-emerald-400 font-semibold">
              {issue.affected_page} {issue.affected_section ? `(#${issue.affected_section})` : ''}
            </p>
          </div>
          {issue.element_selector && (
            <div className="col-span-2">
              <span className="text-zinc-500">Selector:</span>
              <p className="text-zinc-300 font-mono text-[11px] truncate">{issue.element_selector}</p>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="space-y-1.5 text-xs font-mono">
          <span className="text-zinc-400 font-bold">Diagnostic Evaluation:</span>
          <p className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 leading-relaxed">
            {issue.description}
          </p>
        </div>

        {/* Suggested Fix */}
        {issue.suggested_fix && (
          <div className="space-y-1.5 text-xs font-mono">
            <span className="text-emerald-400 font-bold flex items-center gap-1.5">
              <Wrench size={13} />
              <span>Recommended Correction:</span>
            </span>
            <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-200 leading-relaxed">
              {issue.suggested_fix}
            </div>
          </div>
        )}

        {/* Resolution Controls */}
        <div className="space-y-3 pt-2 border-t border-zinc-800 text-xs font-mono">
          <div className="flex items-center justify-between gap-4">
            <label className="text-zinc-400 font-medium">Update Status:</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white focus:outline-none"
            >
              <option value="unresolved">Unresolved</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="ignored">Ignored</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-zinc-400 font-medium">Resolution Notes / Action Taken:</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detail changes made or rationale for resolution..."
              className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
          <div>
            {issue.can_auto_fix && (
              <button
                type="button"
                disabled={isAutoFixing}
                onClick={handleAutoFix}
                className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer"
              >
                {isAutoFixing ? (
                  <>
                    <RefreshCw size={13} className="animate-spin" />
                    <span>Applying Fix...</span>
                  </>
                ) : (
                  <>
                    <Wrench size={13} />
                    <span>Apply Safe Auto-Fix</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-mono text-zinc-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-mono font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Confirm Resolution'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QualityIssueModal;

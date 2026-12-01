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
      ? 'bg-rose-50 text-rose-700 border-rose-200'
      : issue.severity === 'warning'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-sky-50 text-sky-700 border-sky-200';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving && !isAutoFixing) onClose();
      }}
    >
      <div className="w-full max-w-xl bg-white border border-[#CBD5E1] rounded-2xl p-6 space-y-5 shadow-2xl text-[#0F172A]">
        <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${severityBadge}`}>
                {issue.severity}
              </span>
              <span className="text-xs font-mono text-[#64748B]">{issue.rule_id}</span>
            </div>
            <h3 className="text-base font-bold text-[#0F172A] mt-1">{issue.title}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close issue modal"
            className="text-[#64748B] hover:text-[#0F172A] p-1.5 rounded-lg hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
          <div>
            <span className="text-[#64748B] block">Category</span>
            <p className="text-[#0F172A] font-bold">{issue.category}</p>
          </div>
          <div>
            <span className="text-[#64748B] block">Affected Route &amp; Section</span>
            <p className="text-indigo-600 font-bold font-mono">
              {issue.affected_page} {issue.affected_section ? `(#${issue.affected_section})` : ''}
            </p>
          </div>
          {issue.element_selector && (
            <div className="col-span-2">
              <span className="text-[#64748B] block">Selector</span>
              <p className="text-[#334155] font-mono text-[11px] truncate">{issue.element_selector}</p>
            </div>
          )}
        </div>

        <div className="space-y-1.5 text-xs">
          <span className="text-[#0F172A] font-bold block">Diagnostic Evaluation</span>
          <p className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155] leading-relaxed">
            {issue.description}
          </p>
        </div>

        {issue.suggested_fix && (
          <div className="space-y-1.5 text-xs">
            <span className="text-emerald-700 font-bold flex items-center gap-1.5">
              <Wrench size={13} />
              <span>Recommended Correction</span>
            </span>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 leading-relaxed">
              {issue.suggested_fix}
            </div>
          </div>
        )}

        <div className="space-y-3 pt-3 border-t border-[#E2E8F0] text-xs">
          <div className="flex items-center justify-between gap-4">
            <label className="text-[#0F172A] font-bold">Update Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] font-medium focus:outline-none focus:border-indigo-500"
            >
              <option value="unresolved">Unresolved</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="ignored">Ignored</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[#0F172A] font-bold block">Resolution Notes / Action Taken</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detail changes made or rationale for resolution..."
              className="w-full px-3 py-2 rounded-xl bg-white border border-[#CBD5E1] text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E2E8F0]">
          <div>
            {issue.can_auto_fix && (
              <button
                type="button"
                disabled={isAutoFixing}
                onClick={handleAutoFix}
                className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-700 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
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
              className="px-4 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-xs font-semibold text-[#334155] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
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

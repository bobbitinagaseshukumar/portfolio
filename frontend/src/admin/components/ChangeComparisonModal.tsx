import React from 'react';
import { X, GitCompare, ArrowRight, PlusCircle, MinusCircle, Edit3 } from 'lucide-react';

interface ChangeComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  previousData: any;
  newData: any;
  summary?: string;
  onConfirmPublish?: () => void;
}

export const ChangeComparisonModal: React.FC<ChangeComparisonModalProps> = ({
  isOpen,
  onClose,
  title,
  previousData = {},
  newData = {},
  summary,
  onConfirmPublish,
}) => {
  if (!isOpen) return null;

  const allKeys = Array.from(
    new Set([...Object.keys(previousData || {}), ...Object.keys(newData || {})])
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/45 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex flex-col bg-white border border-[#CBD5E1] rounded-2xl w-full max-w-4xl max-h-[88vh] overflow-hidden shadow-2xl text-[#0F172A]">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <GitCompare size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">Visual Change Comparison</h3>
              <p className="text-xs text-[#64748B] truncate max-w-md">{title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison dialog"
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 rounded-lg transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {summary && (
          <div className="px-5 py-2.5 bg-indigo-50 border-b border-indigo-200 text-xs text-indigo-700 font-mono">
            {summary}
          </div>
        )}

        <div className="flex-1 p-5 overflow-y-auto space-y-3 bg-[#F8FAFC] text-xs">
          {allKeys.length === 0 ? (
            <p className="text-[#64748B] text-center py-10">No fields to compare</p>
          ) : (
            allKeys.map((key) => {
              const prev = previousData ? previousData[key] : undefined;
              const next = newData ? newData[key] : undefined;

              const isAdded = prev === undefined && next !== undefined;
              const isRemoved = prev !== undefined && next === undefined;
              const isModified = JSON.stringify(prev) !== JSON.stringify(next) && !isAdded && !isRemoved;
              const isUnchanged = !isAdded && !isRemoved && !isModified;

              if (isUnchanged) return null;

              return (
                <div
                  key={key}
                  className={`p-3.5 rounded-xl border transition-all bg-white ${
                    isAdded
                      ? 'border-emerald-300'
                      : isRemoved
                        ? 'border-rose-300'
                        : 'border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono font-bold text-[#0F172A] text-xs flex items-center gap-1.5">
                      {isAdded && <PlusCircle size={14} className="text-emerald-600" />}
                      {isRemoved && <MinusCircle size={14} className="text-rose-600" />}
                      {isModified && <Edit3 size={14} className="text-amber-600" />}
                      <span>{key}</span>
                    </span>

                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                        isAdded
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : isRemoved
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {isAdded ? 'Added' : isRemoved ? 'Removed' : 'Modified'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono">
                    <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] overflow-hidden">
                      <span className="text-[10px] text-[#64748B] uppercase block mb-1">Previous Value</span>
                      <pre className="text-rose-700 whitespace-pre-wrap break-all">
                        {prev !== undefined ? JSON.stringify(prev, null, 2) : '<undefined>'}
                      </pre>
                    </div>

                    <div className="p-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] overflow-hidden">
                      <span className="text-[10px] text-[#64748B] uppercase block mb-1">Staged New Value</span>
                      <pre className="text-emerald-700 whitespace-pre-wrap break-all">
                        {next !== undefined ? JSON.stringify(next, null, 2) : '<removed>'}
                      </pre>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between px-5 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-[#475569] hover:text-[#0F172A] transition cursor-pointer"
          >
            Close
          </button>

          {onConfirmPublish && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onConfirmPublish();
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>Accept &amp; Publish Changes</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChangeComparisonModal;

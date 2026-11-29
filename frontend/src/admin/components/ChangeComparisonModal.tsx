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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="flex flex-col bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-4xl max-h-[88vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-zinc-900 border-b border-zinc-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <GitCompare size={18} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Visual Change Comparison</h3>
              <p className="text-xs text-zinc-400 truncate max-w-md">{title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition"
          >
            <X size={18} />
          </button>
        </div>

        {summary && (
          <div className="px-5 py-2.5 bg-emerald-500/10 border-b border-emerald-500/20 text-xs text-emerald-400 font-mono">
            {summary}
          </div>
        )}

        {/* Diff List */}
        <div className="flex-1 p-5 overflow-y-auto space-y-3 bg-zinc-950 text-xs">
          {allKeys.length === 0 ? (
            <p className="text-zinc-500 text-center py-10">No fields to compare</p>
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
                  className={`p-3.5 rounded-xl border transition-all ${
                    isAdded
                      ? 'bg-emerald-500/5 border-emerald-500/30'
                      : isRemoved
                        ? 'bg-red-500/5 border-red-500/30'
                        : 'bg-zinc-900/60 border-zinc-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono font-semibold text-zinc-300 text-xs flex items-center gap-1.5">
                      {isAdded && <PlusCircle size={14} className="text-emerald-400" />}
                      {isRemoved && <MinusCircle size={14} className="text-red-400" />}
                      {isModified && <Edit3 size={14} className="text-amber-400" />}
                      <span>{key}</span>
                    </span>

                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        isAdded
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : isRemoved
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {isAdded ? 'Added' : isRemoved ? 'Removed' : 'Modified'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono">
                    <div className="p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-850 overflow-hidden">
                      <span className="text-[10px] text-zinc-500 uppercase block mb-1">Previous Value</span>
                      <pre className="text-red-400/90 whitespace-pre-wrap break-all">
                        {prev !== undefined ? JSON.stringify(prev, null, 2) : '<undefined>'}
                      </pre>
                    </div>

                    <div className="p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-850 overflow-hidden">
                      <span className="text-[10px] text-zinc-500 uppercase block mb-1">Staged New Value</span>
                      <pre className="text-emerald-400 whitespace-pre-wrap break-all">
                        {next !== undefined ? JSON.stringify(next, null, 2) : '<removed>'}
                      </pre>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 bg-zinc-900 border-t border-zinc-800 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs text-zinc-400 hover:text-white transition"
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
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition shadow-md flex items-center gap-1.5"
            >
              <span>Accept & Publish Changes</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChangeComparisonModal;

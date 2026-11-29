import React, { useState, useEffect } from 'react';
import {
  X,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  RefreshCw,
  Clock,
  Layers,
  FileCheck,
} from 'lucide-react';
import {
  backupService,
  type BackupRecord,
  type RestorePreviewRecord,
  type RestoreOperationRecord,
} from '../../services/backupService';

interface RestoreConfirmModalProps {
  backup: BackupRecord;
  onClose: () => void;
  onSuccess: (result: RestoreOperationRecord) => void;
}

export const RestoreConfirmModal: React.FC<RestoreConfirmModalProps> = ({
  backup,
  onClose,
  onSuccess,
}) => {
  const [preview, setPreview] = useState<RestorePreviewRecord | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState<boolean>(true);
  const [confirmText, setConfirmText] = useState<string>('');
  const [preRestoreSnapshot, setPreRestoreSnapshot] = useState<boolean>(true);
  const [isRestoring, setIsRestoring] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const fetchPreview = async () => {
      try {
        const res = await backupService.prepareRestore(backup.id);
        if (mounted) setPreview(res);
      } catch (err: any) {
        if (mounted) setErrorMessage(err.message || 'Failed to prepare restore analysis');
      } finally {
        if (mounted) setIsLoadingPreview(false);
      }
    };
    fetchPreview();
    return () => {
      mounted = false;
    };
  }, [backup.id]);

  const handleExecuteRestore = async () => {
    if (confirmText.trim().toUpperCase() !== 'RESTORE') return;
    setErrorMessage(null);
    setIsRestoring(true);

    try {
      const res = await backupService.executeRestore(backup.id, {
        preRestoreSnapshot,
      });
      onSuccess(res);
      onClose();
    } catch (err: any) {
      setErrorMessage(err.message || 'Restoration failed. Any active changes were rolled back.');
    } finally {
      setIsRestoring(false);
    }
  };

  const isConfirmed = confirmText.trim().toUpperCase() === 'RESTORE';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <RotateCcw size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold font-mono text-white">Disaster Recovery & Restore</h3>
              <p className="text-xs font-mono text-zinc-400">Restore website database records and configurations</p>
            </div>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 p-1">
            <X size={18} />
          </button>
        </div>

        {/* Selected Backup Summary Card */}
        <div className="p-4 rounded-xl bg-zinc-900 border border-zinc-800 space-y-2 text-xs font-mono">
          <div className="flex items-center justify-between">
            <span className="font-bold text-white text-sm truncate">{backup.title}</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {backup.backup_type}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-zinc-400 pt-1">
            <div className="flex items-center gap-1.5">
              <Clock size={12} className="text-zinc-500" />
              <span>{new Date(backup.created_at).toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Layers size={12} className="text-zinc-500" />
              <span>{backup.categories?.length || 0} Categories Included</span>
            </div>
          </div>
          {backup.checksum_sha256 && (
            <div className="pt-1 text-[11px] text-zinc-500 flex items-center gap-1 truncate font-mono">
              <FileCheck size={12} className="text-emerald-400 shrink-0" />
              <span className="truncate">SHA-256: {backup.checksum_sha256}</span>
            </div>
          )}
        </div>

        {/* Error Notice */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs font-mono text-rose-300 flex items-center gap-2">
            <AlertTriangle size={15} className="shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Restore Impact Analysis Preview */}
        {isLoadingPreview ? (
          <div className="p-6 text-center text-xs font-mono text-zinc-400 flex items-center justify-center gap-2">
            <RefreshCw size={14} className="animate-spin text-emerald-400" />
            <span>Evaluating database impact & dependency graph...</span>
          </div>
        ) : preview ? (
          <div className="space-y-3 text-xs font-mono">
            <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 text-amber-200 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-400">
                <AlertTriangle size={14} />
                <span>Restoration Impact Warning</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Restoring this backup will replace current database tables with the snapshot state.
                Approximately{' '}
                <span className="font-bold underline text-white">
                  {preview.potentialOverwritesCount} records
                </span>{' '}
                across <span className="font-bold text-white">{preview.affectedTables.length} tables</span> may be updated.
              </p>
            </div>

            {/* Mandatory Recovery Point Toggle */}
            <div className="p-3 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-400" />
                <div>
                  <p className="text-white font-medium">Create Pre-Restore Safety Snapshot</p>
                  <p className="text-[11px] text-zinc-500">
                    Captures current state as a recovery point before restoring (recommended)
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={preRestoreSnapshot}
                onChange={(e) => setPreRestoreSnapshot(e.target.checked)}
                className="accent-emerald-500 w-4 h-4 rounded cursor-pointer"
              />
            </div>

            {/* Explicit Confirmation Input */}
            <div className="space-y-1.5 pt-1">
              <label className="text-zinc-300 font-medium">
                Type <span className="text-rose-400 font-bold">RESTORE</span> below to confirm overwrite:
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="RESTORE"
                className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-700 font-bold tracking-wider focus:outline-none focus:border-rose-500/50"
              />
            </div>
          </div>
        ) : null}

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-mono text-zinc-300 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!isConfirmed || isRestoring || isLoadingPreview}
            onClick={handleExecuteRestore}
            className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-mono font-bold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isRestoring ? (
              <>
                <RefreshCw size={13} className="animate-spin" />
                <span>Restoring Database...</span>
              </>
            ) : (
              <>
                <RotateCcw size={13} />
                <span>Confirm & Execute Restore</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RestoreConfirmModal;

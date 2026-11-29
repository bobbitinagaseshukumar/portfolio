import React, { useState } from 'react';
import { X, Calendar, Clock, AlertCircle, Send } from 'lucide-react';
import { publishingService, type ScheduledItem } from '../../services/publishingService';

interface SchedulePublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: string;
  entityId?: string;
  defaultTitle?: string;
  payload: any;
  onSuccess: (scheduled: ScheduledItem) => void;
  onPublishNow?: () => void;
}

export const SchedulePublishModal: React.FC<SchedulePublishModalProps> = ({
  isOpen,
  onClose,
  entityType,
  entityId,
  defaultTitle = 'Scheduled Content Release',
  payload,
  onSuccess,
  onPublishNow,
}) => {
  const [title, setTitle] = useState<string>(defaultTitle);
  const [scheduledDate, setScheduledDate] = useState<string>(() => {
    // Tomorrow at 09:00 AM local time
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return d.toISOString().slice(0, 16);
  });
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduledDate || !title.trim()) return;

    try {
      setIsSubmitting(true);
      setError(null);

      const scheduledAtIso = new Date(scheduledDate).toISOString();
      const scheduled = await publishingService.schedulePublication({
        entityType,
        entityId,
        title: title.trim(),
        payload,
        scheduledAt: scheduledAtIso,
      });

      onSuccess(scheduled);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to schedule publication');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-zinc-900 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Calendar size={16} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Schedule Future Publication</h3>
              <p className="text-xs text-zinc-400">Automated background execution</p>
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
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSchedule} className="p-5 space-y-4 text-xs">
          <div>
            <label className="text-zinc-300 block mb-1 font-medium">Release Title / Label</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="text-zinc-300 block mb-1 font-medium flex items-center justify-between">
              <span>Publication Date & Time</span>
              <span className="text-[11px] text-zinc-500 font-mono">
                {Intl.DateTimeFormat().resolvedOptions().timeZone}
              </span>
            </label>
            <input
              type="datetime-local"
              required
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-100 focus:outline-none focus:border-emerald-500 font-mono"
            />
            <p className="text-[11px] text-zinc-500 mt-1">
              Changes will automatically go live at this exact timestamp without requiring an open browser tab.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-1">
            <span className="text-zinc-400 font-medium block">Target Section:</span>
            <span className="font-mono text-emerald-400 uppercase font-semibold">
              {entityType} ({entityId || 'global'})
            </span>
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-col gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-1.5 py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl transition shadow-md disabled:opacity-50"
            >
              <Clock size={14} />
              <span>{isSubmitting ? 'Scheduling...' : 'Confirm Scheduled Release'}</span>
            </button>

            {onPublishNow && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onPublishNow();
                }}
                className="w-full flex items-center justify-center gap-1.5 py-2 px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-medium rounded-xl border border-zinc-800 transition"
              >
                <Send size={13} className="text-emerald-400" />
                <span>Publish Immediately Instead</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default SchedulePublishModal;

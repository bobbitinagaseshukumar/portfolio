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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white border border-[#CBD5E1] rounded-2xl shadow-2xl overflow-hidden text-[#0F172A]">
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Calendar size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">Schedule Future Publication</h3>
              <p className="text-xs text-[#64748B]">Automated background execution</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close schedule modal"
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 rounded-lg transition cursor-pointer"
          >
            <X size={17} />
          </button>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border-b border-rose-200 text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSchedule} className="p-5 space-y-4 text-xs">
          <div>
            <label className="text-[#0F172A] block mb-1.5 font-bold">Release Title / Label</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#0F172A] focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="text-[#0F172A] block mb-1.5 font-bold flex items-center justify-between">
              <span>Publication Date &amp; Time</span>
              <span className="text-[11px] text-[#64748B] font-mono font-normal">
                {Intl.DateTimeFormat().resolvedOptions().timeZone}
              </span>
            </label>
            <input
              type="datetime-local"
              required
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
              className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#0F172A] focus:outline-none focus:border-indigo-500 font-mono"
            />
            <p className="text-[11px] text-[#64748B] mt-1.5">
              Changes will automatically go live at this exact timestamp.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
            <span className="text-[#64748B] font-medium block">Target Section:</span>
            <span className="font-mono text-indigo-600 uppercase font-bold">
              {entityType} ({entityId || 'global'})
            </span>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition shadow-xs disabled:opacity-50 cursor-pointer"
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
                className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 bg-white hover:bg-[#F8FAFC] text-[#334155] font-semibold rounded-xl border border-[#CBD5E1] transition cursor-pointer"
              >
                <Send size={13} className="text-emerald-600" />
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

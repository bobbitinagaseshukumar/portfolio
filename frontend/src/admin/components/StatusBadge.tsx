import React from 'react';

export type StatusVariant = 'published' | 'draft' | 'archived' | 'active' | 'pending' | 'success' | 'warning' | 'error';

interface StatusBadgeProps {
  status: string;
  variant?: StatusVariant;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  variant,
  size = 'md',
}) => {
  const lower = status.toLowerCase();
  const resolvedVariant: StatusVariant =
    variant ||
    (lower.includes('publish') || lower.includes('active') || lower.includes('read') || lower.includes('replied') || lower.includes('verified')
      ? 'published'
      : lower.includes('draft') || lower.includes('archived')
      ? lower.includes('archived')
        ? 'archived'
        : 'draft'
      : lower.includes('error') || lower.includes('fail')
      ? 'error'
      : lower.includes('warn') || lower.includes('unread')
      ? 'warning'
      : 'pending');

  const variantStyles: Record<StatusVariant, string> = {
    published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    draft: 'bg-amber-50 text-amber-700 border-amber-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    pending: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    archived: 'bg-slate-100 text-slate-600 border-slate-200',
    error: 'bg-rose-50 text-rose-700 border-rose-200',
  };

  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border ${sizeClass} ${variantStyles[resolvedVariant]}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      <span className="capitalize">{status}</span>
    </span>
  );
};

export default StatusBadge;

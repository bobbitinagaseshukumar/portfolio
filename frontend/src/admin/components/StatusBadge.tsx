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
  const resolvedVariant: StatusVariant =
    variant ||
    (status.toLowerCase().includes('publish') || status.toLowerCase().includes('active')
      ? 'published'
      : status.toLowerCase().includes('draft')
      ? 'draft'
      : status.toLowerCase().includes('error')
      ? 'error'
      : status.toLowerCase().includes('warn')
      ? 'warning'
      : 'pending');

  const variantStyles: Record<StatusVariant, string> = {
    published: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    active: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    success: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    draft: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    pending: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
    archived: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30',
    error: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
  };

  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium font-mono border ${sizeClass} ${variantStyles[resolvedVariant]}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      <span className="capitalize">{status}</span>
    </span>
  );
};

export default StatusBadge;

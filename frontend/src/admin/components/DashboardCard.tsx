import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive?: boolean;
    isNeutral?: boolean;
  };
  accentColor?: 'emerald' | 'cyan' | 'violet' | 'amber';
  onClick?: () => void;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentColor = 'emerald',
  onClick,
}) => {
  const colorMap = {
    emerald: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      text: 'text-emerald-400',
      glow: 'group-hover:border-emerald-500/40',
    },
    cyan: {
      bg: 'bg-cyan-500/10',
      border: 'border-cyan-500/20',
      text: 'text-cyan-400',
      glow: 'group-hover:border-cyan-500/40',
    },
    violet: {
      bg: 'bg-purple-500/10',
      border: 'border-purple-500/20',
      text: 'text-purple-400',
      glow: 'group-hover:border-purple-500/40',
    },
    amber: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      text: 'text-amber-400',
      glow: 'group-hover:border-amber-500/40',
    },
  };

  const style = colorMap[accentColor] || colorMap.emerald;

  return (
    <div
      onClick={onClick}
      className={`group relative p-5 rounded-xl bg-zinc-900/90 border border-zinc-800 transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:bg-zinc-800/80' : ''
      } ${style.glow}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            {title}
          </span>
          <div className="mt-2 text-2xl font-bold tracking-tight text-white font-mono">
            {value}
          </div>
          {subtitle && (
            <p className="mt-1 text-xs text-zinc-500">
              {subtitle}
            </p>
          )}
        </div>
        <div className={`p-2.5 rounded-lg border ${style.bg} ${style.border} ${style.text}`}>
          <Icon size={20} />
        </div>
      </div>

      {trend && (
        <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center gap-1.5 text-xs font-mono">
          <span
            className={
              trend.isNeutral
                ? 'text-zinc-400'
                : trend.isPositive
                ? 'text-emerald-400'
                : 'text-rose-400'
            }
          >
            {trend.value}
          </span>
          <span className="text-zinc-500">since last deployment</span>
        </div>
      )}
    </div>
  );
};

export default DashboardCard;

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
  accentColor?: 'emerald' | 'cyan' | 'violet' | 'amber' | 'indigo' | 'rose';
  onClick?: () => void;
}

export const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentColor = 'indigo',
  onClick,
}) => {
  const colorMap = {
    emerald: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-600',
      glow: 'hover:border-emerald-300',
      bar: 'from-emerald-500 to-teal-500',
    },
    cyan: {
      bg: 'bg-sky-50',
      border: 'border-sky-200',
      text: 'text-sky-600',
      glow: 'hover:border-sky-300',
      bar: 'from-sky-500 to-blue-500',
    },
    violet: {
      bg: 'bg-violet-50',
      border: 'border-violet-200',
      text: 'text-violet-600',
      glow: 'hover:border-violet-300',
      bar: 'from-violet-500 to-purple-500',
    },
    amber: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-600',
      glow: 'hover:border-amber-300',
      bar: 'from-amber-500 to-orange-500',
    },
    indigo: {
      bg: 'bg-indigo-50',
      border: 'border-indigo-200',
      text: 'text-indigo-600',
      glow: 'hover:border-indigo-300',
      bar: 'from-indigo-500 to-blue-600',
    },
    rose: {
      bg: 'bg-rose-50',
      border: 'border-rose-200',
      text: 'text-rose-600',
      glow: 'hover:border-rose-300',
      bar: 'from-rose-500 to-pink-500',
    },
  };

  const style = colorMap[accentColor] || colorMap.indigo;

  return (
    <div
      onClick={onClick}
      className={`group relative p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs transition-all duration-200 overflow-hidden ${
        onClick ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5' : ''
      } ${style.glow}`}
    >
      <div className={`absolute top-0 inset-x-0 h-1 bg-gradient-to-r ${style.bar} opacity-80`} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            {title}
          </span>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] font-mono">
            {value}
          </div>
          {subtitle && (
            <p className="mt-1 text-xs text-[#64748B]">
              {subtitle}
            </p>
          )}
        </div>
        <div className={`p-2.5 rounded-xl border ${style.bg} ${style.border} ${style.text} shrink-0`}>
          <Icon size={20} />
        </div>
      </div>

      {trend && (
        <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center gap-1.5 text-xs font-medium">
          <span
            className={
              trend.isNeutral
                ? 'text-[#64748B]'
                : trend.isPositive
                ? 'text-emerald-600 font-semibold'
                : 'text-rose-600 font-semibold'
            }
          >
            {trend.value}
          </span>
        </div>
      )}
    </div>
  );
};

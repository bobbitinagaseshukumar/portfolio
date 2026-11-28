import React from 'react';

interface LoadingSkeletonProps {
  count?: number;
  type?: 'card' | 'row' | 'block';
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  count = 3,
  type = 'card',
  className = '',
}) => {
  const items = Array.from({ length: count });

  if (type === 'row') {
    return (
      <div className={`space-y-3 ${className}`}>
        {items.map((_, i) => (
          <div
            key={i}
            className="h-12 w-full rounded-lg bg-zinc-800/40 animate-pulse border border-zinc-800/60"
          />
        ))}
      </div>
    );
  }

  if (type === 'block') {
    return (
      <div
        className={`h-40 w-full rounded-xl bg-zinc-800/40 animate-pulse border border-zinc-800/60 ${className}`}
      />
    );
  }

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {items.map((_, i) => (
        <div
          key={i}
          className="p-5 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-3 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="h-3 w-20 rounded bg-zinc-800" />
            <div className="h-8 w-8 rounded-lg bg-zinc-800" />
          </div>
          <div className="h-7 w-28 rounded bg-zinc-800" />
          <div className="h-3 w-36 rounded bg-zinc-800" />
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Failed to load data',
  message = 'An unexpected network error occurred while communicating with the portfolio API.',
  onRetry,
}) => {
  return (
    <div className="p-6 rounded-xl bg-red-950/20 border border-red-500/30 text-center space-y-3 my-4">
      <div className="w-10 h-10 mx-auto rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
        <AlertCircle size={20} />
      </div>
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="text-xs text-zinc-400 max-w-md mx-auto font-mono leading-relaxed">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-mono text-zinc-200 transition-colors"
        >
          <RefreshCw size={13} />
          Retry Request
        </button>
      )}
    </div>
  );
};

export default ErrorState;

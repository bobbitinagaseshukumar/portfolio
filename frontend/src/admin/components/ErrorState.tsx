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
    <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-3 my-4 shadow-2xs">
      <div className="w-11 h-11 mx-auto rounded-xl bg-white border border-rose-200 flex items-center justify-center text-rose-600 shadow-2xs">
        <AlertCircle size={20} />
      </div>
      <h3 className="text-sm font-bold text-[#0F172A]">{title}</h3>
      <p className="text-xs text-rose-700 max-w-md mx-auto leading-relaxed">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-rose-100/60 border border-rose-200 text-xs font-bold text-rose-700 transition-colors cursor-pointer"
        >
          <RefreshCw size={13} />
          Retry Request
        </button>
      )}
    </div>
  );
};

export default ErrorState;

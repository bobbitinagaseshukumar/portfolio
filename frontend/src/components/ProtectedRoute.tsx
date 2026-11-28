import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'super_admin' | 'editor' | 'viewer';
}

/**
 * ProtectedRoute Component:
 * Guards sensitive admin routes, redirecting unauthenticated users to /admin/login
 * and blocking non-permitted roles without unauthorized content flashes.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { admin, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#040706] flex items-center justify-center p-6 text-zinc-400 font-mono text-xs">
        <div className="flex flex-col items-center gap-3">
          <div className="w-5 h-5 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
          <span className="text-zinc-500">Restoring administrator session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (requiredRole && admin?.role !== requiredRole && admin?.role !== 'super_admin') {
    return (
      <div className="min-h-screen bg-[#040706] flex items-center justify-center p-6 text-zinc-200 font-mono">
        <div className="w-full max-w-md p-8 rounded-2xl bg-zinc-950 border border-red-500/30 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 mx-auto rounded-xl bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-400">
            <ShieldAlert size={24} />
          </div>
          <h2 className="text-lg font-bold text-white">Insufficient Permissions</h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Your role (<span className="text-emerald-400">{admin?.role}</span>) does not have access to this resource. Super administrator authority is required.
          </p>
          <a
            href="/admin/dashboard"
            className="inline-block px-5 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-emerald-400 text-xs font-semibold border border-zinc-700 transition-colors"
          >
            Return to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;

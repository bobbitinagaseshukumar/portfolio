import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  ExternalLink,
  Shield,
  LogOut,
  ChevronDown,
  Sparkles,
  Wand2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { apiClient, type HealthResponse } from '../../services/apiClient';
import { AdminBreadcrumbs } from './AdminBreadcrumbs';

interface AdminTopbarProps {
  onToggleMobileSidebar: () => void;
  onOpenQuickSearch?: () => void;
}

export const AdminTopbar: React.FC<AdminTopbarProps> = ({
  onToggleMobileSidebar,
  onOpenQuickSearch,
}) => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const checkHealth = async () => {
    setCheckingHealth(true);
    try {
      const res = await apiClient.get<any>('/v1/health');
      const data = res?.data && typeof res.data === 'object' ? res.data : res;
      if (data && typeof data === 'object') {
        setHealth(data as HealthResponse);
        setHealthError(null);
      } else {
        setHealthError('Unable to verify API status');
      }
    } catch {
      setHealthError('API unreachable');
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const userEmail = admin?.email || 'nagaseshukumarbobbiti@gmail.com';
  const isHealthy = Boolean(health && !healthError);

  return (
    <header className="h-16 px-4 md:px-6 bg-white/95 border-b border-[#E2E8F0] backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-20 text-left">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          aria-label="Open Navigation Sidebar"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <AdminBreadcrumbs />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <Link
          to="/admin/dashboard/website-editor"
          className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 text-indigo-700 hover:border-indigo-400 text-xs font-bold transition-all shadow-2xs"
        >
          <Wand2 size={13} className="text-indigo-600" />
          <span>Visual Editor</span>
        </Link>

        <button
          onClick={onOpenQuickSearch}
          className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#64748B] hover:border-indigo-400 hover:text-[#0F172A] transition-all cursor-pointer shadow-2xs"
          aria-label="Quick Search"
        >
          <Search size={14} className="text-[#64748B]" />
          <span className="hidden sm:inline">Quick Find...</span>
          <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-white text-[10px] text-[#475569] font-mono border border-[#E2E8F0]">
            Ctrl K
          </kbd>
        </button>

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-indigo-400 text-xs font-bold text-[#0F172A] hover:text-indigo-600 transition-all shadow-2xs"
          title="Open Live Website"
        >
          <span>Live Site</span>
          <ExternalLink size={12} className="opacity-70" />
        </a>

        <div className="relative">
          <button
            onClick={() => {
              const next = !notificationsOpen;
              setNotificationsOpen(next);
              setProfileOpen(false);
              if (next) checkHealth();
            }}
            className="relative p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] border border-[#E2E8F0] transition-colors cursor-pointer"
            title="Live System Status"
            aria-label="Live System Status"
          >
            <Bell size={16} />
            <span
              className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-2 ring-white ${
                isHealthy ? 'bg-emerald-500' : healthError ? 'bg-amber-500' : 'bg-slate-400'
              }`}
            />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-[#CBD5E1] p-4 shadow-2xl z-50">
              <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
                <span className="font-extrabold text-[#0F172A] text-xs uppercase tracking-wider font-mono">
                  Backend Telemetry
                </span>
                <button
                  onClick={checkHealth}
                  disabled={checkingHealth}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  <RefreshCw size={11} className={checkingHealth ? 'animate-spin' : ''} />
                  Refresh
                </button>
              </div>

              <div className="py-3 space-y-2.5">
                {isHealthy ? (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="text-emerald-800 font-bold text-xs flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-600" />
                      <span>API Connected ({health?.status || 'ok'})</span>
                    </div>
                    <div className="text-[#475569] text-[11px] mt-1">
                      Service: {health?.service || 'portfolio-backend'} • Checked just now
                    </div>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <div className="text-amber-900 font-bold text-xs flex items-center gap-1.5">
                      <AlertTriangle size={14} className="text-amber-600" />
                      <span>Status Check: {healthError || 'Checking...'}</span>
                    </div>
                    <div className="text-amber-800 text-[11px] mt-1">
                      Verify backend availability before publishing changes.
                    </div>
                  </div>
                )}

                <Link
                  to="/admin/messages"
                  onClick={() => setNotificationsOpen(false)}
                  className="block p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 hover:bg-indigo-50 transition-colors"
                >
                  <div className="text-indigo-900 font-bold text-xs flex items-center gap-1.5">
                    <Sparkles size={13} className="text-indigo-600" />
                    <span>Open Inquiries Inbox</span>
                  </div>
                  <div className="text-[#475569] text-[11px] mt-0.5">
                    Review visitor &amp; recruiter submissions stored in Neon.
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] hover:border-indigo-400 transition-all cursor-pointer"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-600 to-[#315EFB] text-white flex items-center justify-center font-extrabold text-xs">
              NS
            </div>
            <div className="hidden md:block text-left text-xs leading-none">
              <span className="font-extrabold text-[#0F172A] block truncate max-w-[125px]">
                Naga Seshu Kumar
              </span>
              <span className="text-[10px] text-[#64748B] font-mono mt-0.5 block">
                Super Admin
              </span>
            </div>
            <ChevronDown size={14} className="text-[#64748B]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white border border-[#CBD5E1] p-2.5 shadow-2xl z-50">
              <div className="p-2.5 border-b border-[#F1F5F9] mb-1">
                <span className="block text-xs font-extrabold text-[#0F172A] truncate">
                  {userEmail}
                </span>
                <span className="block text-[10px] font-mono text-[#64748B]">
                  Role: Super Administrator
                </span>
              </div>

              <Link
                to="/admin/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
              >
                <Shield size={14} className="text-indigo-600" />
                <span>Account Profile</span>
              </Link>

              <Link
                to="/admin/website-settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
              >
                <Sparkles size={14} className="text-violet-600" />
                <span>Website Settings</span>
              </Link>

              <div className="pt-2 border-t border-[#F1F5F9] mt-2">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default AdminTopbar;

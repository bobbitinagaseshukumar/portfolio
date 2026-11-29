import React, { useState } from 'react';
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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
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

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const userEmail = admin?.email || 'nagaseshukumarbobbiti@gmail.com';

  return (
    <header className="h-16 px-4 md:px-6 bg-white/95 border-b border-[#E2E8F0] backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-20 text-left">
      {/* Left Area: Mobile Menu Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
          aria-label="Open Navigation Sidebar"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <AdminBreadcrumbs />
        </div>
      </div>

      {/* Right Area: Visual Editor Link, Search, Notifications, Profile Menu */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Visual Editor Shortcut Button */}
        <Link
          to="/admin/dashboard/website-editor"
          className="hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 text-indigo-700 hover:border-indigo-400 text-xs font-bold transition-all shadow-2xs hover:scale-102"
        >
          <Wand2 size={13} className="text-indigo-600" />
          <span>Visual Editor</span>
        </Link>

        {/* Quick Search Button (⌘K) */}
        <button
          onClick={onOpenQuickSearch}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs text-[#64748B] hover:border-[#94A3B8] hover:text-[#0F172A] transition-all cursor-pointer shadow-2xs"
        >
          <Search size={14} className="text-[#94A3B8]" />
          <span>Quick Find...</span>
          <kbd className="px-1.5 py-0.5 rounded bg-white text-[10px] text-[#475569] font-mono border border-[#E2E8F0]">
            ⌘K
          </kbd>
        </button>

        {/* Live Site Preview Link */}
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#CBD5E1] hover:border-indigo-400 text-xs font-bold text-[#0F172A] hover:text-indigo-600 transition-all shadow-2xs"
          title="Open Live Website"
        >
          <span>Live Site</span>
          <ExternalLink size={12} className="opacity-60" />
        </a>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] border border-[#E2E8F0] transition-colors cursor-pointer"
            title="System Alerts & Notifications"
          >
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-3xl bg-white border border-[#CBD5E1] p-5 shadow-2xl z-50 animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
                <span className="font-extrabold text-[#0F172A] text-xs uppercase tracking-wider font-mono">
                  System Alerts
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  All Systems Operational
                </span>
              </div>

              <div className="py-3 space-y-2.5">
                <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-200">
                  <div className="text-emerald-800 font-bold text-xs flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-emerald-600" />
                    <span>Neon PostgreSQL Synchronized</span>
                  </div>
                  <div className="text-[#64748B] text-[11px] mt-0.5">
                    Live connection verified with active read/write replica.
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-indigo-50/60 border border-indigo-200">
                  <div className="text-indigo-800 font-bold text-xs flex items-center gap-1.5">
                    <Sparkles size={13} className="text-indigo-600" />
                    <span>Theme &amp; Typography Active</span>
                  </div>
                  <div className="text-[#64748B] text-[11px] mt-0.5">
                    Pure White Minimal canvas with dynamic section overrides.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-2xl bg-[#F8FAFC] border border-[#CBD5E1] hover:border-indigo-400 transition-all cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-[#315EFB] text-white flex items-center justify-center font-extrabold text-xs">
              NS
            </div>
            <div className="hidden md:block text-left text-xs leading-none">
              <span className="font-extrabold text-[#0F172A] block truncate max-w-[130px]">
                Naga Seshu Kumar
              </span>
              <span className="text-[10px] text-[#64748B] font-mono mt-0.5 block">
                Super Admin
              </span>
            </div>
            <ChevronDown size={14} className="text-[#94A3B8]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-3xl bg-white border border-[#CBD5E1] p-3 shadow-2xl z-50 animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="p-3 border-b border-[#F1F5F9] mb-1">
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
                <Sparkles size={14} className="text-purple-600" />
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

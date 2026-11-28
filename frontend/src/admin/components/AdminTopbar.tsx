import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Sun,
  Moon,
  Search,
  Bell,
  ExternalLink,
  Shield,
  LogOut,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdminTheme } from '../context/AdminThemeContext';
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
  const { theme, toggleTheme } = useAdminTheme();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <header className="h-16 px-4 md:px-6 bg-zinc-950/80 border-b border-zinc-850 backdrop-blur-md flex items-center justify-between gap-4 sticky top-0 z-20">
      {/* Left Area: Mobile Menu Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-850 transition-colors"
          aria-label="Open Navigation Sidebar"
        >
          <Menu size={20} />
        </button>

        <AdminBreadcrumbs />
      </div>

      {/* Right Area: Search, Theme Toggle, Notifications, User Menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick Search Button */}
        <button
          onClick={onOpenQuickSearch}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-400 hover:border-zinc-700 transition-colors"
        >
          <Search size={14} />
          <span>Quick Find...</span>
          <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-[10px] text-zinc-400 border border-zinc-700">
            ⌘K
          </kbd>
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-colors"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={17} className="text-amber-400" /> : <Moon size={17} className="text-cyan-400" />}
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-colors"
            title="System Notifications"
          >
            <Bell size={17} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-zinc-950" />
          </button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-zinc-900 border border-zinc-800 p-4 shadow-2xl z-50 text-xs font-mono animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                <span className="font-bold text-white uppercase">System Alerts</span>
                <span className="text-[10px] text-emerald-400">All Systems Nominal</span>
              </div>
              <div className="py-3 space-y-2.5">
                <div className="p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80">
                  <div className="text-emerald-400 font-semibold text-[11px]">
                    256-Bit Session Verified
                  </div>
                  <div className="text-zinc-400 text-[10px] mt-0.5">
                    Logged in as Naga Seshu Kumar ({admin?.role || 'super_admin'})
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-zinc-950/60 border border-zinc-800/80">
                  <div className="text-cyan-400 font-semibold text-[11px]">
                    3D Engine Operational
                  </div>
                  <div className="text-zinc-400 text-[10px] mt-0.5">
                    Three.js / WebGL Chapter pipeline active
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* View Live Site Shortcut */}
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-850 text-emerald-400 text-xs font-mono border border-zinc-800 transition-colors"
        >
          <ExternalLink size={13} />
          <span>Live Site</span>
        </Link>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-850 border border-zinc-800 text-xs font-mono transition-colors"
          >
            <div className="w-6 h-6 rounded-lg bg-emerald-500 text-black font-extrabold flex items-center justify-center text-[11px]">
              NK
            </div>
            <span className="hidden sm:inline font-bold text-white">Seshu</span>
            <ChevronDown size={13} className="text-zinc-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-zinc-900 border border-zinc-800 p-2 shadow-2xl z-50 text-xs font-mono animate-in fade-in slide-in-from-top-1 duration-150">
              <div className="p-3 border-b border-zinc-800">
                <div className="font-bold text-white">{admin?.fullName || 'Naga Seshu Kumar'}</div>
                <div className="text-[11px] text-zinc-400 truncate mt-0.5">
                  {admin?.email || 'nagaseshukumarbobbiti@gmail.com'}
                </div>
                <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 capitalize">
                  {admin?.role?.replace('_', ' ') || 'Super Administrator'}
                </span>
              </div>

              <div className="py-1">
                <Link
                  to="/admin/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  <Shield size={14} className="text-emerald-400" />
                  <span>Profile Credentials</span>
                </Link>
                <Link
                  to="/admin/website-settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  <Sparkles size={14} className="text-cyan-400" />
                  <span>System Configuration</span>
                </Link>
              </div>

              <div className="pt-1 border-t border-zinc-800">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors text-left"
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

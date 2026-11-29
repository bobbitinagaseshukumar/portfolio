import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  GraduationCap,
  Code,
  FolderGit2,
  Briefcase,
  Trophy,
  Award,
  FileText,
  Files,
  Image,
  Mail,
  Sliders,
  History,
  LogOut,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Shield,
  Sparkles,
  X,
  Radio,
  BarChart3,
  ShieldCheck,
  Database,
  Inbox,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  unreadMessagesCount?: number;
}

interface NavItem {
  name: string;
  path: string;
  icon: React.ElementType;
  badge?: string | number;
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Core Management',
    items: [
      { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
      { name: 'Backups & Recovery', path: '/admin/backups', icon: Database },
      { name: 'Quality & Compliance', path: '/admin/quality', icon: ShieldCheck },
      { name: 'Analytics & Monitoring', path: '/admin/analytics', icon: BarChart3 },
      { name: 'Publishing & Drafts', path: '/admin/publishing', icon: Radio },
      { name: 'Activity Logs', path: '/admin/activity-logs', icon: History },
      { name: 'Website Settings', path: '/admin/website-settings', icon: Sliders },
    ],
  },
  {
    title: 'Portfolio Content',
    items: [
      { name: 'Profile Details', path: '/admin/profile', icon: User },
      { name: 'Education', path: '/admin/education', icon: GraduationCap },
      { name: 'Skills Matrix', path: '/admin/skills', icon: Code },
      { name: 'Projects Showcase', path: '/admin/projects', icon: FolderGit2 },
      { name: 'Work Experience', path: '/admin/experience', icon: Briefcase },
      { name: 'Achievements', path: '/admin/achievements', icon: Trophy },
      { name: 'Certifications', path: '/admin/certifications', icon: Award },
      { name: 'Resume Curriculum', path: '/admin/resumes', icon: FileText },
      { name: 'Files & Documents', path: '/admin/files', icon: Files },
      { name: 'Media Library', path: '/admin/media', icon: Image },
    ],
  },
  {
    title: 'Communications',
    items: [
      { name: 'Email Center', path: '/admin/emails', icon: Mail, badge: 'Unified' },
      { name: 'Contact Messages', path: '/admin/messages', icon: Inbox, badge: 'Active' },
    ],
  },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  unreadMessagesCount,
}) => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-zinc-950 border-r border-zinc-850 select-none">
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-zinc-850 shrink-0">
        <Link
          to="/admin/dashboard"
          className="flex items-center gap-2.5 overflow-hidden"
          onClick={onCloseMobile}
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Shield size={18} />
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="text-xs font-extrabold tracking-wider text-white font-mono flex items-center gap-1.5">
                <span>SESHU ADMIN</span>
                <Sparkles size={11} className="text-emerald-400" />
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">
                PORTFOLIO PLATFORM
              </span>
            </div>
          )}
        </Link>

        {/* Mobile Close Button */}
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
        >
          <X size={18} />
        </button>

        {/* Desktop Collapse Toggle */}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1.5 rounded-lg text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 transition-colors"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-6 custom-scrollbar">
        {NAV_GROUPS.map((group, gIdx) => (
          <div key={gIdx} className="space-y-1">
            {!collapsed && (
              <h4 className="px-3 text-[10px] font-bold font-mono uppercase tracking-wider text-zinc-500">
                {group.title}
              </h4>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `group relative flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-mono transition-all duration-150 ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-300 font-semibold border border-emerald-500/30 shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
                    }`
                  }
                  title={collapsed ? item.name : undefined}
                >
                  <Icon size={17} className="shrink-0" />
                  {!collapsed && (
                    <span className="flex-1 truncate">{item.name}</span>
                  )}
                  {!collapsed && (item.badge || (item.name === 'Contact Messages' && unreadMessagesCount)) && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      {unreadMessagesCount || item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </div>

      {/* User Footer Card */}
      <div className="p-3 border-t border-zinc-850 shrink-0 space-y-2 bg-zinc-950/80">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-mono text-zinc-400 hover:text-emerald-400 hover:bg-zinc-900 border border-zinc-850 transition-colors"
          title={collapsed ? 'View Live Site' : undefined}
        >
          <ExternalLink size={15} className="shrink-0" />
          {!collapsed && <span className="truncate">View Live Portfolio</span>}
        </Link>

        <div className="flex items-center justify-between p-2 rounded-xl bg-zinc-900/60 border border-zinc-850">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-7 h-7 rounded-lg bg-emerald-500 text-black font-extrabold flex items-center justify-center text-xs shrink-0 font-mono">
              NK
            </div>
            {!collapsed && (
              <div className="flex flex-col truncate">
                <span className="text-xs font-bold text-white truncate font-mono">
                  {admin?.fullName || 'Naga Seshu Kumar'}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono capitalize">
                  {admin?.role?.replace('_', ' ') || 'Super Admin'}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors shrink-0"
            title="Sign Out"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed top-0 left-0 bottom-0 z-30 transition-all duration-200 ease-in-out ${
          collapsed ? 'w-18' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="lg:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm transition-opacity"
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`lg:hidden fixed top-0 left-0 bottom-0 z-50 w-72 max-w-[85vw] transform transition-transform duration-200 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
};

export default AdminSidebar;

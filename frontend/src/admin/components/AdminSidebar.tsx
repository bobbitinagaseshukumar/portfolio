import React, { useState, useMemo } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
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
  ChevronDown,
  Shield,
  Sparkles,
  X,
  Radio,
  BarChart3,
  ShieldCheck,
  Database,
  Inbox,
  Type,
  Palette,
  Share2,
  Compass,
  Layers,
  Eye,
  Wand2,
  Search,
  Globe,
  MonitorCheck,
  SlidersHorizontal,
  LayoutTemplate,
  Maximize2,
  FileSpreadsheet,
  Activity,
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
  id: string;
  name: string;
  path: string;
  icon: React.ElementType;
  badge?: string | number;
  badgeColor?: string;
  keywords?: string[];
}

interface NavCategory {
  id: string;
  title: string;
  icon: React.ElementType;
  color: string;
  items: NavItem[];
}

const CATEGORIES: NavCategory[] = [
  {
    id: 'overview',
    title: 'Overview',
    icon: LayoutDashboard,
    color: 'text-blue-600 bg-blue-50',
    items: [
      { id: 'dashboard', name: 'Dashboard Home', path: '/admin/dashboard', icon: LayoutDashboard },
      { id: 'status', name: 'Website Health', path: '/admin/quality', icon: Activity, badge: 'Live', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
      { id: 'activity', name: 'Recent Activity', path: '/admin/activity-logs', icon: History },
      { id: 'analytics', name: 'Traffic & Events', path: '/admin/analytics', icon: BarChart3 },
    ],
  },
  {
    id: 'builder',
    title: 'Website Builder',
    icon: LayoutTemplate,
    color: 'text-indigo-600 bg-indigo-50',
    items: [
      { id: 'editor', name: 'Visual Website Editor', path: '/admin/dashboard/website-editor', icon: Wand2, badge: 'Studio', badgeColor: 'bg-indigo-600 text-white font-bold' },
      { id: 'sections', name: 'Section Architecture', path: '/admin/sections', icon: Layers, badge: 'Live Reorder' },
      { id: 'navigation', name: 'Navigation Menu', path: '/admin/navigation', icon: Compass },
      { id: 'preview', name: 'Live Website Preview', path: '/admin/publishing', icon: Eye },
    ],
  },
  {
    id: 'content',
    title: 'Content Management',
    icon: FolderGit2,
    color: 'text-emerald-600 bg-emerald-50',
    items: [
      { id: 'profile', name: 'Profile & Bio', path: '/admin/profile', icon: User },
      { id: 'links', name: 'Social & Coding Profiles', path: '/admin/content/social-links', icon: Share2, badge: 'Dynamic' },
      { id: 'projects', name: 'Projects Showcase', path: '/admin/projects', icon: FolderGit2 },
      { id: 'skills', name: 'Technical Skills Matrix', path: '/admin/skills', icon: Code },
      { id: 'education', name: 'Education & Academics', path: '/admin/education', icon: GraduationCap },
      { id: 'experience', name: 'Work & Journey', path: '/admin/experience', icon: Briefcase },
      { id: 'achievements', name: 'Honors & Laurels', path: '/admin/achievements', icon: Trophy },
      { id: 'certifications', name: 'Verified Credentials', path: '/admin/certifications', icon: Award },
      { id: 'resumes', name: 'Curriculum Vitae', path: '/admin/resumes', icon: FileText },
    ],
  },
  {
    id: 'appearance',
    title: 'Design & Appearance',
    icon: Palette,
    color: 'text-purple-600 bg-purple-50',
    items: [
      { id: 'appearance-center', name: 'Appearance Studio', path: '/admin/appearance', icon: SlidersHorizontal, badge: 'All-in-One' },
      { id: 'themes', name: 'Theme Builder & Tokens', path: '/admin/appearance/themes', icon: Palette, badge: 'Tokens' },
      { id: 'fonts', name: 'Typography & Fonts', path: '/admin/appearance/fonts', icon: Type, badge: 'AI Generator' },
      { id: 'colors', name: 'Color Palette & Accents', path: '/admin/appearance/colors', icon: Sparkles },
      { id: 'components', name: 'Component Styles', path: '/admin/appearance/components', icon: Maximize2 },
    ],
  },
  {
    id: 'media',
    title: 'Media & Assets',
    icon: Image,
    color: 'text-amber-600 bg-amber-50',
    items: [
      { id: 'files', name: 'Files & Storage', path: '/admin/files', icon: Files },
      { id: 'media-library', name: 'Media Library', path: '/admin/media', icon: Image },
      { id: 'documents', name: 'Documents & PDFs', path: '/admin/documents', icon: FileSpreadsheet },
    ],
  },
  {
    id: 'communication',
    title: 'Communication',
    icon: Mail,
    color: 'text-cyan-600 bg-cyan-50',
    items: [
      { id: 'messages', name: 'Contact Inquiries', path: '/admin/messages', icon: Inbox, badge: 'Inbox' },
      { id: 'emails', name: 'Email Delivery Center', path: '/admin/emails', icon: Mail },
    ],
  },
  {
    id: 'optimization',
    title: 'Website Optimization',
    icon: MonitorCheck,
    color: 'text-rose-600 bg-rose-50',
    items: [
      { id: 'quality', name: 'Quality & Web Vitals', path: '/admin/quality', icon: ShieldCheck },
      { id: 'publishing-ctrl', name: 'Publishing & Drafts', path: '/admin/publishing', icon: Radio },
    ],
  },
  {
    id: 'system',
    title: 'System Management',
    icon: Sliders,
    color: 'text-slate-600 bg-slate-100',
    items: [
      { id: 'settings', name: 'Website Settings & SEO', path: '/admin/website-settings', icon: Sliders },
      { id: 'backups', name: 'Backups & Recovery', path: '/admin/backups', icon: Database },
      { id: 'logs', name: 'Security Audit Logs', path: '/admin/activity-logs', icon: Shield },
    ],
  },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { logout, admin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    overview: true,
    builder: true,
    content: true,
    appearance: true,
    media: false,
    communication: false,
    optimization: false,
    system: false,
  });

  const [searchQuery, setSearchQuery] = useState('');

  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId],
    }));
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  // Filtered categories based on instant search
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return CATEGORIES;
    const q = searchQuery.toLowerCase();
    return CATEGORIES.map((cat) => {
      const matchingItems = cat.items.filter(
        (i) => i.name.toLowerCase().includes(q) || i.path.toLowerCase().includes(q)
      );
      return {
        ...cat,
        items: matchingItems,
      };
    }).filter((cat) => cat.items.length > 0);
  }, [searchQuery]);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E2E8F0] select-none text-left">
      
      {/* 1. Header / Monogram & Studio Branding */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#E2E8F0] shrink-0">
        <Link to="/admin/dashboard" className="flex items-center gap-3 min-w-0 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#315EFB] via-[#6366F1] to-[#06B6D4] text-white flex items-center justify-center font-extrabold text-sm tracking-wider shadow-md shadow-[#315EFB]/20 shrink-0 group-hover:scale-105 transition-transform">
            NS
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="font-extrabold text-sm text-[#0F172A] tracking-tight block truncate">
                Admin Control Studio
              </span>
              <span className="text-[10px] font-mono text-[#64748B] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Neon Cloud Connected</span>
              </span>
            </div>
          )}
        </Link>

        {/* Toggle Collapse Button (Desktop) */}
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>

        {/* Close Button (Mobile) */}
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9]"
        >
          <X size={20} />
        </button>
      </div>

      {/* 2. Visual Editor Quick Banner (Highlight) */}
      {!collapsed && (
        <div className="px-3 pt-3 pb-1">
          <Link
            to="/admin/dashboard/website-editor"
            className="flex items-center justify-between p-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-[#315EFB] to-cyan-600 text-white shadow-md shadow-indigo-600/20 hover:shadow-lg hover:shadow-indigo-600/30 transition-all group"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
                <Wand2 size={16} className="text-white group-hover:rotate-12 transition-transform" />
              </div>
              <div>
                <span className="block text-xs font-extrabold tracking-tight">
                  Visual Website Editor
                </span>
                <span className="block text-[10px] text-white/80 font-mono">
                  Live Canvas &amp; Inspector
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-white/25 text-[10px] font-mono font-bold">
              Open Studio →
            </span>
          </Link>
        </div>
      )}

      {/* 3. Search Bar */}
      {!collapsed && (
        <div className="px-3 py-2 border-b border-[#F1F5F9]">
          <div className="relative flex items-center">
            <Search size={14} className="absolute left-3 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search tools &amp; modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-7 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-indigo-600 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 text-[#94A3B8] hover:text-[#0F172A]"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* 4. Categorized Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {filteredCategories.map((category) => {
          const isExpanded = expandedCategories[category.id] !== false || !!searchQuery.trim();

          return (
            <div key={category.id} className="space-y-1">
              {!collapsed ? (
                <button
                  onClick={() => toggleCategory(category.id)}
                  className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[11px] font-mono font-bold uppercase tracking-wider text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-4 h-4 rounded flex items-center justify-center ${category.color}`}>
                      <category.icon size={11} />
                    </span>
                    <span>{category.title}</span>
                  </div>
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${isExpanded ? 'rotate-0' : '-rotate-90'}`}
                  />
                </button>
              ) : (
                <div className="flex justify-center py-1">
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center ${category.color}`}>
                    <category.icon size={13} />
                  </span>
                </div>
              )}

              {/* Items */}
              {(isExpanded || collapsed) && (
                <div className="space-y-0.5">
                  {category.items.map((item) => {
                    const isActive = location.pathname === item.path;

                    return (
                      <NavLink
                        key={item.id}
                        to={item.path}
                        title={collapsed ? item.name : undefined}
                        onClick={onCloseMobile}
                        className={({ isActive: matchActive }) =>
                          `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${
                            matchActive || isActive
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-2xs'
                              : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                          } ${collapsed ? 'justify-center px-2' : ''}`
                        }
                      >
                        <item.icon
                          size={16}
                          className={`shrink-0 transition-transform group-hover:scale-110 ${
                            isActive ? 'text-indigo-600' : 'text-[#64748B]'
                          }`}
                        />
                        {!collapsed && (
                          <div className="flex-1 flex items-center justify-between min-w-0">
                            <span className="truncate">{item.name}</span>
                            {item.badge && (
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border ${
                                  item.badgeColor || 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 5. Footer Profile & Live Link Strip */}
      <div className="p-3 border-t border-[#E2E8F0] space-y-2 bg-[#F8FAFC] shrink-0">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#0F172A] bg-white border border-[#CBD5E1] hover:border-indigo-400 hover:text-indigo-600 transition-all shadow-2xs justify-center"
        >
          <Globe size={14} className="text-indigo-600" />
          {!collapsed && <span>View Live Website</span>}
          <ExternalLink size={12} className="opacity-60" />
        </a>

        <div className="flex items-center justify-between pt-1">
          {!collapsed && (
            <div className="min-w-0 pr-2">
              <span className="block text-xs font-bold text-[#0F172A] truncate">
                {admin?.email || 'nagaseshukumarbobbiti@gmail.com'}
              </span>
              <span className="block text-[10px] font-mono text-[#64748B]">Super Admin</span>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            title="Sign out of Admin Studio"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:block h-screen sticky top-0 transition-all duration-300 z-30 ${
          collapsed ? 'w-20' : 'w-72'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs animate-in fade-in"
            onClick={onCloseMobile}
          />
          <div className="relative w-80 max-w-[85vw] h-full shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;

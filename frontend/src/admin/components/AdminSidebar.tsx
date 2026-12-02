import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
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
  Crop,
  Upload,
  Film,
  HardDrive,
  Link2,
  Terminal,
  Phone,
  Send,
  KeyRound,
  Settings,
  ToggleRight,
  Smartphone,
  MousePointerClick,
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
      { id: 'quick-stats', name: 'Quick Stats', path: '/admin/dashboard?view=stats', icon: BarChart3 },
      { id: 'recent-activity', name: 'Recent Activity', path: '/admin/activity-logs', icon: History },
      { id: 'draft-published', name: 'Draft vs Published Status', path: '/admin/publishing', icon: Radio },
      { id: 'system-health', name: 'System Health', path: '/admin/quality', icon: Activity, badge: 'Live', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    ],
  },
  {
    id: 'builder',
    title: 'Website Builder',
    icon: LayoutTemplate,
    color: 'text-indigo-600 bg-indigo-50',
    items: [
      { id: 'editor', name: 'Visual Website Editor', path: '/admin/dashboard/website-editor', icon: Wand2, badge: 'Studio', badgeColor: 'bg-indigo-600 text-white font-bold' },
      { id: 'preview', name: 'Live Website Preview', path: '/admin/publishing?view=preview', icon: Eye },
      { id: 'sections', name: 'Section Order & Layout', path: '/admin/sections', icon: Layers, badge: 'Reorder' },
      { id: 'visibility', name: 'Homepage Visibility', path: '/admin/website-builder/visibility', icon: ToggleRight, badge: 'New', badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
      { id: 'navigation', name: 'Navigation Menu', path: '/admin/navigation', icon: Compass },
      { id: 'publishing-versions', name: 'Publishing & Versions', path: '/admin/publishing', icon: ShieldCheck },
    ],
  },
  {
    id: 'content',
    title: 'Content Management',
    icon: FolderGit2,
    color: 'text-emerald-600 bg-emerald-50',
    items: [
      { id: 'profile', name: 'Profile & About', path: '/admin/profile', icon: User },
      { id: 'skills', name: 'Skills', path: '/admin/skills', icon: Code },
      { id: 'projects', name: 'Projects', path: '/admin/projects', icon: FolderGit2 },
      { id: 'education', name: 'Education', path: '/admin/education', icon: GraduationCap },
      { id: 'experience', name: 'Experience', path: '/admin/experience', icon: Briefcase },
      { id: 'achievements', name: 'Achievements', path: '/admin/achievements', icon: Trophy },
      { id: 'certifications', name: 'Certificates', path: '/admin/certifications', icon: Award },
      { id: 'resumes', name: 'Resume', path: '/admin/resumes', icon: FileText },
      { id: 'contact', name: 'Contact', path: '/admin/messages', icon: Inbox },
    ],
  },
  {
    id: 'media',
    title: 'Media Management',
    icon: Image,
    color: 'text-amber-600 bg-amber-50',
    items: [
      { id: 'media-dashboard', name: 'Media Dashboard', path: '/admin/media/dashboard', icon: Files, badge: 'Center' },
      { id: 'image-library', name: 'Image Library', path: '/admin/media/images', icon: Image },
      { id: 'upload-images', name: 'Upload Images', path: '/admin/media/upload', icon: Upload },
      { id: 'image-crop', name: 'Image Crop & Editor', path: '/admin/media/crop', icon: Crop },
      { id: 'pdf-documents', name: 'PDF & Documents', path: '/admin/media/documents', icon: FileSpreadsheet },
      { id: 'video-library', name: 'Video Library', path: '/admin/media/videos', icon: Film },
      { id: 'upload-history', name: 'Upload History', path: '/admin/media/history', icon: History },
      { id: 'storage-mgmt', name: 'Storage Management', path: '/admin/media/storage', icon: HardDrive },
    ],
  },
  {
    id: 'links',
    title: 'Website Links',
    icon: Link2,
    color: 'text-sky-600 bg-sky-50',
    items: [
      { id: 'links-dashboard', name: 'All Links', path: '/admin/links', icon: Link2, badge: 'All' },
      { id: 'links-social', name: 'Social Links', path: '/admin/links/social', icon: Share2 },
      { id: 'links-coding', name: 'Coding Profiles', path: '/admin/links/coding', icon: Terminal },
      { id: 'links-project', name: 'Project Links', path: '/admin/links/projects', icon: FolderGit2 },
      { id: 'links-contact', name: 'Contact Links', path: '/admin/links/contact', icon: Phone },
      { id: 'links-custom', name: 'Custom Links', path: '/admin/links/custom', icon: Globe },
    ],
  },
  {
    id: 'appearance',
    title: 'Appearance',
    icon: Palette,
    color: 'text-purple-600 bg-purple-50',
    items: [
      { id: 'colors', name: 'Colors', path: '/admin/appearance/colors', icon: Sparkles, badge: 'Tokens' },
      { id: 'themes', name: 'Themes', path: '/admin/appearance/themes', icon: Palette },
      { id: 'fonts', name: 'Typography', path: '/admin/appearance/fonts', icon: Type },
      { id: 'theme-presets', name: 'Theme Presets', path: '/admin/appearance/themes?tab=presets', icon: Layers },
      { id: 'components', name: 'Component Styling', path: '/admin/appearance/components', icon: Maximize2 },
      { id: 'layout-settings', name: 'Layout Settings', path: '/admin/appearance', icon: SlidersHorizontal },
    ],
  },
  {
    id: 'analytics',
    title: 'Traffic & Events',
    icon: BarChart3,
    color: 'text-violet-600 bg-violet-50',
    items: [
      { id: 'analytics-dashboard', name: 'Analytics Dashboard', path: '/admin/analytics', icon: BarChart3 },
      { id: 'traffic-overview', name: 'Traffic Overview', path: '/admin/analytics?tab=overview', icon: Activity },
      { id: 'page-views', name: 'Page Views', path: '/admin/analytics?tab=pages', icon: Eye },
      { id: 'visitors-devices', name: 'Visitors & Devices', path: '/admin/analytics?tab=devices', icon: Smartphone },
      { id: 'custom-events', name: 'Custom Events', path: '/admin/analytics?tab=events', icon: MousePointerClick },
      { id: 'live-activity', name: 'Live Activity', path: '/admin/analytics?tab=live', icon: Radio, badge: 'Fast', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    ],
  },
  {
    id: 'email',
    title: 'Email Management',
    icon: Mail,
    color: 'text-cyan-600 bg-cyan-50',
    items: [
      { id: 'contact-messages', name: 'Contact Messages', path: '/admin/messages', icon: Inbox, badge: 'Inbox' },
      { id: 'email-logs', name: 'Email Logs', path: '/admin/emails?tab=logs', icon: History },
      { id: 'email-templates', name: 'Email Templates', path: '/admin/emails?tab=templates', icon: Mail },
      { id: 'smtp-delivery', name: 'SMTP / Delivery Status', path: '/admin/emails?tab=settings', icon: MonitorCheck },
      { id: 'test-email', name: 'Test Email', path: '/admin/emails?tab=test', icon: Send },
    ],
  },
  {
    id: 'security',
    title: 'Account & Security',
    icon: Shield,
    color: 'text-rose-600 bg-rose-50',
    items: [
      { id: 'admin-profile', name: 'Admin Profile', path: '/admin/profile', icon: User },
      { id: 'security-audit', name: 'Login & Audit Logs', path: '/admin/activity-logs', icon: Shield },
      { id: 'auth-access', name: 'Access & Accessibility', path: '/admin/website-settings?tab=accessibility', icon: KeyRound },
    ],
  },
  {
    id: 'system',
    title: 'System Settings',
    icon: Settings,
    color: 'text-slate-600 bg-slate-100',
    items: [
      { id: 'website-settings', name: 'Website Settings', path: '/admin/website-settings', icon: Sliders },
      { id: 'seo-settings', name: 'SEO Settings', path: '/admin/website-settings?tab=seo', icon: Globe },
      { id: 'backups', name: 'Backups & Restore', path: '/admin/backups', icon: Database },
      { id: 'storage-status', name: 'Environment & Storage Status', path: '/admin/media/storage', icon: HardDrive },
      { id: 'system-logs', name: 'System Logs', path: '/admin/activity-logs', icon: History },
    ],
  },
];

const EXPANDED_STORAGE_KEY = 'admin_sidebar_expanded_v2';

const DEFAULT_EXPANDED: Record<string, boolean> = {
  overview: true,
  builder: true,
  content: true,
  media: true,
  links: true,
  appearance: false,
  analytics: true,
  email: false,
  security: false,
  system: false,
};

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { logout, admin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(EXPANDED_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_EXPANDED, ...JSON.parse(saved) };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_EXPANDED;
  });

  const [searchQuery, setSearchQuery] = useState('');

  // Auto-expand the category containing the currently active route
  useEffect(() => {
    const fullPath = `${location.pathname}${location.search}`;
    const matchingCategory = CATEGORIES.find((cat) =>
      cat.items.some(
        (item) =>
          item.path === fullPath ||
          (item.path === location.pathname && !location.search) ||
          location.pathname.startsWith(`${item.path}/`)
      )
    );
    if (matchingCategory && expandedCategories[matchingCategory.id] === false) {
      setExpandedCategories((prev) => {
        const next = { ...prev, [matchingCategory.id]: true };
        try {
          localStorage.setItem(EXPANDED_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    }
  }, [location.pathname, location.search]);

  const toggleCategory = (catId: string) => {
    setExpandedCategories((prev) => {
      const next = { ...prev, [catId]: !prev[catId] };
      try {
        localStorage.setItem(EXPANDED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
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
      <nav
        aria-label="Admin Navigation"
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-3 space-y-2.5"
      >
        {filteredCategories.map((category) => {
          const isExpanded = expandedCategories[category.id] !== false || !!searchQuery.trim();
          const currentFull = `${location.pathname}${location.search}`;
          const hasActiveChild = category.items.some(
            (i) => i.path === currentFull || (i.path === location.pathname && !location.search)
          );

          return (
            <div key={category.id} className="space-y-1">
              {!collapsed ? (
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() => toggleCategory(category.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    hasActiveChild
                      ? 'text-[#0F172A] bg-[#F1F5F9]'
                      : 'text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${category.color}`}>
                      <category.icon size={12} />
                    </span>
                    <span className="truncate">{category.title}</span>
                  </div>
                  <ChevronDown
                    size={14}
                    className={`shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-0' : '-rotate-90'}`}
                  />
                </button>
              ) : (
                <div className="flex justify-center py-1">
                  <span className={`w-6 h-6 rounded-lg flex items-center justify-center ${category.color}`}>
                    <category.icon size={13} />
                  </span>
                </div>
              )}

              {/* Nested Subsections */}
              {(isExpanded || collapsed) && (
                <div className={collapsed ? 'space-y-0.5' : 'space-y-0.5 ml-3 pl-2.5 border-l border-[#E2E8F0]'}>
                  {category.items.map((item) => {
                    const isExactMatch = item.path.includes('?')
                      ? currentFull === item.path
                      : location.pathname === item.path && (!location.search || !category.items.some((s) => s.path === currentFull));

                    return (
                      <Link
                        key={item.id}
                        to={item.path}
                        title={collapsed ? item.name : undefined}
                        onClick={onCloseMobile}
                        className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all group ${
                          isExactMatch
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/80 shadow-2xs'
                            : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-transparent'
                        } ${collapsed ? 'justify-center px-2' : ''}`}
                      >
                        <item.icon
                          size={15}
                          className={`shrink-0 transition-transform group-hover:scale-110 ${
                            isExactMatch ? 'text-indigo-600' : 'text-[#64748B]'
                          }`}
                        />
                        {!collapsed && (
                          <div className="flex-1 flex items-center justify-between min-w-0 gap-1.5">
                            <span className="truncate">{item.name}</span>
                            {item.badge && (
                              <span
                                className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold border shrink-0 ${
                                  item.badgeColor || 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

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
      {/* Desktop Fixed Sidebar inside h-dvh App Shell */}
      <aside
        id="admin-desktop-sidebar"
        className={`hidden lg:flex flex-col h-full shrink-0 overflow-hidden transition-all duration-300 z-30 ${
          collapsed ? 'w-20' : 'w-72'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Backdrop & Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Admin Navigation Drawer">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative w-80 max-w-[85vw] h-full shadow-2xl overflow-hidden z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default AdminSidebar;

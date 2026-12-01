import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  Type,
  Palette,
  Share2,
  Sliders,
  Compass,
  Layers,
  FileText,
  User,
  GraduationCap,
  Code,
  FolderGit2,
  Briefcase,
  Trophy,
  Award,
  History,
  BarChart3,
  ShieldCheck,
  Database,
  Mail,
  ArrowRight,
  Wand2,
  FolderOpen,
  Rocket,
} from 'lucide-react';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchEntry {
  title: string;
  category: 'Overview' | 'Appearance' | 'Content' | 'Settings' | 'System' | 'Communications';
  path: string;
  keywords: string;
  icon: React.ElementType;
}

const SEARCH_CATALOG: SearchEntry[] = [
  { title: 'Visual Website Editor (3-Pane Studio)', category: 'Overview', path: '/admin/dashboard/website-editor', keywords: 'visual editor live preview inspector sections layout style', icon: Wand2 },
  { title: 'Typography & Fonts', category: 'Appearance', path: '/admin/appearance/fonts', keywords: 'fonts typography google fonts ai font generator weights headings', icon: Type },
  { title: 'Theme Builder & Design Tokens', category: 'Appearance', path: '/admin/appearance/themes', keywords: 'themes color scheme white minimal tokens accents layout styles', icon: Palette },
  { title: 'Social & Custom Links', category: 'Content', path: '/admin/content/social-links', keywords: 'social links github linkedin leetcode codechef email phone custom platforms', icon: Share2 },
  { title: 'Navigation Menu Manager', category: 'Content', path: '/admin/navigation', keywords: 'navigation menu navbar links anchors header reorder', icon: Compass },
  { title: 'Page & Section Manager', category: 'Content', path: '/admin/sections', keywords: 'sections pages hero about skills projects experience education achievements contact order', icon: Layers },
  { title: 'Profile & Personal Details', category: 'Content', path: '/admin/profile', keywords: 'profile bio name avatar location college degree cgpa', icon: User },
  { title: 'Education & Academics', category: 'Content', path: '/admin/education', keywords: 'education vignan lara college degree btech csm cgpa', icon: GraduationCap },
  { title: 'Technical Skills Matrix', category: 'Content', path: '/admin/skills', keywords: 'skills python react typescript node machine learning categories', icon: Code },
  { title: 'Featured Projects Showcase', category: 'Content', path: '/admin/projects', keywords: 'projects repository github live demo tags screenshots', icon: FolderGit2 },
  { title: 'Work Experience & Internships', category: 'Content', path: '/admin/experience', keywords: 'experience internships work roles engineering companies', icon: Briefcase },
  { title: 'Honors & Achievements', category: 'Content', path: '/admin/achievements', keywords: 'achievements hackathons ranks honors awards', icon: Trophy },
  { title: 'Licenses & Certifications', category: 'Content', path: '/admin/certifications', keywords: 'certifications aws google cloud deeplearning credentials verified', icon: Award },
  { title: 'Resumes & CV Manager', category: 'Content', path: '/admin/resumes', keywords: 'resume cv curriculum vitae pdf download preview', icon: FileText },
  { title: 'Media & Files Library', category: 'Content', path: '/admin/files', keywords: 'files media images upload pdf storage assets', icon: FolderOpen },
  { title: 'Global Website & SEO Settings', category: 'Settings', path: '/admin/website-settings', keywords: 'website settings seo meta open graph favicon logo analytics', icon: Sliders },
  { title: 'Publishing & Live Versions', category: 'System', path: '/admin/publishing', keywords: 'publish snapshot version rollback deploy live', icon: Rocket },
  { title: 'Activity Logs & Audit History', category: 'System', path: '/admin/activity-logs', keywords: 'activity logs audit actions timestamps security admin history', icon: History },
  { title: 'Analytics & Visitor Telemetry', category: 'System', path: '/admin/analytics', keywords: 'analytics traffic pageviews vitals errors performance', icon: BarChart3 },
  { title: 'Quality & Full-Site Health Engine', category: 'System', path: '/admin/quality', keywords: 'quality inspection health check broken links responsive', icon: ShieldCheck },
  { title: 'Backups & Snapshot Recovery', category: 'System', path: '/admin/backups', keywords: 'backups recovery snapshots database restore neon postgres', icon: Database },
  { title: 'Inquiries & Contact Messages', category: 'Communications', path: '/admin/messages', keywords: 'messages inquiries inbox contact form replies', icon: Mail },
  { title: 'Email Center & Automation', category: 'Communications', path: '/admin/emails', keywords: 'email templates delivery brevo smtp notifications subscribers', icon: Mail },
];

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    if (!query.trim()) return SEARCH_CATALOG;
    const q = query.toLowerCase();
    return SEARCH_CATALOG.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        onClose();
        navigate(filtered[selectedIndex].path);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, navigate, onClose]);

  const handleSelect = (path: string) => {
    onClose();
    navigate(path);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 p-4 bg-slate-900/35 backdrop-blur-xs animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#CBD5E1] rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden text-[#0F172A] animate-in zoom-in-95">
        <div className="p-4 border-b border-[#E2E8F0] flex items-center gap-3 bg-[#F8FAFC]">
          <Search size={18} className="text-indigo-500 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Jump to editor, fonts, themes, projects, messages, or settings..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent border-none outline-none text-sm text-[#0F172A] placeholder-[#94A3B8] font-medium"
          />
          <button
            onClick={onClose}
            aria-label="Close quick search"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#E2E8F0]/60 transition cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs font-medium text-[#64748B]">
              No matching modules or settings found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === selectedIndex;
              return (
                <button
                  key={item.path}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => handleSelect(item.path)}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition ${
                    active
                      ? 'bg-indigo-50 border border-indigo-200 text-indigo-950'
                      : 'border border-transparent hover:bg-[#F8FAFC] text-[#334155]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`p-2 rounded-lg shrink-0 ${
                        active ? 'bg-indigo-600 text-white shadow-xs' : 'bg-[#F1F5F9] text-indigo-600'
                      }`}
                    >
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-[#0F172A] truncate">{item.title}</div>
                      <div className="text-[11px] font-mono text-[#64748B] truncate">
                        {item.category} • {item.path}
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    size={14}
                    className={`shrink-0 transition-transform ${active ? 'text-indigo-600 translate-x-0.5' : 'text-[#94A3B8]'}`}
                  />
                </button>
              );
            })
          )}
        </div>

        <div className="p-2.5 px-4 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-[11px] font-mono text-[#64748B]">
          <div className="flex items-center gap-3">
            <span>
              Navigate: <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#CBD5E1] text-[10px]">↑</kbd>{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#CBD5E1] text-[10px]">↓</kbd>
            </span>
            <span>
              Open: <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#CBD5E1] text-[10px]">↵</kbd>
            </span>
          </div>
          <span>
            Close: <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#CBD5E1] text-[10px]">ESC</kbd>
          </span>
        </div>
      </div>
    </div>
  );
};

export default QuickSearchModal;

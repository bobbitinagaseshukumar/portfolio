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
} from 'lucide-react';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchEntry {
  title: string;
  category: 'Appearance' | 'Content' | 'Settings' | 'Analytics & System' | 'Communications';
  path: string;
  keywords: string;
  icon: React.ElementType;
}

const SEARCH_CATALOG: SearchEntry[] = [
  // Appearance
  { title: 'Typography & Fonts', category: 'Appearance', path: '/admin/appearance/fonts', keywords: 'fonts typography google fonts ai font generator weights headings', icon: Type },
  { title: 'Theme Builder & Design Tokens', category: 'Appearance', path: '/admin/appearance/themes', keywords: 'themes color scheme pure white minimal dark layout styles versioning rollback', icon: Palette },
  // Content & Links
  { title: 'Social & Custom Links', category: 'Content', path: '/admin/content/social-links', keywords: 'social links github linkedin leetcode codechef email phone custom platforms categories', icon: Share2 },
  { title: 'Navigation Menu Manager', category: 'Content', path: '/admin/navigation', keywords: 'navigation menu navbar links anchors header dropdowns reorder', icon: Compass },
  { title: 'Page & Section Manager', category: 'Content', path: '/admin/sections', keywords: 'sections pages hero about skills projects experience education achievements contact order visibility spacing', icon: Layers },
  { title: 'Profile & Personal Details', category: 'Content', path: '/admin/profile', keywords: 'profile bio name avatar location college degree cgpa', icon: User },
  { title: 'Education & Academics', category: 'Content', path: '/admin/education', keywords: 'education vignan lara college degree btech csm cgpa', icon: GraduationCap },
  { title: 'Technical Skills Matrix', category: 'Content', path: '/admin/skills', keywords: 'skills python react typescript node machine learning categories matrix', icon: Code },
  { title: 'Featured Projects Showcase', category: 'Content', path: '/admin/projects', keywords: 'projects repository github live demo tags screenshots showcase', icon: FolderGit2 },
  { title: 'Work Experience & Internships', category: 'Content', path: '/admin/experience', keywords: 'experience internships work roles engineering companies', icon: Briefcase },
  { title: 'Honors & Achievements', category: 'Content', path: '/admin/achievements', keywords: 'achievements hackathons ranks honors competitive programming', icon: Trophy },
  { title: 'Licenses & Certifications', category: 'Content', path: '/admin/certifications', keywords: 'certifications aws google cloud deeplearning credentials verified', icon: Award },
  { title: 'Curriculum Vitae / Resumes', category: 'Content', path: '/admin/resumes', keywords: 'resume cv curriculum vitae pdf download preview', icon: FileText },
  // Settings
  { title: 'Global Website & SEO Settings', category: 'Settings', path: '/admin/website-settings', keywords: 'website settings seo meta open graph og image favicon logo robots sitemap accessibility contrast font scale', icon: Sliders },
  // System & Analytics
  { title: 'Activity Logs & Audit History', category: 'Analytics & System', path: '/admin/activity-logs', keywords: 'activity logs audit actions timestamps security admin history', icon: History },
  { title: 'Analytics & Visitor Telemetry', category: 'Analytics & System', path: '/admin/analytics', keywords: 'analytics traffic pageviews vitals errors device insights performance', icon: BarChart3 },
  { title: 'Quality & Full-Site Health Engine', category: 'Analytics & System', path: '/admin/quality', keywords: 'quality inspection health check broken links compliance', icon: ShieldCheck },
  { title: 'Backups & Snapshot Recovery', category: 'Analytics & System', path: '/admin/backups', keywords: 'backups recovery snapshots database restore neon postgres', icon: Database },
  // Communications
  { title: 'Email Center & Automation', category: 'Communications', path: '/admin/emails', keywords: 'email templates delivery brevo smtp notifications dispatch', icon: Mail },
];

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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

  const handleSelect = (path: string) => {
    onClose();
    navigate(path);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden text-zinc-100 animate-in zoom-in-95">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-zinc-800 flex items-center gap-3">
          <Search size={18} className="text-zinc-400 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search fonts, themes, social links, settings, or pages..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent border-none outline-none text-sm text-white placeholder-zinc-500 font-sans"
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-zinc-500 hover:text-white hover:bg-zinc-800 transition"
          >
            <X size={16} />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-zinc-850">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-zinc-500">
              No matching modules or settings found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.path}
                  onClick={() => handleSelect(item.path)}
                  className={`p-3 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition ${
                    idx === selectedIndex ? 'bg-zinc-800 text-white' : 'hover:bg-zinc-850 text-zinc-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="p-2 rounded-lg bg-zinc-950 text-emerald-400 shrink-0">
                      <Icon size={16} />
                    </span>
                    <div>
                      <div className="font-semibold text-xs text-white">{item.title}</div>
                      <div className="text-[10px] font-mono text-zinc-500">{item.category} • {item.path}</div>
                    </div>
                  </div>
                  <ArrowRight size={14} className="text-zinc-500 shrink-0" />
                </div>
              );
            })
          )}
        </div>

        {/* Keyboard Hints Footer */}
        <div className="p-2.5 px-4 bg-zinc-950 border-t border-zinc-850 flex items-center justify-between text-[11px] font-mono text-zinc-500">
          <div className="flex items-center gap-2">
            <span>Navigate: <kbd className="px-1 rounded bg-zinc-850 border border-zinc-800 text-[9px]">↑</kbd> <kbd className="px-1 rounded bg-zinc-850 border border-zinc-800 text-[9px]">↓</kbd></span>
            <span>Select: <kbd className="px-1 rounded bg-zinc-850 border border-zinc-800 text-[9px]">↵</kbd></span>
          </div>
          <span>Close: <kbd className="px-1 rounded bg-zinc-850 border border-zinc-800 text-[9px]">ESC</kbd></span>
        </div>
      </div>
    </div>
  );
};

export default QuickSearchModal;

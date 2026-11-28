import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const ROUTE_LABELS: Record<string, string> = {
  admin: 'Admin',
  dashboard: 'Dashboard',
  profile: 'Profile Details',
  education: 'Education',
  skills: 'Skills Matrix',
  projects: 'Projects Showcase',
  experience: 'Work Experience',
  achievements: 'Achievements',
  certifications: 'Certifications',
  resume: 'Resume Curriculum',
  documents: 'Documents Storage',
  media: 'Media Library',
  messages: 'Contact Messages',
  'website-settings': 'Website Settings',
  'activity-logs': 'Security Activity Logs',
};

export const AdminBreadcrumbs: React.FC = () => {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono" aria-label="Breadcrumb">
      <Link
        to="/admin/dashboard"
        className="flex items-center gap-1 text-zinc-400 hover:text-emerald-400 transition-colors"
      >
        <Home size={13} />
        <span className="hidden sm:inline">Admin</span>
      </Link>

      {segments.map((seg, idx) => {
        if (seg === 'admin') return null;
        const path = `/${segments.slice(0, idx + 1).join('/')}`;
        const isLast = idx === segments.length - 1;
        const label = ROUTE_LABELS[seg] || seg.replace(/-/g, ' ');

        return (
          <React.Fragment key={path}>
            <ChevronRight size={12} className="text-zinc-600 shrink-0" />
            {isLast ? (
              <span className="text-emerald-400 font-semibold capitalize truncate max-w-[150px]">
                {label}
              </span>
            ) : (
              <Link to={path} className="hover:text-emerald-400 transition-colors capitalize">
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default AdminBreadcrumbs;

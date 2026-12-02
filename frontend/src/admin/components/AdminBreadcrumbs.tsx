import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const ROUTE_LABELS: Record<string, string> = {
  admin: 'Admin',
  dashboard: 'Dashboard',
  'website-editor': 'Visual Website Editor',
  'website-builder': 'Website Builder',
  visibility: 'Homepage Visibility',
  sections: 'Sections & Layout',
  navigation: 'Navigation Menu',
  'social-links': 'Social & Custom Links',
  links: 'Website Links',
  social: 'Social Links',
  coding: 'Coding Profiles',
  contact: 'Contact Links',
  custom: 'Custom Links',
  profile: 'Profile Details',
  education: 'Education',
  skills: 'Skills Matrix',
  projects: 'Projects Showcase',
  experience: 'Work Experience',
  achievements: 'Achievements',
  certifications: 'Certificates',
  resumes: 'Resumes & CVs',
  resume: 'Resume Curriculum',
  files: 'Files & Media Library',
  documents: 'PDF & Documents',
  media: 'Media Management',
  images: 'Image Library',
  upload: 'Upload Images',
  crop: 'Image Crop & Editor',
  videos: 'Video Library',
  history: 'Upload History',
  storage: 'Storage Management',
  messages: 'Inquiries Inbox',
  emails: 'Email Management',
  appearance: 'Appearance',
  colors: 'Colors',
  fonts: 'Typography',
  themes: 'Themes & Presets',
  components: 'Component Styling',
  content: 'Content Management',
  publishing: 'Publishing & Versions',
  quality: 'System Health & Quality',
  analytics: 'Traffic & Events',
  backups: 'Backups & Recovery',
  'website-settings': 'Website Settings',
  'activity-logs': 'Activity & Security Logs',
};

export const AdminBreadcrumbs: React.FC = () => {
  const location = useLocation();
  const segments = location.pathname.split('/').filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]" aria-label="Breadcrumb">
      <Link
        to="/admin/dashboard"
        className="flex items-center gap-1.5 text-[#64748B] hover:text-indigo-600 transition-colors shrink-0"
      >
        <Home size={14} className="text-indigo-500" />
        <span className="hidden sm:inline font-semibold">Studio</span>
      </Link>

      {segments.map((seg, idx) => {
        if (seg === 'admin') return null;
        const path = `/${segments.slice(0, idx + 1).join('/')}`;
        const isLast = idx === segments.length - 1;
        const label = ROUTE_LABELS[seg] || seg.replace(/-/g, ' ');

        return (
          <React.Fragment key={path}>
            <ChevronRight size={13} className="text-[#CBD5E1] shrink-0" />
            {isLast ? (
              <span className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-200/80 text-indigo-700 font-bold capitalize truncate max-w-[180px] sm:max-w-[260px]">
                {label}
              </span>
            ) : (
              <Link
                to={path}
                className="hover:text-indigo-600 transition-colors capitalize truncate max-w-[140px]"
              >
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

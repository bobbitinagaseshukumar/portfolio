import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { AdminTopbar } from './AdminTopbar';
import { ToastProvider } from './Toast';
import { AdminThemeProvider } from '../context/AdminThemeContext';
import { QuickSearchModal } from './QuickSearchModal';

export const AdminLayout: React.FC = () => {
  const { pathname } = useLocation();
  const isVisualEditor = pathname.includes('website-editor');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, []);

  return (
    <AdminThemeProvider>
      <ToastProvider>
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex overflow-x-hidden selection:bg-indigo-600 selection:text-white">
          <AdminSidebar
            collapsed={collapsed || isVisualEditor}
            onToggleCollapse={() => setCollapsed(!collapsed)}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />

          <div className="flex-1 flex flex-col min-w-0">
            <AdminTopbar
              onToggleMobileSidebar={() => setMobileOpen(!mobileOpen)}
              onOpenQuickSearch={() => setIsSearchOpen(true)}
            />

            <main
              className={
                isVisualEditor
                  ? 'flex-1 p-0 w-full min-h-0 flex flex-col overflow-hidden'
                  : 'flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto'
              }
            >
              <Outlet />
            </main>

            <QuickSearchModal
              isOpen={isSearchOpen}
              onClose={() => setIsSearchOpen(false)}
            />

            {!isVisualEditor && (
              <footer className="py-4 px-6 border-t border-[#E2E8F0] bg-white/80 text-center text-xs font-mono text-[#64748B]">
                Portfolio Control Center • Naga Seshu Kumar • Neon PostgreSQL CMS
              </footer>
            )}
          </div>
        </div>
      </ToastProvider>
    </AdminThemeProvider>
  );
};

export default AdminLayout;

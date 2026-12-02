import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { AdminTopbar } from './AdminTopbar';
import { ToastProvider } from './Toast';
import { AdminThemeProvider } from '../context/AdminThemeContext';
import { QuickSearchModal } from './QuickSearchModal';

export const AdminLayout: React.FC = () => {
  const { pathname, search } = useLocation();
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

  // Lock background scroll while mobile sidebar drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  // Reset independent main scroll container and close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
    const mainEl = document.getElementById('admin-main-scroll');
    if (mainEl) {
      mainEl.scrollTop = 0;
    }
  }, [pathname, search]);

  return (
    <AdminThemeProvider>
      <ToastProvider>
        <div className="h-dvh w-full bg-[#F8FAFC] text-[#0F172A] flex overflow-hidden selection:bg-indigo-600 selection:text-white">
          <AdminSidebar
            collapsed={collapsed || isVisualEditor}
            onToggleCollapse={() => setCollapsed(!collapsed)}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />

          <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
            <AdminTopbar
              onToggleMobileSidebar={() => setMobileOpen(!mobileOpen)}
              onOpenQuickSearch={() => setIsSearchOpen(true)}
            />

            <main
              id="admin-main-scroll"
              className={
                isVisualEditor
                  ? 'flex-1 p-0 w-full min-h-0 flex flex-col overflow-hidden'
                  : 'flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-4 sm:p-6 lg:p-8'
              }
            >
              <div
                className={
                  isVisualEditor
                    ? 'flex-1 min-h-0 flex flex-col w-full'
                    : 'max-w-7xl w-full mx-auto min-h-full flex flex-col'
                }
              >
                <div className={isVisualEditor ? 'flex-1 min-h-0 flex flex-col' : 'flex-1'}>
                  <Outlet />
                </div>

                {!isVisualEditor && (
                  <footer className="mt-8 py-4 border-t border-[#E2E8F0] text-center text-xs font-mono text-[#64748B] shrink-0">
                    Portfolio Control Center • Naga Seshu Kumar • Neon PostgreSQL CMS
                  </footer>
                )}
              </div>
            </main>

            <QuickSearchModal
              isOpen={isSearchOpen}
              onClose={() => setIsSearchOpen(false)}
            />
          </div>
        </div>
      </ToastProvider>
    </AdminThemeProvider>
  );
};

export default AdminLayout;

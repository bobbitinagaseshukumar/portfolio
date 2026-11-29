import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';
import { AdminTopbar } from './AdminTopbar';
import { ToastProvider } from './Toast';
import { AdminThemeProvider } from '../context/AdminThemeContext';
import { QuickSearchModal } from './QuickSearchModal';

export const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <AdminThemeProvider>
      <ToastProvider>
        <div className="min-h-screen bg-[#060908] text-zinc-100 flex selection:bg-emerald-500 selection:text-black">
          {/* Collapsible Reusable Sidebar */}
          <AdminSidebar
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed(!collapsed)}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
          />

          {/* Main Area */}
          <div
            className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ease-in-out ${
              collapsed ? 'lg:pl-18' : 'lg:pl-64'
            }`}
          >
            {/* Topbar Navigation */}
            <AdminTopbar
              onToggleMobileSidebar={() => setMobileOpen(!mobileOpen)}
              onOpenQuickSearch={() => setIsSearchOpen(true)}
            />

            {/* Page Content Viewport */}
            <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
              <Outlet />
            </main>

            {/* Quick Search ⌘K Dialog */}
            <QuickSearchModal
              isOpen={isSearchOpen}
              onClose={() => setIsSearchOpen(false)}
            />

            {/* Admin Footer */}
            <footer className="py-4 px-6 border-t border-zinc-850/80 text-center text-xs font-mono text-zinc-500">
              Naga Seshu Kumar • Premium Portfolio Admin Engine • B.Tech CSM 2029
            </footer>
          </div>
        </div>
      </ToastProvider>
    </AdminThemeProvider>
  );
};

export default AdminLayout;

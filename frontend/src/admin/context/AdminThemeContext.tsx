import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type AdminThemeMode = 'dark' | 'light';

interface AdminThemeContextType {
  theme: AdminThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: AdminThemeMode) => void;
  isDark: boolean;
}

const THEME_STORAGE_KEY = 'seshu_admin_theme';

const AdminThemeContext = createContext<AdminThemeContextType | undefined>(undefined);

export const AdminThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<AdminThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as AdminThemeMode | null;
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    }
    return 'dark';
  });

  const setTheme = useCallback((newTheme: AdminThemeMode) => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    // Sync class on document root or scoped element if desired
    if (typeof window !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme]);

  return (
    <AdminThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        isDark: theme === 'dark',
      }}
    >
      <div data-admin-theme={theme} className={theme === 'dark' ? 'admin-theme-dark' : 'admin-theme-light'}>
        {children}
      </div>
    </AdminThemeContext.Provider>
  );
};

export const useAdminTheme = (): AdminThemeContextType => {
  const context = useContext(AdminThemeContext);
  if (!context) {
    throw new Error('useAdminTheme must be used within an AdminThemeProvider');
  }
  return context;
};

export default AdminThemeContext;

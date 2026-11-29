import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { customLinksService } from '../services/customLinksService';
import type { SocialLinkRecord } from '../services/customLinksService';

interface CustomLinksContextValue {
  links: SocialLinkRecord[];
  isLoading: boolean;
  refreshLinks: () => Promise<void>;
  getLinksForLocation: (location: string) => SocialLinkRecord[];
  trackClick: (id: string) => void;
}

const CustomLinksContext = createContext<CustomLinksContextValue | undefined>(undefined);

export const CustomLinksProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [links, setLinks] = useState<SocialLinkRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshLinks = useCallback(async () => {
    try {
      const data = await customLinksService.getPublicLinks();
      setLinks(data);
    } catch {
      // Fallback
      setLinks([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshLinks();
  }, [refreshLinks]);

  const getLinksForLocation = useCallback(
    (location: string): SocialLinkRecord[] => {
      const target = location.toLowerCase();
      return links.filter((l) => {
        if (!l.isVisible || l.status !== 'active') return false;
        return (l.displayLocations || []).some((loc) => loc.toLowerCase() === target);
      });
    },
    [links]
  );

  const trackClick = useCallback((id: string) => {
    customLinksService.recordClick(id);
  }, []);

  const value = useMemo(
    () => ({
      links,
      isLoading,
      refreshLinks,
      getLinksForLocation,
      trackClick,
    }),
    [links, isLoading, refreshLinks, getLinksForLocation, trackClick]
  );

  return <CustomLinksContext.Provider value={value}>{children}</CustomLinksContext.Provider>;
};

export const useCustomLinks = (): CustomLinksContextValue => {
  const context = useContext(CustomLinksContext);
  if (!context) {
    throw new Error('useCustomLinks must be used within a CustomLinksProvider');
  }
  return context;
};

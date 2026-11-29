import apiClient from '../api/client';

export interface SiteGeneralSettings {
  id: string;
  siteTitle: string;
  tagline: string;
  contactEmail: string;
  defaultLocale: string;
  timezone: string;
  copyrightNotice: string;
  isMaintenanceMode: boolean;
  maintenanceMessage: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  browserTitle: string;
  defaultSeoDescription: string;
  websiteUrl: string;
  socialShareImageUrl?: string | null;
  ogTitle: string;
  ogDescription: string;
  canonicalUrl: string;
  robotsSettings: string;
  sitemapUrl: string;
  robotsTxt: string;
  accessibilitySettings: {
    fontSizeScale: number;
    reducedMotion: boolean;
    highContrast: boolean;
    visibleFocusRing: boolean;
  };
  updatedAt: string;
}

export const websiteSettingsService = {
  async getSettings(): Promise<SiteGeneralSettings> {
    const res = await apiClient.get<any>('/v1/settings');
    if (!res || !res.data) throw new Error('Failed to load settings');
    return res.data;
  },

  async updateSettings(data: Partial<SiteGeneralSettings>): Promise<SiteGeneralSettings> {
    const res = await apiClient.put<any>('/v1/settings', data);
    if (!res || !res.data) throw new Error('Failed to save settings');
    return res.data;
  },
};

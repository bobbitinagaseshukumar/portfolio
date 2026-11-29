import { queryPg } from '../database/client';
import { auditService } from '../auth/auditService';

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

const DEFAULT_SETTINGS: SiteGeneralSettings = {
  id: 'default-general',
  siteTitle: 'Naga Seshu Kumar Portfolio',
  tagline: 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
  contactEmail: 'nagaseshukumarbobbiti@gmail.com',
  defaultLocale: 'en-US',
  timezone: 'Asia/Kolkata',
  copyrightNotice: '© 2026 Naga Seshu Kumar. All rights reserved.',
  isMaintenanceMode: false,
  maintenanceMessage: 'Portfolio is currently undergoing scheduled performance enhancements. Please check back shortly.',
  logoUrl: null,
  faviconUrl: null,
  browserTitle: 'Naga Seshu Kumar | Full Stack Developer & AI/ML Enthusiast',
  defaultSeoDescription: 'Personal developer portfolio of Naga Seshu Kumar showcasing full-stack engineering, machine learning projects, academic achievements, and certifications.',
  websiteUrl: 'https://nagaseshukumar.dev',
  socialShareImageUrl: null,
  ogTitle: 'Naga Seshu Kumar — Full Stack Developer Portfolio',
  ogDescription: 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
  canonicalUrl: 'https://nagaseshukumar.dev',
  robotsSettings: 'index, follow',
  sitemapUrl: 'https://nagaseshukumar.dev/sitemap.xml',
  robotsTxt: 'User-agent: *\nAllow: /\nSitemap: https://nagaseshukumar.dev/sitemap.xml',
  accessibilitySettings: {
    fontSizeScale: 100,
    reducedMotion: false,
    highContrast: false,
    visibleFocusRing: true,
  },
  updatedAt: new Date().toISOString(),
};

export const settingsService = {
  mapRow(r: any): SiteGeneralSettings {
    return {
      id: r.id,
      siteTitle: r.site_title || DEFAULT_SETTINGS.siteTitle,
      tagline: r.tagline || DEFAULT_SETTINGS.tagline,
      contactEmail: r.contact_email || DEFAULT_SETTINGS.contactEmail,
      defaultLocale: r.default_locale || 'en-US',
      timezone: r.timezone || 'Asia/Kolkata',
      copyrightNotice: r.copyright_notice || DEFAULT_SETTINGS.copyrightNotice,
      isMaintenanceMode: Boolean(r.is_maintenance_mode),
      maintenanceMessage: r.maintenance_message || DEFAULT_SETTINGS.maintenanceMessage,
      logoUrl: r.logo_url || null,
      faviconUrl: r.favicon_url || null,
      browserTitle: r.browser_title || DEFAULT_SETTINGS.browserTitle,
      defaultSeoDescription: r.default_seo_description || DEFAULT_SETTINGS.defaultSeoDescription,
      websiteUrl: r.website_url || DEFAULT_SETTINGS.websiteUrl,
      socialShareImageUrl: r.social_share_image_url || null,
      ogTitle: r.og_title || DEFAULT_SETTINGS.ogTitle,
      ogDescription: r.og_description || DEFAULT_SETTINGS.ogDescription,
      canonicalUrl: r.canonical_url || DEFAULT_SETTINGS.canonicalUrl,
      robotsSettings: r.robots_settings || 'index, follow',
      sitemapUrl: r.sitemap_url || DEFAULT_SETTINGS.sitemapUrl,
      robotsTxt: r.robots_txt || DEFAULT_SETTINGS.robotsTxt,
      accessibilitySettings: typeof r.accessibility_settings === 'string'
        ? JSON.parse(r.accessibility_settings)
        : (r.accessibility_settings || DEFAULT_SETTINGS.accessibilitySettings),
      updatedAt: r.updated_at || new Date().toISOString(),
    };
  },

  async getSettings(): Promise<SiteGeneralSettings> {
    try {
      const res = await queryPg('SELECT * FROM public.site_general_settings LIMIT 1');
      if (res && res.rows.length > 0) {
        return this.mapRow(res.rows[0]);
      }
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  async updateSettings(data: Partial<SiteGeneralSettings>, adminEmail?: string): Promise<SiteGeneralSettings> {
    const existing = await this.getSettings();

    const query = `
      INSERT INTO public.site_general_settings (
        id, site_title, tagline, contact_email, default_locale, timezone, copyright_notice,
        is_maintenance_mode, maintenance_message, logo_url, favicon_url, browser_title,
        default_seo_description, website_url, social_share_image_url, og_title, og_description,
        canonical_url, robots_settings, sitemap_url, robots_txt, accessibility_settings, updated_at
      ) VALUES (
        COALESCE($1, '00000000-0000-0000-0000-000000000001'::uuid),
        $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        site_title = EXCLUDED.site_title,
        tagline = EXCLUDED.tagline,
        contact_email = EXCLUDED.contact_email,
        default_locale = EXCLUDED.default_locale,
        timezone = EXCLUDED.timezone,
        copyright_notice = EXCLUDED.copyright_notice,
        is_maintenance_mode = EXCLUDED.is_maintenance_mode,
        maintenance_message = EXCLUDED.maintenance_message,
        logo_url = EXCLUDED.logo_url,
        favicon_url = EXCLUDED.favicon_url,
        browser_title = EXCLUDED.browser_title,
        default_seo_description = EXCLUDED.default_seo_description,
        website_url = EXCLUDED.website_url,
        social_share_image_url = EXCLUDED.social_share_image_url,
        og_title = EXCLUDED.og_title,
        og_description = EXCLUDED.og_description,
        canonical_url = EXCLUDED.canonical_url,
        robots_settings = EXCLUDED.robots_settings,
        sitemap_url = EXCLUDED.sitemap_url,
        robots_txt = EXCLUDED.robots_txt,
        accessibility_settings = EXCLUDED.accessibility_settings,
        updated_at = NOW()
      RETURNING *
    `;

    const params = [
      existing.id && existing.id !== 'default-general' ? existing.id : '00000000-0000-0000-0000-000000000001',
      data.siteTitle ?? existing.siteTitle,
      data.tagline ?? existing.tagline,
      data.contactEmail ?? existing.contactEmail,
      data.defaultLocale ?? existing.defaultLocale,
      data.timezone ?? existing.timezone,
      data.copyrightNotice ?? existing.copyrightNotice,
      data.isMaintenanceMode ?? existing.isMaintenanceMode,
      data.maintenanceMessage ?? existing.maintenanceMessage,
      data.logoUrl ?? existing.logoUrl,
      data.faviconUrl ?? existing.faviconUrl,
      data.browserTitle ?? existing.browserTitle,
      data.defaultSeoDescription ?? existing.defaultSeoDescription,
      data.websiteUrl ?? existing.websiteUrl,
      data.socialShareImageUrl ?? existing.socialShareImageUrl,
      data.ogTitle ?? existing.ogTitle,
      data.ogDescription ?? existing.ogDescription,
      data.canonicalUrl ?? existing.canonicalUrl,
      data.robotsSettings ?? existing.robotsSettings,
      data.sitemapUrl ?? existing.sitemapUrl,
      data.robotsTxt ?? existing.robotsTxt,
      JSON.stringify(data.accessibilitySettings ?? existing.accessibilitySettings),
    ];

    const res = await queryPg(query, params);
    if (!res || res.rows.length === 0) {
      throw new Error('Failed to update website settings.');
    }

    await auditService.log({
      action: 'WEBSITE_SETTINGS_UPDATED',
      resourceType: 'website_settings',
      details: { admin: adminEmail || 'admin', updatedKeys: Object.keys(data) },
    });

    return this.mapRow(res.rows[0]);
  },
};

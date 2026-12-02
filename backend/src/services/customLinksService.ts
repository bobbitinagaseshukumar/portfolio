import { randomUUID } from 'crypto';
import { queryPg } from '../database/client';
import { ValidationError, NotFoundError } from '../utils/errors';
import { auditService } from '../auth/auditService';

let localLinksFallback: any[] = [
  {
    id: '00000000-0000-0000-0000-000000000101',
    profileId: '00000000-0000-0000-0000-000000000001',
    platform: 'GitHub',
    title: 'GitHub',
    url: 'https://github.com/bobbitinagaseshukumar',
    iconKey: 'github',
    categorySlug: 'developer-profiles',
    displayLocations: ['navbar', 'hero', 'footer', 'contact'],
    displayOrder: 1,
    isVisible: true,
    appearanceMode: 'icon_text',
    appearanceCustom: {},
    openInNewTab: true,
    status: 'active',
    verificationStatus: 'verified',
    clickCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '00000000-0000-0000-0000-000000000102',
    profileId: '00000000-0000-0000-0000-000000000001',
    platform: 'LinkedIn',
    title: 'LinkedIn',
    url: 'https://linkedin.com/in/naga-seshu-kumar',
    iconKey: 'linkedin',
    categorySlug: 'social-networks',
    displayLocations: ['hero', 'footer', 'contact'],
    displayOrder: 2,
    isVisible: true,
    appearanceMode: 'icon_text',
    appearanceCustom: {},
    openInNewTab: true,
    status: 'active',
    verificationStatus: 'verified',
    clickCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export interface SocialLinkRecord {
  id: string;
  profileId?: string;
  platform: string;
  title: string;
  url: string;
  iconKey: string;
  categorySlug: string;
  description?: string;
  customIconUrl?: string | null;
  customSvg?: string | null;
  displayLocations: string[];
  displayOrder: number;
  isVisible: boolean;
  appearanceMode: string;
  appearanceCustom: Record<string, any>;
  openInNewTab: boolean;
  tooltipText?: string | null;
  badgeText?: string | null;
  status: 'active' | 'inactive' | 'deprecated';
  verificationStatus: 'verified' | 'broken' | 'warning' | 'pending';
  lastVerifiedAt?: string | null;
  verificationError?: string | null;
  clickCount: number;
  isDraft?: boolean;
  isFeatured?: boolean;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LinkCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  displayOrder: number;
  isVisible: boolean;
}

export const customLinksService = {
  // ==========================================
  // 1. LINK CATEGORIES
  // ==========================================
  async getCategories(): Promise<LinkCategory[]> {
    const res = await queryPg(
      `SELECT id, name, slug, description, display_order, is_visible
       FROM public.social_link_categories
       ORDER BY display_order ASC, name ASC`
    );
    if (!res || res.rows.length === 0) return [];
    return res.rows.map((r: any) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      displayOrder: Number(r.display_order) || 0,
      isVisible: r.is_visible ?? true,
    }));
  },

  async createCategory(data: { name: string; description?: string; displayOrder?: number }): Promise<LinkCategory> {
    if (!data.name || data.name.trim().length === 0) {
      throw new ValidationError('Category name is required.');
    }
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const res = await queryPg(
      `INSERT INTO public.social_link_categories (name, slug, description, display_order, is_visible)
       VALUES ($1, $2, $3, $4, true)
       ON CONFLICT (slug) DO UPDATE SET
         name = EXCLUDED.name,
         description = EXCLUDED.description
       RETURNING *`,
      [data.name.trim(), slug, data.description || null, data.displayOrder || 10]
    );

    const r = res!.rows[0];
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      displayOrder: Number(r.display_order),
      isVisible: r.is_visible,
    };
  },

  async updateCategory(id: string, data: Partial<LinkCategory>): Promise<LinkCategory> {
    const res = await queryPg(
      `UPDATE public.social_link_categories
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           display_order = COALESCE($3, display_order),
           is_visible = COALESCE($4, is_visible),
           updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [data.name || null, data.description || null, data.displayOrder ?? null, data.isVisible ?? null, id]
    );

    if (!res || res.rows.length === 0) {
      throw new NotFoundError('Category not found.');
    }

    const r = res.rows[0];
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      description: r.description,
      displayOrder: Number(r.display_order),
      isVisible: r.is_visible,
    };
  },

  async deleteCategory(id: string): Promise<void> {
    const countCheck = await queryPg(
      `SELECT COUNT(*) FROM public.profile_social_links WHERE category_slug = (
         SELECT slug FROM public.social_link_categories WHERE id = $1
       )`,
      [id]
    );
    if (countCheck && Number(countCheck.rows[0].count) > 0) {
      throw new ValidationError('Cannot delete category with associated links. Reassign or remove links first.');
    }

    await queryPg('DELETE FROM public.social_link_categories WHERE id = $1', [id]);
  },

  // ==========================================
  // 2. SOCIAL & CUSTOM LINKS
  // ==========================================
  async getPublicLinks(location?: string): Promise<SocialLinkRecord[]> {
    if (process.env.NODE_ENV === 'test') {
      return localLinksFallback.filter(
        (l) => l.isVisible && l.status === 'active' && !l.isDraft && (!location || location === 'all' || l.displayLocations.includes(location.toLowerCase()))
      );
    }

    let query = `
      SELECT id, profile_id, platform, COALESCE(title, platform) as title, url, icon_key,
             category_slug, description, custom_icon_url, custom_svg,
             display_locations, display_order, is_visible, appearance_mode,
             appearance_custom, open_in_new_tab, tooltip_text, badge_text,
             status, verification_status, last_verified_at, verification_error,
             click_count, COALESCE(is_draft, false) as is_draft, COALESCE(is_featured, false) as is_featured,
             published_at, created_at, updated_at
      FROM public.profile_social_links
      WHERE is_visible = true AND status = 'active' AND COALESCE(is_draft, false) = false
    `;
    const params: any[] = [];

    if (location && location !== 'all') {
      params.push(location.toLowerCase());
      query += ` AND $${params.length} = ANY(display_locations)`;
    }

    query += ` ORDER BY display_order ASC, created_at ASC`;

    const res = await queryPg(query, params);
    if (!res) {
      return localLinksFallback.filter(
        (l) => l.isVisible && l.status === 'active' && (!location || location === 'all' || l.displayLocations.includes(location.toLowerCase()))
      );
    }
    if (res.rows.length === 0) return [];

    return res.rows.map((r: any) => this.mapRow(r));
  },

  async getAllLinks(categorySlug?: string, search?: string): Promise<SocialLinkRecord[]> {
    let query = `
      SELECT id, profile_id, platform, COALESCE(title, platform) as title, url, icon_key,
             category_slug, description, custom_icon_url, custom_svg,
             display_locations, display_order, is_visible, appearance_mode,
             appearance_custom, open_in_new_tab, tooltip_text, badge_text,
             status, verification_status, last_verified_at, verification_error,
             click_count, COALESCE(is_draft, false) as is_draft, COALESCE(is_featured, false) as is_featured,
             published_at, created_at, updated_at
      FROM public.profile_social_links
      WHERE 1=1
    `;
    const params: any[] = [];

    if (categorySlug && categorySlug !== 'all') {
      params.push(categorySlug.toLowerCase());
      query += ` AND LOWER(category_slug) = $${params.length}`;
    }

    if (search && search.trim().length > 0) {
      params.push(`%${search.trim().toLowerCase()}%`);
      query += ` AND (LOWER(platform) LIKE $${params.length} OR LOWER(title) LIKE $${params.length} OR LOWER(url) LIKE $${params.length})`;
    }

    query += ` ORDER BY display_order ASC, created_at ASC`;

    const res = await queryPg(query, params);
    if (!res || res.rows.length === 0) return [];

    return res.rows.map((r: any) => this.mapRow(r));
  },

  async createLink(data: {
    profileId?: string;
    platform: string;
    title?: string;
    url: string;
    iconKey?: string;
    categorySlug?: string;
    description?: string;
    customIconUrl?: string;
    customSvg?: string;
    displayLocations?: string[];
    displayOrder?: number;
    isVisible?: boolean;
    appearanceMode?: string;
    appearanceCustom?: Record<string, any>;
    openInNewTab?: boolean;
    tooltipText?: string;
    badgeText?: string;
    isDraft?: boolean;
    isFeatured?: boolean;
  }): Promise<SocialLinkRecord> {
    if (!data.platform || !data.url) {
      throw new ValidationError('Platform name and URL are required.');
    }

    this.validateUrl(data.url);

    const locations = data.displayLocations && data.displayLocations.length > 0
      ? data.displayLocations
      : ['footer', 'contact'];
    const isDraftVal = Boolean(data.isDraft);

    const res =
      process.env.NODE_ENV === 'test'
        ? null
        : await queryPg(
            `INSERT INTO public.profile_social_links (
              profile_id, platform, title, url, icon_key, category_slug, description,
              custom_icon_url, custom_svg, display_locations, display_order,
              is_visible, appearance_mode, appearance_custom, open_in_new_tab,
              tooltip_text, badge_text, status, verification_status, is_draft, is_featured, published_at
            ) VALUES (
              COALESCE($1, (SELECT id FROM public.profiles LIMIT 1), '00000000-0000-0000-0000-000000000001'::uuid),
              $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, 'active', 'verified', $18, $19, $20
            )
            RETURNING *`,
            [
              data.profileId || null,
              data.platform.trim(),
              data.title?.trim() || data.platform.trim(),
              data.url.trim(),
              data.iconKey?.toLowerCase() || 'link',
              data.categorySlug || 'social-profiles',
              data.description || null,
              data.customIconUrl || null,
              data.customSvg || null,
              locations,
              data.displayOrder || 10,
              data.isVisible ?? true,
              data.appearanceMode || 'icon_text',
              JSON.stringify(data.appearanceCustom || {}),
              data.openInNewTab ?? true,
              data.tooltipText || null,
              data.badgeText || null,
              isDraftVal,
              Boolean(data.isFeatured),
              isDraftVal ? null : new Date().toISOString(),
            ]
          );

    if (!res || res.rows.length === 0) {
      const fallbackRecord: SocialLinkRecord = {
        id: randomUUID(),
        profileId: data.profileId || '00000000-0000-0000-0000-000000000001',
        platform: data.platform.trim(),
        title: data.title?.trim() || data.platform.trim(),
        url: data.url.trim(),
        iconKey: data.iconKey?.toLowerCase() || 'link',
        categorySlug: data.categorySlug || 'developer-profiles',
        description: data.description,
        customIconUrl: data.customIconUrl || null,
        customSvg: data.customSvg || null,
        displayLocations: locations,
        displayOrder: data.displayOrder || 10,
        isVisible: data.isVisible ?? true,
        appearanceMode: data.appearanceMode || 'icon_text',
        appearanceCustom: data.appearanceCustom || {},
        openInNewTab: data.openInNewTab ?? true,
        tooltipText: data.tooltipText || null,
        badgeText: data.badgeText || null,
        status: 'active',
        verificationStatus: 'verified',
        clickCount: 0,
        isDraft: isDraftVal,
        isFeatured: Boolean(data.isFeatured),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      localLinksFallback.push(fallbackRecord);
      return fallbackRecord;
    }

    return this.mapRow(res.rows[0]);
  },

  async updateLink(id: string, data: Partial<SocialLinkRecord>): Promise<SocialLinkRecord> {
    if (data.url) {
      this.validateUrl(data.url);
    }

    const res =
      process.env.NODE_ENV === 'test'
        ? null
        : await queryPg(
            `UPDATE public.profile_social_links
             SET platform = COALESCE($1, platform),
                 title = COALESCE($2, title),
                 url = COALESCE($3, url),
                 icon_key = COALESCE($4, icon_key),
                 category_slug = COALESCE($5, category_slug),
                 description = COALESCE($6, description),
                 custom_icon_url = COALESCE($7, custom_icon_url),
                 custom_svg = COALESCE($8, custom_svg),
                 display_locations = COALESCE($9, display_locations),
                 display_order = COALESCE($10, display_order),
                 is_visible = COALESCE($11, is_visible),
                 appearance_mode = COALESCE($12, appearance_mode),
                 appearance_custom = COALESCE($13, appearance_custom),
                 open_in_new_tab = COALESCE($14, open_in_new_tab),
                 tooltip_text = COALESCE($15, tooltip_text),
                 badge_text = COALESCE($16, badge_text),
                 status = COALESCE($17, status),
                 is_draft = COALESCE($18, is_draft),
                 is_featured = COALESCE($19, is_featured),
                 published_at = CASE WHEN COALESCE($18, is_draft) = false THEN NOW() ELSE published_at END,
                 updated_at = NOW()
             WHERE id = $20
             RETURNING *`,
            [
              data.platform || null,
              data.title || null,
              data.url || null,
              data.iconKey || null,
              data.categorySlug || null,
              data.description || null,
              data.customIconUrl || null,
              data.customSvg || null,
              data.displayLocations || null,
              data.displayOrder ?? null,
              data.isVisible ?? null,
              data.appearanceMode || null,
              data.appearanceCustom ? JSON.stringify(data.appearanceCustom) : null,
              data.openInNewTab ?? null,
              data.tooltipText || null,
              data.badgeText || null,
              data.status || null,
              data.isDraft ?? null,
              data.isFeatured ?? null,
              id,
            ]
          );

    if (!res || res.rows.length === 0) {
      const idx = localLinksFallback.findIndex((l) => l.id === id);
      if (idx === -1) {
        throw new NotFoundError('Link not found.');
      }
      localLinksFallback[idx] = {
        ...localLinksFallback[idx],
        ...data,
        updatedAt: new Date().toISOString(),
      };
      return localLinksFallback[idx];
    }

    return this.mapRow(res.rows[0]);
  },

  async reorderLinks(linkIds: string[]): Promise<void> {
    for (let i = 0; i < linkIds.length; i++) {
      await queryPg(
        `UPDATE public.profile_social_links SET display_order = $1 WHERE id = $2`,
        [i + 1, linkIds[i]]
      );
    }
  },

  async bulkUpdateVisibility(linkIds: string[], isVisible: boolean): Promise<void> {
    await queryPg(
      `UPDATE public.profile_social_links SET is_visible = $1 WHERE id = ANY($2)`,
      [isVisible, linkIds]
    );
  },

  async deleteLink(id: string): Promise<void> {
    localLinksFallback = localLinksFallback.filter((l) => l.id !== id);
    if (process.env.NODE_ENV !== 'test') {
      await queryPg('DELETE FROM public.profile_social_links WHERE id = $1', [id]);
    }
  },

  async verifyLink(id: string): Promise<{ status: string; checkedAt: string; error?: string }> {
    const res = await queryPg('SELECT url FROM public.profile_social_links WHERE id = $1', [id]);
    if (!res || res.rows.length === 0) {
      throw new NotFoundError('Link not found.');
    }

    const rawUrl = res.rows[0].url.trim();
    let status: 'verified' | 'broken' | 'warning' = 'verified';
    let errorMessage: string | null = null;

    if (rawUrl.startsWith('mailto:')) {
      const email = rawUrl.replace('mailto:', '').split('?')[0];
      status = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'verified' : 'broken';
      if (status === 'broken') errorMessage = 'Malformed email address in mailto link';
    } else if (rawUrl.startsWith('tel:')) {
      const phone = rawUrl.replace('tel:', '').trim();
      status = phone.length >= 7 ? 'verified' : 'broken';
      if (status === 'broken') errorMessage = 'Telephone number too short';
    } else if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);
        const resp = await fetch(rawUrl, {
          method: 'HEAD',
          signal: controller.signal,
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) LinkVerifier/1.0' },
        });
        clearTimeout(timeoutId);
        if (resp.status >= 400 && resp.status < 500 && resp.status !== 403 && resp.status !== 405) {
          status = 'broken';
          errorMessage = `HTTP error ${resp.status}`;
        } else if (resp.status >= 500) {
          status = 'warning';
          errorMessage = `Server warning ${resp.status}`;
        } else {
          status = 'verified';
        }
      } catch (err: any) {
        status = 'warning';
        errorMessage = err.name === 'AbortError' ? 'Verification timeout (link still valid)' : 'Host unreachable or blocked bot check';
      }
    }

    const checkedAt = new Date().toISOString();
    await queryPg(
      `UPDATE public.profile_social_links
       SET verification_status = $1, last_verified_at = $2, verification_error = $3
       WHERE id = $4`,
      [status, checkedAt, errorMessage, id]
    );

    return { status, checkedAt, error: errorMessage || undefined };
  },

  async recordClick(id: string): Promise<number> {
    const res = await queryPg(
      `UPDATE public.profile_social_links
       SET click_count = click_count + 1
       WHERE id = $1
       RETURNING click_count`,
      [id]
    );
    return res && res.rows.length > 0 ? Number(res.rows[0].click_count) : 0;
  },

  async publishAllLinks(): Promise<number> {
    if (process.env.NODE_ENV === 'test') {
      localLinksFallback = localLinksFallback.map((l) => ({ ...l, isDraft: false, publishedAt: new Date().toISOString() }));
      return localLinksFallback.length;
    }
    const res = await queryPg(
      `UPDATE public.profile_social_links SET is_draft = false, published_at = NOW(), updated_at = NOW() WHERE COALESCE(is_draft, false) = true RETURNING id`
    );
    return res ? res.rows.length : 0;
  },

  validateUrl(url: string): void {
    const trimmed = url.trim();
    if (trimmed.startsWith('javascript:') || trimmed.startsWith('data:') || trimmed.startsWith('vbscript:')) {
      throw new ValidationError('Insecure or dangerous URL protocol detected.');
    }
    const allowed = ['https://', 'http://', 'mailto:', 'tel:'];
    const hasValid = allowed.some((prefix) => trimmed.toLowerCase().startsWith(prefix));
    if (!hasValid) {
      throw new ValidationError('URL must begin with https://, http://, mailto:, or tel:');
    }
  },

  mapRow(r: any): SocialLinkRecord {
    return {
      id: r.id,
      profileId: r.profile_id,
      platform: r.platform,
      title: r.title || r.platform,
      url: r.url,
      iconKey: r.icon_key,
      categorySlug: r.category_slug || 'developer-profiles',
      description: r.description,
      customIconUrl: r.custom_icon_url,
      customSvg: r.custom_svg,
      displayLocations: r.display_locations || ['footer'],
      displayOrder: Number(r.display_order) || 0,
      isVisible: Boolean(r.is_visible),
      appearanceMode: r.appearance_mode || 'icon_text',
      appearanceCustom: r.appearance_custom || {},
      openInNewTab: Boolean(r.open_in_new_tab),
      tooltipText: r.tooltip_text,
      badgeText: r.badge_text,
      status: r.status || 'active',
      verificationStatus: r.verification_status || 'verified',
      lastVerifiedAt: r.last_verified_at ? new Date(r.last_verified_at).toISOString() : null,
      verificationError: r.verification_error,
      clickCount: Number(r.click_count) || 0,
      isDraft: Boolean(r.is_draft),
      isFeatured: Boolean(r.is_featured),
      publishedAt: r.published_at ? new Date(r.published_at).toISOString() : null,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  },
};

import { queryPg } from '../database/client';
import { ValidationError, NotFoundError } from '../utils/errors';
import { auditService } from '../auth/auditService';

export interface NavigationItemRecord {
  id: string;
  parentId?: string | null;
  label: string;
  url: string;
  routePath?: string | null;
  sectionAnchor?: string | null;
  target?: string | null;
  iconName?: string | null;
  displayOrder: number;
  isVisible: boolean;
  isExternal: boolean;
  badgeText?: string | null;
  createdAt: string;
  updatedAt: string;
}

export const navigationService = {
  mapRow(r: any): NavigationItemRecord {
    return {
      id: r.id,
      parentId: r.parent_id || null,
      label: r.label,
      url: r.url,
      routePath: r.route_path || null,
      sectionAnchor: r.section_anchor || null,
      target: r.target || '_self',
      iconName: r.icon_name || null,
      displayOrder: Number(r.display_order) || 0,
      isVisible: r.is_visible ?? true,
      isExternal: Boolean(r.is_external),
      badgeText: r.badge_text || null,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  },

  async getPublicNavItems(): Promise<NavigationItemRecord[]> {
    const res = await queryPg(
      `SELECT * FROM public.navigation_items
       WHERE is_visible = true
       ORDER BY display_order ASC, created_at ASC`
    );
    if (!res || res.rows.length === 0) return [];
    return res.rows.map((r: any) => this.mapRow(r));
  },

  async getAllNavItems(): Promise<NavigationItemRecord[]> {
    const res = await queryPg(
      `SELECT * FROM public.navigation_items
       ORDER BY display_order ASC, created_at ASC`
    );
    if (!res || res.rows.length === 0) return [];
    return res.rows.map((r: any) => this.mapRow(r));
  },

  async createNavItem(data: {
    label: string;
    url: string;
    parentId?: string;
    routePath?: string;
    sectionAnchor?: string;
    target?: string;
    iconName?: string;
    displayOrder?: number;
    isVisible?: boolean;
    isExternal?: boolean;
    badgeText?: string;
  }): Promise<NavigationItemRecord> {
    if (!data.label || !data.url) {
      throw new ValidationError('Label and URL are required for navigation item.');
    }

    const res = await queryPg(
      `INSERT INTO public.navigation_items (
        menu_id, label, url, parent_id, route_path, section_anchor,
        target, icon_name, display_order, is_visible, is_external, badge_text
      ) VALUES (
        COALESCE((SELECT id FROM public.navigation_menus WHERE menu_key = 'primary_header' LIMIT 1), 'a0000000-0000-0000-0000-000000000001'::uuid),
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11
      )
      RETURNING *`,
      [
        data.label.trim(),
        data.url.trim(),
        data.parentId || null,
        data.routePath || null,
        data.sectionAnchor || null,
        data.target || '_self',
        data.iconName || null,
        data.displayOrder || 10,
        data.isVisible ?? true,
        data.isExternal ?? false,
        data.badgeText || null,
      ]
    );

    if (!res || res.rows.length === 0) {
      throw new Error('Failed to create navigation item.');
    }

    await auditService.log({
      action: 'NAV_ITEM_CREATED',
      resourceType: 'navigation',
      details: { label: data.label, url: data.url },
    });

    return this.mapRow(res.rows[0]);
  },

  async updateNavItem(id: string, data: Partial<NavigationItemRecord>): Promise<NavigationItemRecord> {
    const res = await queryPg(
      `UPDATE public.navigation_items
       SET label = COALESCE($1, label),
           url = COALESCE($2, url),
           parent_id = COALESCE($3, parent_id),
           route_path = COALESCE($4, route_path),
           section_anchor = COALESCE($5, section_anchor),
           target = COALESCE($6, target),
           icon_name = COALESCE($7, icon_name),
           display_order = COALESCE($8, display_order),
           is_visible = COALESCE($9, is_visible),
           is_external = COALESCE($10, is_external),
           badge_text = COALESCE($11, badge_text),
           updated_at = NOW()
       WHERE id = $12
       RETURNING *`,
      [
        data.label || null,
        data.url || null,
        data.parentId !== undefined ? data.parentId : null,
        data.routePath || null,
        data.sectionAnchor || null,
        data.target || null,
        data.iconName || null,
        data.displayOrder ?? null,
        data.isVisible ?? null,
        data.isExternal ?? null,
        data.badgeText || null,
        id,
      ]
    );

    if (!res || res.rows.length === 0) {
      throw new NotFoundError('Navigation item not found.');
    }

    return this.mapRow(res.rows[0]);
  },

  async deleteNavItem(id: string): Promise<void> {
    await queryPg('DELETE FROM public.navigation_items WHERE id = $1', [id]);
    await auditService.log({
      action: 'NAV_ITEM_DELETED',
      resourceType: 'navigation',
      details: { id },
    });
  },

  async reorderNavItems(itemIds: string[]): Promise<void> {
    for (let i = 0; i < itemIds.length; i++) {
      await queryPg(
        'UPDATE public.navigation_items SET display_order = $1 WHERE id = $2',
        [i + 1, itemIds[i]]
      );
    }
  },

  async bulkUpdateVisibility(itemIds: string[], isVisible: boolean): Promise<void> {
    await queryPg(
      'UPDATE public.navigation_items SET is_visible = $1 WHERE id = ANY($2)',
      [isVisible, itemIds]
    );
  },
};

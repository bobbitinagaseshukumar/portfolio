import apiClient from '../api/client';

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
  async getPublicNav(): Promise<NavigationItemRecord[]> {
    const res = await apiClient.get<any>('/v1/navigation');
    return res.data || [];
  },

  async getAllNav(): Promise<NavigationItemRecord[]> {
    const res = await apiClient.get<any>('/v1/navigation/admin');
    return res.data || [];
  },

  async createNavItem(data: Partial<NavigationItemRecord>): Promise<NavigationItemRecord> {
    const res = await apiClient.post<any>('/v1/navigation', data);
    return res.data;
  },

  async updateNavItem(id: string, data: Partial<NavigationItemRecord>): Promise<NavigationItemRecord> {
    const res = await apiClient.put<any>(`/v1/navigation/${id}`, data);
    return res.data;
  },

  async deleteNavItem(id: string): Promise<void> {
    await apiClient.delete<any>(`/v1/navigation/${id}`);
  },

  async reorderNavItems(itemIds: string[]): Promise<void> {
    await apiClient.post<any>('/v1/navigation/reorder', { itemIds });
  },

  async bulkVisibility(itemIds: string[], isVisible: boolean): Promise<void> {
    await apiClient.post<any>('/v1/navigation/bulk-visibility', { itemIds, isVisible });
  },
};

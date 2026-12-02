import apiClient from '../api/client';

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
  // Public
  async getPublicLinks(location?: string): Promise<SocialLinkRecord[]> {
    const query = location ? `?location=${encodeURIComponent(location)}` : '';
    const res = await apiClient.get<any>(`/v1/social-links${query}`);
    return res.data || [];
  },

  async recordClick(id: string): Promise<void> {
    try {
      await apiClient.post<any>(`/v1/social-links/${id}/click`);
    } catch {}
  },

  // Admin
  async getAllLinks(category?: string, search?: string): Promise<SocialLinkRecord[]> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await apiClient.get<any>(`/v1/social-links/admin${query}`);
    return res.data || [];
  },

  async createLink(data: Partial<SocialLinkRecord>): Promise<SocialLinkRecord> {
    const res = await apiClient.post<any>('/v1/social-links', data);
    return res.data;
  },

  async updateLink(id: string, data: Partial<SocialLinkRecord>): Promise<SocialLinkRecord> {
    const res = await apiClient.put<any>(`/v1/social-links/${id}`, data);
    return res.data;
  },

  async deleteLink(id: string): Promise<void> {
    await apiClient.delete<any>(`/v1/social-links/${id}`);
  },

  async reorderLinks(linkIds: string[]): Promise<void> {
    await apiClient.post<any>('/v1/social-links/reorder', { linkIds });
  },

  async publishLinks(): Promise<{ publishedCount: number }> {
    const res = await apiClient.post<any>('/v1/social-links/publish');
    return res.data;
  },

  async bulkVisibility(linkIds: string[], isVisible: boolean): Promise<void> {
    await apiClient.post<any>('/v1/social-links/bulk-visibility', { linkIds, isVisible });
  },

  async verifyLink(id: string): Promise<{ status: string; checkedAt: string; error?: string }> {
    const res = await apiClient.post<any>(`/v1/social-links/${id}/verify`);
    return res.data;
  },

  // Categories
  async getCategories(): Promise<LinkCategory[]> {
    const res = await apiClient.get<any>('/v1/social-links/categories');
    return res.data || [];
  },

  async createCategory(data: Partial<LinkCategory>): Promise<LinkCategory> {
    const res = await apiClient.post<any>('/v1/social-links/categories', data);
    return res.data;
  },

  async updateCategory(id: string, data: Partial<LinkCategory>): Promise<LinkCategory> {
    const res = await apiClient.put<any>(`/v1/social-links/categories/${id}`, data);
    return res.data;
  },

  async deleteCategory(id: string): Promise<void> {
    await apiClient.delete<any>(`/v1/social-links/categories/${id}`);
  },
};

export default customLinksService;

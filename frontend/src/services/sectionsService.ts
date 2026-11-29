import apiClient from '../api/client';

export interface SectionRecord {
  id: string;
  sectionKey: string;
  name: string;
  displayTitle: string;
  subtitle?: string | null;
  description?: string | null;
  isEnabled: boolean;
  isSystem: boolean;
  layoutVariant: string;
  backgroundType: string;
  alignment: string;
  paddingY: string;
  settings: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export const sectionsService = {
  async getPublicSections(): Promise<SectionRecord[]> {
    const res = await apiClient.get<any>('/v1/sections');
    return res.data || [];
  },

  async getAllSections(): Promise<SectionRecord[]> {
    const res = await apiClient.get<any>('/v1/sections/admin');
    return res.data || [];
  },

  async createSection(data: Partial<SectionRecord>): Promise<SectionRecord> {
    const res = await apiClient.post<any>('/v1/sections', data);
    return res.data;
  },

  async updateSection(id: string, data: Partial<SectionRecord>): Promise<SectionRecord> {
    const res = await apiClient.put<any>(`/v1/sections/${id}`, data);
    return res.data;
  },

  async toggleEnabled(id: string, isEnabled: boolean): Promise<SectionRecord> {
    const res = await apiClient.post<any>(`/v1/sections/${id}/toggle`, { isEnabled });
    return res.data;
  },

  async deleteSection(id: string): Promise<void> {
    await apiClient.delete<any>(`/v1/sections/${id}`);
  },
};

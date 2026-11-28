import { apiClient, ApiError } from '../api/client';

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  iconKey: string;
  displayOrder: number;
  isVisible: boolean;
  createdAt?: string;
}

export interface SkillRelatedProject {
  id: string;
  title: string;
  slug?: string;
}

export interface SkillRecord {
  id: string;
  categoryId: string;
  categoryName?: string;
  name: string;
  iconKey: string;
  iconUrl?: string;
  description?: string;
  proficiencyLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  percentage?: number;
  experienceDuration?: string;
  showProficiency: boolean;
  displayOrder: number;
  isFeatured: boolean;
  isPublished: boolean;
  isDraft: boolean;
  isArchived: boolean;
  isVisible: boolean;
  relatedProjects: SkillRelatedProject[];
  createdAt: string;
  updatedAt: string;
}

export const skillsService = {
  /**
   * Public: Retrieve published skills
   */
  async getPublicSkills(): Promise<SkillRecord[]> {
    const res = await apiClient.get<any>('/v1/skills');
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to fetch public skills');
    }
    return res.data;
  },

  /**
   * Public: Retrieve skill categories
   */
  async getPublicCategories(): Promise<SkillCategory[]> {
    const res = await apiClient.get<any>('/v1/skills/categories');
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to fetch skill categories');
    }
    return res.data;
  },

  /**
   * Protected: Admin retrieve all skills
   */
  async getAdminSkills(): Promise<SkillRecord[]> {
    const res = await apiClient.get<any>('/v1/skills/admin/all');
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to fetch administrative skills');
    }
    return res.data;
  },

  /**
   * Protected: Admin retrieve all categories
   */
  async getAdminCategories(): Promise<SkillCategory[]> {
    const res = await apiClient.get<any>('/v1/skills/admin/categories');
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to fetch administrative categories');
    }
    return res.data;
  },

  /**
   * Protected: Create skill
   */
  async createSkill(data: Partial<SkillRecord>): Promise<SkillRecord> {
    const res = await apiClient.post<any>('/v1/skills', data);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to create skill record');
    }
    return res.data;
  },

  /**
   * Protected: Update skill
   */
  async updateSkill(id: string, updates: Partial<SkillRecord>): Promise<SkillRecord> {
    const res = await apiClient.put<any>(`/v1/skills/${id}`, updates);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to update skill record');
    }
    return res.data;
  },

  /**
   * Protected: Delete skill
   */
  async deleteSkill(id: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/skills/${id}`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to delete skill record');
    }
    return res.data;
  },

  /**
   * Protected: Batch reorder skills
   */
  async reorderSkills(orderList: { id: string; displayOrder: number }[]): Promise<SkillRecord[]> {
    const res = await apiClient.put<any>('/v1/skills/reorder', { orderList });
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to reorder skills');
    }
    return res.data;
  },

  /**
   * Protected: Publish skill
   */
  async publishSkill(id: string): Promise<SkillRecord> {
    const res = await apiClient.post<any>(`/v1/skills/${id}/publish`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to publish skill');
    }
    return res.data;
  },

  /**
   * Protected: Unpublish skill
   */
  async unpublishSkill(id: string): Promise<SkillRecord> {
    const res = await apiClient.post<any>(`/v1/skills/${id}/unpublish`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to unpublish skill');
    }
    return res.data;
  },

  /**
   * Protected: Archive skill
   */
  async archiveSkill(id: string): Promise<SkillRecord> {
    const res = await apiClient.post<any>(`/v1/skills/${id}/archive`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to archive skill');
    }
    return res.data;
  },

  /**
   * Protected: Restore skill
   */
  async restoreSkill(id: string): Promise<SkillRecord> {
    const res = await apiClient.post<any>(`/v1/skills/${id}/restore`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to restore skill');
    }
    return res.data;
  },

  /**
   * Protected: Create category
   */
  async createCategory(data: Partial<SkillCategory>): Promise<SkillCategory> {
    const res = await apiClient.post<any>('/v1/skills/categories', data);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to create category');
    }
    return res.data;
  },

  /**
   * Protected: Update category
   */
  async updateCategory(id: string, updates: Partial<SkillCategory>): Promise<SkillCategory> {
    const res = await apiClient.put<any>(`/v1/skills/categories/${id}`, updates);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to update category');
    }
    return res.data;
  },

  /**
   * Protected: Delete category with safe reassignment
   */
  async deleteCategory(id: string, reassignToCategoryId?: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/skills/categories/${id}`, {
      body: JSON.stringify({ reassignToCategoryId }),
    });
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to delete category');
    }
    return res.data;
  },

  /**
   * Protected: Associate skill with project
   */
  async associateProject(
    skillId: string,
    projectId: string,
    projectTitle?: string
  ): Promise<SkillRelatedProject[]> {
    const res = await apiClient.post<any>(`/v1/skills/${skillId}/projects`, {
      projectId,
      projectTitle,
    });
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to associate project');
    }
    return res.data;
  },

  /**
   * Protected: Remove project association
   */
  async removeProjectAssociation(skillId: string, projectId: string): Promise<SkillRelatedProject[]> {
    const res = await apiClient.delete<any>(`/v1/skills/${skillId}/projects/${projectId}`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to remove project association');
    }
    return res.data;
  },

  /**
   * Protected: Upload custom technology icon
   */
  async uploadIcon(
    fileData: string,
    fileName: string,
    mimeType: string
  ): Promise<{ url: string; fileName: string }> {
    const res = await apiClient.post<any>('/v1/skills/upload-icon', {
      fileData,
      fileName,
      mimeType,
    });
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to upload icon');
    }
    return res.data;
  },

  /**
   * Protected: Restore baseline confirmed skills
   */
  async restoreDefault(): Promise<{ skills: SkillRecord[]; categories: SkillCategory[] }> {
    const res = await apiClient.post<any>('/v1/skills/restore-default');
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to restore default skills');
    }
    return res.data;
  },
};

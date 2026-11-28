import { apiClient, ApiError } from '../api/client';

export interface EducationAchievement {
  id: string;
  educationId: string;
  title: string;
  description: string;
  category: string;
  dateAwarded?: string;
  documentUrl?: string;
  imageUrl?: string;
  isVisible: boolean;
  createdAt?: string;
}

export interface EducationDocument {
  id: string;
  educationId: string;
  title: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  isPrivate: boolean;
  mimeType: string;
  createdAt?: string;
}

export interface EducationRecord {
  id: string;
  profileId?: string;
  institution: string;
  institutionLogoUrl?: string;
  degree: string;
  fieldOfStudy: string;
  educationLevel: 'undergraduate' | 'high_school' | 'secondary' | 'postgraduate' | 'certification';
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  gradeScore: string;
  gradingSystem: 'CGPA' | 'Percentage' | 'GPA';
  location: string;
  description: string;
  relevantSubjects: string[];
  displayOrder: number;
  isVisible: boolean;
  isPublished: boolean;
  isDraft: boolean;
  isArchived: boolean;
  achievements: EducationAchievement[];
  documents: EducationDocument[];
  createdAt: string;
  updatedAt: string;
}

export const educationService = {
  /**
   * Public: Retrieve published education records
   */
  async getPublicEducation(): Promise<EducationRecord[]> {
    const res = await apiClient.get<any>('/v1/education');
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to fetch public academic records');
    }
    return res.data;
  },

  /**
   * Public: Retrieve single record
   */
  async getPublicEducationById(id: string): Promise<EducationRecord> {
    const res = await apiClient.get<any>(`/v1/education/${id}`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to fetch academic record');
    }
    return res.data;
  },

  /**
   * Protected: Admin retrieve all records
   */
  async getAdminEducation(): Promise<EducationRecord[]> {
    const res = await apiClient.get<any>('/v1/education/admin/all');
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to fetch administrative records');
    }
    return res.data;
  },

  /**
   * Protected: Admin retrieve single record
   */
  async getAdminEducationById(id: string): Promise<EducationRecord> {
    const res = await apiClient.get<any>(`/v1/education/admin/${id}`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to fetch education record');
    }
    return res.data;
  },

  /**
   * Protected: Create new record
   */
  async createEducation(data: Partial<EducationRecord>): Promise<EducationRecord> {
    const res = await apiClient.post<any>('/v1/education', data);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to create education record');
    }
    return res.data;
  },

  /**
   * Protected: Update record
   */
  async updateEducation(id: string, updates: Partial<EducationRecord>): Promise<EducationRecord> {
    const res = await apiClient.put<any>(`/v1/education/${id}`, updates);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to update education record');
    }
    return res.data;
  },

  /**
   * Protected: Delete record
   */
  async deleteEducation(id: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/education/${id}`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to delete education record');
    }
    return res.data;
  },

  /**
   * Protected: Batch reorder
   */
  async reorderEducation(orderList: { id: string; displayOrder: number }[]): Promise<EducationRecord[]> {
    const res = await apiClient.put<any>('/v1/education/reorder', { orderList });
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to reorder education records');
    }
    return res.data;
  },

  /**
   * Protected: Publish record
   */
  async publishEducation(id: string): Promise<EducationRecord> {
    const res = await apiClient.post<any>(`/v1/education/${id}/publish`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to publish education record');
    }
    return res.data;
  },

  /**
   * Protected: Unpublish record
   */
  async unpublishEducation(id: string): Promise<EducationRecord> {
    const res = await apiClient.post<any>(`/v1/education/${id}/unpublish`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to unpublish education record');
    }
    return res.data;
  },

  /**
   * Protected: Archive record
   */
  async archiveEducation(id: string): Promise<EducationRecord> {
    const res = await apiClient.post<any>(`/v1/education/${id}/archive`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to archive education record');
    }
    return res.data;
  },

  /**
   * Protected: Restore archived record
   */
  async restoreEducation(id: string): Promise<EducationRecord> {
    const res = await apiClient.post<any>(`/v1/education/${id}/restore`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to restore archived education record');
    }
    return res.data;
  },

  /**
   * Protected: Create achievement
   */
  async createAchievement(educationId: string, data: Partial<EducationAchievement>): Promise<EducationAchievement> {
    const res = await apiClient.post<any>(`/v1/education/${educationId}/achievements`, data);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to add academic achievement');
    }
    return res.data;
  },

  /**
   * Protected: Update achievement
   */
  async updateAchievement(
    educationId: string,
    achievementId: string,
    data: Partial<EducationAchievement>
  ): Promise<EducationAchievement> {
    const res = await apiClient.put<any>(`/v1/education/${educationId}/achievements/${achievementId}`, data);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to update academic achievement');
    }
    return res.data;
  },

  /**
   * Protected: Delete achievement
   */
  async deleteAchievement(educationId: string, achievementId: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/education/${educationId}/achievements/${achievementId}`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to delete academic achievement');
    }
    return res.data;
  },

  /**
   * Protected: Upload file asset
   */
  async uploadFile(
    fileData: string,
    fileName: string,
    mimeType: string,
    fileCategory: 'logo' | 'certificate' | 'marksheet' | 'document' = 'document'
  ): Promise<{ url: string; fileName: string; mimeType: string; fileSize: number; category: string }> {
    const res = await apiClient.post<any>('/v1/education/upload', {
      fileData,
      fileName,
      mimeType,
      fileCategory,
    });
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to upload educational file');
    }
    return res.data;
  },

  /**
   * Protected: Create document metadata
   */
  async createDocument(educationId: string, data: Partial<EducationDocument>): Promise<EducationDocument> {
    const res = await apiClient.post<any>(`/v1/education/${educationId}/documents`, data);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to add document metadata');
    }
    return res.data;
  },

  /**
   * Protected: Delete document
   */
  async deleteDocument(educationId: string, documentId: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/education/${educationId}/documents/${documentId}`);
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to delete document metadata');
    }
    return res.data;
  },

  /**
   * Protected: Restore default baseline
   */
  async restoreDefaults(): Promise<EducationRecord[]> {
    const res = await apiClient.post<any>('/v1/education/restore-default');
    if (!res?.data) {
      throw new ApiError(res?.message || 'Failed to restore baseline academic records');
    }
    return res.data;
  },
};

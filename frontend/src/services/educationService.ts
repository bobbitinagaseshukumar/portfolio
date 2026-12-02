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

export interface EducationDocumentVersion {
  version: number;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  uploadedAt: string;
  note?: string;
}

export interface EducationDocument {
  id: string;
  educationId: string;
  semesterId?: string | null;
  title: string;
  fileUrl: string;
  originalImageUrl?: string;
  fileType: string;
  fileSize: number;
  examType?: string;
  academicYear?: string;
  description?: string;
  isPrivate: boolean;
  isVisible?: boolean;
  mimeType: string;
  versions?: EducationDocumentVersion[];
  createdAt?: string;
}

export interface SemesterSubject {
  id: string;
  semesterId: string;
  educationId: string;
  subjectName: string;
  subjectCode?: string;
  internalMarks: number;
  externalMarks: number;
  maxMarks: number;
  obtainedMarks: number;
  credits?: number;
  grade?: string;
  status: string;
  displayOrder: number;
}

export interface AcademicSemester {
  id: string;
  educationId: string;
  semesterNumber: number;
  title: string;
  academicYear?: string;
  examType: string;
  totalSubjects: number;
  maximumMarks: number;
  obtainedMarks: number;
  percentage: number;
  gpaSgpa: number;
  resultStatus: string;
  examDate?: string;
  notes?: string;
  isVisible: boolean;
  displayOrder: number;
  subjects: SemesterSubject[];
}

export interface EducationMediaItem {
  id: string;
  educationId: string;
  title?: string;
  caption?: string;
  imageUrl: string;
  originalImageUrl?: string;
  isVisible: boolean;
  displayOrder: number;
}

export interface EducationDisplaySettings {
  showSection: boolean;
  showInstitution: boolean;
  showCgpa: boolean;
  showSemesterMarks: boolean;
  showSubjectMarks: boolean;
  showMarksheets: boolean;
  showCertificates: boolean;
  showImages: boolean;
  showTimeline: boolean;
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
  showOnHomepage?: boolean;
  showOnAbout?: boolean;
  isPublished: boolean;
  isDraft: boolean;
  isArchived: boolean;
  displaySettings?: EducationDisplaySettings;
  achievements: EducationAchievement[];
  documents: EducationDocument[];
  semesters?: AcademicSemester[];
  media?: EducationMediaItem[];
  createdAt: string;
  updatedAt: string;
}

export const educationService = {
  async getPublicEducation(): Promise<EducationRecord[]> {
    const res = await apiClient.get<any>('/v1/education');
    if (!res?.data) throw new ApiError(res?.message || 'Failed to fetch public academic records');
    return res.data;
  },

  async getPublicEducationById(id: string): Promise<EducationRecord> {
    const res = await apiClient.get<any>(`/v1/education/${id}`);
    if (!res?.data) throw new ApiError(res?.message || 'Failed to fetch academic record');
    return res.data;
  },

  async getAdminEducation(): Promise<EducationRecord[]> {
    const res = await apiClient.get<any>('/v1/education/admin/all');
    if (!res?.data) throw new ApiError(res?.message || 'Failed to fetch administrative records');
    return res.data;
  },

  async getAdminEducationById(id: string): Promise<EducationRecord> {
    const res = await apiClient.get<any>(`/v1/education/admin/${id}`);
    if (!res?.data) throw new ApiError(res?.message || 'Failed to fetch education record');
    return res.data;
  },

  async createEducation(data: Partial<EducationRecord>): Promise<EducationRecord> {
    const res = await apiClient.post<any>('/v1/education', data);
    if (!res?.data) throw new ApiError(res?.message || 'Failed to create education record');
    return res.data;
  },

  async updateEducation(id: string, updates: Partial<EducationRecord>): Promise<EducationRecord> {
    const res = await apiClient.put<any>(`/v1/education/${id}`, updates);
    if (!res?.data) throw new ApiError(res?.message || 'Failed to update education record');
    return res.data;
  },

  async deleteEducation(id: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/education/${id}`);
    if (!res?.data) throw new ApiError(res?.message || 'Failed to delete education record');
    return res.data;
  },

  async reorderEducation(orderList: { id: string; displayOrder: number }[]): Promise<EducationRecord[]> {
    const res = await apiClient.put<any>('/v1/education/reorder', { orderList });
    if (!res?.data) throw new ApiError(res?.message || 'Failed to reorder education records');
    return res.data;
  },

  async publishEducation(id: string): Promise<EducationRecord> {
    const res = await apiClient.post<any>(`/v1/education/${id}/publish`);
    return res.data;
  },

  async unpublishEducation(id: string): Promise<EducationRecord> {
    const res = await apiClient.post<any>(`/v1/education/${id}/unpublish`);
    return res.data;
  },

  async archiveEducation(id: string): Promise<EducationRecord> {
    const res = await apiClient.post<any>(`/v1/education/${id}/archive`);
    return res.data;
  },

  async restoreEducation(id: string): Promise<EducationRecord> {
    const res = await apiClient.post<any>(`/v1/education/${id}/restore`);
    return res.data;
  },

  async createAchievement(educationId: string, data: Partial<EducationAchievement>): Promise<EducationAchievement> {
    const res = await apiClient.post<any>(`/v1/education/${educationId}/achievements`, data);
    return res.data;
  },

  async updateAchievement(
    educationId: string,
    achievementId: string,
    data: Partial<EducationAchievement>
  ): Promise<EducationAchievement> {
    const res = await apiClient.put<any>(`/v1/education/${educationId}/achievements/${achievementId}`, data);
    return res.data;
  },

  async deleteAchievement(educationId: string, achievementId: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/education/${educationId}/achievements/${achievementId}`);
    return res.data;
  },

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
    return res.data;
  },

  async createDocument(educationId: string, data: Partial<EducationDocument>): Promise<EducationDocument> {
    const res = await apiClient.post<any>(`/v1/education/${educationId}/documents`, data);
    return res.data;
  },

  async updateDocument(educationId: string, documentId: string, data: Partial<EducationDocument>): Promise<EducationDocument> {
    const res = await apiClient.put<any>(`/v1/education/${educationId}/documents/${documentId}`, data);
    return res.data;
  },

  async deleteDocument(educationId: string, documentId: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/education/${educationId}/documents/${documentId}`);
    return res.data;
  },

  async createSemester(educationId: string, data: Partial<AcademicSemester>): Promise<AcademicSemester> {
    const res = await apiClient.post<any>(`/v1/education/${educationId}/semesters`, data);
    return res.data;
  },

  async updateSemester(educationId: string, semesterId: string, data: Partial<AcademicSemester>): Promise<AcademicSemester> {
    const res = await apiClient.put<any>(`/v1/education/${educationId}/semesters/${semesterId}`, data);
    return res.data;
  },

  async deleteSemester(educationId: string, semesterId: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/education/${educationId}/semesters/${semesterId}`);
    return res.data;
  },

  async addSubject(educationId: string, semesterId: string, data: Partial<SemesterSubject>): Promise<SemesterSubject> {
    const res = await apiClient.post<any>(`/v1/education/${educationId}/semesters/${semesterId}/subjects`, data);
    return res.data;
  },

  async deleteSubject(educationId: string, semesterId: string, subjectId: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/education/${educationId}/semesters/${semesterId}/subjects/${subjectId}`);
    return res.data;
  },

  async addEducationMedia(educationId: string, data: Partial<EducationMediaItem>): Promise<EducationMediaItem> {
    const res = await apiClient.post<any>(`/v1/education/${educationId}/media`, data);
    return res.data;
  },

  async deleteEducationMedia(educationId: string, mediaId: string): Promise<{ id: string }> {
    const res = await apiClient.delete<any>(`/v1/education/${educationId}/media/${mediaId}`);
    return res.data;
  },

  async restoreDefaults(): Promise<EducationRecord[]> {
    const res = await apiClient.post<any>('/v1/education/restore-default');
    return res.data;
  },
};

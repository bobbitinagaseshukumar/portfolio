import { apiClient } from '../api/client';

export interface CertificateDisplaySettings {
  showOnHomepage: boolean;
  showInSection: boolean;
  showImage: boolean;
  showPdf: boolean;
  showVerification: boolean;
  showDate: boolean;
  showIssuer: boolean;
}

export interface CertificatePdfVersion {
  version: number;
  url: string;
  uploadedAt: string;
  note?: string;
}

export interface CertificationRecord {
  id: string;
  title: string;
  issuer_name: string;
  issuer_logo_url?: string;
  category: string;
  credential_id?: string;
  credential_url?: string;
  certificate_image_url?: string;
  original_image_url?: string;
  certificate_pdf_url?: string;
  pdf_versions?: CertificatePdfVersion[];
  issue_date: string;
  expiration_date?: string | null;
  does_not_expire: boolean;
  description?: string;
  related_skills: string[];
  related_projects: string[];
  related_education: string[];
  related_experience: string[];
  is_featured: boolean;
  is_visible: boolean;
  show_on_homepage?: boolean;
  show_in_section?: boolean;
  display_settings?: CertificateDisplaySettings;
  is_draft: boolean;
  is_archived: boolean;
  status: 'draft' | 'published' | 'archived';
  display_order: number;
  published_at?: string;
  created_at?: string;
  updated_at?: string;
}

export const certificationsService = {
  async getCertifications(params?: {
    category?: string;
    search?: string;
    featured?: boolean;
    placement?: 'homepage' | 'section';
  }): Promise<CertificationRecord[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.featured) query.set('featured', 'true');
    if (params?.placement) query.set('placement', params.placement);

    const qs = query.toString();
    const res = await apiClient.get<any>(`/v1/certifications${qs ? `?${qs}` : ''}`);
    return res?.data || [];
  },

  async getCertificationById(id: string): Promise<CertificationRecord> {
    const res = await apiClient.get<any>(`/v1/certifications/${id}`);
    if (!res?.data) throw new Error(res?.message || 'Certification not found');
    return res.data;
  },

  async getAllCertificationsAdmin(): Promise<CertificationRecord[]> {
    const res = await apiClient.get<any>('/v1/admin/certifications');
    return res?.data || [];
  },

  async createCertification(cert: Partial<CertificationRecord>): Promise<CertificationRecord> {
    const res = await apiClient.post<any>('/v1/admin/certifications', cert);
    if (!res?.data) throw new Error(res?.message || 'Failed to create certification');
    return res.data;
  },

  async updateCertification(id: string, updates: Partial<CertificationRecord>): Promise<CertificationRecord> {
    const res = await apiClient.put<any>(`/v1/admin/certifications/${id}`, updates);
    if (!res?.data) throw new Error(res?.message || 'Failed to update certification');
    return res.data;
  },

  async deleteCertification(id: string): Promise<void> {
    await apiClient.delete<any>(`/v1/admin/certifications/${id}`);
  },

  async reorderCertifications(orderedIds: string[]): Promise<CertificationRecord[]> {
    const res = await apiClient.post<any>('/v1/admin/certifications/reorder', { orderedIds });
    return res?.data || [];
  },

  async restoreDefaults(): Promise<CertificationRecord[]> {
    const res = await apiClient.post<any>('/v1/admin/certifications/restore-defaults', {});
    return res?.data || [];
  },
};

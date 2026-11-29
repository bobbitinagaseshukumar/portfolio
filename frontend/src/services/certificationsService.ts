export interface CertificationRecord {
  id: string;
  title: string;
  issuer_name: string;
  issuer_logo_url?: string;
  category: string;
  credential_id?: string;
  credential_url?: string;
  certificate_image_url?: string;
  certificate_pdf_url?: string;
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
  is_draft: boolean;
  is_archived: boolean;
  status: 'draft' | 'published' | 'archived';
  display_order: number;
  published_at?: string;
  created_at?: string;
  updated_at?: string;
}

const API_BASE = '/api/v1';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const certificationsService = {
  // Public
  async getCertifications(params?: { category?: string; search?: string; featured?: boolean }): Promise<CertificationRecord[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.featured) query.set('featured', 'true');

    const res = await fetch(`${API_BASE}/certifications?${query.toString()}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch certifications');
    return json.data || [];
  },

  async getCertificationById(id: string): Promise<CertificationRecord> {
    const res = await fetch(`${API_BASE}/certifications/${id}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Certification not found');
    return json.data;
  },

  // Admin
  async getAllCertificationsAdmin(): Promise<CertificationRecord[]> {
    const res = await fetch(`${API_BASE}/admin/certifications`, {
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch admin certifications');
    return json.data || [];
  },

  async createCertification(cert: Partial<CertificationRecord>): Promise<CertificationRecord> {
    const res = await fetch(`${API_BASE}/admin/certifications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(cert),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to create certification');
    return json.data;
  },

  async updateCertification(id: string, updates: Partial<CertificationRecord>): Promise<CertificationRecord> {
    const res = await fetch(`${API_BASE}/admin/certifications/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updates),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to update certification');
    return json.data;
  },

  async deleteCertification(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/certifications/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to delete certification');
  },

  async reorderCertifications(orderedIds: string[]): Promise<CertificationRecord[]> {
    const res = await fetch(`${API_BASE}/admin/certifications/reorder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ orderedIds }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to reorder certifications');
    return json.data;
  },

  async restoreDefaults(): Promise<CertificationRecord[]> {
    const res = await fetch(`${API_BASE}/admin/certifications/restore-defaults`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to restore default certifications');
    return json.data;
  },
};

export interface ExperienceDocument {
  id: string;
  title: string;
  file_url: string;
  file_type?: string;
}

export interface ExperienceRecord {
  id: string;
  title: string;
  slug: string;
  company_name: string;
  organization_logo_url?: string;
  organization_website_url?: string;
  organization_description?: string;
  category: string;
  experience_type: string;
  location: string;
  start_date: string;
  end_date?: string | null;
  is_current: boolean;
  description: string;
  responsibilities: string[];
  achievements: string[];
  technologies: string[];
  related_skills: string[];
  related_projects: string[];
  documents: ExperienceDocument[];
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

export const experienceService = {
  // Public
  async getExperience(params?: { category?: string; type?: string; search?: string }): Promise<ExperienceRecord[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.type && params.type !== 'all') query.set('type', params.type);
    if (params?.search) query.set('search', params.search);

    const res = await fetch(`${API_BASE}/experience?${query.toString()}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch experience records');
    return json.data || [];
  },

  async getExperienceBySlug(slugOrId: string): Promise<ExperienceRecord> {
    const res = await fetch(`${API_BASE}/experience/${slugOrId}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Experience entry not found');
    return json.data;
  },

  // Admin
  async getAllExperiencesAdmin(): Promise<ExperienceRecord[]> {
    const res = await fetch(`${API_BASE}/admin/experience`, {
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch admin experience records');
    return json.data || [];
  },

  async createExperience(exp: Partial<ExperienceRecord>): Promise<ExperienceRecord> {
    const res = await fetch(`${API_BASE}/admin/experience`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(exp),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to create experience entry');
    return json.data;
  },

  async updateExperience(id: string, updates: Partial<ExperienceRecord>): Promise<ExperienceRecord> {
    const res = await fetch(`${API_BASE}/admin/experience/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updates),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to update experience entry');
    return json.data;
  },

  async deleteExperience(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/experience/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to delete experience entry');
  },

  async reorderExperiences(orderedIds: string[]): Promise<ExperienceRecord[]> {
    const res = await fetch(`${API_BASE}/admin/experience/reorder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ orderedIds }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to reorder experience records');
    return json.data;
  },

  async restoreDefaults(): Promise<ExperienceRecord[]> {
    const res = await fetch(`${API_BASE}/admin/experience/restore-defaults`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to restore default experiences');
    return json.data;
  },
};

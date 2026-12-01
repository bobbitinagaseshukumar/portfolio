export interface ResumeItem {
  id: string;
  title: string;
  description: string;
  category: string;
  file_url: string;
  file_path?: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string;
  version_label: string;
  version_number?: string;
  is_default: boolean;
  is_visible: boolean;
  is_draft: boolean;
  is_archived: boolean;
  status: 'draft' | 'published' | 'archived';
  display_order: number;
  download_count: number;
  notes?: string;
  uploaded_at: string;
  created_at?: string;
  updated_at?: string;
}

export interface ResumeStats {
  total: number;
  published: number;
  draft: number;
  archived: number;
  totalDownloads: number;
  defaultResumeTitle: string;
  defaultResumeId: string | null;
}

import { apiClient } from './apiClient';

const getApiBase = () => `${apiClient.getBaseURL()}/v1`;

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const resumeService = {
  // Public
  async getPublicResumes(params?: { category?: string; search?: string }): Promise<ResumeItem[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.search) query.set('search', params.search);

    const res = await fetch(`${getApiBase()}/resumes?${query.toString()}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch resumes');
    return json.data || [];
  },

  async getDefaultResume(): Promise<ResumeItem> {
    const res = await fetch(`${getApiBase()}/resumes/default`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch default resume');
    return json.data;
  },

  async getPublicResumeById(id: string): Promise<ResumeItem> {
    const res = await fetch(`${getApiBase()}/resumes/${id}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Resume not found');
    return json.data;
  },

  getDownloadUrl(id: string): string {
    return `${getApiBase()}/resumes/${id}/download`;
  },

  // Admin
  async getAllResumesAdmin(): Promise<{ resumes: ResumeItem[]; stats: ResumeStats }> {
    const res = await fetch(`${getApiBase()}/admin/resumes`, {
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch admin resumes');
    return json.data;
  },

  async getResumeByIdAdmin(id: string): Promise<ResumeItem> {
    const res = await fetch(`${getApiBase()}/admin/resumes/${id}`, {
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch resume details');
    return json.data;
  },

  async createResume(data: Partial<ResumeItem>): Promise<ResumeItem> {
    const res = await fetch(`${getApiBase()}/admin/resumes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to create resume');
    return json.data;
  },

  async updateResume(id: string, data: Partial<ResumeItem>): Promise<ResumeItem> {
    const res = await fetch(`${getApiBase()}/admin/resumes/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to update resume');
    return json.data;
  },

  async deleteResume(id: string): Promise<{ deletedId: string }> {
    const res = await fetch(`${getApiBase()}/admin/resumes/${id}`, {
      method: 'DELETE',
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to delete resume');
    return json.data;
  },

  async uploadPdf(payload: { fileName: string; fileData: string; mimeType: string }): Promise<{
    fileUrl: string;
    filePath?: string;
    fileName: string;
    fileSizeBytes: number;
    mimeType: string;
  }> {
    const res = await fetch(`${getApiBase()}/admin/resumes/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to upload PDF');
    return json.data;
  },

  async replacePdf(
    id: string,
    payload: { fileUrl: string; filePath?: string; fileName?: string; fileSizeBytes?: number; mimeType?: string }
  ): Promise<ResumeItem> {
    const res = await fetch(`${getApiBase()}/admin/resumes/${id}/replace-file`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to replace resume file');
    return json.data;
  },

  async setDefaultResume(id: string): Promise<ResumeItem> {
    const res = await fetch(`${getApiBase()}/admin/resumes/${id}/set-default`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to set default resume');
    return json.data;
  },

  async togglePublish(id: string, publish: boolean): Promise<ResumeItem> {
    const res = await fetch(`${getApiBase()}/admin/resumes/${id}/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ publish }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to update publication status');
    return json.data;
  },

  async reorderResumes(ids: string[]): Promise<ResumeItem[]> {
    const res = await fetch(`${getApiBase()}/admin/resumes/reorder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ ids }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to reorder resumes');
    return json.data;
  },

  async restoreDefaults(): Promise<ResumeItem[]> {
    const res = await fetch(`${getApiBase()}/admin/resumes/restore-defaults`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to restore baseline resumes');
    return json.data;
  },

  async getPreview(id: string): Promise<{
    id: string;
    title: string;
    fileUrl: string;
    fileName: string;
    mimeType: string;
    versionLabel: string;
    status: string;
    isDefault: boolean;
  }> {
    const res = await fetch(`${getApiBase()}/admin/resumes/${id}/preview`, {
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch preview data');
    return json.data;
  },
};

export default resumeService;

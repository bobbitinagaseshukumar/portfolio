export interface DocumentItem {
  id: string;
  title: string;
  description: string;
  category_name: string;
  file_url: string;
  file_path?: string;
  file_name: string;
  file_type: string;
  file_extension: string;
  file_size_bytes: number;
  mime_type: string;
  visibility: 'public' | 'private' | 'restricted';
  status: 'published' | 'draft' | 'archived';
  is_featured: boolean;
  display_order: number;
  download_count: number;
  related_section?: string;
  related_project_id?: string;
  related_education_id?: string;
  related_experience_id?: string;
  related_achievement_id?: string;
  related_certification_id?: string;
  tags: string[];
  notes?: string;
  uploaded_at: string;
  created_at?: string;
  updated_at?: string;
}

export interface DocumentStats {
  total: number;
  published: number;
  draft: number;
  archived: number;
  privateCount: number;
  totalBytesUsed: number;
  totalDownloads: number;
  categoryCounts: Record<string, number>;
}

const API_BASE = '/api/v1';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const documentsService = {
  // Public
  async getPublicDocuments(params?: {
    category?: string;
    type?: string;
    section?: string;
    tag?: string;
    search?: string;
  }): Promise<DocumentItem[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.type && params.type !== 'all') query.set('type', params.type);
    if (params?.section && params.section !== 'all') query.set('section', params.section);
    if (params?.tag) query.set('tag', params.tag);
    if (params?.search) query.set('search', params.search);

    const res = await fetch(`${API_BASE}/documents?${query.toString()}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch public documents');
    return json.data || [];
  },

  async getPublicDocumentById(id: string): Promise<DocumentItem> {
    const res = await fetch(`${API_BASE}/documents/${id}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Document not found');
    return json.data;
  },

  async getRelatedDocuments(relationType: string, relationId: string): Promise<DocumentItem[]> {
    const res = await fetch(`${API_BASE}/documents/related/${relationType}/${relationId}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch related documents');
    return json.data || [];
  },

  getDownloadUrl(id: string): string {
    return `${API_BASE}/documents/${id}/download`;
  },

  // Admin
  async getAllDocumentsAdmin(): Promise<{ documents: DocumentItem[]; stats: DocumentStats }> {
    const res = await fetch(`${API_BASE}/admin/documents`, {
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch admin documents');
    return json.data;
  },

  async getDocumentByIdAdmin(id: string): Promise<DocumentItem> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}`, {
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch document detail');
    return json.data;
  },

  async createDocument(data: Partial<DocumentItem>): Promise<DocumentItem> {
    const res = await fetch(`${API_BASE}/admin/documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to create document');
    return json.data;
  },

  async updateDocument(id: string, data: Partial<DocumentItem>): Promise<DocumentItem> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to update document');
    return json.data;
  },

  async deleteDocument(id: string): Promise<{ deletedId: string }> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}`, {
      method: 'DELETE',
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to delete document');
    return json.data;
  },

  async uploadFile(payload: { fileName: string; fileData: string; mimeType: string }): Promise<{
    fileUrl: string;
    filePath?: string;
    fileName: string;
    fileType: string;
    fileExtension: string;
    fileSizeBytes: number;
    mimeType: string;
  }> {
    const res = await fetch(`${API_BASE}/admin/documents/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to upload document file');
    return json.data;
  },

  async replaceFile(id: string, payload: any): Promise<DocumentItem> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}/replace-file`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to replace file');
    return json.data;
  },

  async togglePublish(id: string, publish: boolean): Promise<DocumentItem> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ publish }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to toggle status');
    return json.data;
  },

  async toggleVisibility(id: string, visibility: 'public' | 'private'): Promise<DocumentItem> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}/visibility`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ visibility }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to update visibility');
    return json.data;
  },

  async reorderDocuments(ids: string[]): Promise<DocumentItem[]> {
    const res = await fetch(`${API_BASE}/admin/documents/reorder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ ids }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to reorder documents');
    return json.data;
  },

  async restoreDefaults(): Promise<DocumentItem[]> {
    const res = await fetch(`${API_BASE}/admin/documents/restore-defaults`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to restore default documents');
    return json.data;
  },
};

export default documentsService;

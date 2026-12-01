export interface FileVersionItem {
  version: number;
  file_url: string;
  file_name: string;
  file_size_bytes: number;
  mime_type?: string;
  replaced_at: string;
  replaced_by?: string;
  note?: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  description: string;
  category_name: string;
  file_url: string;
  original_file_url?: string;
  file_path?: string;
  file_name: string;
  file_type: string;
  file_extension: string;
  file_size_bytes: number;
  mime_type: string;
  visibility: 'public' | 'private' | 'restricted';
  status: 'published' | 'draft' | 'archived';
  is_archived?: boolean;
  is_featured: boolean;
  display_order: number;
  download_count: number;
  dimensions?: { width: number; height: number };
  page_count?: number;
  file_versions?: FileVersionItem[];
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

export interface FileDependency {
  type: string;
  id: string;
  title: string;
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

  async getDocumentByIdAdmin(id: string): Promise<DocumentItem & { dependencies?: FileDependency[] }> {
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

  async checkDependencies(id: string): Promise<{ isReferenced: boolean; referenceCount: number; dependencies: FileDependency[] }> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}/dependencies`, {
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to check dependencies');
    return json.data;
  },

  async deleteDocument(id: string, force = false): Promise<{ deletedId: string }> {
    const query = force ? '?force=true' : '';
    const res = await fetch(`${API_BASE}/admin/documents/${id}${query}`, {
      method: 'DELETE',
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) {
      const err = new Error(json.message || 'Failed to delete document');
      (err as any).code = json.code;
      throw err;
    }
    return json.data;
  },

  async uploadFile(payload: {
    fileName: string;
    fileData: string;
    mimeType: string;
    category?: string;
    section?: string;
    skipRecordCreation?: boolean;
  }): Promise<{
    fileUrl: string;
    filePath?: string;
    fileName: string;
    fileType: string;
    fileExtension: string;
    fileSizeBytes: number;
    mimeType: string;
    documentId?: string;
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

  async multiUpload(files: any[], categoryName?: string): Promise<{ uploaded: DocumentItem[]; errors: any[] }> {
    const res = await fetch(`${API_BASE}/admin/documents/multi-upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ files, category_name: categoryName }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Multi-upload failed');
    return json.data;
  },

  async replaceFile(id: string, payload: {
    fileUrl: string;
    filePath?: string;
    fileName: string;
    fileType?: string;
    fileExtension?: string;
    fileSizeBytes?: number;
    mimeType?: string;
    note?: string;
  }): Promise<DocumentItem> {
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

  async restoreVersion(id: string, versionNumber: number): Promise<DocumentItem> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}/restore-version`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ versionNumber }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to restore file version');
    return json.data;
  },

  async cropImage(id: string, payload: {
    croppedDataUrl: string;
    dimensions?: { width: number; height: number };
    cropPreset?: string;
  }): Promise<DocumentItem> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}/crop-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to crop image');
    return json.data;
  },

  async restoreOriginalImage(id: string): Promise<DocumentItem> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}/restore-original`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to restore original image');
    return json.data;
  },

  async bulkAction(payload: {
    ids: string[];
    action: 'categorize' | 'tag' | 'archive' | 'unarchive' | 'visibility' | 'delete';
    payload?: any;
  }): Promise<{ action: string; affectedCount: number; skippedIds: string[] }> {
    const res = await fetch(`${API_BASE}/admin/documents/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Bulk operation failed');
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

  async getAuthorizedPreviewUrl(id: string): Promise<{ previewUrl: string; expiresInSeconds: number; authorizedToken: string; isPrivate: boolean }> {
    const res = await fetch(`${API_BASE}/admin/documents/${id}/preview-url`, {
      headers: {
        ...getAuthHeader(),
      },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to generate authorized preview URL');
    return json.data;
  },
};

export default documentsService;

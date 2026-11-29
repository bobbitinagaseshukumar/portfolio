export interface ProjectCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  display_order: number;
  is_visible: boolean;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  alt_text: string;
  caption?: string;
  is_cover: boolean;
  display_order: number;
  created_at?: string;
}

export interface ProjectRecord {
  id: string;
  title: string;
  slug: string;
  tagline?: string;
  description: string;
  detailed_description?: string;
  category_id?: string;
  category?: string;
  category_slug?: string;
  thumbnail_url?: string;
  cover_image_url?: string;
  github_url?: string;
  githubUrl?: string;
  live_url?: string;
  liveUrl?: string;
  demo_video_url?: string;
  start_date?: string;
  end_date?: string;
  project_status: 'planning' | 'in_progress' | 'completed' | 'maintenance' | 'archived';
  show_status: boolean;
  challenges?: string;
  solutions?: string;
  responsibilities?: string;
  future_improvements?: string;
  is_featured: boolean;
  is_visible: boolean;
  is_draft: boolean;
  is_archived: boolean;
  status: 'draft' | 'published' | 'archived';
  display_order: number;
  technologies: string[];
  tech?: string[];
  images?: ProjectImage[];
  features?: string[];
  created_at?: string;
  updated_at?: string;
  published_at?: string;
}

const API_BASE = '/api/v1';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const projectsService = {
  // Public
  async getProjects(params?: { category?: string; search?: string; featured?: boolean }): Promise<ProjectRecord[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.featured) query.set('featured', 'true');

    const res = await fetch(`${API_BASE}/projects?${query.toString()}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch projects');
    return json.data || [];
  },

  async getProjectBySlug(slugOrId: string): Promise<ProjectRecord> {
    const res = await fetch(`${API_BASE}/projects/${slugOrId}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Project not found');
    return json.data;
  },

  async getCategories(): Promise<ProjectCategory[]> {
    const res = await fetch(`${API_BASE}/projects/categories`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch categories');
    return json.data || [];
  },

  // Admin Protected
  async getAllProjectsAdmin(): Promise<ProjectRecord[]> {
    const res = await fetch(`${API_BASE}/admin/projects`, {
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch admin projects');
    return json.data || [];
  },

  async createProject(project: Partial<ProjectRecord>): Promise<ProjectRecord> {
    const res = await fetch(`${API_BASE}/admin/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(project),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to create project');
    return json.data;
  },

  async updateProject(id: string, updates: Partial<ProjectRecord>): Promise<ProjectRecord> {
    const res = await fetch(`${API_BASE}/admin/projects/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updates),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to update project');
    return json.data;
  },

  async deleteProject(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/projects/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to delete project');
  },

  async duplicateProject(id: string): Promise<ProjectRecord> {
    const res = await fetch(`${API_BASE}/admin/projects/${id}/duplicate`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to duplicate project');
    return json.data;
  },

  async reorderProjects(orderedIds: string[]): Promise<ProjectRecord[]> {
    const res = await fetch(`${API_BASE}/admin/projects/reorder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ orderedIds }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to reorder projects');
    return json.data;
  },

  async restoreDefaults(): Promise<ProjectRecord[]> {
    const res = await fetch(`${API_BASE}/admin/projects/restore-defaults`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to restore default projects');
    return json.data;
  },

  async uploadProjectImage(projectId: string, imageData: { imageUrl: string; altText: string; caption?: string; isCover?: boolean }): Promise<ProjectImage> {
    const res = await fetch(`${API_BASE}/admin/projects/${projectId}/images`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(imageData),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to upload project image');
    return json.data;
  },

  async deleteProjectImage(projectId: string, imageId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/projects/${projectId}/images/${imageId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to delete project image');
  },

  async createCategory(cat: { name: string; description?: string }): Promise<ProjectCategory> {
    const res = await fetch(`${API_BASE}/admin/projects/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(cat),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to create category');
    return json.data;
  },

  async updateCategory(id: string, updates: Partial<ProjectCategory>): Promise<ProjectCategory> {
    const res = await fetch(`${API_BASE}/admin/projects/categories/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updates),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to update category');
    return json.data;
  },

  async deleteCategory(id: string, reassignToId?: string): Promise<void> {
    const res = await fetch(`${API_BASE}/admin/projects/categories/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ reassignToId }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to delete category');
  },
};

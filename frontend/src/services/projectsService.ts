import { apiClient } from '../api/client';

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
  original_image_url?: string;
  alt_text: string;
  caption?: string;
  is_cover: boolean;
  display_order: number;
  created_at?: string;
}

export interface ProjectVideo {
  id: string;
  project_id: string;
  title: string;
  video_url: string;
  thumbnail_url?: string;
  source_type: 'upload' | 'youtube' | 'vimeo' | 'loom' | 'custom_url';
  duration_label?: string;
  description?: string;
  is_featured: boolean;
  is_visible: boolean;
  display_order: number;
  created_at?: string;
}

export interface ProjectDocument {
  id: string;
  project_id: string;
  title: string;
  file_url: string;
  file_type: string;
  mime_type?: string;
  file_size?: number;
  description?: string;
  is_private: boolean;
  is_visible: boolean;
  display_order: number;
  created_at?: string;
}

export interface ProjectLinkItem {
  id: string;
  project_id: string;
  label: string;
  url: string;
  icon_key: string;
  display_order: number;
  created_at?: string;
}

export interface ProjectIdeaRecord {
  id: string;
  project_id?: string | null;
  title: string;
  problem_statement?: string;
  proposed_solution?: string;
  objective?: string;
  target_users?: string;
  core_features: string[];
  proposed_technologies: string[];
  architecture_notes?: string;
  roadmap?: string;
  challenges?: string;
  future_improvements?: string;
  research_references: Array<{ label: string; url: string }>;
  supporting_media: Array<{ title: string; url: string; type: string }>;
  status: 'idea' | 'researching' | 'planning' | 'in_development' | 'testing' | 'completed' | 'archived';
  is_private: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectDisplaySettings {
  showThumbnail: boolean;
  showGallery: boolean;
  showVideos: boolean;
  showDocuments: boolean;
  showTechStack: boolean;
  showStatusBadge: boolean;
  showLinks: boolean;
  showCaseStudy: boolean;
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
  start_date?: string | null;
  end_date?: string | null;
  project_status: 'planning' | 'in_progress' | 'completed' | 'maintenance' | 'archived';
  show_status: boolean;
  challenges?: string;
  solutions?: string;
  responsibilities?: string;
  future_improvements?: string;
  is_featured: boolean;
  is_visible: boolean;
  show_on_homepage?: boolean;
  show_on_projects_page?: boolean;
  is_draft: boolean;
  is_archived: boolean;
  status: 'draft' | 'published' | 'archived';
  display_order: number;
  technologies: string[];
  tech?: string[];
  display_settings?: ProjectDisplaySettings;
  images?: ProjectImage[];
  videos?: ProjectVideo[];
  documents?: ProjectDocument[];
  links?: ProjectLinkItem[];
  features?: string[];
  created_at?: string;
  updated_at?: string;
  published_at?: string;
}

export const projectsService = {
  async getProjects(params?: {
    category?: string;
    search?: string;
    featured?: boolean;
    placement?: 'homepage' | 'projects';
  }): Promise<ProjectRecord[]> {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    if (params?.featured) query.set('featured', 'true');
    if (params?.placement) query.set('placement', params.placement);

    const qs = query.toString();
    const res = await apiClient.get<any>(`/v1/projects${qs ? `?${qs}` : ''}`);
    return res?.data || [];
  },

  async getProjectBySlug(slugOrId: string): Promise<ProjectRecord> {
    const res = await apiClient.get<any>(`/v1/projects/${encodeURIComponent(slugOrId)}`);
    if (!res?.data) throw new Error(res?.message || 'Project not found');
    return res.data;
  },

  async getCategories(): Promise<ProjectCategory[]> {
    const res = await apiClient.get<any>('/v1/projects/categories');
    return res?.data || [];
  },

  async getAllProjectsAdmin(): Promise<ProjectRecord[]> {
    const res = await apiClient.get<any>('/v1/admin/projects');
    return res?.data || [];
  },

  async createProject(project: Partial<ProjectRecord>): Promise<ProjectRecord> {
    const res = await apiClient.post<any>('/v1/admin/projects', project);
    if (!res?.data) throw new Error(res?.message || 'Failed to create project');
    return res.data;
  },

  async updateProject(id: string, updates: Partial<ProjectRecord>): Promise<ProjectRecord> {
    const res = await apiClient.put<any>(`/v1/admin/projects/${id}`, updates);
    if (!res?.data) throw new Error(res?.message || 'Failed to update project');
    return res.data;
  },

  async deleteProject(id: string): Promise<void> {
    await apiClient.delete<any>(`/v1/admin/projects/${id}`);
  },

  async duplicateProject(id: string): Promise<ProjectRecord> {
    const res = await apiClient.post<any>(`/v1/admin/projects/${id}/duplicate`, {});
    if (!res?.data) throw new Error(res?.message || 'Failed to duplicate project');
    return res.data;
  },

  async reorderProjects(orderedIds: string[]): Promise<ProjectRecord[]> {
    const res = await apiClient.post<any>('/v1/admin/projects/reorder', { orderedIds });
    return res?.data || [];
  },

  async restoreDefaults(): Promise<ProjectRecord[]> {
    const res = await apiClient.post<any>('/v1/admin/projects/restore-defaults', {});
    return res?.data || [];
  },

  async uploadProjectImage(
    projectId: string,
    imageData: { imageUrl: string; originalImageUrl?: string; altText: string; caption?: string; isCover?: boolean }
  ): Promise<ProjectImage> {
    const res = await apiClient.post<any>(`/v1/admin/projects/${projectId}/images`, imageData);
    return res.data;
  },

  async deleteProjectImage(projectId: string, imageId: string): Promise<void> {
    await apiClient.delete<any>(`/v1/admin/projects/${projectId}/images/${imageId}`);
  },

  async addProjectVideo(projectId: string, video: Partial<ProjectVideo>): Promise<ProjectVideo> {
    const res = await apiClient.post<any>(`/v1/admin/projects/${projectId}/videos`, video);
    return res.data;
  },

  async deleteProjectVideo(projectId: string, videoId: string): Promise<void> {
    await apiClient.delete<any>(`/v1/admin/projects/${projectId}/videos/${videoId}`);
  },

  async addProjectDocument(projectId: string, doc: Partial<ProjectDocument>): Promise<ProjectDocument> {
    const res = await apiClient.post<any>(`/v1/admin/projects/${projectId}/documents`, doc);
    return res.data;
  },

  async deleteProjectDocument(projectId: string, documentId: string): Promise<void> {
    await apiClient.delete<any>(`/v1/admin/projects/${projectId}/documents/${documentId}`);
  },

  async addProjectLink(projectId: string, link: Partial<ProjectLinkItem>): Promise<ProjectLinkItem> {
    const res = await apiClient.post<any>(`/v1/admin/projects/${projectId}/links`, link);
    return res.data;
  },

  async deleteProjectLink(projectId: string, linkId: string): Promise<void> {
    await apiClient.delete<any>(`/v1/admin/projects/${projectId}/links/${linkId}`);
  },

  async listProjectIdeas(): Promise<ProjectIdeaRecord[]> {
    const res = await apiClient.get<any>('/v1/admin/project-ideas');
    return res?.data || [];
  },

  async createProjectIdea(idea: Partial<ProjectIdeaRecord>): Promise<ProjectIdeaRecord> {
    const res = await apiClient.post<any>('/v1/admin/project-ideas', idea);
    return res.data;
  },

  async updateProjectIdea(ideaId: string, updates: Partial<ProjectIdeaRecord>): Promise<ProjectIdeaRecord> {
    const res = await apiClient.put<any>(`/v1/admin/project-ideas/${ideaId}`, updates);
    return res.data;
  },

  async deleteProjectIdea(ideaId: string): Promise<void> {
    await apiClient.delete<any>(`/v1/admin/project-ideas/${ideaId}`);
  },

  async createCategory(cat: { name: string; description?: string }): Promise<ProjectCategory> {
    const res = await apiClient.post<any>('/v1/admin/projects/categories', cat);
    return res.data;
  },

  async updateCategory(id: string, updates: Partial<ProjectCategory>): Promise<ProjectCategory> {
    const res = await apiClient.put<any>(`/v1/admin/projects/categories/${id}`, updates);
    return res.data;
  },

  async deleteCategory(id: string, reassignToId?: string): Promise<void> {
    await apiClient.delete<any>(`/v1/admin/projects/categories/${id}`, {
      body: JSON.stringify({ reassignToId }),
    });
  },
};

import apiClient from '../api/client';

export interface MediaAssetItem {
  id: string;
  fileName: string;
  originalFileName: string;
  mimeType: string;
  fileType: 'image' | 'pdf' | 'video' | 'document' | 'font';
  fileExtension: string;
  fileSize: number;
  storageProvider: string;
  storageKey: string;
  publicUrl: string;
  category: string;
  width: number | null;
  height: number | null;
  altText: string | null;
  sectionContext: string | null;
  originalAssetId: string | null;
  cropMetadata: Record<string, any>;
  isOptimized: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MediaCategoryItem {
  id: string;
  categoryName: string;
  categorySlug: string;
  description?: string;
  isSystem: boolean;
}

export interface MediaUploadLogItem {
  id: string;
  mediaAssetId: string | null;
  fileName: string;
  mimeType: string | null;
  fileSize: number;
  mediaType: string;
  status: 'completed' | 'failed';
  errorMessage?: string | null;
  createdAt: string;
}

export interface MediaDashboardStats {
  counts: {
    totalAssets: number;
    images: number;
    pdfs: number;
    videos: number;
    documents: number;
    totalBytes: number;
  };
  recentUploads: MediaAssetItem[];
  recentlyUsedAssets: MediaAssetItem[];
  failedUploads: MediaUploadLogItem[];
  storage: {
    provider: string;
    label: string;
    ephemeralDiskUsed: boolean;
    note: string;
  };
}

export const mediaCenterService = {
  async getDashboard(): Promise<MediaDashboardStats> {
    const res = await apiClient.get<any>('/v1/media-center/dashboard');
    return res.data;
  },

  async listAssets(params: {
    fileType?: string;
    category?: string;
    search?: string;
    sort?: 'newest' | 'oldest' | 'name' | 'size';
    page?: number;
    limit?: number;
  } = {}): Promise<{ items: MediaAssetItem[]; total: number; page: number; limit: number }> {
    const qs = new URLSearchParams();
    if (params.fileType && params.fileType !== 'all') qs.set('fileType', params.fileType);
    if (params.category && params.category !== 'all') qs.set('category', params.category);
    if (params.search) qs.set('search', params.search);
    if (params.sort) qs.set('sort', params.sort);
    if (params.page) qs.set('page', String(params.page));
    if (params.limit) qs.set('limit', String(params.limit));
    const qStr = qs.toString() ? `?${qs.toString()}` : '';
    const res = await apiClient.get<any>(`/v1/media-center/assets${qStr}`);
    return res.data;
  },

  async uploadAsset(payload: {
    fileName: string;
    originalFileName?: string;
    fileData: string;
    mimeType: string;
    category?: string;
    sectionContext?: string | null;
    width?: number | null;
    height?: number | null;
    altText?: string | null;
  }): Promise<MediaAssetItem> {
    const res = await apiClient.post<any>('/v1/media-center/upload', payload);
    return res.data;
  },

  async uploadCroppedImage(payload: {
    fileName: string;
    originalFileName?: string;
    originalFileData?: string;
    originalMimeType?: string;
    croppedDataUrl: string;
    mimeType: string;
    width: number;
    height: number;
    category?: string;
    sectionContext?: string | null;
    altText?: string | null;
    originalAssetId?: string | null;
    cropMetadata?: Record<string, any>;
  }): Promise<{ asset: MediaAssetItem; originalAssetId: string | null; originalPublicUrl: string | null }> {
    const res = await apiClient.post<any>('/v1/media-center/upload-cropped', payload);
    return res.data;
  },

  async updateAsset(
    id: string,
    payload: { fileName?: string; altText?: string; category?: string; sectionContext?: string }
  ): Promise<MediaAssetItem> {
    const res = await apiClient.patch<any>(`/v1/media-center/assets/${id}`, payload);
    return res.data;
  },

  async replaceAsset(
    id: string,
    payload: { fileName?: string; fileData: string; mimeType: string; width?: number; height?: number }
  ): Promise<MediaAssetItem> {
    const res = await apiClient.post<any>(`/v1/media-center/assets/${id}/replace`, payload);
    return res.data;
  },

  async deleteAsset(id: string): Promise<void> {
    await apiClient.delete<any>(`/v1/media-center/assets/${id}`);
  },

  async listCategories(): Promise<MediaCategoryItem[]> {
    const res = await apiClient.get<any>('/v1/media-center/categories');
    return res.data || [];
  },

  async createCategory(categoryName: string, description?: string): Promise<MediaCategoryItem> {
    const res = await apiClient.post<any>('/v1/media-center/categories', { categoryName, description });
    return res.data;
  },

  async listUploadHistory(): Promise<MediaUploadLogItem[]> {
    const res = await apiClient.get<any>('/v1/media-center/history');
    return res.data || [];
  },
};

export default mediaCenterService;

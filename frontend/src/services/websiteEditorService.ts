import { apiClient } from '../api/client';

export interface EditorSectionItem {
  id: string;
  sectionKey: string;
  name: string;
  displayTitle: string;
  subtitle: string | null;
  category: string;
  iconKey: string;
  isVisible: boolean;
  isCore: boolean;
  isSystem: boolean;
  displayOrder: number;
  layoutVariant: string;
  backgroundType: string;
  alignment: string;
  paddingY: string;
  content: Record<string, any>;
  settings: Record<string, any>;
  customCss?: Record<string, any>;
}

export interface WebsiteDesignConfig {
  canvasBackground: string;
  headingColor: string;
  bodyTextColor: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  highlightColor: string;
  borderRadius: string;
  containerMaxWidth: string;
  sectionSpacingY: string;
  fontHeading: string;
  fontBody: string;
  fontMono: string;
  shadowDepth: string;
  activeThemeId?: string | null;
}

export interface PublishVersionSummary {
  id: string;
  pageId: string;
  versionNumber: number;
  versionTag: string;
  isCurrent: boolean;
  changeSummary: string | null;
  publishedBy: string | null;
  publishedAt: string;
}

export interface WebsiteChangeLogItem {
  id: string;
  entityType: string;
  entityKey: string;
  action: string;
  summary: string;
  diffJson: Record<string, any>;
  createdAt: string;
}

export interface MediaAssetRecord {
  id: string;
  fileName: string;
  storagePath: string;
  publicUrl: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
  altText: string | null;
  category: string;
  sectionContext: string | null;
  createdAt: string;
}

export interface PublishedSitePayload {
  versionNumber: number;
  versionTag: string;
  publishedAt: string;
  page: {
    id: string;
    slug: string;
    title: string;
    description: string;
  };
  design: WebsiteDesignConfig;
  sections: EditorSectionItem[];
  navigation: any[];
  socialLinks: any[];
}

export interface AdminEditorStatePayload {
  page: {
    id: string;
    slug: string;
    title: string;
    description: string;
  };
  draftDesign: WebsiteDesignConfig;
  publishedDesign: WebsiteDesignConfig;
  sections: EditorSectionItem[];
  publishedSections: EditorSectionItem[];
  themes: any[];
  fonts: any[];
  navigation: any[];
  socialLinks: any[];
  versions: PublishVersionSummary[];
  recentLogs: WebsiteChangeLogItem[];
  hasUnpublishedChanges: boolean;
  lastDraftSavedAt: string | null;
  lastPublishedAt: string | null;
}

export const websiteEditorService = {
  async getPublicPublishedSite(slug = 'home'): Promise<PublishedSitePayload> {
    const res = await apiClient.get<any>(`/v1/site/published?slug=${encodeURIComponent(slug)}&_t=${Date.now()}`);
    if (!res?.success || !res?.data) {
      throw new Error(res?.error?.message || res?.message || 'Failed to load published website configuration.');
    }
    return res.data;
  },

  async getAdminEditorState(slug = 'home'): Promise<AdminEditorStatePayload> {
    const res = await apiClient.get<any>(`/v1/admin/editor/state?slug=${encodeURIComponent(slug)}&_t=${Date.now()}`);
    if (!res?.success || !res?.data) {
      throw new Error(res?.error?.message || res?.message || 'Failed to load visual editor state.');
    }
    return res.data;
  },

  async saveDraft(payload: {
    slug?: string;
    sections?: Array<Partial<EditorSectionItem>>;
    design?: Partial<WebsiteDesignConfig>;
    changeSummary?: string;
    isAutosave?: boolean;
  }): Promise<{ savedAt: string; revisionNumber: number; sectionsCount: number }> {
    const res = await apiClient.post<any>('/v1/admin/editor/draft', payload);
    if (!res?.success || !res?.data) {
      throw new Error(res?.error?.message || res?.message || 'Failed to save draft.');
    }
    return res.data;
  },

  async publishWebsite(payload: {
    slug?: string;
    sections?: Array<Partial<EditorSectionItem>>;
    design?: Partial<WebsiteDesignConfig>;
    changeSummary?: string;
  }): Promise<PublishedSitePayload & { versionId: string }> {
    const res = await apiClient.post<any>('/v1/admin/editor/publish', payload);
    if (!res?.success || !res?.data) {
      throw new Error(res?.error?.message || res?.message || 'Failed to publish live website.');
    }
    return res.data;
  },

  async getPublishVersions(slug = 'home'): Promise<PublishVersionSummary[]> {
    const res = await apiClient.get<any>(`/v1/admin/editor/versions?slug=${encodeURIComponent(slug)}`);
    return res?.data || [];
  },

  async rollbackVersion(versionId: string): Promise<PublishedSitePayload & { versionId: string }> {
    const res = await apiClient.post<any>(`/v1/admin/editor/rollback/${encodeURIComponent(versionId)}`, {});
    if (!res?.success || !res?.data) {
      throw new Error(res?.error?.message || res?.message || 'Rollback failed.');
    }
    return res.data;
  },

  async listMediaAssets(): Promise<MediaAssetRecord[]> {
    const res = await apiClient.get<any>('/v1/media');
    return res?.data || [];
  },

  async uploadMediaAsset(payload: {
    fileName: string;
    fileData: string;
    mimeType: string;
    altText?: string;
    width?: number;
    height?: number;
    category?: string;
    sectionContext?: string;
  }): Promise<MediaAssetRecord> {
    const res = await apiClient.post<any>('/v1/admin/media/upload', payload);
    if (!res?.success || !res?.data) {
      throw new Error(res?.error?.message || res?.message || 'Failed to persist media asset.');
    }
    return res.data;
  },

  resolveMediaUrl(url?: string | null): string {
    if (!url) return '';
    if (url.startsWith('/api/')) {
      const origin = apiClient.getBaseURL().replace(/\/api\/?$/, '');
      return `${origin}${url}`;
    }
    return url;
  },

  async getHomepageVisibility(slug = 'home'): Promise<{
    sections: Array<{
      sectionKey: string;
      label: string;
      description: string;
      draftSectionVisible: boolean;
      publishedSectionVisible: boolean;
      displayOrder: number;
      elements: Array<{
        elementKey: string;
        label: string;
        elementType: string;
        defaultVisible: boolean;
        draftVisible: boolean;
        publishedVisible: boolean;
        displayOrder: number;
      }>;
    }>;
    hasUnpublishedChanges: boolean;
  }> {
    const res = await apiClient.get<any>(`/v1/admin/visibility/homepage?slug=${encodeURIComponent(slug)}&_t=${Date.now()}`);
    if (!res?.success || !res?.data) {
      throw new Error(res?.message || 'Failed to load homepage visibility settings');
    }
    return res.data;
  },

  async saveHomepageVisibilityDraft(payload: {
    sections: Array<{
      sectionKey: string;
      draftSectionVisible?: boolean;
      displayOrder?: number;
      elementVisibility?: Record<string, boolean>;
    }>;
  }): Promise<any> {
    const res = await apiClient.post<any>('/v1/admin/visibility/homepage/draft', payload);
    if (!res?.success || !res?.data) {
      throw new Error(res?.message || 'Failed to save homepage visibility draft');
    }
    return res.data;
  },

  async publishHomepageVisibility(changeSummary?: string): Promise<any> {
    const res = await apiClient.post<any>('/v1/admin/visibility/homepage/publish', { changeSummary });
    if (!res?.success || !res?.data) {
      throw new Error(res?.message || 'Failed to publish homepage visibility');
    }
    return res.data;
  },

  async restoreDefaultHomepageVisibility(): Promise<any> {
    const res = await apiClient.post<any>('/v1/admin/visibility/homepage/restore-defaults', {});
    if (!res?.success || !res?.data) {
      throw new Error(res?.message || 'Failed to restore default visibility');
    }
    return res.data;
  },
};

export default websiteEditorService;

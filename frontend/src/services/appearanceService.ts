import apiClient from '../api/client';

export interface FontItem {
  id: string;
  family: string;
  category: string;
  weights: number[];
  source: string;
  fileUrl?: string | null;
  fileFormat?: string | null;
  license?: string | null;
  isActive: boolean;
  isDefault: boolean;
  previewText?: string;
  usageCount: number;
}

export interface SectionTypographyConfig {
  fontFamily?: string;
  fontWeight?: number;
  fontSize?: string;
  lineHeight?: number | string;
  letterSpacing?: string;
  textTransform?: string;
  textAlign?: string;
  useGlobal?: boolean;
}

export interface TypographySettings {
  id: string;
  globalFontFamily: string;
  globalFontWeight: number;
  globalFontSizePx: number;
  globalLineHeight: number;
  globalLetterSpacing: string;
  fontFamilyHeading: string;
  fontFamilyBody: string;
  fontFamilyMono: string;
  headingFontWeight: number;
  subheadingFontWeight: number;
  bodyFontWeight: number;
  buttonFontFamily: string;
  buttonFontWeight: number;
  baseFontSizePx: number;
  typeScaleRatio: number;
  headingLineHeight: number;
  bodyLineHeight: number;
  headingLetterSpacing: string;
  sectionOverrides: Record<string, SectionTypographyConfig>;
  assignments?: Record<string, FontAssignmentConfig>;
  draftAssignments?: Record<string, FontAssignmentConfig>;
  isPublished: boolean;
  version: number;
  updatedAt: string;
}

export interface FontAssignmentConfig {
  fontFamily: string;
  fontWeight: number;
  fontSize: string;
  lineHeight: string;
  letterSpacing: string;
  textTransform: 'none' | 'uppercase' | 'lowercase' | 'capitalize';
  textColor: string;
}

export interface ColorSettingsPayload {
  published: Record<string, string>;
  draft: Record<string, string>;
  isPublished: boolean;
  updatedAt: string;
}

export interface SiteTheme {
  id: string;
  name: string;
  slug: string;
  description: string;
  previewImageUrl?: string | null;
  isActive: boolean;
  isPreset: boolean;
  status: 'draft' | 'published' | 'archived';
  version: number;
  colors: Record<string, string>;
  layout: Record<string, string>;
  visualEffects: Record<string, any>;
  typography: Record<string, any>;
  components: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface AiTypographyResponse {
  config: Partial<TypographySettings>;
  explanation: string;
  previewSummary: {
    headlineFont: string;
    bodyFont: string;
    codeFont: string;
    suggestedWeights: string;
    readabilityScore: string;
  };
  isGeneratedConfig: boolean;
  isBinaryFontFile: boolean;
}

export const appearanceService = {
  // Fonts
  async getFonts(search?: string, category?: string): Promise<FontItem[]> {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (category) params.append('category', category);
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await apiClient.get<any>(`/v1/appearance/fonts${query}`);
    return res.data || [];
  },

  async addFont(data: Partial<FontItem>): Promise<FontItem> {
    const res = await apiClient.post<any>('/v1/appearance/fonts', data);
    return res.data;
  },

  async deleteFont(id: string): Promise<void> {
    await apiClient.delete<any>(`/v1/appearance/fonts/${id}`);
  },

  // Typography
  async getTypography(mode: 'published' | 'draft' = 'published'): Promise<TypographySettings> {
    const res = await apiClient.get<any>(`/v1/appearance/typography?mode=${mode}`);
    return res.data;
  },

  async updateTypography(settings: Partial<TypographySettings>, publish = true): Promise<TypographySettings> {
    const res = await apiClient.patch<any>(`/v1/appearance/typography?publish=${publish}`, {
      ...settings,
      publish,
    });
    return res.data;
  },

  async uploadCustomFont(payload: {
    family: string;
    category?: string;
    fileName: string;
    fileData: string;
    mimeType: string;
    weights?: number[];
  }): Promise<FontItem> {
    const res = await apiClient.post<any>('/v1/appearance/fonts/upload', payload);
    return res.data;
  },

  // Colors
  async getColors(): Promise<ColorSettingsPayload> {
    const res = await apiClient.get<any>('/v1/appearance/colors');
    return res.data;
  },

  async updateColors(colors: Record<string, string>, publish = false): Promise<ColorSettingsPayload> {
    const res = await apiClient.patch<any>('/v1/appearance/colors', { colors, publish });
    return res.data;
  },

  async applyThemeDraft(id: string): Promise<SiteTheme> {
    const res = await apiClient.post<any>(`/v1/appearance/themes/${id}/apply`);
    return res.data;
  },

  async generateAiTypography(prompt: string): Promise<AiTypographyResponse> {
    const res = await apiClient.post<any>('/v1/appearance/typography/ai-generate', { prompt });
    return res.data;
  },

  async getPresets(): Promise<any[]> {
    const res = await apiClient.get<any>('/v1/appearance/typography/presets');
    return res.data || [];
  },

  async savePreset(data: any): Promise<any> {
    const res = await apiClient.post<any>('/v1/appearance/typography/presets', data);
    return res.data;
  },

  // Themes
  async getThemes(): Promise<SiteTheme[]> {
    const res = await apiClient.get<any>('/v1/appearance/themes');
    return res.data || [];
  },

  async getActiveTheme(): Promise<SiteTheme> {
    const res = await apiClient.get<any>('/v1/appearance/themes/active');
    return res.data;
  },

  async createTheme(data: Partial<SiteTheme>): Promise<SiteTheme> {
    const res = await apiClient.post<any>('/v1/appearance/themes', data);
    return res.data;
  },

  async updateTheme(id: string, data: Partial<SiteTheme>): Promise<SiteTheme> {
    const res = await apiClient.put<any>(`/v1/appearance/themes/${id}`, data);
    return res.data;
  },

  async duplicateTheme(id: string, name?: string): Promise<SiteTheme> {
    const res = await apiClient.post<any>(`/v1/appearance/themes/${id}/duplicate`, { name });
    return res.data;
  },

  async publishTheme(id: string): Promise<SiteTheme> {
    const res = await apiClient.post<any>(`/v1/appearance/themes/${id}/publish`);
    return res.data;
  },

  async getThemeHistory(id: string): Promise<any[]> {
    const res = await apiClient.get<any>(`/v1/appearance/themes/${id}/history`);
    return res.data || [];
  },

  async rollbackTheme(historyId: string): Promise<SiteTheme> {
    const res = await apiClient.post<any>(`/v1/appearance/themes/rollback/${historyId}`);
    return res.data;
  },

  async deleteTheme(id: string): Promise<void> {
    await apiClient.delete<any>(`/v1/appearance/themes/${id}`);
  },
};

export default appearanceService;

import { apiClient, type ApiResponse } from '../api/client';

export interface QualityInspectionRecord {
  id: string;
  status: 'running' | 'completed' | 'failed';
  overall_score: number;
  accessibility_score: number;
  responsive_score: number;
  typography_score: number;
  media_score: number;
  links_score: number;
  performance_score: number;
  total_checks: number;
  passed_checks: number;
  issue_count: number;
  critical_count: number;
  warning_count: number;
  info_count: number;
  summary: {
    criticalCount: number;
    warningCount: number;
    infoCount: number;
    autoFixableCount: number;
  };
  inspected_pages: string[];
  inspected_sections: string[];
  created_by?: string | null;
  created_at: string;
}

export interface QualityIssueRecord {
  id: string;
  inspection_id: string;
  category:
    | 'ACCESSIBILITY'
    | 'RESPONSIVE'
    | 'TYPOGRAPHY'
    | 'MEDIA'
    | 'LINKS'
    | 'DESIGN_CONSISTENCY'
    | 'PERFORMANCE';
  severity: 'critical' | 'warning' | 'info';
  rule_id: string;
  title: string;
  description: string;
  affected_page: string;
  affected_section?: string | null;
  element_selector?: string | null;
  suggested_fix?: string | null;
  can_auto_fix: boolean;
  auto_fix_payload?: any;
  status: 'unresolved' | 'in_progress' | 'resolved' | 'ignored';
  resolved_at?: string | null;
  resolved_by?: string | null;
  resolution_notes?: string | null;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface QualitySettingsRecord {
  id: string;
  auto_scan_on_publish: boolean;
  min_acceptable_score: number;
  enforce_wcag_22_aa: boolean;
  check_external_links: boolean;
  check_responsive_viewports: boolean;
  test_viewports: number[];
  ignored_rules: string[];
  excluded_pages: string[];
  updated_at: string;
}

export const qualityService = {
  async runScan(): Promise<{
    inspection: QualityInspectionRecord;
    issues: QualityIssueRecord[];
  }> {
    const res = await apiClient.post<
      ApiResponse<{
        inspection: QualityInspectionRecord;
        issues: QualityIssueRecord[];
      }>
    >('/v1/admin/quality/scan');
    if (!res.data) throw new Error(res.error || 'Failed to complete quality inspection');
    return res.data;
  },

  async getLatest(): Promise<{
    inspection: QualityInspectionRecord | null;
    issues: QualityIssueRecord[];
  }> {
    const res = await apiClient.get<
      ApiResponse<{
        inspection: QualityInspectionRecord | null;
        issues: QualityIssueRecord[];
      }>
    >('/v1/admin/quality/latest');
    if (!res.data) throw new Error(res.error || 'Failed to retrieve quality inspection');
    return res.data;
  },

  async getHistory(limit: number = 10): Promise<QualityInspectionRecord[]> {
    const res = await apiClient.get<ApiResponse<QualityInspectionRecord[]>>(
      `/v1/admin/quality/history?limit=${limit}`
    );
    return res.data || [];
  },

  async getIssues(filters?: {
    category?: string;
    severity?: string;
    status?: string;
    page?: string;
    section?: string;
    search?: string;
  }): Promise<QualityIssueRecord[]> {
    const params = new URLSearchParams();
    if (filters?.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters?.severity && filters.severity !== 'all') params.append('severity', filters.severity);
    if (filters?.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters?.page) params.append('page', filters.page);
    if (filters?.section) params.append('section', filters.section);
    if (filters?.search) params.append('search', filters.search);

    const res = await apiClient.get<ApiResponse<QualityIssueRecord[]>>(
      `/v1/admin/quality/issues?${params.toString()}`
    );
    return res.data || [];
  },

  async resolveIssue(
    id: string,
    status: 'unresolved' | 'in_progress' | 'resolved' | 'ignored',
    resolutionNotes?: string
  ): Promise<QualityIssueRecord> {
    const res = await apiClient.patch<ApiResponse<QualityIssueRecord>>(
      `/v1/admin/quality/issues/${id}`,
      { status, resolutionNotes }
    );
    if (!res.data) throw new Error(res.error || 'Failed to update issue status');
    return res.data;
  },

  async applyAutoFix(id: string): Promise<QualityIssueRecord> {
    const res = await apiClient.post<ApiResponse<QualityIssueRecord>>(
      `/v1/admin/quality/issues/${id}/auto-fix`
    );
    if (!res.data) throw new Error(res.error || 'Failed to apply automated fix');
    return res.data;
  },

  async getSettings(): Promise<QualitySettingsRecord> {
    const res = await apiClient.get<ApiResponse<QualitySettingsRecord>>(
      '/v1/admin/quality/settings'
    );
    if (!res.data) throw new Error(res.error || 'Failed to retrieve quality settings');
    return res.data;
  },

  async updateSettings(
    settings: Partial<QualitySettingsRecord>
  ): Promise<QualitySettingsRecord> {
    const res = await apiClient.put<ApiResponse<QualitySettingsRecord>>(
      '/v1/admin/quality/settings',
      settings
    );
    if (!res.data) throw new Error(res.error || 'Failed to update quality settings');
    return res.data;
  },

  async exportReport(format: 'json' | 'csv' = 'json'): Promise<Blob> {
    const token =
      sessionStorage.getItem('portfolio_admin_token') ||
      localStorage.getItem('portfolio_admin_token');

    const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
    const baseURL = envUrl ? envUrl.trim().replace(/\/+$/, '') : 'https://portfolio-3v5j.onrender.com/api';

    const res = await fetch(`${baseURL}/v1/admin/quality/export?format=${format}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) throw new Error('Export download failed');
    return res.blob();
  },
};

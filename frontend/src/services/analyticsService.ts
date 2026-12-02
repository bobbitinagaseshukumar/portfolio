import { apiClient, type ApiResponse } from '../api/client';

export interface AnalyticsSummary {
  totalVisitors: number;
  uniqueVisitors: number;
  pageViews: number;
  totalSessions: number;
  totalEvents: number;
  avgEngagementSeconds: number;
  projectClicks: number;
  resumeDownloads: number;
  certificateViews: number;
  contactInteractions: number;
  externalLinkClicks: number;
}

export interface AnalyticsOverviewData {
  summary: AnalyticsSummary;
  timeSeries: Array<{ date: string; pageViews: number; visitors: number }>;
  trafficSources: Record<string, number>;
  deviceDistribution: Record<string, number>;
  browserDistribution: Record<string, number>;
  topPages: Array<{ path: string; views: number; uniqueVisitors: number }>;
  topSections: Array<{ section: string; views: number }>;
  recentActivity: Array<{
    id: string;
    event_type: string;
    entity_title?: string;
    path: string;
    traffic_source: string;
    device_type: string;
    browser: string;
    os: string;
    created_at: string;
  }>;
}

export interface ProjectInsight {
  projectId: string;
  title: string;
  impressions: number;
  detailViews: number;
  liveDemoClicks: number;
  githubClicks: number;
}

export interface DocumentAnalyticsData {
  resumeDownloads: number;
  resumePreviews: number;
  certificatePreviews: number;
  documentDownloads: number;
  recentDocumentEvents: any[];
}

export interface PerformanceReportData {
  webVitals: Record<string, { avgValue: number; rating: 'good' | 'needs-improvement' | 'poor'; count: number }>;
  apiLatency: { avgMs: number; p95Ms: number; totalMeasuredRequests: number };
  slowEndpoints: Array<{ route: string; avgLatencyMs: number; count: number }>;
  recentMetrics: any[];
}

export interface SystemErrorItem {
  id: string;
  error_type: string;
  message: string;
  stack_trace?: string;
  route: string;
  method: string;
  status_code: number;
  severity: 'low' | 'warning' | 'error' | 'critical';
  frequency: number;
  status: 'unresolved' | 'investigating' | 'resolved' | 'ignored';
  resolved_at?: string;
  resolved_by?: string;
  resolution_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ErrorsReportData {
  errors: SystemErrorItem[];
  unresolvedCount: number;
  criticalCount: number;
  totalCount: number;
}

export interface MonitoringAlertItem {
  id: string;
  alert_type: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  description: string;
  metric_value?: number;
  threshold_value?: number;
  status: 'active' | 'acknowledged' | 'resolved';
  acknowledged_at?: string;
  resolved_at?: string;
  created_at: string;
}

export interface AnalyticsSettingsData {
  id: string;
  is_enabled: boolean;
  anonymize_ip: boolean;
  exclude_admin_traffic: boolean;
  retention_days: number;
  excluded_routes: string[];
  excluded_events: string[];
  alert_repeated_api_failures_threshold: number;
  alert_slow_api_threshold_ms: number;
  alert_high_error_frequency_threshold: number;
  alert_failed_publishing_threshold: number;
  alert_storage_upload_threshold: number;
  updated_at: string;
}

export const analyticsService = {
  async getOverview(
    timeRange: string = '7d',
    startDate?: string,
    endDate?: string,
    filters?: { device?: string; source?: string; signal?: AbortSignal }
  ): Promise<AnalyticsOverviewData & { customEvents?: Array<{ eventType: string; count: number; uniqueVisitors: number }>; lastUpdated?: string }> {
    const params = new URLSearchParams({ timeRange });
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    if (filters?.device && filters.device !== 'all') params.append('device', filters.device);
    if (filters?.source && filters.source !== 'all') params.append('source', filters.source);

    const res = await apiClient.get<ApiResponse<AnalyticsOverviewData>>(
      `/v1/admin/analytics/overview?${params.toString()}`,
      filters?.signal ? { signal: filters.signal } : undefined
    );
    if (!res.data) throw new Error(res.error || 'Failed to load analytics overview');
    return res.data as any;
  },

  async getEventsPaginated(filters: {
    timeRange?: string;
    startDate?: string;
    endDate?: string;
    device?: string;
    source?: string;
    eventType?: string;
    search?: string;
    page?: number;
    limit?: number;
    signal?: AbortSignal;
  }): Promise<{
    items: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const params = new URLSearchParams();
    if (filters.timeRange) params.append('timeRange', filters.timeRange);
    if (filters.startDate) params.append('startDate', filters.startDate);
    if (filters.endDate) params.append('endDate', filters.endDate);
    if (filters.device && filters.device !== 'all') params.append('device', filters.device);
    if (filters.source && filters.source !== 'all') params.append('source', filters.source);
    if (filters.eventType && filters.eventType !== 'all') params.append('eventType', filters.eventType);
    if (filters.search) params.append('search', filters.search);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    const res = await apiClient.get<ApiResponse<any>>(
      `/v1/admin/analytics/events?${params.toString()}`,
      filters.signal ? { signal: filters.signal } : undefined
    );
    if (!res.data) throw new Error(res.error || 'Failed to load events');
    return res.data;
  },

  async getLiveActivity(signal?: AbortSignal): Promise<{
    activeVisitors15m: number;
    activeSessions15m: number;
    eventsLast15m: number;
    recentEvents: any[];
    lastUpdated: string;
  }> {
    const res = await apiClient.get<ApiResponse<any>>(
      '/v1/admin/analytics/live',
      signal ? { signal } : undefined
    );
    if (!res.data) throw new Error(res.error || 'Failed to load live activity');
    return res.data;
  },

  async getProjectInsights(): Promise<ProjectInsight[]> {
    const res = await apiClient.get<ApiResponse<ProjectInsight[]>>(
      '/v1/admin/analytics/projects'
    );
    return res.data || [];
  },

  async getDocumentInsights(): Promise<DocumentAnalyticsData> {
    const res = await apiClient.get<ApiResponse<DocumentAnalyticsData>>(
      '/v1/admin/analytics/documents'
    );
    if (!res.data) throw new Error(res.error || 'Failed to load document analytics');
    return res.data;
  },

  async getPerformanceReport(): Promise<PerformanceReportData> {
    const res = await apiClient.get<ApiResponse<PerformanceReportData>>(
      '/v1/admin/analytics/performance'
    );
    if (!res.data) throw new Error(res.error || 'Failed to load performance report');
    return res.data;
  },

  async getErrorsReport(filters?: {
    status?: string;
    severity?: string;
    errorType?: string;
    search?: string;
  }): Promise<ErrorsReportData> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.severity) params.append('severity', filters.severity);
    if (filters?.errorType) params.append('errorType', filters.errorType);
    if (filters?.search) params.append('search', filters.search);

    const res = await apiClient.get<ApiResponse<ErrorsReportData>>(
      `/v1/admin/analytics/errors?${params.toString()}`
    );
    if (!res.data) throw new Error(res.error || 'Failed to load system errors');
    return res.data;
  },

  async updateErrorStatus(
    id: string,
    status: 'unresolved' | 'investigating' | 'resolved' | 'ignored',
    resolutionNotes?: string
  ): Promise<SystemErrorItem> {
    const res = await apiClient.patch<ApiResponse<SystemErrorItem>>(
      `/v1/admin/analytics/errors/${id}`,
      { status, resolutionNotes }
    );
    if (!res.data) throw new Error(res.error || 'Failed to update error status');
    return res.data;
  },

  async getAlerts(): Promise<MonitoringAlertItem[]> {
    const res = await apiClient.get<ApiResponse<MonitoringAlertItem[]>>(
      '/v1/admin/analytics/alerts'
    );
    return res.data || [];
  },

  async updateAlertStatus(
    id: string,
    status: 'active' | 'acknowledged' | 'resolved'
  ): Promise<MonitoringAlertItem> {
    const res = await apiClient.patch<ApiResponse<MonitoringAlertItem>>(
      `/v1/admin/analytics/alerts/${id}`,
      { status }
    );
    if (!res.data) throw new Error(res.error || 'Failed to update alert');
    return res.data;
  },

  async getSettings(): Promise<AnalyticsSettingsData> {
    const res = await apiClient.get<ApiResponse<AnalyticsSettingsData>>(
      '/v1/admin/analytics/settings'
    );
    if (!res.data) throw new Error(res.error || 'Failed to load analytics settings');
    return res.data;
  },

  async updateSettings(settings: Partial<AnalyticsSettingsData>): Promise<AnalyticsSettingsData> {
    const res = await apiClient.put<ApiResponse<AnalyticsSettingsData>>(
      '/v1/admin/analytics/settings',
      settings
    );
    if (!res.data) throw new Error(res.error || 'Failed to update analytics settings');
    return res.data;
  },

  async exportReport(format: 'json' | 'csv' = 'json', timeRange: string = '30d'): Promise<Blob> {
    const token =
      sessionStorage.getItem('portfolio_admin_token') ||
      localStorage.getItem('portfolio_admin_token');

    const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
    const baseURL = envUrl ? envUrl.trim().replace(/\/+$/, '') : 'https://portfolio-3v5j.onrender.com/api';
    const res = await fetch(
      `${baseURL}/v1/admin/analytics/export?format=${format}&timeRange=${timeRange}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (!res.ok) throw new Error('Export download failed');
    return res.blob();
  },
};

import crypto from 'crypto';
import { getSupabaseAdminClient } from '../database/client';

export interface AnalyticsEvent {
  id: string;
  session_id: string;
  visitor_id: string;
  event_type: string;
  entity_type?: string | null;
  entity_id?: string | null;
  entity_title?: string | null;
  path: string;
  referrer?: string | null;
  traffic_source: 'direct' | 'search' | 'referral' | 'social' | 'internal';
  device_type: 'desktop' | 'mobile' | 'tablet' | 'unknown';
  browser: string;
  os: string;
  duration_seconds: number;
  metadata: Record<string, any>;
  created_at: string;
}

export interface PerformanceMetric {
  id: string;
  session_id?: string | null;
  metric_type: 'LCP' | 'INP' | 'CLS' | 'FCP' | 'TTFB' | 'API_LATENCY' | 'PAGE_LOAD';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  route: string;
  device_type: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface SystemError {
  id: string;
  error_type:
    | 'FRONTEND_RUNTIME'
    | 'API_FAILURE'
    | 'BACKEND_EXCEPTION'
    | 'DATABASE_ERROR'
    | 'UPLOAD_ERROR'
    | 'AUTH_FAILURE'
    | 'PUBLISHING_FAILURE';
  message: string;
  stack_trace?: string | null;
  route: string;
  method: string;
  status_code: number;
  severity: 'low' | 'warning' | 'error' | 'critical';
  frequency: number;
  status: 'unresolved' | 'investigating' | 'resolved' | 'ignored';
  resolved_at?: string | null;
  resolved_by?: string | null;
  resolution_notes?: string | null;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsSettings {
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

export interface MonitoringAlert {
  id: string;
  alert_type: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  description: string;
  metric_value?: number | null;
  threshold_value?: number | null;
  status: 'active' | 'acknowledged' | 'resolved';
  acknowledged_at?: string | null;
  resolved_at?: string | null;
  created_at: string;
}

// Resilient in-memory fallback stores for offline testing / development
const memoryEvents: AnalyticsEvent[] = [];
const memoryPerformance: PerformanceMetric[] = [];
const memoryErrors: SystemError[] = [];
const memoryAlerts: MonitoringAlert[] = [];

let memorySettings: AnalyticsSettings = {
  id: 'primary_settings',
  is_enabled: true,
  anonymize_ip: true,
  exclude_admin_traffic: true,
  retention_days: 90,
  excluded_routes: ['/admin', '/admin/*'],
  excluded_events: [],
  alert_repeated_api_failures_threshold: 10,
  alert_slow_api_threshold_ms: 3000,
  alert_high_error_frequency_threshold: 25,
  alert_failed_publishing_threshold: 3,
  alert_storage_upload_threshold: 5,
  updated_at: new Date().toISOString(),
};

/**
 * Sanitizes input text by redacting sensitive secrets (passwords, tokens, API keys, etc.)
 */
export const sanitizeDiagnosticText = (text: string | null | undefined): string => {
  if (!text) return '';
  return text
    .replace(/(?:password|passcode|token|key|secret|authorization|bearer)\s*[:=]\s*['"]?[^\s,'"]+['"]?/gi, '$1=[REDACTED]')
    .replace(/ey[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, '[REDACTED_JWT]')
    .replace(/xkeysib-[a-f0-9]{64}-[a-zA-Z0-9]+/g, '[REDACTED_BREVO_KEY]')
    .replace(/postgresql:\/\/[^@]+@/gi, 'postgresql://[REDACTED_USER_INFO]@');
};

/**
 * Parses user agent string to extract device category, browser family, and operating system.
 */
export const parseUserAgent = (
  uaString: string | undefined
): { device_type: 'desktop' | 'mobile' | 'tablet' | 'unknown'; browser: string; os: string } => {
  if (!uaString) {
    return { device_type: 'desktop', browser: 'Unknown', os: 'Unknown' };
  }

  const ua = uaString.toLowerCase();

  // 1. Device Category
  let device_type: 'desktop' | 'mobile' | 'tablet' | 'unknown' = 'desktop';
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) {
    device_type = 'tablet';
  } else if (/mobile|iphone|ipod|blackberry|opera mini|iemobile|wpdesktop/i.test(ua)) {
    device_type = 'mobile';
  }

  // 2. Browser Family
  let browser = 'Other';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/opr\/|opera/i.test(ua)) browser = 'Opera';
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
  else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) browser = 'Safari';

  // 3. Operating System
  let os = 'Other';
  if (/windows/i.test(ua)) os = 'Windows';
  else if (/macintosh|mac os x/i.test(ua)) os = 'macOS';
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/linux/i.test(ua)) os = 'Linux';

  return { device_type, browser, os };
};

/**
 * Determines traffic source classification from referrer URL.
 */
export const detectTrafficSource = (
  referrer: string | undefined | null
): 'direct' | 'search' | 'referral' | 'social' | 'internal' => {
  if (!referrer || referrer.trim() === '') {
    return 'direct';
  }

  const ref = referrer.toLowerCase();

  if (/google\.|bing\.|duckduckgo\.|yahoo\.|baidu\.|yandex\./i.test(ref)) {
    return 'search';
  }

  if (
    /github\.com|linkedin\.com|t\.co|twitter\.com|x\.com|facebook\.com|instagram\.com|reddit\.com|youtube\.com/i.test(
      ref
    )
  ) {
    return 'social';
  }

  if (/portfolio-3v5j|localhost|127\.0\.0\.1|seshukumar\.dev/i.test(ref)) {
    return 'internal';
  }

  return 'referral';
};

/**
 * Rates Core Web Vitals and API latency according to industry thresholds.
 */
export const rateMetric = (
  metricType: string,
  value: number
): 'good' | 'needs-improvement' | 'poor' => {
  switch (metricType) {
    case 'LCP': // Largest Contentful Paint in ms
      return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
    case 'INP': // Interaction to Next Paint in ms
      return value <= 200 ? 'good' : value <= 500 ? 'needs-improvement' : 'poor';
    case 'CLS': // Cumulative Layout Shift
      return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
    case 'FCP': // First Contentful Paint in ms
      return value <= 1800 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
    case 'TTFB': // Time to First Byte in ms
      return value <= 800 ? 'good' : value <= 1800 ? 'needs-improvement' : 'poor';
    case 'API_LATENCY': // Backend endpoint response time in ms
      return value <= 600 ? 'good' : value <= 2000 ? 'needs-improvement' : 'poor';
    default:
      return value <= 1000 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
  }
};

export const analyticsService = {
  /**
   * Records a visitor event with automated device, browser, and traffic source resolution.
   */
  async recordEvent(payload: {
    sessionId: string;
    visitorId: string;
    eventType: string;
    entityType?: string | null;
    entityId?: string | null;
    entityTitle?: string | null;
    path: string;
    referrer?: string | null;
    durationSeconds?: number;
    metadata?: Record<string, any>;
    userAgent?: string;
    isAdmin?: boolean;
  }): Promise<AnalyticsEvent | null> {
    const settings = await this.getSettings();

    // Check if analytics is globally enabled
    if (!settings.is_enabled) {
      return null;
    }

    // Check exclusion of internal admin traffic
    if (settings.exclude_admin_traffic && payload.isAdmin) {
      return null;
    }

    // Check excluded routes (e.g., /admin/*)
    const normalizedPath = payload.path.toLowerCase().trim();
    for (const pattern of settings.excluded_routes) {
      if (pattern.endsWith('*')) {
        const prefix = pattern.slice(0, -1).toLowerCase();
        if (normalizedPath.startsWith(prefix)) return null;
      } else if (normalizedPath === pattern.toLowerCase()) {
        return null;
      }
    }

    // Check excluded events
    if (settings.excluded_events.includes(payload.eventType)) {
      return null;
    }

    const { device_type, browser, os } = parseUserAgent(payload.userAgent);
    const traffic_source = detectTrafficSource(payload.referrer);

    // Sanitize metadata
    const cleanMetadata: Record<string, any> = {};
    if (payload.metadata && typeof payload.metadata === 'object') {
      for (const [key, val] of Object.entries(payload.metadata)) {
        if (/password|token|key|secret|email|phone|body/i.test(key)) continue;
        cleanMetadata[key] = typeof val === 'string' ? sanitizeDiagnosticText(val).slice(0, 500) : val;
      }
    }

    const event: AnalyticsEvent = {
      id: crypto.randomUUID(),
      session_id: payload.sessionId || crypto.randomUUID(),
      visitor_id: payload.visitorId || crypto.randomUUID(),
      event_type: payload.eventType.trim(),
      entity_type: payload.entityType || null,
      entity_id: payload.entityId || null,
      entity_title: payload.entityTitle ? sanitizeDiagnosticText(payload.entityTitle).slice(0, 255) : null,
      path: payload.path.slice(0, 512),
      referrer: payload.referrer ? sanitizeDiagnosticText(payload.referrer).slice(0, 1024) : null,
      traffic_source,
      device_type,
      browser,
      os,
      duration_seconds: Math.max(0, Math.min(3600, payload.durationSeconds || 0)),
      metadata: cleanMetadata,
      created_at: new Date().toISOString(),
    };

    // Store in memory
    memoryEvents.unshift(event);
    if (memoryEvents.length > 5000) memoryEvents.pop();

    // Persist to Neon PostgreSQL / Supabase
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        await supabase.from('analytics_events').insert([event]);
      } catch (err: any) {
        console.warn('[Analytics DB Insert Warning]', err.message);
      }
    }

    return event;
  },

  /**
   * Ingests Web Vitals and API performance metrics.
   */
  async recordPerformanceMetric(payload: {
    sessionId?: string | null;
    metricType: 'LCP' | 'INP' | 'CLS' | 'FCP' | 'TTFB' | 'API_LATENCY' | 'PAGE_LOAD';
    value: number;
    route: string;
    deviceType?: string;
    metadata?: Record<string, any>;
  }): Promise<PerformanceMetric> {
    const rating = rateMetric(payload.metricType, payload.value);

    const metric: PerformanceMetric = {
      id: crypto.randomUUID(),
      session_id: payload.sessionId || null,
      metric_type: payload.metricType,
      value: Math.round(payload.value * 100) / 100,
      rating,
      route: payload.route.slice(0, 512),
      device_type: payload.deviceType || 'desktop',
      metadata: payload.metadata || {},
      created_at: new Date().toISOString(),
    };

    memoryPerformance.unshift(metric);
    if (memoryPerformance.length > 2000) memoryPerformance.pop();

    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        await supabase.from('performance_metrics').insert([metric]);
      } catch {}
    }

    // Check alert threshold for slow API endpoints
    const settings = await this.getSettings();
    if (
      payload.metricType === 'API_LATENCY' &&
      payload.value >= settings.alert_slow_api_threshold_ms
    ) {
      await this.triggerAlert({
        alert_type: 'SLOW_API_RESPONSE',
        severity: payload.value > settings.alert_slow_api_threshold_ms * 2 ? 'critical' : 'warning',
        title: `Slow API Response on ${payload.route}`,
        description: `API endpoint ${payload.route} responded in ${payload.value}ms, exceeding the ${settings.alert_slow_api_threshold_ms}ms threshold.`,
        metric_value: payload.value,
        threshold_value: settings.alert_slow_api_threshold_ms,
      });
    }

    return metric;
  },

  /**
   * Ingests technical errors and updates frequency or triggers alerts.
   */
  async recordSystemError(payload: {
    errorType: SystemError['error_type'];
    message: string;
    stackTrace?: string | null;
    route: string;
    method?: string;
    statusCode?: number;
    severity?: SystemError['severity'];
    metadata?: Record<string, any>;
  }): Promise<SystemError> {
    const cleanMessage = sanitizeDiagnosticText(payload.message).slice(0, 1000);
    const cleanStack = sanitizeDiagnosticText(payload.stackTrace || '').slice(0, 4000);
    const route = payload.route.slice(0, 512);
    const method = (payload.method || 'GET').toUpperCase();
    const statusCode = payload.statusCode || 500;

    let severity = payload.severity;
    if (!severity) {
      if (statusCode >= 500 || payload.errorType === 'BACKEND_EXCEPTION') severity = 'critical';
      else if (statusCode >= 400 || payload.errorType === 'API_FAILURE') severity = 'error';
      else severity = 'warning';
    }

    // Check if existing unresolved error matches route and message (frequency increment)
    const existing = memoryErrors.find(
      (e) => e.route === route && e.message === cleanMessage && e.status === 'unresolved'
    );

    if (existing) {
      existing.frequency += 1;
      existing.updated_at = new Date().toISOString();

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        try {
          await supabase
            .from('system_errors')
            .update({ frequency: existing.frequency, updated_at: existing.updated_at })
            .eq('id', existing.id);
        } catch {}
      }

      // Check frequency threshold
      const settings = await this.getSettings();
      if (existing.frequency >= settings.alert_high_error_frequency_threshold) {
        await this.triggerAlert({
          alert_type: 'HIGH_ERROR_FREQUENCY',
          severity: 'critical',
          title: `High Error Frequency on ${route}`,
          description: `Error "${cleanMessage.slice(0, 80)}" has occurred ${existing.frequency} times, exceeding threshold ${settings.alert_high_error_frequency_threshold}.`,
          metric_value: existing.frequency,
          threshold_value: settings.alert_high_error_frequency_threshold,
        });
      }

      return existing;
    }

    const newError: SystemError = {
      id: crypto.randomUUID(),
      error_type: payload.errorType,
      message: cleanMessage,
      stack_trace: cleanStack,
      route,
      method,
      status_code: statusCode,
      severity,
      frequency: 1,
      status: 'unresolved',
      metadata: payload.metadata || {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    memoryErrors.unshift(newError);
    if (memoryErrors.length > 1000) memoryErrors.pop();

    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        await supabase.from('system_errors').insert([newError]);
      } catch {}
    }

    return newError;
  },

  /**
   * Filters events by standard time range ('today' | 'yesterday' | '7d' | '30d' | '90d' | 'custom').
   */
  filterEventsByTime(
    events: AnalyticsEvent[],
    timeRange: string = '7d',
    startDate?: string,
    endDate?: string
  ): AnalyticsEvent[] {
    const now = new Date();
    let minDate = new Date();

    if (timeRange === 'today') {
      minDate.setHours(0, 0, 0, 0);
      return events.filter((e) => new Date(e.created_at) >= minDate);
    } else if (timeRange === 'yesterday') {
      const yesterdayStart = new Date(now);
      yesterdayStart.setDate(now.getDate() - 1);
      yesterdayStart.setHours(0, 0, 0, 0);
      const yesterdayEnd = new Date(now);
      yesterdayEnd.setDate(now.getDate() - 1);
      yesterdayEnd.setHours(23, 59, 59, 999);
      return events.filter((e) => {
        const d = new Date(e.created_at);
        return d >= yesterdayStart && d <= yesterdayEnd;
      });
    } else if (timeRange === '7d') {
      minDate.setDate(now.getDate() - 7);
    } else if (timeRange === '30d') {
      minDate.setDate(now.getDate() - 30);
    } else if (timeRange === '90d') {
      minDate.setDate(now.getDate() - 90);
    } else if (timeRange === 'custom' && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      return events.filter((e) => {
        const d = new Date(e.created_at);
        return d >= start && d <= end;
      });
    } else {
      minDate.setDate(now.getDate() - 7);
    }

    return events.filter((e) => new Date(e.created_at) >= minDate);
  },

  /**
   * Retrieves full aggregated overview report.
   */
  async getOverview(options: {
    timeRange?: string;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<any> {
    let events = [...memoryEvents];

    // Try fetching from database if available
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data } = await supabase
          .from('analytics_events')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(2000);
        if (data && data.length > 0) {
          events = data;
        }
      } catch {}
    }

    const filtered = this.filterEventsByTime(
      events,
      options.timeRange || '7d',
      options.startDate,
      options.endDate
    );

    // Compute metrics
    const totalEvents = filtered.length;
    const pageViews = filtered.filter((e) => e.event_type === 'page_view').length;
    const uniqueVisitors = new Set(filtered.map((e) => e.visitor_id)).size;
    const totalSessions = new Set(filtered.map((e) => e.session_id)).size;

    const totalDuration = filtered.reduce((acc, curr) => acc + (curr.duration_seconds || 0), 0);
    const avgEngagementSeconds = totalSessions > 0 ? Math.round(totalDuration / totalSessions) : 0;

    // Traffic sources
    const sourcesMap: Record<string, number> = { direct: 0, search: 0, social: 0, referral: 0, internal: 0 };
    filtered.forEach((e) => {
      sourcesMap[e.traffic_source] = (sourcesMap[e.traffic_source] || 0) + 1;
    });

    // Devices
    const devicesMap: Record<string, number> = { desktop: 0, mobile: 0, tablet: 0 };
    filtered.forEach((e) => {
      devicesMap[e.device_type] = (devicesMap[e.device_type] || 0) + 1;
    });

    // Browsers
    const browsersMap: Record<string, number> = {};
    filtered.forEach((e) => {
      browsersMap[e.browser] = (browsersMap[e.browser] || 0) + 1;
    });

    // Top Pages
    const pagesMap: Record<string, { views: number; visitors: Set<string> }> = {};
    filtered
      .filter((e) => e.event_type === 'page_view')
      .forEach((e) => {
        if (!pagesMap[e.path]) pagesMap[e.path] = { views: 0, visitors: new Set() };
        pagesMap[e.path].views += 1;
        pagesMap[e.path].visitors.add(e.visitor_id);
      });

    const topPages = Object.entries(pagesMap)
      .map(([path, data]) => ({ path, views: data.views, uniqueVisitors: data.visitors.size }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    // Top Sections
    const sectionsMap: Record<string, number> = {};
    filtered
      .filter((e) => e.event_type === 'section_view' && e.entity_id)
      .forEach((e) => {
        sectionsMap[e.entity_id!] = (sectionsMap[e.entity_id!] || 0) + 1;
      });

    const topSections = Object.entries(sectionsMap)
      .map(([section, views]) => ({ section, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    // Project interactions
    const projectClicks = filtered.filter(
      (e) => e.event_type === 'project_click' || e.event_type === 'project_view'
    ).length;
    const resumeDownloads = filtered.filter((e) => e.event_type === 'resume_download').length;
    const certificateViews = filtered.filter((e) => e.event_type === 'certificate_preview').length;
    const contactInteractions = filtered.filter(
      (e) =>
        e.event_type === 'contact_submit' ||
        e.event_type === 'email_click' ||
        e.event_type === 'social_click'
    ).length;
    const externalLinkClicks = filtered.filter((e) => e.event_type === 'external_link').length;

    // Time series grouping (by day or hour)
    const timeSeriesMap: Record<string, { date: string; pageViews: number; visitors: Set<string> }> = {};
    const isHourly = options.timeRange === 'today' || options.timeRange === 'yesterday';

    filtered.forEach((e) => {
      const d = new Date(e.created_at);
      const key = isHourly
        ? `${d.toISOString().slice(0, 13)}:00`
        : d.toISOString().slice(0, 10);

      if (!timeSeriesMap[key]) {
        timeSeriesMap[key] = { date: key, pageViews: 0, visitors: new Set() };
      }
      if (e.event_type === 'page_view') {
        timeSeriesMap[key].pageViews += 1;
      }
      timeSeriesMap[key].visitors.add(e.visitor_id);
    });

    const timeSeries = Object.values(timeSeriesMap)
      .map((item) => ({
        date: item.date,
        pageViews: item.pageViews,
        visitors: item.visitors.size,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      summary: {
        totalVisitors: uniqueVisitors,
        uniqueVisitors,
        pageViews,
        totalSessions,
        totalEvents,
        avgEngagementSeconds,
        projectClicks,
        resumeDownloads,
        certificateViews,
        contactInteractions,
        externalLinkClicks,
      },
      timeSeries,
      trafficSources: sourcesMap,
      deviceDistribution: devicesMap,
      browserDistribution: browsersMap,
      topPages,
      topSections,
      recentActivity: filtered.slice(0, 25),
    };
  },

  /**
   * Retrieves project-specific engagement metrics.
   */
  async getProjectAnalytics(): Promise<any[]> {
    let events = [...memoryEvents];
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data } = await supabase
          .from('analytics_events')
          .select('*')
          .in('event_type', ['project_click', 'project_view', 'external_link'])
          .order('created_at', { ascending: false })
          .limit(1000);
        if (data && data.length > 0) events = data;
      } catch {}
    }

    const projectsMap: Record<
      string,
      {
        projectId: string;
        title: string;
        impressions: number;
        detailViews: number;
        liveDemoClicks: number;
        githubClicks: number;
      }
    > = {};

    events.forEach((e) => {
      const pid = e.entity_id || e.metadata?.projectId || 'unknown-project';
      const title = e.entity_title || e.metadata?.projectTitle || pid;

      if (!projectsMap[pid]) {
        projectsMap[pid] = {
          projectId: pid,
          title,
          impressions: 0,
          detailViews: 0,
          liveDemoClicks: 0,
          githubClicks: 0,
        };
      }

      if (e.event_type === 'project_view') {
        projectsMap[pid].impressions += 1;
      } else if (e.event_type === 'project_click') {
        projectsMap[pid].detailViews += 1;
      } else if (e.event_type === 'external_link') {
        if (e.metadata?.linkType === 'demo' || e.metadata?.destination?.includes('render') || e.metadata?.destination?.includes('vercel')) {
          projectsMap[pid].liveDemoClicks += 1;
        } else if (e.metadata?.linkType === 'github' || e.metadata?.destination?.includes('github.com')) {
          projectsMap[pid].githubClicks += 1;
        }
      }
    });

    return Object.values(projectsMap).sort(
      (a, b) => b.impressions + b.detailViews - (a.impressions + a.detailViews)
    );
  },

  /**
   * Retrieves document and resume interaction metrics.
   */
  async getDocumentAnalytics(): Promise<{
    resumeDownloads: number;
    resumePreviews: number;
    certificatePreviews: number;
    documentDownloads: number;
    recentDocumentEvents: any[];
  }> {
    let events = [...memoryEvents];
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data } = await supabase
          .from('analytics_events')
          .select('*')
          .in('event_type', [
            'resume_download',
            'resume_preview',
            'certificate_preview',
            'document_download',
          ])
          .order('created_at', { ascending: false })
          .limit(500);
        if (data && data.length > 0) events = data;
      } catch {}
    }

    const docEvents = events.filter((e) =>
      ['resume_download', 'resume_preview', 'certificate_preview', 'document_download'].includes(
        e.event_type
      )
    );

    return {
      resumeDownloads: docEvents.filter((e) => e.event_type === 'resume_download').length,
      resumePreviews: docEvents.filter((e) => e.event_type === 'resume_preview').length,
      certificatePreviews: docEvents.filter((e) => e.event_type === 'certificate_preview').length,
      documentDownloads: docEvents.filter((e) => e.event_type === 'document_download').length,
      recentDocumentEvents: docEvents.slice(0, 20),
    };
  },

  /**
   * Retrieves Web Vitals performance report and slow endpoint analysis.
   */
  async getPerformanceReport(): Promise<{
    webVitals: Record<string, { avgValue: number; rating: string; count: number }>;
    apiLatency: { avgMs: number; p95Ms: number; totalMeasuredRequests: number };
    slowEndpoints: Array<{ route: string; avgLatencyMs: number; count: number }>;
    recentMetrics: PerformanceMetric[];
  }> {
    let metrics = [...memoryPerformance];
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data } = await supabase
          .from('performance_metrics')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1000);
        if (data && data.length > 0) metrics = data;
      } catch {}
    }

    // Group web vitals
    const vitalsTypes = ['LCP', 'INP', 'CLS', 'FCP', 'TTFB'];
    const webVitals: Record<string, { avgValue: number; rating: string; count: number }> = {};

    vitalsTypes.forEach((type) => {
      const typeMetrics = metrics.filter((m) => m.metric_type === type);
      if (typeMetrics.length > 0) {
        const sum = typeMetrics.reduce((acc, m) => acc + Number(m.value), 0);
        const avg = Math.round((sum / typeMetrics.length) * 100) / 100;
        webVitals[type] = {
          avgValue: avg,
          rating: rateMetric(type, avg),
          count: typeMetrics.length,
        };
      } else {
        webVitals[type] = {
          avgValue: 0,
          rating: 'good',
          count: 0,
        };
      }
    });

    // Group API Latency
    const apiMetrics = metrics.filter((m) => m.metric_type === 'API_LATENCY');
    let avgMs = 0;
    let p95Ms = 0;
    const slowEndpointsMap: Record<string, { totalMs: number; count: number }> = {};

    if (apiMetrics.length > 0) {
      const sorted = apiMetrics.map((m) => Number(m.value)).sort((a, b) => a - b);
      const sum = sorted.reduce((a, b) => a + b, 0);
      avgMs = Math.round(sum / sorted.length);
      const p95Index = Math.floor(sorted.length * 0.95);
      p95Ms = sorted[p95Index] || avgMs;

      apiMetrics.forEach((m) => {
        if (!slowEndpointsMap[m.route]) slowEndpointsMap[m.route] = { totalMs: 0, count: 0 };
        slowEndpointsMap[m.route].totalMs += Number(m.value);
        slowEndpointsMap[m.route].count += 1;
      });
    }

    const slowEndpoints = Object.entries(slowEndpointsMap)
      .map(([route, data]) => ({
        route,
        avgLatencyMs: Math.round(data.totalMs / data.count),
        count: data.count,
      }))
      .sort((a, b) => b.avgLatencyMs - a.avgLatencyMs)
      .slice(0, 10);

    return {
      webVitals,
      apiLatency: {
        avgMs,
        p95Ms,
        totalMeasuredRequests: apiMetrics.length,
      },
      slowEndpoints,
      recentMetrics: metrics.slice(0, 25),
    };
  },

  /**
   * Retrieves system errors list with filtering and metrics.
   */
  async getErrorsReport(filters: {
    status?: string;
    severity?: string;
    errorType?: string;
    search?: string;
  } = {}): Promise<{
    errors: SystemError[];
    unresolvedCount: number;
    criticalCount: number;
    totalCount: number;
  }> {
    let errors = [...memoryErrors];
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data } = await supabase
          .from('system_errors')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(500);
        if (data && data.length > 0) errors = data;
      } catch {}
    }

    let filtered = errors;
    if (filters.status) {
      filtered = filtered.filter((e) => e.status === filters.status);
    }
    if (filters.severity) {
      filtered = filtered.filter((e) => e.severity === filters.severity);
    }
    if (filters.errorType) {
      filtered = filtered.filter((e) => e.error_type === filters.errorType);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter((e) => e.message.toLowerCase().includes(q) || e.route.toLowerCase().includes(q));
    }

    const unresolvedCount = errors.filter((e) => e.status === 'unresolved').length;
    const criticalCount = errors.filter((e) => e.severity === 'critical' && e.status === 'unresolved').length;

    return {
      errors: filtered,
      unresolvedCount,
      criticalCount,
      totalCount: errors.length,
    };
  },

  /**
   * Updates resolution status of a system error.
   */
  async updateErrorStatus(
    id: string,
    status: 'unresolved' | 'investigating' | 'resolved' | 'ignored',
    resolutionNotes?: string,
    resolvedBy?: string
  ): Promise<SystemError | null> {
    const error = memoryErrors.find((e) => e.id === id);
    const resolvedAt = status === 'resolved' ? new Date().toISOString() : null;

    if (error) {
      error.status = status;
      error.resolution_notes = resolutionNotes || null;
      error.resolved_by = resolvedBy || 'Admin';
      error.resolved_at = resolvedAt;
      error.updated_at = new Date().toISOString();
    }

    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        await supabase
          .from('system_errors')
          .update({
            status,
            resolution_notes: resolutionNotes || null,
            resolved_by: resolvedBy || 'Admin',
            resolved_at: resolvedAt,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id);
      } catch {}
    }

    return error || null;
  },

  /**
   * Retrieves active and past monitoring alerts.
   */
  async getAlerts(): Promise<MonitoringAlert[]> {
    let alerts = [...memoryAlerts];
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data } = await supabase
          .from('monitoring_alerts')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100);
        if (data && data.length > 0) alerts = data;
      } catch {}
    }
    return alerts;
  },

  /**
   * Triggers or records a new monitoring alert.
   */
  async triggerAlert(payload: {
    alert_type: string;
    severity: 'info' | 'warning' | 'critical';
    title: string;
    description: string;
    metric_value?: number;
    threshold_value?: number;
  }): Promise<MonitoringAlert> {
    const alert: MonitoringAlert = {
      id: crypto.randomUUID(),
      alert_type: payload.alert_type,
      severity: payload.severity,
      title: payload.title,
      description: payload.description,
      metric_value: payload.metric_value ?? null,
      threshold_value: payload.threshold_value ?? null,
      status: 'active',
      acknowledged_at: null,
      resolved_at: null,
      created_at: new Date().toISOString(),
    };

    memoryAlerts.unshift(alert);
    if (memoryAlerts.length > 200) memoryAlerts.pop();

    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        await supabase.from('monitoring_alerts').insert([alert]);
      } catch {}
    }

    return alert;
  },

  /**
   * Acknowledges or resolves a monitoring alert.
   */
  async updateAlertStatus(
    id: string,
    status: 'active' | 'acknowledged' | 'resolved'
  ): Promise<MonitoringAlert | null> {
    const alert = memoryAlerts.find((a) => a.id === id);
    const now = new Date().toISOString();

    if (alert) {
      alert.status = status;
      if (status === 'acknowledged') alert.acknowledged_at = now;
      if (status === 'resolved') alert.resolved_at = now;
    }

    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const updates: any = { status };
        if (status === 'acknowledged') updates.acknowledged_at = now;
        if (status === 'resolved') updates.resolved_at = now;
        await supabase.from('monitoring_alerts').update(updates).eq('id', id);
      } catch {}
    }

    return alert || null;
  },

  /**
   * Retrieves analytics configuration and privacy settings.
   */
  async getSettings(): Promise<AnalyticsSettings> {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data } = await supabase
          .from('analytics_settings')
          .select('*')
          .eq('id', 'primary_settings')
          .single();
        if (data) {
          memorySettings = { ...memorySettings, ...data };
        }
      } catch {}
    }
    return memorySettings;
  },

  /**
   * Updates analytics configuration and privacy settings.
   */
  async updateSettings(updates: Partial<AnalyticsSettings>): Promise<AnalyticsSettings> {
    memorySettings = {
      ...memorySettings,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        await supabase
          .from('analytics_settings')
          .update(memorySettings)
          .eq('id', 'primary_settings');
      } catch {}
    }

    return memorySettings;
  },

  /**
   * Exports data in JSON or CSV format.
   */
  async exportData(format: 'json' | 'csv' = 'json', timeRange: string = '30d'): Promise<string> {
    const overview = await this.getOverview({ timeRange });

    if (format === 'json') {
      return JSON.stringify(overview, null, 2);
    }

    // Convert recent activity to CSV
    const rows = [
      ['Timestamp', 'Event Type', 'Entity Type', 'Entity Title', 'Path', 'Traffic Source', 'Device', 'Browser', 'OS', 'Duration (s)'].join(','),
    ];

    (overview.recentActivity || []).forEach((e: AnalyticsEvent) => {
      rows.push(
        [
          `"${e.created_at}"`,
          `"${e.event_type}"`,
          `"${e.entity_type || ''}"`,
          `"${(e.entity_title || '').replace(/"/g, '""')}"`,
          `"${e.path}"`,
          `"${e.traffic_source}"`,
          `"${e.device_type}"`,
          `"${e.browser}"`,
          `"${e.os}"`,
          e.duration_seconds || 0,
        ].join(',')
      );
    });

    return rows.join('\n');
  },
};

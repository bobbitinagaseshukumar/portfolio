import crypto from 'crypto';
import { Pool } from 'pg';
import { getPgPool } from '../database/client';
import { env } from '../config/env';

function getActivePgPool(): Pool | null {
  if (env.NODE_ENV === 'test' && !process.env.RUN_PG_TESTS) {
    return null;
  }
  return getPgPool();
}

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

export interface AnalyticsQueryOptions {
  timeRange?: string;
  startDate?: string;
  endDate?: string;
  device?: string;
  source?: string;
  eventType?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// Resilient in-memory fallback stores strictly for offline/test execution
const memoryEvents: AnalyticsEvent[] = [];
const memoryPerformance: PerformanceMetric[] = [];
const memoryErrors: SystemError[] = [];
const memoryAlerts: MonitoringAlert[] = [];

// Short-lived response cache (30s TTL) invalidated immediately on writes
const RESPONSE_CACHE_TTL_MS = 30_000;
const responseCache = new Map<string, { value: any; expiresAt: number }>();

function getCached<T>(key: string): T | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setCached(key: string, value: any): void {
  if (responseCache.size > 100) responseCache.clear();
  responseCache.set(key, { value, expiresAt: Date.now() + RESPONSE_CACHE_TTL_MS });
}

function invalidateAnalyticsCache(): void {
  responseCache.clear();
}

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

export const sanitizeDiagnosticText = (text: string | null | undefined): string => {
  if (!text) return '';
  return text
    .replace(/(?:password|passcode|otp|token|key|secret|authorization|bearer|cookie)\s*[:=]\s*['"]?[^\s,'"]+['"]?/gi, '$1=[REDACTED]')
    .replace(/ey[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, '[REDACTED_JWT]')
    .replace(/xkeysib-[a-f0-9]{64}-[a-zA-Z0-9]+/g, '[REDACTED_BREVO_KEY]')
    .replace(/postgresql:\/\/[^@]+@/gi, 'postgresql://[REDACTED_USER_INFO]@');
};

export const parseUserAgent = (
  uaString: string | undefined
): { device_type: 'desktop' | 'mobile' | 'tablet' | 'unknown'; browser: string; os: string } => {
  if (!uaString) {
    return { device_type: 'desktop', browser: 'Unknown', os: 'Unknown' };
  }

  const ua = uaString.toLowerCase();

  let device_type: 'desktop' | 'mobile' | 'tablet' | 'unknown' = 'desktop';
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) {
    device_type = 'tablet';
  } else if (/mobile|iphone|ipod|blackberry|opera mini|iemobile|wpdesktop/i.test(ua)) {
    device_type = 'mobile';
  }

  let browser = 'Other';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/opr\/|opera/i.test(ua)) browser = 'Opera';
  else if (/chrome|crios/i.test(ua)) browser = 'Chrome';
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
  else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) browser = 'Safari';

  let os = 'Other';
  if (/windows/i.test(ua)) os = 'Windows';
  else if (/macintosh|mac os x/i.test(ua)) os = 'macOS';
  else if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS';
  else if (/android/i.test(ua)) os = 'Android';
  else if (/linux/i.test(ua)) os = 'Linux';

  return { device_type, browser, os };
};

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

export const rateMetric = (
  metricType: string,
  value: number
): 'good' | 'needs-improvement' | 'poor' => {
  switch (metricType) {
    case 'LCP':
      return value <= 2500 ? 'good' : value <= 4000 ? 'needs-improvement' : 'poor';
    case 'INP':
      return value <= 200 ? 'good' : value <= 500 ? 'needs-improvement' : 'poor';
    case 'CLS':
      return value <= 0.1 ? 'good' : value <= 0.25 ? 'needs-improvement' : 'poor';
    case 'FCP':
      return value <= 1800 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
    case 'TTFB':
      return value <= 800 ? 'good' : value <= 1800 ? 'needs-improvement' : 'poor';
    case 'API_LATENCY':
      return value <= 600 ? 'good' : value <= 2000 ? 'needs-improvement' : 'poor';
    default:
      return value <= 1000 ? 'good' : value <= 3000 ? 'needs-improvement' : 'poor';
  }
};

function computeDateBounds(
  timeRange: string = '7d',
  startDate?: string,
  endDate?: string
): { start: Date; end: Date; isHourly: boolean } {
  const now = new Date();
  const end = new Date(now);
  let start = new Date(now);
  let isHourly = false;

  if (timeRange === 'today') {
    start.setHours(0, 0, 0, 0);
    isHourly = true;
  } else if (timeRange === 'yesterday') {
    start.setDate(now.getDate() - 1);
    start.setHours(0, 0, 0, 0);
    end.setDate(now.getDate() - 1);
    end.setHours(23, 59, 59, 999);
    isHourly = true;
  } else if (timeRange === '30d') {
    start.setDate(now.getDate() - 30);
  } else if (timeRange === '90d') {
    start.setDate(now.getDate() - 90);
  } else if (timeRange === 'custom' && startDate && endDate) {
    const parsedStart = new Date(startDate);
    const parsedEnd = new Date(endDate);
    if (!Number.isNaN(parsedStart.getTime())) start = parsedStart;
    if (!Number.isNaN(parsedEnd.getTime())) {
      parsedEnd.setHours(23, 59, 59, 999);
      return {
        start,
        end: parsedEnd,
        isHourly: parsedEnd.getTime() - start.getTime() <= 48 * 3600 * 1000,
      };
    }
  } else {
    start.setDate(now.getDate() - 7);
  }

  return { start, end, isHourly };
}

function buildWhereClause(options: AnalyticsQueryOptions): {
  sql: string;
  params: any[];
  isHourly: boolean;
} {
  const { start, end, isHourly } = computeDateBounds(
    options.timeRange || '7d',
    options.startDate,
    options.endDate
  );

  const conditions: string[] = ['created_at >= $1', 'created_at <= $2'];
  const params: any[] = [start.toISOString(), end.toISOString()];

  if (options.device && options.device !== 'all') {
    params.push(options.device);
    conditions.push(`device_type = $${params.length}`);
  }
  if (options.source && options.source !== 'all') {
    params.push(options.source);
    conditions.push(`traffic_source = $${params.length}`);
  }
  if (options.eventType && options.eventType !== 'all') {
    params.push(options.eventType);
    conditions.push(`event_type = $${params.length}`);
  }
  if (options.search && options.search.trim()) {
    params.push(`%${options.search.trim()}%`);
    const idx = params.length;
    conditions.push(`(path ILIKE $${idx} OR event_type ILIKE $${idx} OR COALESCE(entity_title, '') ILIKE $${idx})`);
  }

  return { sql: conditions.join(' AND '), params, isHourly };
}

export const analyticsService = {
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
    if (!settings.is_enabled) return null;
    if (settings.exclude_admin_traffic && payload.isAdmin) return null;

    const normalizedPath = payload.path.toLowerCase().trim();
    for (const pattern of settings.excluded_routes) {
      if (pattern.endsWith('*')) {
        const prefix = pattern.slice(0, -1).toLowerCase();
        if (normalizedPath.startsWith(prefix)) return null;
      } else if (normalizedPath === pattern.toLowerCase()) {
        return null;
      }
    }

    if (settings.excluded_events.includes(payload.eventType)) return null;

    const { device_type, browser, os } = parseUserAgent(payload.userAgent);
    const traffic_source = detectTrafficSource(payload.referrer);

    // Strip any potential PII fields from event metadata
    const cleanMetadata: Record<string, any> = {};
    if (payload.metadata && typeof payload.metadata === 'object') {
      for (const [key, val] of Object.entries(payload.metadata)) {
        if (/password|otp|token|key|secret|email|phone|body|ip|cookie/i.test(key)) continue;
        cleanMetadata[key] = typeof val === 'string' ? sanitizeDiagnosticText(val).slice(0, 500) : val;
      }
    }

    const event: AnalyticsEvent = {
      id: crypto.randomUUID(),
      session_id: payload.sessionId || crypto.randomUUID(),
      visitor_id: payload.visitorId || crypto.randomUUID(),
      event_type: payload.eventType.trim().slice(0, 80),
      entity_type: payload.entityType || null,
      entity_id: payload.entityId || null,
      entity_title: payload.entityTitle ? sanitizeDiagnosticText(payload.entityTitle).slice(0, 255) : null,
      path: payload.path.slice(0, 512),
      referrer: payload.referrer ? sanitizeDiagnosticText(payload.referrer).slice(0, 1024) : null,
      traffic_source,
      device_type,
      browser,
      os,
      duration_seconds: Math.max(0, Math.min(3600, Number(payload.durationSeconds) || 0)),
      metadata: cleanMetadata,
      created_at: new Date().toISOString(),
    };

    const pool = getActivePgPool();
    if (pool) {
      try {
        await pool.query(
          `INSERT INTO public.analytics_events (
             id, session_id, visitor_id, event_type, entity_type, entity_id, entity_title,
             path, referrer, traffic_source, device_type, browser, os, duration_seconds, metadata, created_at
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16)`,
          [
            event.id,
            event.session_id,
            event.visitor_id,
            event.event_type,
            event.entity_type,
            event.entity_id,
            event.entity_title,
            event.path,
            event.referrer,
            event.traffic_source,
            event.device_type,
            event.browser,
            event.os,
            event.duration_seconds,
            JSON.stringify(event.metadata),
            event.created_at,
          ]
        );
      } catch (err: any) {
        console.warn('[Analytics PG Insert Warning]', err.message);
      }
    } else {
      memoryEvents.unshift(event);
      if (memoryEvents.length > 5000) memoryEvents.pop();
    }

    invalidateAnalyticsCache();
    return event;
  },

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

    const pool = getActivePgPool();
    if (pool) {
      try {
        await pool.query(
          `INSERT INTO public.performance_metrics
           (id, session_id, metric_type, value, rating, route, device_type, metadata, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9)`,
          [
            metric.id,
            metric.session_id,
            metric.metric_type,
            metric.value,
            metric.rating,
            metric.route,
            metric.device_type,
            JSON.stringify(metric.metadata),
            metric.created_at,
          ]
        );
      } catch {}
    } else {
      memoryPerformance.unshift(metric);
      if (memoryPerformance.length > 2000) memoryPerformance.pop();
    }

    const settings = await this.getSettings();
    if (payload.metricType === 'API_LATENCY' && payload.value >= settings.alert_slow_api_threshold_ms) {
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

    const pool = getActivePgPool();
    if (pool) {
      try {
        const existingRes = await pool.query(
          `SELECT * FROM public.system_errors
           WHERE route = $1 AND message = $2 AND status = 'unresolved'
           LIMIT 1`,
          [route, cleanMessage]
        );
        if (existingRes.rows.length > 0) {
          const row = existingRes.rows[0];
          const nextFreq = Number(row.frequency || 1) + 1;
          const upd = await pool.query(
            `UPDATE public.system_errors SET frequency = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
            [nextFreq, row.id]
          );
          const settings = await this.getSettings();
          if (nextFreq >= settings.alert_high_error_frequency_threshold) {
            await this.triggerAlert({
              alert_type: 'HIGH_ERROR_FREQUENCY',
              severity: 'critical',
              title: `High Error Frequency on ${route}`,
              description: `Error "${cleanMessage.slice(0, 80)}" has occurred ${nextFreq} times.`,
              metric_value: nextFreq,
              threshold_value: settings.alert_high_error_frequency_threshold,
            });
          }
          return upd.rows[0];
        }

        const newId = crypto.randomUUID();
        const ins = await pool.query(
          `INSERT INTO public.system_errors (
             id, error_type, message, stack_trace, route, method, status_code, severity, frequency, status, metadata
           ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,1,'unresolved',$9::jsonb)
           RETURNING *`,
          [newId, payload.errorType, cleanMessage, cleanStack, route, method, statusCode, severity, JSON.stringify(payload.metadata || {})]
        );
        return ins.rows[0];
      } catch {}
    }

    const existing = memoryErrors.find(
      (e) => e.route === route && e.message === cleanMessage && e.status === 'unresolved'
    );
    if (existing) {
      existing.frequency += 1;
      existing.updated_at = new Date().toISOString();
      const settings = await this.getSettings();
      if (existing.frequency >= settings.alert_high_error_frequency_threshold) {
        await this.triggerAlert({
          alert_type: 'HIGH_ERROR_FREQUENCY',
          severity: 'critical',
          title: `High Error Frequency on ${route}`,
          description: `Error "${cleanMessage.slice(0, 80)}" has occurred ${existing.frequency} times.`,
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
    return newError;
  },

  filterEventsByTime(
    events: AnalyticsEvent[],
    timeRange: string = '7d',
    startDate?: string,
    endDate?: string,
    device?: string,
    source?: string,
    eventType?: string,
    search?: string
  ): AnalyticsEvent[] {
    const { start, end } = computeDateBounds(timeRange, startDate, endDate);
    const q = search?.trim().toLowerCase();
    return events.filter((e) => {
      const d = new Date(e.created_at);
      if (d < start || d > end) return false;
      if (device && device !== 'all' && e.device_type !== device) return false;
      if (source && source !== 'all' && e.traffic_source !== source) return false;
      if (eventType && eventType !== 'all' && e.event_type !== eventType) return false;
      if (q) {
        const hit =
          e.path.toLowerCase().includes(q) ||
          e.event_type.toLowerCase().includes(q) ||
          (e.entity_title || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  },

  async getOverview(options: AnalyticsQueryOptions = {}): Promise<any> {
    const cacheKey = `overview:${JSON.stringify(options)}`;
    const cached = getCached<any>(cacheKey);
    if (cached) return cached;

    const pool = getActivePgPool();
    if (pool) {
      const { sql, params, isHourly } = buildWhereClause(options);
      try {
        const truncUnit = isHourly ? 'hour' : 'day';
        const [
          summaryRes,
          sourcesRes,
          devicesRes,
          browsersRes,
          topPagesRes,
          topSectionsRes,
          customEventsRes,
          seriesRes,
          recentRes,
        ] = await Promise.all([
          pool.query(
            `SELECT
               COUNT(*)::int AS total_events,
               COUNT(*) FILTER (WHERE event_type = 'page_view')::int AS page_views,
               COUNT(DISTINCT visitor_id)::int AS unique_visitors,
               COUNT(DISTINCT session_id)::int AS total_sessions,
               COALESCE(SUM(duration_seconds), 0)::bigint AS total_duration,
               COUNT(*) FILTER (WHERE event_type IN ('project_click', 'project_view'))::int AS project_clicks,
               COUNT(*) FILTER (WHERE event_type = 'resume_download')::int AS resume_downloads,
               COUNT(*) FILTER (WHERE event_type = 'certificate_preview')::int AS certificate_views,
               COUNT(*) FILTER (WHERE event_type IN ('contact_submit', 'email_click', 'social_click'))::int AS contact_interactions,
               COUNT(*) FILTER (WHERE event_type = 'external_link')::int AS external_link_clicks
             FROM public.analytics_events
             WHERE ${sql}`,
            params
          ),
          pool.query(
            `SELECT COALESCE(traffic_source, 'direct') AS k, COUNT(*)::int AS c
             FROM public.analytics_events WHERE ${sql} GROUP BY 1`,
            params
          ),
          pool.query(
            `SELECT COALESCE(device_type, 'desktop') AS k, COUNT(*)::int AS c
             FROM public.analytics_events WHERE ${sql} GROUP BY 1`,
            params
          ),
          pool.query(
            `SELECT COALESCE(browser, 'Other') AS k, COUNT(*)::int AS c
             FROM public.analytics_events WHERE ${sql} GROUP BY 1 ORDER BY c DESC LIMIT 10`,
            params
          ),
          pool.query(
            `SELECT path, COUNT(*)::int AS views, COUNT(DISTINCT visitor_id)::int AS unique_visitors
             FROM public.analytics_events
             WHERE ${sql} AND event_type = 'page_view'
             GROUP BY path
             ORDER BY views DESC
             LIMIT 10`,
            params
          ),
          pool.query(
            `SELECT entity_id AS section, COUNT(*)::int AS views
             FROM public.analytics_events
             WHERE ${sql} AND event_type = 'section_view' AND entity_id IS NOT NULL
             GROUP BY entity_id
             ORDER BY views DESC
             LIMIT 10`,
            params
          ),
          pool.query(
            `SELECT event_type, COUNT(*)::int AS count, COUNT(DISTINCT visitor_id)::int AS unique_visitors
             FROM public.analytics_events
             WHERE ${sql} AND event_type NOT IN ('page_view', 'section_view')
             GROUP BY event_type
             ORDER BY count DESC
             LIMIT 10`,
            params
          ),
          pool.query(
            `SELECT
               DATE_TRUNC('${truncUnit}', created_at AT TIME ZONE 'UTC') AS bucket,
               COUNT(*) FILTER (WHERE event_type = 'page_view')::int AS page_views,
               COUNT(DISTINCT visitor_id)::int AS visitors,
               COUNT(*)::int AS events
             FROM public.analytics_events
             WHERE ${sql}
             GROUP BY 1
             ORDER BY 1 ASC`,
            params
          ),
          pool.query(
            `SELECT id, session_id, visitor_id, event_type, entity_type, entity_id, entity_title,
                    path, referrer, traffic_source, device_type, browser, os, duration_seconds, metadata, created_at
             FROM public.analytics_events
             WHERE ${sql}
             ORDER BY created_at DESC
             LIMIT 25`,
            params
          ),
        ]);

        const s = summaryRes.rows[0] || {};
        const totalSessions = Number(s.total_sessions || 0);
        const totalDuration = Number(s.total_duration || 0);
        const avgEngagementSeconds = totalSessions > 0 ? Math.round(totalDuration / totalSessions) : 0;

        const sourcesMap: Record<string, number> = { direct: 0, search: 0, social: 0, referral: 0, internal: 0 };
        sourcesRes.rows.forEach((r) => {
          sourcesMap[r.k] = Number(r.c || 0);
        });

        const devicesMap: Record<string, number> = { desktop: 0, mobile: 0, tablet: 0 };
        devicesRes.rows.forEach((r) => {
          devicesMap[r.k] = Number(r.c || 0);
        });

        const browsersMap: Record<string, number> = {};
        browsersRes.rows.forEach((r) => {
          browsersMap[r.k] = Number(r.c || 0);
        });

        const result = {
          summary: {
            totalVisitors: Number(s.unique_visitors || 0),
            uniqueVisitors: Number(s.unique_visitors || 0),
            pageViews: Number(s.page_views || 0),
            totalSessions,
            totalEvents: Number(s.total_events || 0),
            avgEngagementSeconds,
            projectClicks: Number(s.project_clicks || 0),
            resumeDownloads: Number(s.resume_downloads || 0),
            certificateViews: Number(s.certificate_views || 0),
            contactInteractions: Number(s.contact_interactions || 0),
            externalLinkClicks: Number(s.external_link_clicks || 0),
          },
          timeSeries: seriesRes.rows.map((r) => {
            const iso = new Date(r.bucket).toISOString();
            return {
              date: isHourly ? `${iso.slice(0, 13)}:00` : iso.slice(0, 10),
              pageViews: Number(r.page_views || 0),
              visitors: Number(r.visitors || 0),
              events: Number(r.events || 0),
            };
          }),
          trafficSources: sourcesMap,
          deviceDistribution: devicesMap,
          browserDistribution: browsersMap,
          topPages: topPagesRes.rows.map((r) => ({
            path: r.path,
            views: Number(r.views || 0),
            uniqueVisitors: Number(r.unique_visitors || 0),
          })),
          topSections: topSectionsRes.rows.map((r) => ({
            section: r.section,
            views: Number(r.views || 0),
          })),
          customEvents: customEventsRes.rows.map((r) => ({
            eventType: r.event_type,
            count: Number(r.count || 0),
            uniqueVisitors: Number(r.unique_visitors || 0),
          })),
          recentActivity: recentRes.rows,
          lastUpdated: new Date().toISOString(),
        };

        setCached(cacheKey, result);
        return result;
      } catch (err: any) {
        console.warn('[Analytics Overview PG Error]', err.message);
      }
    }

    // In-memory aggregation fallback (offline / tests)
    const filtered = this.filterEventsByTime(
      memoryEvents,
      options.timeRange || '7d',
      options.startDate,
      options.endDate,
      options.device,
      options.source
    );

    const totalEvents = filtered.length;
    const pageViews = filtered.filter((e) => e.event_type === 'page_view').length;
    const uniqueVisitors = new Set(filtered.map((e) => e.visitor_id)).size;
    const totalSessions = new Set(filtered.map((e) => e.session_id)).size;
    const totalDuration = filtered.reduce((acc, curr) => acc + (curr.duration_seconds || 0), 0);
    const avgEngagementSeconds = totalSessions > 0 ? Math.round(totalDuration / totalSessions) : 0;

    const sourcesMap: Record<string, number> = { direct: 0, search: 0, social: 0, referral: 0, internal: 0 };
    const devicesMap: Record<string, number> = { desktop: 0, mobile: 0, tablet: 0 };
    const browsersMap: Record<string, number> = {};
    const pagesMap: Record<string, { views: number; visitors: Set<string> }> = {};
    const sectionsMap: Record<string, number> = {};
    const customEventsMap: Record<string, { count: number; visitors: Set<string> }> = {};
    const timeSeriesMap: Record<string, { date: string; pageViews: number; visitors: Set<string>; events: number }> = {};
    const isHourly = options.timeRange === 'today' || options.timeRange === 'yesterday';

    filtered.forEach((e) => {
      sourcesMap[e.traffic_source] = (sourcesMap[e.traffic_source] || 0) + 1;
      devicesMap[e.device_type] = (devicesMap[e.device_type] || 0) + 1;
      browsersMap[e.browser] = (browsersMap[e.browser] || 0) + 1;

      if (e.event_type === 'page_view') {
        if (!pagesMap[e.path]) pagesMap[e.path] = { views: 0, visitors: new Set() };
        pagesMap[e.path].views += 1;
        pagesMap[e.path].visitors.add(e.visitor_id);
      } else if (e.event_type === 'section_view' && e.entity_id) {
        sectionsMap[e.entity_id] = (sectionsMap[e.entity_id] || 0) + 1;
      } else {
        if (!customEventsMap[e.event_type]) customEventsMap[e.event_type] = { count: 0, visitors: new Set() };
        customEventsMap[e.event_type].count += 1;
        customEventsMap[e.event_type].visitors.add(e.visitor_id);
      }

      const d = new Date(e.created_at);
      const key = isHourly ? `${d.toISOString().slice(0, 13)}:00` : d.toISOString().slice(0, 10);
      if (!timeSeriesMap[key]) timeSeriesMap[key] = { date: key, pageViews: 0, visitors: new Set(), events: 0 };
      if (e.event_type === 'page_view') timeSeriesMap[key].pageViews += 1;
      timeSeriesMap[key].events += 1;
      timeSeriesMap[key].visitors.add(e.visitor_id);
    });

    const result = {
      summary: {
        totalVisitors: uniqueVisitors,
        uniqueVisitors,
        pageViews,
        totalSessions,
        totalEvents,
        avgEngagementSeconds,
        projectClicks: filtered.filter((e) => e.event_type === 'project_click' || e.event_type === 'project_view').length,
        resumeDownloads: filtered.filter((e) => e.event_type === 'resume_download').length,
        certificateViews: filtered.filter((e) => e.event_type === 'certificate_preview').length,
        contactInteractions: filtered.filter((e) => ['contact_submit', 'email_click', 'social_click'].includes(e.event_type)).length,
        externalLinkClicks: filtered.filter((e) => e.event_type === 'external_link').length,
      },
      timeSeries: Object.values(timeSeriesMap)
        .map((item) => ({
          date: item.date,
          pageViews: item.pageViews,
          visitors: item.visitors.size,
          events: item.events,
        }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      trafficSources: sourcesMap,
      deviceDistribution: devicesMap,
      browserDistribution: browsersMap,
      topPages: Object.entries(pagesMap)
        .map(([path, data]) => ({ path, views: data.views, uniqueVisitors: data.visitors.size }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 10),
      topSections: Object.entries(sectionsMap)
        .map(([section, views]) => ({ section, views }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 10),
      customEvents: Object.entries(customEventsMap)
        .map(([eventType, d]) => ({ eventType, count: d.count, uniqueVisitors: d.visitors.size }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10),
      recentActivity: filtered.slice(0, 25),
      lastUpdated: new Date().toISOString(),
    };
    setCached(cacheKey, result);
    return result;
  },

  async getEventsPaginated(options: AnalyticsQueryOptions = {}): Promise<{
    items: AnalyticsEvent[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const page = Math.max(1, Number(options.page || 1));
    const limit = Math.max(1, Math.min(100, Number(options.limit || 25)));
    const offset = (page - 1) * limit;

    const pool = getActivePgPool();
    if (pool) {
      const { sql, params } = buildWhereClause(options);
      try {
        const [countRes, itemsRes] = await Promise.all([
          pool.query(`SELECT COUNT(*)::int AS total FROM public.analytics_events WHERE ${sql}`, params),
          pool.query(
            `SELECT id, session_id, visitor_id, event_type, entity_type, entity_id, entity_title,
                    path, referrer, traffic_source, device_type, browser, os, duration_seconds, metadata, created_at
             FROM public.analytics_events
             WHERE ${sql}
             ORDER BY created_at DESC
             LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
            [...params, limit, offset]
          ),
        ]);
        const total = Number(countRes.rows[0]?.total || 0);
        return {
          items: itemsRes.rows,
          total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        };
      } catch (err: any) {
        console.warn('[Analytics Events Paginated PG Error]', err.message);
      }
    }

    const filtered = this.filterEventsByTime(
      memoryEvents,
      options.timeRange || '7d',
      options.startDate,
      options.endDate,
      options.device,
      options.source,
      options.eventType,
      options.search
    );
    return {
      items: filtered.slice(offset, offset + limit),
      total: filtered.length,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
    };
  },

  async getLiveActivity(): Promise<{
    activeVisitors15m: number;
    activeSessions15m: number;
    eventsLast15m: number;
    recentEvents: AnalyticsEvent[];
    lastUpdated: string;
  }> {
    const pool = getActivePgPool();
    if (pool) {
      try {
        const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
        const [statsRes, eventsRes] = await Promise.all([
          pool.query(
            `SELECT
               COUNT(*)::int AS events_15m,
               COUNT(DISTINCT visitor_id)::int AS visitors_15m,
               COUNT(DISTINCT session_id)::int AS sessions_15m
             FROM public.analytics_events
             WHERE created_at >= $1`,
            [since]
          ),
          pool.query(
            `SELECT id, session_id, visitor_id, event_type, entity_type, entity_id, entity_title,
                    path, traffic_source, device_type, browser, os, duration_seconds, created_at
             FROM public.analytics_events
             ORDER BY created_at DESC
             LIMIT 15`
          ),
        ]);
        const row = statsRes.rows[0] || {};
        return {
          activeVisitors15m: Number(row.visitors_15m || 0),
          activeSessions15m: Number(row.sessions_15m || 0),
          eventsLast15m: Number(row.events_15m || 0),
          recentEvents: eventsRes.rows,
          lastUpdated: new Date().toISOString(),
        };
      } catch (err: any) {
        console.warn('[Analytics Live Activity PG Error]', err.message);
      }
    }

    const cutoff = Date.now() - 15 * 60 * 1000;
    const recent15 = memoryEvents.filter((e) => new Date(e.created_at).getTime() >= cutoff);
    return {
      activeVisitors15m: new Set(recent15.map((e) => e.visitor_id)).size,
      activeSessions15m: new Set(recent15.map((e) => e.session_id)).size,
      eventsLast15m: recent15.length,
      recentEvents: memoryEvents.slice(0, 15),
      lastUpdated: new Date().toISOString(),
    };
  },

  async getProjectAnalytics(): Promise<any[]> {
    let events = [...memoryEvents];
    const pool = getActivePgPool();
    if (pool) {
      try {
        const res = await pool.query(
          `SELECT * FROM public.analytics_events
           WHERE event_type IN ('project_click', 'project_view', 'external_link')
           ORDER BY created_at DESC
           LIMIT 1000`
        );
        events = res.rows;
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

      if (e.event_type === 'project_view') projectsMap[pid].impressions += 1;
      else if (e.event_type === 'project_click') projectsMap[pid].detailViews += 1;
      else if (e.event_type === 'external_link') {
        if (
          e.metadata?.linkType === 'demo' ||
          e.metadata?.destination?.includes('render') ||
          e.metadata?.destination?.includes('vercel')
        ) {
          projectsMap[pid].liveDemoClicks += 1;
        } else if (
          e.metadata?.linkType === 'github' ||
          e.metadata?.destination?.includes('github.com')
        ) {
          projectsMap[pid].githubClicks += 1;
        }
      }
    });

    return Object.values(projectsMap).sort(
      (a, b) => b.impressions + b.detailViews - (a.impressions + a.detailViews)
    );
  },

  async getDocumentAnalytics(): Promise<{
    resumeDownloads: number;
    resumePreviews: number;
    certificatePreviews: number;
    documentDownloads: number;
    recentDocumentEvents: any[];
  }> {
    let events = [...memoryEvents];
    const pool = getActivePgPool();
    if (pool) {
      try {
        const res = await pool.query(
          `SELECT * FROM public.analytics_events
           WHERE event_type IN ('resume_download', 'resume_preview', 'certificate_preview', 'document_download')
           ORDER BY created_at DESC
           LIMIT 500`
        );
        events = res.rows;
      } catch {}
    }

    const docEvents = events.filter((e) =>
      ['resume_download', 'resume_preview', 'certificate_preview', 'document_download'].includes(e.event_type)
    );

    return {
      resumeDownloads: docEvents.filter((e) => e.event_type === 'resume_download').length,
      resumePreviews: docEvents.filter((e) => e.event_type === 'resume_preview').length,
      certificatePreviews: docEvents.filter((e) => e.event_type === 'certificate_preview').length,
      documentDownloads: docEvents.filter((e) => e.event_type === 'document_download').length,
      recentDocumentEvents: docEvents.slice(0, 20),
    };
  },

  async getPerformanceReport(): Promise<{
    webVitals: Record<string, { avgValue: number; rating: string; count: number }>;
    apiLatency: { avgMs: number; p95Ms: number; totalMeasuredRequests: number };
    slowEndpoints: Array<{ route: string; avgLatencyMs: number; count: number }>;
    recentMetrics: PerformanceMetric[];
  }> {
    let metrics = [...memoryPerformance];
    const pool = getActivePgPool();
    if (pool) {
      try {
        const res = await pool.query(
          `SELECT * FROM public.performance_metrics ORDER BY created_at DESC LIMIT 1000`
        );
        metrics = res.rows;
      } catch {}
    }

    const vitalsTypes = ['LCP', 'INP', 'CLS', 'FCP', 'TTFB'];
    const webVitals: Record<string, { avgValue: number; rating: string; count: number }> = {};

    vitalsTypes.forEach((type) => {
      const typeMetrics = metrics.filter((m) => m.metric_type === type);
      if (typeMetrics.length > 0) {
        const sum = typeMetrics.reduce((acc, m) => acc + Number(m.value), 0);
        const avg = Math.round((sum / typeMetrics.length) * 100) / 100;
        webVitals[type] = { avgValue: avg, rating: rateMetric(type, avg), count: typeMetrics.length };
      } else {
        webVitals[type] = { avgValue: 0, rating: 'good', count: 0 };
      }
    });

    const apiMetrics = metrics.filter((m) => m.metric_type === 'API_LATENCY');
    let avgMs = 0;
    let p95Ms = 0;
    const slowEndpointsMap: Record<string, { totalMs: number; count: number }> = {};

    if (apiMetrics.length > 0) {
      const sorted = apiMetrics.map((m) => Number(m.value)).sort((a, b) => a - b);
      avgMs = Math.round(sorted.reduce((a, b) => a + b, 0) / sorted.length);
      p95Ms = sorted[Math.floor(sorted.length * 0.95)] || avgMs;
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
      apiLatency: { avgMs, p95Ms, totalMeasuredRequests: apiMetrics.length },
      slowEndpoints,
      recentMetrics: metrics.slice(0, 25),
    };
  },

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
    const pool = getActivePgPool();
    if (pool) {
      try {
        const res = await pool.query(
          `SELECT * FROM public.system_errors ORDER BY updated_at DESC LIMIT 500`
        );
        errors = res.rows;
      } catch {}
    }

    let filtered = errors;
    if (filters.status) filtered = filtered.filter((e) => e.status === filters.status);
    if (filters.severity) filtered = filtered.filter((e) => e.severity === filters.severity);
    if (filters.errorType) filtered = filtered.filter((e) => e.error_type === filters.errorType);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      filtered = filtered.filter(
        (e) => e.message.toLowerCase().includes(q) || e.route.toLowerCase().includes(q)
      );
    }

    return {
      errors: filtered,
      unresolvedCount: errors.filter((e) => e.status === 'unresolved').length,
      criticalCount: errors.filter((e) => e.severity === 'critical' && e.status === 'unresolved').length,
      totalCount: errors.length,
    };
  },

  async updateErrorStatus(
    id: string,
    status: 'unresolved' | 'investigating' | 'resolved' | 'ignored',
    resolutionNotes?: string,
    resolvedBy?: string
  ): Promise<SystemError | null> {
    const resolvedAt = status === 'resolved' ? new Date().toISOString() : null;
    const pool = getActivePgPool();
    if (pool) {
      try {
        const res = await pool.query(
          `UPDATE public.system_errors
           SET status = $1, resolution_notes = $2, resolved_by = $3, resolved_at = $4, updated_at = NOW()
           WHERE id = $5
           RETURNING *`,
          [status, resolutionNotes || null, resolvedBy || 'Admin', resolvedAt, id]
        );
        if (res.rows[0]) return res.rows[0];
      } catch {}
    }

    const error = memoryErrors.find((e) => e.id === id);
    if (error) {
      error.status = status;
      error.resolution_notes = resolutionNotes || null;
      error.resolved_by = resolvedBy || 'Admin';
      error.resolved_at = resolvedAt;
      error.updated_at = new Date().toISOString();
    }
    return error || null;
  },

  async getAlerts(): Promise<MonitoringAlert[]> {
    const pool = getActivePgPool();
    if (pool) {
      try {
        const res = await pool.query(
          `SELECT * FROM public.monitoring_alerts ORDER BY created_at DESC LIMIT 100`
        );
        return res.rows;
      } catch {}
    }
    return [...memoryAlerts];
  },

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

    const pool = getActivePgPool();
    if (pool) {
      try {
        await pool.query(
          `INSERT INTO public.monitoring_alerts
           (id, alert_type, severity, title, description, metric_value, threshold_value, status, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [
            alert.id,
            alert.alert_type,
            alert.severity,
            alert.title,
            alert.description,
            alert.metric_value,
            alert.threshold_value,
            alert.status,
            alert.created_at,
          ]
        );
      } catch {}
    } else {
      memoryAlerts.unshift(alert);
      if (memoryAlerts.length > 200) memoryAlerts.pop();
    }

    return alert;
  },

  async updateAlertStatus(
    id: string,
    status: 'active' | 'acknowledged' | 'resolved'
  ): Promise<MonitoringAlert | null> {
    const now = new Date().toISOString();
    const pool = getActivePgPool();
    if (pool) {
      try {
        const res = await pool.query(
          `UPDATE public.monitoring_alerts
           SET status = $1,
               acknowledged_at = CASE WHEN $1 = 'acknowledged' THEN NOW() ELSE acknowledged_at END,
               resolved_at = CASE WHEN $1 = 'resolved' THEN NOW() ELSE resolved_at END
           WHERE id = $2
           RETURNING *`,
          [status, id]
        );
        if (res.rows[0]) return res.rows[0];
      } catch {}
    }

    const alert = memoryAlerts.find((a) => a.id === id);
    if (alert) {
      alert.status = status;
      if (status === 'acknowledged') alert.acknowledged_at = now;
      if (status === 'resolved') alert.resolved_at = now;
    }
    return alert || null;
  },

  async getSettings(): Promise<AnalyticsSettings> {
    const pool = getActivePgPool();
    if (pool) {
      try {
        const res = await pool.query(
          `SELECT * FROM public.analytics_settings WHERE id = 'primary_settings' LIMIT 1`
        );
        if (res.rows[0]) {
          memorySettings = { ...memorySettings, ...res.rows[0] };
        }
      } catch {}
    }
    return memorySettings;
  },

  async updateSettings(updates: Partial<AnalyticsSettings>): Promise<AnalyticsSettings> {
    memorySettings = {
      ...memorySettings,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    const pool = getActivePgPool();
    if (pool) {
      try {
        await pool.query(
          `UPDATE public.analytics_settings
           SET is_enabled = $1,
               anonymize_ip = $2,
               exclude_admin_traffic = $3,
               retention_days = $4,
               excluded_routes = $5,
               excluded_events = $6,
               alert_repeated_api_failures_threshold = $7,
               alert_slow_api_threshold_ms = $8,
               alert_high_error_frequency_threshold = $9,
               alert_failed_publishing_threshold = $10,
               alert_storage_upload_threshold = $11,
               updated_at = NOW()
           WHERE id = 'primary_settings'`,
          [
            memorySettings.is_enabled,
            memorySettings.anonymize_ip,
            memorySettings.exclude_admin_traffic,
            memorySettings.retention_days,
            memorySettings.excluded_routes,
            memorySettings.excluded_events,
            memorySettings.alert_repeated_api_failures_threshold,
            memorySettings.alert_slow_api_threshold_ms,
            memorySettings.alert_high_error_frequency_threshold,
            memorySettings.alert_failed_publishing_threshold,
            memorySettings.alert_storage_upload_threshold,
          ]
        );
      } catch {}
    }

    invalidateAnalyticsCache();
    return memorySettings;
  },

  async exportData(format: 'json' | 'csv' = 'json', timeRange: string = '30d'): Promise<string> {
    const overview = await this.getOverview({ timeRange });

    if (format === 'json') {
      return JSON.stringify(overview, null, 2);
    }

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

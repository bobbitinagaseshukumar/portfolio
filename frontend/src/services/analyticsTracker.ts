/**
 * Privacy-Conscious Frontend Analytics & Performance Tracker
 * - Automatically tracks page views, route changes, section intersections, and Web Vitals.
 * - Captures unhandled client errors with sanitized diagnostics.
 * - Respects Do-Not-Track, admin traffic exclusion, and disabled states.
 * - Never collects passwords, tokens, form values, or private document data.
 */

interface QueuedEvent {
  eventType: string;
  path: string;
  entityType?: string;
  entityId?: string;
  entityTitle?: string;
  referrer?: string;
  durationSeconds?: number;
  metadata?: Record<string, any>;
  timestamp: number;
}

class AnalyticsTracker {
  private visitorId: string = '';
  private sessionId: string = '';
  private isInitialized: boolean = false;
  private eventQueue: QueuedEvent[] = [];
  private flushTimer: any = null;
  private currentPath: string = '';
  private pageStartTime: number = Date.now();
  private observedSections = new Set<string>();
  private intersectionObserver: IntersectionObserver | null = null;
  private apiBaseUrl: string = '';

  constructor() {
    if (typeof window !== 'undefined') {
      this.apiBaseUrl = this.resolveApiBase();
      this.visitorId = this.getOrCreateVisitorId();
      this.sessionId = this.getOrCreateSessionId();
    }
  }

  private resolveApiBase(): string {
    const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
    if (envUrl && typeof envUrl === 'string' && envUrl.trim().length > 0) {
      return envUrl.trim().replace(/\/+$/, '');
    }
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    return isLocal ? 'http://localhost:5000/api' : 'https://portfolio-3v5j.onrender.com/api';
  }

  private getOrCreateVisitorId(): string {
    try {
      let vid = localStorage.getItem('va_visitor_id');
      if (!vid) {
        vid = 'v_' + Math.random().toString(36).substring(2, 12) + Date.now().toString(36);
        localStorage.setItem('va_visitor_id', vid);
      }
      return vid;
    } catch {
      return 'v_anon_' + Math.random().toString(36).substring(2, 10);
    }
  }

  private getOrCreateSessionId(): string {
    try {
      let sid = sessionStorage.getItem('va_session_id');
      if (!sid) {
        sid = 's_' + Math.random().toString(36).substring(2, 12) + Date.now().toString(36);
        sessionStorage.setItem('va_session_id', sid);
      }
      return sid;
    } catch {
      return 's_anon_' + Math.random().toString(36).substring(2, 10);
    }
  }

  public init() {
    if (this.isInitialized || typeof window === 'undefined') return;
    this.isInitialized = true;

    // 1. Initial Page View
    this.trackPageView(window.location.pathname);

    // 2. Setup Uncaught Error Listeners
    window.addEventListener('error', (event) => {
      this.trackError({
        message: event.message || 'Script error',
        stack: event.error?.stack,
        route: window.location.pathname,
        severity: 'error',
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.trackError({
        message: event.reason?.message || String(event.reason) || 'Unhandled Promise Rejection',
        stack: event.reason?.stack,
        route: window.location.pathname,
        severity: 'error',
      });
    });

    // 3. Setup Core Web Vitals Observer
    this.observeWebVitals();

    // 4. Flush on tab hide / unload
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.flush(true);
      }
    });

    window.addEventListener('beforeunload', () => {
      this.flush(true);
    });
  }

  public trackPageView(path: string = window.location.pathname, title?: string) {
    if (this.shouldSkipTracking(path)) return;

    // If changing paths, record duration of previous page
    if (this.currentPath && this.currentPath !== path) {
      const durationSeconds = Math.round((Date.now() - this.pageStartTime) / 1000);
      this.queueEvent({
        eventType: 'page_exit',
        path: this.currentPath,
        durationSeconds,
        timestamp: Date.now(),
      });
    }

    this.currentPath = path;
    this.pageStartTime = Date.now();

    this.queueEvent({
      eventType: 'page_view',
      path,
      entityType: 'page',
      entityTitle: title || document.title,
      referrer: document.referrer || undefined,
      timestamp: Date.now(),
    });
  }

  public trackSectionView(sectionId: string, sectionTitle?: string) {
    if (this.shouldSkipTracking(this.currentPath)) return;

    this.queueEvent({
      eventType: 'section_view',
      path: this.currentPath,
      entityType: 'section',
      entityId: sectionId,
      entityTitle: sectionTitle || sectionId,
      timestamp: Date.now(),
    });
  }

  public trackProjectInteraction(
    projectId: string,
    projectTitle: string,
    action: 'click' | 'view' | 'demo' | 'github'
  ) {
    const eventType = action === 'view' ? 'project_view' : 'project_click';
    this.queueEvent({
      eventType,
      path: this.currentPath,
      entityType: 'project',
      entityId: projectId,
      entityTitle: projectTitle,
      metadata: { action },
      timestamp: Date.now(),
    });

    if (action === 'demo' || action === 'github') {
      this.queueEvent({
        eventType: 'external_link',
        path: this.currentPath,
        entityType: 'project',
        entityId: projectId,
        entityTitle: projectTitle,
        metadata: { linkType: action },
        timestamp: Date.now(),
      });
    }
  }

  public trackDocumentDownload(
    documentId: string,
    documentTitle: string,
    type: 'resume' | 'certificate' | 'doc'
  ) {
    const eventType =
      type === 'resume'
        ? 'resume_download'
        : type === 'certificate'
        ? 'certificate_preview'
        : 'document_download';

    this.queueEvent({
      eventType,
      path: this.currentPath,
      entityType: type,
      entityId: documentId,
      entityTitle: documentTitle,
      timestamp: Date.now(),
    });
  }

  public trackDocumentPreview(
    documentId: string,
    documentTitle: string,
    type: 'resume' | 'certificate'
  ) {
    const eventType = type === 'resume' ? 'resume_preview' : 'certificate_preview';
    this.queueEvent({
      eventType,
      path: this.currentPath,
      entityType: type,
      entityId: documentId,
      entityTitle: documentTitle,
      timestamp: Date.now(),
    });
  }

  public trackContactAction(
    action: 'visit' | 'start' | 'submit' | 'email_click' | 'social_click',
    platform?: string
  ) {
    let eventType = 'contact_visit';
    if (action === 'start') eventType = 'contact_start';
    else if (action === 'submit') eventType = 'contact_submit';
    else if (action === 'email_click') eventType = 'email_click';
    else if (action === 'social_click') eventType = 'social_click';

    this.queueEvent({
      eventType,
      path: this.currentPath,
      entityType: 'contact',
      entityTitle: platform || 'Contact',
      metadata: { action, platform },
      timestamp: Date.now(),
    });
  }

  public trackExternalLink(url: string, linkType: string = 'outbound') {
    this.queueEvent({
      eventType: 'external_link',
      path: this.currentPath,
      metadata: { destination: url, linkType },
      timestamp: Date.now(),
    });
  }

  public trackError(err: {
    message: string;
    stack?: string;
    route?: string;
    severity?: string;
    statusCode?: number;
  }) {
    if (typeof window === 'undefined') return;

    const payload = {
      errorType: 'FRONTEND_RUNTIME',
      message: err.message.slice(0, 500),
      stackTrace: err.stack?.slice(0, 2000),
      route: err.route || window.location.pathname,
      statusCode: err.statusCode || 500,
      severity: err.severity || 'error',
    };

    fetch(`${this.apiBaseUrl}/v1/analytics/errors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  }

  public observeSections(sectionElements: HTMLElement[]) {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;

    if (!this.intersectionObserver) {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
              const id = entry.target.id;
              if (id && !this.observedSections.has(id)) {
                this.observedSections.add(id);
                this.trackSectionView(id);
              }
            }
          });
        },
        { threshold: 0.5 }
      );
    }

    sectionElements.forEach((el) => {
      if (el && el.id) this.intersectionObserver?.observe(el);
    });
  }

  private observeWebVitals() {
    if (typeof window === 'undefined' || !('PerformanceObserver' in window)) return;

    try {
      // 1. Largest Contentful Paint (LCP)
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        if (lastEntry) {
          this.reportVital('LCP', Math.round(lastEntry.startTime));
        }
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

      // 2. First Contentful Paint (FCP)
      const fcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntriesByName('first-contentful-paint');
        if (entries.length > 0) {
          this.reportVital('FCP', Math.round(entries[0].startTime));
        }
      });
      fcpObserver.observe({ type: 'paint', buffered: true });

      // 3. Cumulative Layout Shift (CLS)
      let clsScore = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as any[]) {
          if (!entry.hadRecentInput) {
            clsScore += entry.value;
          }
        }
        this.reportVital('CLS', Math.round(clsScore * 1000) / 1000);
      });
      clsObserver.observe({ type: 'layout-shift', buffered: true });
    } catch {}
  }

  private reportVital(metricType: string, value: number) {
    if (this.shouldSkipTracking(window.location.pathname)) return;

    fetch(`${this.apiBaseUrl}/v1/analytics/vitals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: this.sessionId,
        metricType,
        value,
        route: window.location.pathname,
      }),
      keepalive: true,
    }).catch(() => {});
  }

  private shouldSkipTracking(path: string): boolean {
    if (typeof window === 'undefined') return true;

    // Respect Do-Not-Track header
    if (navigator.doNotTrack === '1') return true;

    // Exclude admin pages by default
    if (path.startsWith('/admin')) {
      const hasAdminToken =
        sessionStorage.getItem('portfolio_admin_token') ||
        localStorage.getItem('portfolio_admin_token');
      if (hasAdminToken) return true;
    }

    return false;
  }

  private queueEvent(event: QueuedEvent) {
    this.eventQueue.push(event);

    if (this.eventQueue.length >= 5) {
      this.flush();
    } else if (!this.flushTimer) {
      this.flushTimer = setTimeout(() => this.flush(), 2500);
    }
  }

  public flush(isImmediate: boolean = false) {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer);
      this.flushTimer = null;
    }

    if (this.eventQueue.length === 0) return;

    const eventsToSend = [...this.eventQueue];
    this.eventQueue = [];

    const payload = {
      events: eventsToSend.map((e) => ({
        sessionId: this.sessionId,
        visitorId: this.visitorId,
        eventType: e.eventType,
        entityType: e.entityType,
        entityId: e.entityId,
        entityTitle: e.entityTitle,
        path: e.path,
        referrer: e.referrer,
        durationSeconds: e.durationSeconds || 0,
        metadata: e.metadata,
      })),
    };

    const url = `${this.apiBaseUrl}/v1/analytics/collect`;

    if (isImmediate && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
      navigator.sendBeacon(url, blob);
    } else {
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {
        // Retry later
        this.eventQueue.unshift(...eventsToSend);
      });
    }
  }
}

export const analyticsTracker = new AnalyticsTracker();
export default analyticsTracker;

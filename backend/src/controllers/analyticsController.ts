import { Request, Response } from 'express';
import { analyticsService } from '../services/analyticsService';
import { sendSuccess, sendError } from '../utils/response';

export const analyticsController = {
  /**
   * POST /api/v1/analytics/collect
   * Public tracking endpoint for visitor events (supports single event or batch).
   */
  collectEvents: async (req: Request, res: Response): Promise<void> => {
    try {
      const userAgent = req.headers['user-agent'] as string;
      const authHeader = req.headers.authorization;
      const isAdmin = !!(authHeader && authHeader.startsWith('Bearer '));

      const rawEvents = Array.isArray(req.body.events)
        ? req.body.events
        : [req.body];

      const recorded = [];

      for (const item of rawEvents) {
        if (!item.eventType || !item.path) continue;

        const event = await analyticsService.recordEvent({
          sessionId: item.sessionId,
          visitorId: item.visitorId,
          eventType: item.eventType,
          entityType: item.entityType,
          entityId: item.entityId,
          entityTitle: item.entityTitle,
          path: item.path,
          referrer: item.referrer || (req.headers.referer as string),
          durationSeconds: item.durationSeconds,
          metadata: item.metadata,
          userAgent,
          isAdmin,
        });

        if (event) recorded.push(event);
      }

      sendSuccess(res, { recordedCount: recorded.length }, 'Analytics event(s) recorded successfully', 201);
    } catch (err: any) {
      sendError(res, err.message, 'ANALYTICS_COLLECT_ERROR', 400);
    }
  },

  /**
   * POST /api/v1/analytics/vitals
   * Public tracking endpoint for Web Vitals (LCP, INP, CLS, FCP, TTFB).
   */
  collectVitals: async (req: Request, res: Response): Promise<void> => {
    try {
      const { metricType, value, route, sessionId, deviceType, metadata } = req.body;

      if (!metricType || value === undefined || !route) {
        sendError(res, 'Missing required vital metric parameters', 'VALIDATION_ERROR', 400);
        return;
      }

      const metric = await analyticsService.recordPerformanceMetric({
        sessionId,
        metricType,
        value: Number(value),
        route,
        deviceType,
        metadata,
      });

      sendSuccess(res, metric, 'Performance metric recorded', 201);
    } catch (err: any) {
      sendError(res, err.message, 'VITALS_ERROR', 400);
    }
  },

  /**
   * POST /api/v1/analytics/errors
   * Public tracking endpoint for frontend client runtime errors and upload failures.
   */
  collectErrors: async (req: Request, res: Response): Promise<void> => {
    try {
      const { errorType, message, stackTrace, route, method, statusCode, severity, metadata } = req.body;

      if (!message || !route) {
        sendError(res, 'Missing required error message or route', 'VALIDATION_ERROR', 400);
        return;
      }

      const recorded = await analyticsService.recordSystemError({
        errorType: errorType || 'FRONTEND_RUNTIME',
        message,
        stackTrace,
        route,
        method: method || 'GET',
        statusCode: statusCode || 500,
        severity,
        metadata,
      });

      sendSuccess(res, recorded, 'Diagnostic error recorded safely', 201);
    } catch (err: any) {
      sendError(res, err.message, 'ERROR_LOG_ERROR', 400);
    }
  },

  /**
   * GET /api/v1/admin/analytics/overview
   * Protected: Returns complete analytics dashboard metrics and time series.
   */
  getOverview: async (req: Request, res: Response): Promise<void> => {
    try {
      const { timeRange, startDate, endDate, device, source } = req.query;

      const data = await analyticsService.getOverview({
        timeRange: timeRange as string,
        startDate: startDate as string,
        endDate: endDate as string,
        device: device as string,
        source: source as string,
      });

      sendSuccess(res, data, 'Analytics overview retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'ANALYTICS_OVERVIEW_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/analytics/events
   * Protected: Returns paginated & filtered analytics events list.
   */
  getEvents: async (req: Request, res: Response): Promise<void> => {
    try {
      const { timeRange, startDate, endDate, device, source, eventType, search, page, limit } = req.query;
      const data = await analyticsService.getEventsPaginated({
        timeRange: timeRange as string,
        startDate: startDate as string,
        endDate: endDate as string,
        device: device as string,
        source: source as string,
        eventType: eventType as string,
        search: search as string,
        page: page ? Number(page) : 1,
        limit: limit ? Number(limit) : 25,
      });
      sendSuccess(res, data, 'Analytics events retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'ANALYTICS_EVENTS_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/analytics/live
   * Protected: Returns 15-minute live visitor & session activity snapshot.
   */
  getLiveActivity: async (_req: Request, res: Response): Promise<void> => {
    try {
      const data = await analyticsService.getLiveActivity();
      sendSuccess(res, data, 'Live analytics activity retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'ANALYTICS_LIVE_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/analytics/projects
   * Protected: Returns project engagement, impressions, and click insights.
   */
  getProjectInsights: async (_req: Request, res: Response): Promise<void> => {
    try {
      const projects = await analyticsService.getProjectAnalytics();
      sendSuccess(res, projects, 'Project analytics retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'PROJECT_ANALYTICS_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/analytics/documents
   * Protected: Returns resume and certificate interaction stats.
   */
  getDocumentInsights: async (_req: Request, res: Response): Promise<void> => {
    try {
      const docs = await analyticsService.getDocumentAnalytics();
      sendSuccess(res, docs, 'Document analytics retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'DOCUMENT_ANALYTICS_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/analytics/performance
   * Protected: Returns Core Web Vitals, API latency, and slow endpoints.
   */
  getPerformanceReport: async (_req: Request, res: Response): Promise<void> => {
    try {
      const report = await analyticsService.getPerformanceReport();
      sendSuccess(res, report, 'Performance report retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'PERFORMANCE_REPORT_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/analytics/errors
   * Protected: Returns paginated and filtered technical error log.
   */
  getErrorsReport: async (req: Request, res: Response): Promise<void> => {
    try {
      const { status, severity, errorType, search } = req.query;

      const report = await analyticsService.getErrorsReport({
        status: status as string,
        severity: severity as string,
        errorType: errorType as string,
        search: search as string,
      });

      sendSuccess(res, report, 'System error report retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'ERRORS_REPORT_ERROR', 500);
    }
  },

  /**
   * PATCH /api/v1/admin/analytics/errors/:id
   * Protected: Updates resolution status and notes of an error.
   */
  updateErrorStatus: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status, resolutionNotes } = req.body;
      const adminEmail = (req as any).user?.email || 'Admin';

      if (!status || !['unresolved', 'investigating', 'resolved', 'ignored'].includes(status)) {
        sendError(res, 'Invalid resolution status provided', 'VALIDATION_ERROR', 400);
        return;
      }

      const updated = await analyticsService.updateErrorStatus(
        id,
        status,
        resolutionNotes,
        adminEmail
      );

      sendSuccess(res, updated, `Error status marked as ${status}`, 200);
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_ERROR_STATUS_ERROR', 400);
    }
  },

  /**
   * GET /api/v1/admin/analytics/alerts
   * Protected: Returns active and past monitoring alerts.
   */
  getAlerts: async (_req: Request, res: Response): Promise<void> => {
    try {
      const alerts = await analyticsService.getAlerts();
      sendSuccess(res, alerts, 'Monitoring alerts retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'ALERTS_ERROR', 500);
    }
  },

  /**
   * PATCH /api/v1/admin/analytics/alerts/:id
   * Protected: Acknowledges or resolves an alert.
   */
  updateAlertStatus: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status || !['active', 'acknowledged', 'resolved'].includes(status)) {
        sendError(res, 'Invalid alert status', 'VALIDATION_ERROR', 400);
        return;
      }

      const updated = await analyticsService.updateAlertStatus(id, status);
      sendSuccess(res, updated, `Alert updated to ${status}`, 200);
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_ALERT_ERROR', 400);
    }
  },

  /**
   * GET /api/v1/admin/analytics/settings
   * Protected: Returns analytics settings & privacy controls.
   */
  getSettings: async (_req: Request, res: Response): Promise<void> => {
    try {
      const settings = await analyticsService.getSettings();
      sendSuccess(res, settings, 'Analytics settings retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'SETTINGS_ERROR', 500);
    }
  },

  /**
   * PUT /api/v1/admin/analytics/settings
   * Protected: Updates analytics settings & privacy controls.
   */
  updateSettings: async (req: Request, res: Response): Promise<void> => {
    try {
      const updated = await analyticsService.updateSettings(req.body);
      sendSuccess(res, updated, 'Analytics settings updated successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_SETTINGS_ERROR', 400);
    }
  },

  /**
   * GET /api/v1/admin/analytics/export
   * Protected: Exports analytics data in CSV or JSON.
   */
  exportData: async (req: Request, res: Response): Promise<void> => {
    try {
      const format = (req.query.format as 'json' | 'csv') || 'json';
      const timeRange = (req.query.timeRange as string) || '30d';

      const output = await analyticsService.exportData(format, timeRange);

      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename=portfolio-analytics-${Date.now()}.csv`
        );
        res.status(200).send(output);
      } else {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename=portfolio-analytics-${Date.now()}.json`
        );
        res.status(200).send(output);
      }
    } catch (err: any) {
      sendError(res, err.message, 'EXPORT_ERROR', 500);
    }
  },
};

import { Request, Response } from 'express';
import { qualityService } from '../services/qualityService';
import { sendSuccess, sendError } from '../utils/response';

export const qualityController = {
  /**
   * POST /api/v1/admin/quality/scan
   * Initiates a full-site inspection run across all routes, sections, and media.
   */
  runScan: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminId = (req as any).user?.id;
      const result = await qualityService.runInspection(adminId);
      sendSuccess(
        res,
        result,
        `Quality inspection completed with overall score ${result.inspection.overall_score}/100`,
        201
      );
    } catch (err: any) {
      sendError(res, err.message, 'QUALITY_SCAN_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/quality/latest
   * Returns the latest inspection run and detected issues.
   */
  getLatest: async (_req: Request, res: Response): Promise<void> => {
    try {
      const result = await qualityService.getLatestInspection();
      sendSuccess(res, result, 'Latest quality inspection retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'QUALITY_LATEST_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/quality/history
   * Returns historical inspection runs for score trend comparison.
   */
  getHistory: async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const history = await qualityService.getInspectionHistory(limit);
      sendSuccess(res, history, 'Quality inspection history retrieved', 200);
    } catch (err: any) {
      sendError(res, err.message, 'QUALITY_HISTORY_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/quality/issues
   * Returns filtered quality issues.
   */
  getIssues: async (req: Request, res: Response): Promise<void> => {
    try {
      const { category, severity, status, page, section, search } = req.query;
      const issues = await qualityService.getIssues({
        category: category as string,
        severity: severity as string,
        status: status as string,
        page: page as string,
        section: section as string,
        search: search as string,
      });
      sendSuccess(res, issues, 'Quality issues retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'QUALITY_ISSUES_ERROR', 500);
    }
  },

  /**
   * PATCH /api/v1/admin/quality/issues/:id
   * Updates resolution status and notes of a quality issue.
   */
  resolveIssue: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status, resolutionNotes } = req.body;
      const adminEmail = (req as any).user?.email || 'Admin';

      if (!status || !['unresolved', 'in_progress', 'resolved', 'ignored'].includes(status)) {
        sendError(res, 'Invalid resolution status provided', 'VALIDATION_ERROR', 400);
        return;
      }

      const updated = await qualityService.resolveIssue(
        id,
        status,
        resolutionNotes,
        adminEmail
      );

      sendSuccess(res, updated, `Issue updated to status: ${status}`, 200);
    } catch (err: any) {
      sendError(res, err.message, 'RESOLVE_ISSUE_ERROR', 400);
    }
  },

  /**
   * POST /api/v1/admin/quality/issues/:id/auto-fix
   * Applies an automated recommended fix with admin confirmation.
   */
  applyAutoFix: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const adminEmail = (req as any).user?.email || 'Admin';

      const result = await qualityService.applyAutoFix(id, adminEmail);
      if (!result.success) {
        sendError(res, result.message, 'AUTO_FIX_REJECTED', 400);
        return;
      }

      sendSuccess(res, result.issue, result.message, 200);
    } catch (err: any) {
      sendError(res, err.message, 'AUTO_FIX_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/quality/settings
   * Returns quality control settings and thresholds.
   */
  getSettings: async (_req: Request, res: Response): Promise<void> => {
    try {
      const settings = await qualityService.getSettings();
      sendSuccess(res, settings, 'Quality settings retrieved', 200);
    } catch (err: any) {
      sendError(res, err.message, 'SETTINGS_ERROR', 500);
    }
  },

  /**
   * PUT /api/v1/admin/quality/settings
   * Updates quality control settings.
   */
  updateSettings: async (req: Request, res: Response): Promise<void> => {
    try {
      const updated = await qualityService.updateSettings(req.body);
      sendSuccess(res, updated, 'Quality settings updated successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'UPDATE_SETTINGS_ERROR', 400);
    }
  },

  /**
   * GET /api/v1/admin/quality/export
   * Exports quality report in CSV or JSON.
   */
  exportReport: async (req: Request, res: Response): Promise<void> => {
    try {
      const format = (req.query.format as 'json' | 'csv') || 'json';
      const output = await qualityService.exportReport(format);

      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename=website-quality-report-${Date.now()}.csv`
        );
        res.status(200).send(output);
      } else {
        res.setHeader('Content-Type', 'application/json');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename=website-quality-report-${Date.now()}.json`
        );
        res.status(200).send(output);
      }
    } catch (err: any) {
      sendError(res, err.message, 'EXPORT_ERROR', 500);
    }
  },
};

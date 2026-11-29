import { Request, Response } from 'express';
import { backupService } from '../services/backupService';
import { sendSuccess, sendError } from '../utils/response';

export const backupController = {
  /**
   * GET /api/v1/admin/backups/stats
   * Returns backup overview stats, recovery points count, and health statuses.
   */
  getStats: async (_req: Request, res: Response): Promise<void> => {
    try {
      const stats = await backupService.getDashboardStats();
      sendSuccess(res, stats, 'Backup overview stats retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'BACKUP_STATS_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/backups
   * Returns list of backups with optional type and status filters.
   */
  getBackups: async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
      const type = (req.query.type as string) || 'all';
      const status = (req.query.status as string) || 'all';

      const backups = await backupService.getBackups({ limit, type, status });
      sendSuccess(res, backups, 'Backups list retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'BACKUPS_LIST_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/backups/:id
   * Returns single backup details.
   */
  getBackupById: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const backup = await backupService.getBackupById(id);
      if (!backup) {
        sendError(res, `Backup with ID ${id} not found`, 'NOT_FOUND', 404);
        return;
      }
      sendSuccess(res, backup, 'Backup retrieved successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'BACKUP_GET_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/admin/backups
   * Creates a new full, selective, or recovery point backup.
   */
  createBackup: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminEmail = (req as any).user?.email || 'admin';
      const { title, backupType, categories, isRecoveryPoint, autoVerify } = req.body;

      const backup = await backupService.createBackup({
        title,
        backupType,
        categories,
        adminEmail,
        isRecoveryPoint,
        autoVerify: autoVerify !== false,
      });

      sendSuccess(res, backup, `Backup "${backup.title}" created successfully`, 201);
    } catch (err: any) {
      sendError(res, err.message, 'BACKUP_CREATE_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/admin/backups/:id/verify
   * Re-runs cryptographic and relational integrity validation for a backup.
   */
  verifyBackup: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const adminEmail = (req as any).user?.email || 'admin';
      const result = await backupService.verifyBackupIntegrity(id, adminEmail);
      sendSuccess(
        res,
        result,
        result.isValid
          ? 'Backup integrity verified successfully with cryptographic checksum match'
          : 'Backup verification reported warnings or discrepancies',
        200
      );
    } catch (err: any) {
      sendError(res, err.message, 'BACKUP_VERIFY_ERROR', 500);
    }
  },

  /**
   * POST /api/v1/admin/backups/:id/prepare-restore
   * Previews restore impact, lists affected tables, and counts potential overwrites.
   */
  prepareRestore: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { targetCategories } = req.body;
      const preview = await backupService.prepareRestore(id, targetCategories);
      sendSuccess(res, preview, 'Restore impact preview generated', 200);
    } catch (err: any) {
      sendError(res, err.message, 'PREPARE_RESTORE_ERROR', 400);
    }
  },

  /**
   * POST /api/v1/admin/backups/:id/restore
   * Executes safe restore with mandatory pre-restore recovery point creation.
   */
  executeRestore: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const adminEmail = (req as any).user?.email || 'admin';
      const { targetCategories, preRestoreSnapshot } = req.body;

      const result = await backupService.executeRestore(id, {
        targetCategories,
        preRestoreSnapshot: preRestoreSnapshot !== false,
        adminEmail,
      });

      sendSuccess(
        res,
        result,
        `Restoration completed successfully. Restored ${result.validation_report?.total_records_restored || 0} records across ${result.validation_report?.restored_tables || 0} tables.`,
        200
      );
    } catch (err: any) {
      sendError(res, err.message, 'RESTORE_EXECUTION_ERROR', 500);
    }
  },

  /**
   * DELETE /api/v1/admin/backups/:id
   * Removes backup with recovery point safeguards.
   */
  deleteBackup: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const adminEmail = (req as any).user?.email || 'admin';
      const force = req.query.force === 'true' || req.body?.force === true;

      const result = await backupService.deleteBackup(id, adminEmail, force);
      sendSuccess(res, result, result.message, 200);
    } catch (err: any) {
      sendError(res, err.message, 'BACKUP_DELETE_ERROR', 400);
    }
  },

  /**
   * GET /api/v1/admin/backups/schedule
   * Returns schedule policy.
   */
  getSchedule: async (_req: Request, res: Response): Promise<void> => {
    try {
      const schedule = await backupService.getSchedule();
      sendSuccess(res, schedule, 'Backup schedule retrieved', 200);
    } catch (err: any) {
      sendError(res, err.message, 'SCHEDULE_GET_ERROR', 500);
    }
  },

  /**
   * PUT / PATCH /api/v1/admin/backups/schedule
   * Updates schedule settings.
   */
  updateSchedule: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminEmail = (req as any).user?.email || 'admin';
      const updated = await backupService.updateSchedule(req.body, adminEmail);
      sendSuccess(res, updated, 'Backup schedule policy updated successfully', 200);
    } catch (err: any) {
      sendError(res, err.message, 'SCHEDULE_UPDATE_ERROR', 400);
    }
  },

  /**
   * POST /api/v1/admin/backups/schedule/trigger
   * Manually executes the scheduled backup workflow.
   */
  triggerScheduledBackup: async (req: Request, res: Response): Promise<void> => {
    try {
      const adminEmail = (req as any).user?.email || 'admin';
      const backup = await backupService.triggerScheduledBackup(adminEmail);
      sendSuccess(res, backup, `Scheduled backup triggered and completed (ID: ${backup.id})`, 201);
    } catch (err: any) {
      sendError(res, err.message, 'SCHEDULE_TRIGGER_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/backups/export
   * Exports data in JSON, CSV, or ZIP formats.
   */
  exportData: async (req: Request, res: Response): Promise<void> => {
    try {
      const format = (req.query.format as 'json' | 'csv' | 'zip') || 'json';
      const category = (req.query.category as string) || 'all';

      const file = await backupService.exportData({ format, category });

      res.setHeader('Content-Type', file.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${file.filename}"`);

      if (Buffer.isBuffer(file.data)) {
        res.setHeader('Content-Length', file.data.length);
        res.end(file.data);
      } else {
        res.send(file.data);
      }
    } catch (err: any) {
      sendError(res, err.message, 'EXPORT_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/backups/migration-package
   * Generates and downloads full migration bundle ZIP.
   */
  downloadMigrationPackage: async (_req: Request, res: Response): Promise<void> => {
    try {
      const packageResult = await backupService.generateMigrationPackage();

      res.setHeader('Content-Type', packageResult.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename="${packageResult.filename}"`);
      res.setHeader('Content-Length', packageResult.buffer.length);
      res.end(packageResult.buffer);
    } catch (err: any) {
      sendError(res, err.message, 'MIGRATION_PACKAGE_ERROR', 500);
    }
  },

  /**
   * GET /api/v1/admin/backups/audit-logs
   * Returns audit logs for recovery operations.
   */
  getAuditLogs: async (req: Request, res: Response): Promise<void> => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 30;
      const logs = await backupService.getAuditLogs(limit);
      sendSuccess(res, logs, 'Backup audit logs retrieved', 200);
    } catch (err: any) {
      sendError(res, err.message, 'AUDIT_LOGS_ERROR', 500);
    }
  },
};

export default backupController;

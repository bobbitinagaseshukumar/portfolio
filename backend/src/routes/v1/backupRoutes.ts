import { Router } from 'express';
import { backupController } from '../../controllers/backupController';
import { requireAuth } from '../../middleware/auth';

const router = Router();

// Protected Admin Backup, Restore, Export & Disaster Recovery Endpoints
router.get(['/admin/backups/stats', '/backups/stats'], requireAuth, backupController.getStats);
router.get(['/admin/backups/schedule', '/backups/schedule'], requireAuth, backupController.getSchedule);
router.put(['/admin/backups/schedule', '/backups/schedule'], requireAuth, backupController.updateSchedule);
router.patch(['/admin/backups/schedule', '/backups/schedule'], requireAuth, backupController.updateSchedule);
router.post(['/admin/backups/schedule/trigger', '/backups/schedule/trigger'], requireAuth, backupController.triggerScheduledBackup);
router.get(['/admin/backups/export', '/backups/export'], requireAuth, backupController.exportData);
router.get(['/admin/backups/migration-package', '/backups/migration-package'], requireAuth, backupController.downloadMigrationPackage);
router.get(['/admin/backups/audit-logs', '/backups/audit-logs'], requireAuth, backupController.getAuditLogs);

router.get(['/admin/backups', '/backups'], requireAuth, backupController.getBackups);
router.post(['/admin/backups', '/backups'], requireAuth, backupController.createBackup);
router.get(['/admin/backups/:id', '/backups/:id'], requireAuth, backupController.getBackupById);
router.post(['/admin/backups/:id/verify', '/backups/:id/verify'], requireAuth, backupController.verifyBackup);
router.post(['/admin/backups/:id/prepare-restore', '/backups/:id/prepare-restore'], requireAuth, backupController.prepareRestore);
router.post(['/admin/backups/:id/restore', '/backups/:id/restore'], requireAuth, backupController.executeRestore);
router.delete(['/admin/backups/:id', '/backups/:id'], requireAuth, backupController.deleteBackup);

export default router;

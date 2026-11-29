import { apiClient, type ApiResponse } from '../api/client';

export interface BackupRecord {
  id: string;
  title: string;
  backup_type: 'full' | 'selective' | 'scheduled' | 'recovery_point';
  status: 'in_progress' | 'completed' | 'failed' | 'verified';
  categories: string[];
  is_recovery_point: boolean;
  storage_path?: string | null;
  file_size_bytes: number;
  checksum_sha256?: string | null;
  record_counts: Record<string, number>;
  file_references: string[];
  integrity_status: 'unverified' | 'verified' | 'corrupt' | 'warning';
  integrity_details: Record<string, any>;
  verified_at?: string | null;
  payload?: any;
  created_by?: string | null;
  error_message?: string | null;
  expires_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface RestoreOperationRecord {
  id: string;
  backup_id: string;
  operation_type: 'full_restore' | 'selective_restore' | 'settings_restore' | 'rollback';
  pre_restore_recovery_point_id?: string | null;
  target_categories: string[];
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'rolled_back';
  affected_counts: Record<string, number>;
  validation_report: Record<string, any>;
  error_message?: string | null;
  initiated_by?: string | null;
  started_at: string;
  completed_at?: string | null;
  created_at: string;
}

export interface BackupScheduleRecord {
  id: string;
  is_enabled: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  backup_type: 'full' | 'selective';
  categories: string[];
  retention_days: number;
  max_backup_count: number;
  auto_verify: boolean;
  last_run_at?: string | null;
  last_run_status: 'success' | 'failed' | 'running' | 'none';
  last_run_message?: string | null;
  next_run_at: string;
  updated_at: string;
}

export interface BackupAuditLogRecord {
  id: string;
  action: string;
  backup_id?: string | null;
  performed_by: string;
  details: Record<string, any>;
  ip_address?: string | null;
  created_at: string;
}

export interface BackupStatsRecord {
  total_backups: number;
  latest_successful_backup: {
    id: string;
    title: string;
    created_at: string;
    file_size_bytes: number;
    integrity_status: string;
  } | null;
  failed_backup_count: number;
  total_storage_bytes: number;
  database_status: string;
  media_backup_status: string;
  available_recovery_points_count: number;
  last_restore_operation: {
    id: string;
    status: string;
    completed_at?: string | null;
    operation_type: string;
  } | null;
  scheduled_status: {
    is_enabled: boolean;
    frequency: string;
    next_run_at: string;
    last_run_status: string;
  };
}

export interface RestorePreviewRecord {
  backup: BackupRecord;
  targetCategories: string[];
  affectedTables: string[];
  recordsToRestore: Record<string, number>;
  currentRecordCounts: Record<string, number>;
  potentialOverwritesCount: number;
  warnings: string[];
  canProceed: boolean;
}

export const backupService = {
  async getStats(): Promise<BackupStatsRecord> {
    const res = await apiClient.get<ApiResponse<BackupStatsRecord>>('/v1/admin/backups/stats');
    if (!res.data) throw new Error(res.error || 'Failed to retrieve backup statistics');
    return res.data;
  },

  async getBackups(options?: { limit?: number; type?: string; status?: string }): Promise<BackupRecord[]> {
    const params = new URLSearchParams();
    if (options?.limit) params.append('limit', String(options.limit));
    if (options?.type && options.type !== 'all') params.append('type', options.type);
    if (options?.status && options.status !== 'all') params.append('status', options.status);

    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await apiClient.get<ApiResponse<BackupRecord[]>>(`/v1/admin/backups${qs}`);
    return res.data || [];
  },

  async getBackupById(id: string): Promise<BackupRecord> {
    const res = await apiClient.get<ApiResponse<BackupRecord>>(`/v1/admin/backups/${id}`);
    if (!res.data) throw new Error(res.error || `Backup with ID ${id} not found`);
    return res.data;
  },

  async createBackup(payload: {
    title?: string;
    backupType?: 'full' | 'selective' | 'scheduled' | 'recovery_point';
    categories?: string[];
    isRecoveryPoint?: boolean;
    autoVerify?: boolean;
  }): Promise<BackupRecord> {
    const res = await apiClient.post<ApiResponse<BackupRecord>>('/v1/admin/backups', payload);
    if (!res.data) throw new Error(res.error || 'Failed to generate backup');
    return res.data;
  },

  async verifyBackup(id: string): Promise<{
    isValid: boolean;
    integrity_status: string;
    details: Record<string, any>;
  }> {
    const res = await apiClient.post<
      ApiResponse<{
        isValid: boolean;
        integrity_status: string;
        details: Record<string, any>;
      }>
    >(`/v1/admin/backups/${id}/verify`);
    if (!res.data) throw new Error(res.error || 'Failed to verify backup integrity');
    return res.data;
  },

  async prepareRestore(id: string, targetCategories?: string[]): Promise<RestorePreviewRecord> {
    const res = await apiClient.post<ApiResponse<RestorePreviewRecord>>(
      `/v1/admin/backups/${id}/prepare-restore`,
      { targetCategories }
    );
    if (!res.data) throw new Error(res.error || 'Failed to evaluate restore impact');
    return res.data;
  },

  async executeRestore(
    id: string,
    payload: { targetCategories?: string[]; preRestoreSnapshot?: boolean }
  ): Promise<RestoreOperationRecord> {
    const res = await apiClient.post<ApiResponse<RestoreOperationRecord>>(
      `/v1/admin/backups/${id}/restore`,
      payload
    );
    if (!res.data) throw new Error(res.error || 'Restoration operation failed');
    return res.data;
  },

  async deleteBackup(id: string, force?: boolean): Promise<{ success: boolean; message: string }> {
    const qs = force ? '?force=true' : '';
    const res = await apiClient.delete<ApiResponse<{ success: boolean; message: string }>>(
      `/v1/admin/backups/${id}${qs}`
    );
    if (!res.data) throw new Error(res.error || 'Failed to delete backup');
    return res.data;
  },

  async getSchedule(): Promise<BackupScheduleRecord> {
    const res = await apiClient.get<ApiResponse<BackupScheduleRecord>>('/v1/admin/backups/schedule');
    if (!res.data) throw new Error(res.error || 'Failed to retrieve backup schedule');
    return res.data;
  },

  async updateSchedule(updates: Partial<BackupScheduleRecord>): Promise<BackupScheduleRecord> {
    const res = await apiClient.put<ApiResponse<BackupScheduleRecord>>(
      '/v1/admin/backups/schedule',
      updates
    );
    if (!res.data) throw new Error(res.error || 'Failed to update backup schedule');
    return res.data;
  },

  async triggerScheduledBackup(): Promise<BackupRecord> {
    const res = await apiClient.post<ApiResponse<BackupRecord>>(
      '/v1/admin/backups/schedule/trigger'
    );
    if (!res.data) throw new Error(res.error || 'Failed to execute scheduled backup');
    return res.data;
  },

  async getAuditLogs(limit: number = 30): Promise<BackupAuditLogRecord[]> {
    const res = await apiClient.get<ApiResponse<BackupAuditLogRecord[]>>(
      `/v1/admin/backups/audit-logs?limit=${limit}`
    );
    return res.data || [];
  },

  getExportDownloadUrl(format: 'json' | 'csv' | 'zip', category?: string): string {
    const baseURL = (apiClient as any).baseURL || '/api';
    const cat = category && category !== 'all' ? `&category=${encodeURIComponent(category)}` : '';
    return `${baseURL}/v1/admin/backups/export?format=${format}${cat}`;
  },

  getMigrationPackageUrl(): string {
    const baseURL = (apiClient as any).baseURL || '/api';
    return `${baseURL}/v1/admin/backups/migration-package`;
  },
};

export default backupService;

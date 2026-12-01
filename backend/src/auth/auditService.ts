import { getSupabaseAdminClient } from '../database/client';
import { env } from '../config/env';

export interface AuditLogEntry {
  adminId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
}

// In-memory fallback audit buffer for development or when cloud table is not linked
const localAuditLogs: (AuditLogEntry & { timestamp: string })[] = [];

export const auditService = {
  /**
   * Records an immutable security audit event.
   */
  async log(entry: AuditLogEntry): Promise<void> {
    const timestamp = new Date().toISOString();

    // Mask sensitive parameters before recording
    const sanitizedDetails = { ...entry.details };
    delete sanitizedDetails.password;
    delete sanitizedDetails.otp;
    delete sanitizedDetails.sessionToken;

    if (env.NODE_ENV !== 'test') {
      console.log(
        `[Audit] ${entry.action} by ${entry.adminId || 'ANONYMOUS'} (${entry.ipAddress || 'unknown'})`
      );
    }

    localAuditLogs.push({
      ...entry,
      details: sanitizedDetails,
      timestamp,
    });

    const client = getSupabaseAdminClient();
    if (!client) return;

    // Non-blocking remote audit log sync so auth endpoints return immediately
    void Promise.resolve(
      client.from('admin_audit_logs').insert([
        {
          admin_id: entry.adminId || null,
          action: entry.action,
          resource_type: entry.resourceType,
          resource_id: entry.resourceId || null,
          details: sanitizedDetails,
          ip_address: entry.ipAddress || null,
        },
      ])
    )
      .then(({ error }) => {
        if (error && env.NODE_ENV !== 'production' && env.NODE_ENV !== 'test') {
          console.warn('[Audit Warning] Could not record to database table:', error.message);
        }
      })
      .catch(() => {});
  },

  getLocalLogs() {
    return [...localAuditLogs];
  },
};

export default auditService;

export interface DraftItem {
  id: string;
  entity_type: string;
  entity_id: string;
  title: string;
  draft_data: any;
  published_snapshot?: any;
  status: 'draft' | 'in_review' | 'approved' | 'published' | 'scheduled' | 'archived';
  validation_status: 'valid' | 'has_warnings' | 'has_errors';
  validation_errors: Array<{
    field: string;
    message: string;
    severity: 'error' | 'warning';
  }>;
  is_autosaved: boolean;
  change_summary?: string;
  last_saved_at: string;
  created_at: string;
  updated_at: string;
}

export interface ScheduledItem {
  id: string;
  entity_type: string;
  entity_id?: string;
  title: string;
  payload: any;
  scheduled_at: string;
  status: 'scheduled' | 'published' | 'cancelled' | 'failed';
  error_message?: string;
  created_at: string;
  published_at?: string;
}

export interface ContentRevision {
  id: string;
  entity_type: string;
  entity_id: string;
  version_number: number;
  previous_state: any;
  new_state: any;
  revision_summary?: string;
  changed_by?: string;
  created_at: string;
}

export interface ValidationIssue {
  section: string;
  field: string;
  message: string;
  severity: 'error' | 'warning';
  editorRoute: string;
}

export interface PublishingDashboardOverview {
  draftCount: number;
  publishedCount: number;
  scheduledCount: number;
  unpublishedChangesCount: number;
  failedOperationsCount: number;
  pendingReviewsCount: number;
  lastPublishedAt: string;
  isMaintenanceMode: boolean;
  recentRevisions: ContentRevision[];
  recentPublications: Array<{
    id: string;
    title: string;
    published_at: string;
    status: string;
    item_count: number;
  }>;
  modulesNavigation: Array<{
    name: string;
    path: string;
    section: string;
  }>;
}

export interface MaintenanceConfig {
  is_maintenance_mode: boolean;
  maintenance_message: string;
  maintenance_allowed_ips: string[];
  maintenance_bypass_routes: string[];
  updated_at: string;
}

import { apiClient } from './apiClient';

const getApiBase = () => `${apiClient.getBaseURL()}/v1`;

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const publishingService = {
  async getDashboardStatus(): Promise<PublishingDashboardOverview> {
    const res = await fetch(`${getApiBase()}/admin/publishing/status`, {
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch publishing dashboard status');
    return json.data;
  },

  async getAllDrafts(): Promise<DraftItem[]> {
    const res = await fetch(`${getApiBase()}/admin/publishing/drafts`, {
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch drafts');
    return json.data;
  },

  async saveDraft(payload: {
    entityType: string;
    entityId: string;
    title?: string;
    draftData: any;
    publishedSnapshot?: any;
    isAutosaved?: boolean;
    changeSummary?: string;
  }): Promise<DraftItem> {
    const res = await fetch(`${getApiBase()}/admin/publishing/drafts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to stage draft');
    return json.data;
  },

  async getDraftByEntity(entityType: string, entityId: string): Promise<{ draft: DraftItem; diff: any }> {
    const res = await fetch(`${getApiBase()}/admin/publishing/drafts/${entityType}/${entityId}`, {
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch draft detail');
    return json.data;
  },

  async discardDraft(entityType: string, entityId: string): Promise<{ discarded: boolean }> {
    const res = await fetch(`${getApiBase()}/admin/publishing/drafts/${entityType}/${entityId}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to discard draft');
    return json.data;
  },

  async validateContent(payload?: { entityType?: string; data?: any }): Promise<{
    isValid: boolean;
    errorCount: number;
    warningCount: number;
    issues: ValidationIssue[];
  }> {
    const res = await fetch(`${getApiBase()}/admin/publishing/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload || {}),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Validation execution failed');
    return json.data;
  },

  async compareVersions(previousData: any, newData: any): Promise<{
    additions: string[];
    removals: string[];
    modifications: Array<{ field: string; oldValue: any; newValue: any }>;
    hasChanges: boolean;
    summary: string;
  }> {
    const res = await fetch(`${getApiBase()}/admin/publishing/compare`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ previousData, newData }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to compare versions');
    return json.data;
  },

  async executePublish(payload: {
    entityType?: string;
    entityId?: string;
    publishAll?: boolean;
    changeSummary?: string;
    dataToPublish?: any;
    previousSnapshot?: any;
  }): Promise<{ publishedAt: string; revision: ContentRevision; publishingEvent: any }> {
    const res = await fetch(`${getApiBase()}/admin/publishing/publish`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      const err = new Error(json.message || 'Publishing operation failed');
      (err as any).code = json.code;
      (err as any).details = json.error?.details || json.details;
      throw err;
    }
    return json.data;
  },

  async schedulePublication(payload: {
    entityType: string;
    entityId?: string;
    title: string;
    payload: any;
    scheduledAt: string;
  }): Promise<ScheduledItem> {
    const res = await fetch(`${getApiBase()}/admin/publishing/schedule`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to schedule publication');
    return json.data;
  },

  async getScheduledPublications(): Promise<ScheduledItem[]> {
    const res = await fetch(`${getApiBase()}/admin/publishing/schedules`, {
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch scheduled publications');
    return json.data;
  },

  async cancelScheduledPublication(id: string): Promise<ScheduledItem> {
    const res = await fetch(`${getApiBase()}/admin/publishing/schedules/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to cancel schedule');
    return json.data;
  },

  async publishScheduledNow(id: string): Promise<ScheduledItem> {
    const res = await fetch(`${getApiBase()}/admin/publishing/schedules/${id}/publish-now`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to release scheduled publication');
    return json.data;
  },

  async getPublishingHistory(): Promise<ContentRevision[]> {
    const res = await fetch(`${getApiBase()}/admin/publishing/history`, {
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch history');
    return json.data;
  },

  async executeRollback(revisionId: string): Promise<{
    restoredRevisionId: string;
    newRevision: ContentRevision;
    restoredData: any;
  }> {
    const res = await fetch(`${getApiBase()}/admin/publishing/rollback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ revisionId }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Rollback execution failed');
    return json.data;
  },

  async getMaintenanceConfig(): Promise<MaintenanceConfig> {
    const res = await fetch(`${getApiBase()}/admin/publishing/maintenance`, {
      headers: { ...getAuthHeader() },
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to fetch maintenance settings');
    return json.data;
  },

  async updateMaintenanceConfig(config: Partial<MaintenanceConfig>): Promise<MaintenanceConfig> {
    const res = await fetch(`${getApiBase()}/admin/publishing/maintenance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(config),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Failed to update maintenance settings');
    return json.data;
  },
};

export default publishingService;

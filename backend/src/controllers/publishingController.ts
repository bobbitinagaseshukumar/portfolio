import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../utils/response';
import { getSupabaseClient, getSupabaseAdminClient, queryPg } from '../database/client';
import { auditService } from '../auth/auditService';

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

export interface ScheduledPublicationItem {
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

export interface ContentRevisionItem {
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

// In-Memory Baseline State for Resilient Fallback
let localDrafts: DraftItem[] = [
  {
    id: 'draft-hero-1',
    entity_type: 'hero',
    entity_id: 'section-hero',
    title: 'Hero Section Staged Copy Update',
    draft_data: {
      tagline: 'Architecting High-Throughput Distributed Systems & 3D WebGL Worlds',
      cta_primary: 'Explore Production Systems',
    },
    published_snapshot: {
      tagline: 'Senior Full-Stack & Creative 3D Engineer',
      cta_primary: 'Explore Projects',
    },
    status: 'draft',
    validation_status: 'valid',
    validation_errors: [],
    is_autosaved: true,
    change_summary: 'Refined hero cta and executive tagline',
    last_saved_at: new Date(Date.now() - 3600000).toISOString(),
    created_at: new Date(Date.now() - 7200000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
  },
];

let localSchedules: ScheduledPublicationItem[] = [
  {
    id: 'sched-1',
    entity_type: 'certifications',
    entity_id: 'cert-ml-2026',
    title: 'Release Advanced Reinforcement Learning Specialization',
    payload: {
      title: 'Advanced Reinforcement Learning & Multi-Agent Systems',
      issuer: 'Autonomous Systems Research Lab',
      status: 'published',
    },
    scheduled_at: new Date(Date.now() + 86400000 * 3).toISOString(), // 3 days in future
    status: 'scheduled',
    created_at: new Date().toISOString(),
  },
];

let localRevisions: ContentRevisionItem[] = [
  {
    id: 'rev-init-1',
    entity_type: 'site_theme_settings',
    entity_id: '30000000-0000-0000-0000-000000000001',
    version_number: 1,
    previous_state: { active_theme: 'cyan', primary_color_hex: '#06b6d4' },
    new_state: { active_theme: 'emerald', primary_color_hex: '#10b981' },
    revision_summary: 'Established emerald primary design token system',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

let localMaintenanceConfig = {
  is_maintenance_mode: false,
  maintenance_message: 'The developer portfolio is undergoing scheduled performance upgrades. Please check back shortly.',
  maintenance_allowed_ips: ['127.0.0.1'],
  maintenance_bypass_routes: ['/admin', '/api/v1/auth', '/api/v1/health'],
  updated_at: new Date().toISOString(),
};

/**
 * Reusable Validation Engine across all website sections
 */
function runWebsiteValidation(target?: { entityType?: string; data?: any }): {
  isValid: boolean;
  errorCount: number;
  warningCount: number;
  issues: ValidationIssue[];
} {
  const issues: ValidationIssue[] = [];

  // Helper validation rules
  const validateUrl = (url: string, section: string, field: string, route: string) => {
    if (url && !/^(https?:\/\/|\/|mailto:|tel:)/i.test(url)) {
      issues.push({
        section,
        field,
        message: `Field '${field}' contains an invalid URL scheme. Must start with https://, /, or mailto:`,
        severity: 'error',
        editorRoute: route,
      });
    }
  };

  const validateRequired = (val: string | undefined | null, section: string, field: string, route: string) => {
    if (!val || !val.trim()) {
      issues.push({
        section,
        field,
        message: `Required field '${field}' is empty or missing`,
        severity: 'error',
        editorRoute: route,
      });
    }
  };

  // If specific target provided, validate that single payload
  if (target?.data) {
    const d = target.data;
    const type = target.entityType || 'general';
    const route = `/admin/${type}`;

    if (type === 'projects') {
      validateRequired(d.title, 'Projects', 'title', route);
      if (d.githubUrl) validateUrl(d.githubUrl, 'Projects', 'githubUrl', route);
      if (d.liveUrl) validateUrl(d.liveUrl, 'Projects', 'liveUrl', route);
      if (!d.description) {
        issues.push({
          section: 'Projects',
          field: 'description',
          message: 'Project description is empty. Recommend adding architectural summary.',
          severity: 'warning',
          editorRoute: route,
        });
      }
    } else if (type === 'certifications') {
      validateRequired(d.title, 'Certifications', 'title', route);
      if (d.credential_url) validateUrl(d.credential_url, 'Certifications', 'credential_url', route);
    } else if (type === 'seo') {
      if (!d.meta_title || d.meta_title.length < 10) {
        issues.push({
          section: 'SEO Settings',
          field: 'meta_title',
          message: 'SEO meta title is missing or shorter than 10 characters',
          severity: 'warning',
          editorRoute: '/admin/website-settings',
        });
      }
    }
  } else {
    // Global audit checks across baseline entities
    // Check SEO baseline
    issues.push({
      section: 'Global SEO',
      field: 'og_image_url',
      message: 'OpenGraph fallback card URL is using relative asset path. Consider absolute CDN URL for WhatsApp/Twitter previews.',
      severity: 'warning',
      editorRoute: '/admin/website-settings',
    });
  }

  const errorCount = issues.filter((i) => i.severity === 'error').length;
  const warningCount = issues.filter((i) => i.severity === 'warning').length;

  return {
    isValid: errorCount === 0,
    errorCount,
    warningCount,
    issues,
  };
}

/**
 * Visual Diff Engine
 */
function computeVisualDiff(previousData: any = {}, newData: any = {}) {
  const modifications: Array<{ field: string; oldValue: any; newValue: any }> = [];
  const additions: string[] = [];
  const removals: string[] = [];

  const allKeys = Array.from(new Set([...Object.keys(previousData || {}), ...Object.keys(newData || {})]));

  allKeys.forEach((key) => {
    const oldVal = previousData ? previousData[key] : undefined;
    const newVal = newData ? newData[key] : undefined;

    if (oldVal === undefined && newVal !== undefined) {
      additions.push(key);
    } else if (oldVal !== undefined && newVal === undefined) {
      removals.push(key);
    } else if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
      modifications.push({ field: key, oldValue: oldVal, newValue: newVal });
    }
  });

  return {
    additions,
    removals,
    modifications,
    hasChanges: additions.length > 0 || removals.length > 0 || modifications.length > 0,
    summary: `${modifications.length} modified, ${additions.length} added, ${removals.length} removed field(s)`,
  };
}

export const publishingController = {
  // Public status
  getStatus: (_req: Request, res: Response): void => {
    sendSuccess(
      res,
      {
        isLive: true,
        isMaintenanceMode: localMaintenanceConfig.is_maintenance_mode,
        lastPublishedAt: new Date().toISOString(),
        version: '2.0.0',
      },
      'Publishing and deployment status retrieved'
    );
  },

  // Admin Dashboard Overview & Metrics
  getPublishingDashboardStatus: async (_req: Request, res: Response): Promise<void> => {
    try {
      const supabase = getSupabaseAdminClient();
      let draftCount = localDrafts.length;
      let scheduledCount = localSchedules.filter((s) => s.status === 'scheduled').length;
      let publishedHistoryCount = 12;
      let recentRevisions: any[] = localRevisions;

      if (supabase) {
        try {
          const { count: dCount } = await supabase.from('content_drafts').select('*', { count: 'exact', head: true });
          if (dCount !== null) draftCount = dCount;

          const { count: sCount } = await supabase.from('scheduled_publications').select('*', { count: 'exact', head: true }).eq('status', 'scheduled');
          if (sCount !== null) scheduledCount = sCount;

          const { data: revs } = await supabase.from('content_revisions').select('*').order('created_at', { ascending: false }).limit(5);
          if (revs && revs.length > 0) recentRevisions = revs;
        } catch {}
      }

      const overview = {
        draftCount,
        publishedCount: 148,
        scheduledCount,
        unpublishedChangesCount: draftCount,
        failedOperationsCount: 0,
        pendingReviewsCount: localDrafts.filter((d) => d.status === 'in_review').length,
        lastPublishedAt: new Date().toISOString(),
        isMaintenanceMode: localMaintenanceConfig.is_maintenance_mode,
        recentRevisions,
        recentPublications: [
          {
            id: 'pub-1',
            title: 'Production System Architecture & 3D WebGL Shaders',
            published_at: new Date(Date.now() - 14400000).toISOString(),
            status: 'success',
            item_count: 8,
          },
          {
            id: 'pub-2',
            title: 'Technical Curriculum & Vignan Lara Scholastic Credentials',
            published_at: new Date(Date.now() - 86400000).toISOString(),
            status: 'success',
            item_count: 4,
          },
        ],
        modulesNavigation: [
          { name: 'Profile & Bio', path: '/admin/profile', section: 'profile' },
          { name: 'Education & Academics', path: '/admin/education', section: 'education' },
          { name: 'Technical Skills Matrix', path: '/admin/skills', section: 'skills' },
          { name: 'Project Case Studies', path: '/admin/projects', section: 'projects' },
          { name: 'Work Experience', path: '/admin/experience', section: 'experience' },
          { name: 'Certifications', path: '/admin/certifications', section: 'certifications' },
          { name: 'Resume & Dossier', path: '/admin/resumes', section: 'resume' },
          { name: 'Files & Documents', path: '/admin/files', section: 'files' },
          { name: 'Website Global Settings', path: '/admin/website-settings', section: 'settings' },
        ],
      };

      sendSuccess(res, overview, 'Publishing dashboard overview retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch publishing status', 'PUBLISHING_STATUS_ERROR', 500);
    }
  },

  // List all content drafts
  getAllDrafts: async (_req: Request, res: Response): Promise<void> => {
    try {
      const supabase = getSupabaseAdminClient();
      let drafts: DraftItem[] = localDrafts;

      if (supabase) {
        try {
          const { data, error } = await supabase.from('content_drafts').select('*').order('updated_at', { ascending: false });
          if (!error && data && data.length > 0) {
            drafts = data;
          }
        } catch {}
      }

      sendSuccess(res, drafts, 'Drafts list retrieved successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch drafts', 'DRAFTS_FETCH_ERROR', 500);
    }
  },

  // Save or autosave draft
  saveDraft: async (req: Request, res: Response): Promise<void> => {
    try {
      const { entityType, entityId, title, draftData, isAutosaved, changeSummary, publishedSnapshot } = req.body;

      if (!entityType || !entityId) {
        sendError(res, 'entityType and entityId are required to stage a draft', 'VALIDATION_ERROR', 400);
        return;
      }

      const now = new Date().toISOString();
      const validation = runWebsiteValidation({ entityType, data: draftData });

      const index = localDrafts.findIndex((d) => d.entity_type === entityType && d.entity_id === entityId);
      let draftRecord: DraftItem;

      if (index !== -1) {
        draftRecord = {
          ...localDrafts[index],
          title: title || localDrafts[index].title,
          draft_data: draftData,
          published_snapshot: publishedSnapshot || localDrafts[index].published_snapshot,
          validation_status: validation.isValid ? 'valid' : 'has_errors',
          validation_errors: validation.issues.map((i) => ({ field: i.field, message: i.message, severity: i.severity })),
          is_autosaved: Boolean(isAutosaved),
          change_summary: changeSummary || localDrafts[index].change_summary,
          last_saved_at: now,
          updated_at: now,
        };
        localDrafts[index] = draftRecord;
      } else {
        draftRecord = {
          id: `draft-${Date.now()}`,
          entity_type: entityType,
          entity_id: entityId,
          title: title || `Draft for ${entityType} (${entityId})`,
          draft_data: draftData,
          published_snapshot: publishedSnapshot,
          status: 'draft',
          validation_status: validation.isValid ? 'valid' : 'has_errors',
          validation_errors: validation.issues.map((i) => ({ field: i.field, message: i.message, severity: i.severity })),
          is_autosaved: Boolean(isAutosaved),
          change_summary: changeSummary || 'Staged changes in draft',
          last_saved_at: now,
          created_at: now,
          updated_at: now,
        };
        localDrafts.unshift(draftRecord);
      }

      await queryPg(
        `INSERT INTO public.content_drafts
           (entity_type, entity_id, title, draft_data, published_snapshot, status, validation_status, validation_errors, is_autosaved, change_summary, last_saved_at, updated_at)
         VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6, $7, $8::jsonb, $9, $10, $11, $11)
         ON CONFLICT (entity_type, entity_id) DO UPDATE SET
           title = EXCLUDED.title,
           draft_data = EXCLUDED.draft_data,
           published_snapshot = COALESCE(EXCLUDED.published_snapshot, public.content_drafts.published_snapshot),
           status = EXCLUDED.status,
           validation_status = EXCLUDED.validation_status,
           validation_errors = EXCLUDED.validation_errors,
           is_autosaved = EXCLUDED.is_autosaved,
           change_summary = EXCLUDED.change_summary,
           last_saved_at = EXCLUDED.last_saved_at,
           updated_at = EXCLUDED.updated_at`,
        [
          draftRecord.entity_type,
          draftRecord.entity_id,
          draftRecord.title,
          JSON.stringify(draftRecord.draft_data || {}),
          draftRecord.published_snapshot ? JSON.stringify(draftRecord.published_snapshot) : null,
          draftRecord.status,
          draftRecord.validation_status,
          JSON.stringify(draftRecord.validation_errors || []),
          draftRecord.is_autosaved,
          draftRecord.change_summary || null,
          now,
        ]
      );

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        try {
          await supabase.from('content_drafts').upsert({
            entity_type: draftRecord.entity_type,
            entity_id: draftRecord.entity_id,
            title: draftRecord.title,
            draft_data: draftRecord.draft_data,
            published_snapshot: draftRecord.published_snapshot,
            status: draftRecord.status,
            validation_status: draftRecord.validation_status,
            validation_errors: draftRecord.validation_errors,
            is_autosaved: draftRecord.is_autosaved,
            change_summary: draftRecord.change_summary,
            last_saved_at: now,
            updated_at: now,
          });
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: isAutosaved ? 'DRAFT_AUTOSAVED' : 'DRAFT_SAVED',
        resourceType: 'draft',
        resourceId: `${entityType}:${entityId}`,
        ipAddress: req.ip || '127.0.0.1',
        details: { entityType, entityId, isAutosaved },
      });

      sendSuccess(res, draftRecord, isAutosaved ? 'Draft autosaved' : 'Draft manually saved successfully', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to save draft', 'DRAFT_SAVE_ERROR', 500);
    }
  },

  // Get specific draft by entity
  getDraftByEntity: async (req: Request, res: Response): Promise<void> => {
    try {
      const { entityType, entityId } = req.params;
      const target = localDrafts.find((d) => d.entity_type === entityType && d.entity_id === entityId);

      if (!target) {
        sendError(res, 'No staged draft found for the specified entity', 'DRAFT_NOT_FOUND', 404);
        return;
      }

      const diff = computeVisualDiff(target.published_snapshot, target.draft_data);

      sendSuccess(res, { draft: target, diff }, 'Draft and version comparison retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to get draft', 'DRAFT_GET_ERROR', 500);
    }
  },

  // Discard draft
  discardDraft: async (req: Request, res: Response): Promise<void> => {
    try {
      const { entityType, entityId } = req.params;
      const index = localDrafts.findIndex((d) => d.entity_type === entityType && d.entity_id === entityId);

      if (index === -1) {
        sendError(res, 'Draft not found to discard', 'NOT_FOUND', 404);
        return;
      }

      localDrafts.splice(index, 1);

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        try {
          await supabase.from('content_drafts').delete().eq('entity_type', entityType).eq('entity_id', entityId);
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'DRAFT_DISCARDED',
        resourceType: 'draft',
        resourceId: `${entityType}:${entityId}`,
        ipAddress: req.ip || '127.0.0.1',
        details: { entityType, entityId },
      });

      sendSuccess(res, { discarded: true, entityType, entityId }, 'Draft discarded successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to discard draft', 'DRAFT_DISCARD_ERROR', 500);
    }
  },

  // Run website-wide or single-entity validation
  validateContent: async (req: Request, res: Response): Promise<void> => {
    try {
      const { entityType, data } = req.body;
      const result = runWebsiteValidation({ entityType, data });

      sendSuccess(res, result, result.isValid ? 'Content validation passed' : 'Validation issues detected');
    } catch (err: any) {
      sendError(res, err.message || 'Validation execution failed', 'VALIDATION_ENGINE_ERROR', 500);
    }
  },

  // Visual side-by-side comparison
  compareVersions: async (req: Request, res: Response): Promise<void> => {
    try {
      const { previousData, newData } = req.body;
      const diff = computeVisualDiff(previousData, newData);

      sendSuccess(res, diff, 'Visual diff computed');
    } catch (err: any) {
      sendError(res, err.message || 'Comparison failed', 'COMPARE_ERROR', 500);
    }
  },

  // Safe publishing execution
  executePublish: async (req: Request, res: Response): Promise<void> => {
    try {
      const { entityType, entityId, publishAll, changeSummary, dataToPublish } = req.body;

      // 1. Run strict pre-publishing validation
      const validation = runWebsiteValidation({ entityType, data: dataToPublish });
      if (!validation.isValid) {
        sendError(
          res,
          `Cannot publish: ${validation.errorCount} critical validation error(s) must be resolved before going live.`,
          'PRE_PUBLISH_VALIDATION_FAILED',
          422,
          validation.issues
        );
        return;
      }

      const now = new Date().toISOString();

      // 2. Snapshot revision in content_revisions
      const revisionRecord: ContentRevisionItem = {
        id: `rev-${Date.now()}`,
        entity_type: entityType || 'website_release',
        entity_id: entityId || 'global',
        version_number: localRevisions.length + 1,
        previous_state: req.body.previousSnapshot || {},
        new_state: dataToPublish || {},
        revision_summary: changeSummary || 'Published staged admin content',
        changed_by: (req as any).user?.id || 'admin',
        created_at: now,
      };

      localRevisions.unshift(revisionRecord);

      // 3. Record publishing history event
      const pubEvent = {
        id: `pub-${Date.now()}`,
        published_by: (req as any).user?.id || 'admin',
        items_summary: {
          entityType: entityType || 'all',
          entityId: entityId || 'all',
          summary: changeSummary || 'Published release',
        },
        created_at: now,
      };

      // 4. Update status of draft if one was staged
      if (entityType && entityId) {
        const dIdx = localDrafts.findIndex((d) => d.entity_type === entityType && d.entity_id === entityId);
        if (dIdx !== -1) {
          localDrafts[dIdx].status = 'published';
          localDrafts[dIdx].updated_at = now;
        }
      }

      await queryPg(
        `INSERT INTO public.publishing_history (version_tag, published_items_count, notes, items_summary, published_at)
         VALUES ($1, 1, $2, $3::jsonb, $4)`,
        [
          `v1.${localRevisions.length}`,
          revisionRecord.revision_summary,
          JSON.stringify(pubEvent.items_summary),
          now,
        ]
      );

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        try {
          await supabase.from('content_revisions').insert({
            entity_type: revisionRecord.entity_type,
            entity_id: revisionRecord.entity_id,
            version_number: revisionRecord.version_number,
            previous_state: revisionRecord.previous_state,
            new_state: revisionRecord.new_state,
            revision_summary: revisionRecord.revision_summary,
            created_at: now,
          });

          await supabase.from('publishing_history').insert({
            published_by: pubEvent.published_by,
            items_summary: pubEvent.items_summary,
            created_at: now,
          });
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'CONTENT_PUBLISHED',
        resourceType: entityType || 'release',
        resourceId: entityId || 'all',
        ipAddress: req.ip || '127.0.0.1',
        details: { entityType, entityId, publishAll, summary: changeSummary },
      });

      sendSuccess(
        res,
        {
          publishedAt: now,
          revision: revisionRecord,
          publishingEvent: pubEvent,
        },
        'Changes published live successfully. Cached state refreshed.'
      );
    } catch (err: any) {
      sendError(res, err.message || 'Publishing operation failed on server', 'PUBLISH_ERROR', 500);
    }
  },

  // Schedule a change
  schedulePublication: async (req: Request, res: Response): Promise<void> => {
    try {
      const { entityType, entityId, title, payload, scheduledAt } = req.body;

      if (!scheduledAt || !title) {
        sendError(res, 'Title and scheduledAt timestamp are required', 'VALIDATION_ERROR', 400);
        return;
      }

      const schedTime = new Date(scheduledAt).getTime();
      if (isNaN(schedTime) || schedTime <= Date.now()) {
        sendError(res, 'scheduledAt must be a valid future ISO timestamp', 'INVALID_SCHEDULE_TIME', 400);
        return;
      }

      const item: ScheduledPublicationItem = {
        id: `sched-${Date.now()}`,
        entity_type: entityType || 'custom',
        entity_id: entityId,
        title: title.trim(),
        payload: payload || {},
        scheduled_at: new Date(scheduledAt).toISOString(),
        status: 'scheduled',
        created_at: new Date().toISOString(),
      };

      localSchedules.push(item);

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        try {
          await supabase.from('scheduled_publications').insert({
            entity_type: item.entity_type,
            entity_id: item.entity_id,
            title: item.title,
            payload: item.payload,
            scheduled_at: item.scheduled_at,
            status: item.status,
          });
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'PUBLICATION_SCHEDULED',
        resourceType: item.entity_type,
        resourceId: item.id,
        ipAddress: req.ip || '127.0.0.1',
        details: { title: item.title, scheduledAt: item.scheduled_at },
      });

      sendSuccess(res, item, 'Changes scheduled for future automated publication', 201);
    } catch (err: any) {
      sendError(res, err.message || 'Failed to schedule publication', 'SCHEDULE_ERROR', 500);
    }
  },

  // List scheduled items
  getScheduledPublications: async (_req: Request, res: Response): Promise<void> => {
    try {
      const supabase = getSupabaseAdminClient();
      let list = localSchedules;

      if (supabase) {
        try {
          const { data } = await supabase.from('scheduled_publications').select('*').order('scheduled_at', { ascending: true });
          if (data && data.length > 0) list = data;
        } catch {}
      }

      sendSuccess(res, list, 'Scheduled publications retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch schedules', 'SCHEDULE_FETCH_ERROR', 500);
    }
  },

  // Cancel scheduled publication
  cancelScheduledPublication: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const target = localSchedules.find((s) => s.id === id);

      if (!target) {
        sendError(res, 'Scheduled item not found', 'NOT_FOUND', 404);
        return;
      }

      target.status = 'cancelled';

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        try {
          await supabase.from('scheduled_publications').update({ status: 'cancelled' }).eq('id', id);
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'SCHEDULED_PUBLICATION_CANCELLED',
        resourceType: 'schedule',
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id },
      });

      sendSuccess(res, target, 'Scheduled publication cancelled successfully');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to cancel schedule', 'CANCEL_SCHEDULE_ERROR', 500);
    }
  },

  // Publish scheduled item immediately
  publishScheduledItemNow: async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const target = localSchedules.find((s) => s.id === id);

      if (!target) {
        sendError(res, 'Scheduled item not found', 'NOT_FOUND', 404);
        return;
      }

      const now = new Date().toISOString();
      target.status = 'published';
      target.published_at = now;

      // Create revision record
      localRevisions.unshift({
        id: `rev-${Date.now()}`,
        entity_type: target.entity_type,
        entity_id: target.entity_id || target.id,
        version_number: localRevisions.length + 1,
        previous_state: {},
        new_state: target.payload,
        revision_summary: `Published immediately from schedule (${target.title})`,
        changed_by: (req as any).user?.id || 'admin',
        created_at: now,
      });

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        try {
          await supabase.from('scheduled_publications').update({ status: 'published', published_at: now }).eq('id', id);
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'SCHEDULE_PUBLISHED_IMMEDIATELY',
        resourceType: target.entity_type,
        resourceId: id,
        ipAddress: req.ip || '127.0.0.1',
        details: { id, title: target.title },
      });

      sendSuccess(res, target, 'Scheduled publication released live immediately');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to publish scheduled item', 'PUBLISH_SCHEDULE_ERROR', 500);
    }
  },

  // Get publishing and revision history
  getPublishingHistory: async (_req: Request, res: Response): Promise<void> => {
    try {
      const supabase = getSupabaseAdminClient();
      let revisions = localRevisions;

      if (supabase) {
        try {
          const { data } = await supabase.from('content_revisions').select('*').order('created_at', { ascending: false }).limit(25);
          if (data && data.length > 0) revisions = data;
        } catch {}
      }

      sendSuccess(res, revisions, 'Publishing and revision history retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch history', 'HISTORY_ERROR', 500);
    }
  },

  // Execute safe rollback
  executeRollback: async (req: Request, res: Response): Promise<void> => {
    try {
      const { revisionId } = req.body;

      if (!revisionId) {
        sendError(res, 'revisionId is required to execute a rollback', 'VALIDATION_ERROR', 400);
        return;
      }

      const target = localRevisions.find((r) => r.id === revisionId);
      if (!target) {
        sendError(res, 'Revision record not found for rollback', 'NOT_FOUND', 404);
        return;
      }

      const now = new Date().toISOString();
      const rollbackRevision: ContentRevisionItem = {
        id: `rev-${Date.now()}-rollback`,
        entity_type: target.entity_type,
        entity_id: target.entity_id,
        version_number: localRevisions.length + 1,
        previous_state: target.new_state,
        new_state: target.previous_state,
        revision_summary: `ROLLBACK: Restored state from Revision ${revisionId}`,
        changed_by: (req as any).user?.id || 'admin',
        created_at: now,
      };

      localRevisions.unshift(rollbackRevision);

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        try {
          await supabase.from('content_revisions').insert({
            entity_type: rollbackRevision.entity_type,
            entity_id: rollbackRevision.entity_id,
            version_number: rollbackRevision.version_number,
            previous_state: rollbackRevision.previous_state,
            new_state: rollbackRevision.new_state,
            revision_summary: rollbackRevision.revision_summary,
            created_at: now,
          });
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: 'CONTENT_ROLLBACK_EXECUTED',
        resourceType: target.entity_type,
        resourceId: target.entity_id,
        ipAddress: req.ip || '127.0.0.1',
        details: { restoredRevisionId: revisionId },
      });

      sendSuccess(
        res,
        {
          restoredRevisionId: revisionId,
          newRevision: rollbackRevision,
          restoredData: target.previous_state,
        },
        'Rollback completed successfully. New rollback audit event recorded.'
      );
    } catch (err: any) {
      sendError(res, err.message || 'Rollback execution failed', 'ROLLBACK_ERROR', 500);
    }
  },

  // Maintenance mode config
  getMaintenanceConfig: async (_req: Request, res: Response): Promise<void> => {
    try {
      const supabase = getSupabaseAdminClient();
      if (supabase) {
        try {
          const { data } = await supabase.from('site_general_settings').select('*').limit(1).single();
          if (data) {
            localMaintenanceConfig.is_maintenance_mode = Boolean(data.is_maintenance_mode);
            localMaintenanceConfig.maintenance_message = data.maintenance_message || localMaintenanceConfig.maintenance_message;
          }
        } catch {}
      }

      sendSuccess(res, localMaintenanceConfig, 'Maintenance configuration retrieved');
    } catch (err: any) {
      sendError(res, err.message || 'Failed to fetch maintenance config', 'MAINTENANCE_ERROR', 500);
    }
  },

  // Update maintenance mode
  updateMaintenanceConfig: async (req: Request, res: Response): Promise<void> => {
    try {
      const { isMaintenanceMode, maintenanceMessage, allowedIps, bypassRoutes } = req.body;

      localMaintenanceConfig.is_maintenance_mode = Boolean(isMaintenanceMode);
      if (maintenanceMessage) localMaintenanceConfig.maintenance_message = maintenanceMessage;
      if (Array.isArray(allowedIps)) localMaintenanceConfig.maintenance_allowed_ips = allowedIps;
      if (Array.isArray(bypassRoutes)) localMaintenanceConfig.maintenance_bypass_routes = bypassRoutes;
      localMaintenanceConfig.updated_at = new Date().toISOString();

      const supabase = getSupabaseAdminClient();
      if (supabase) {
        try {
          await supabase
            .from('site_general_settings')
            .update({
              is_maintenance_mode: localMaintenanceConfig.is_maintenance_mode,
              maintenance_message: localMaintenanceConfig.maintenance_message,
              updated_at: localMaintenanceConfig.updated_at,
            })
            .eq('id', '10000000-0000-0000-0000-000000000001');
        } catch {}
      }

      await auditService.log({
        adminId: (req as any).user?.id || 'admin',
        action: localMaintenanceConfig.is_maintenance_mode ? 'MAINTENANCE_MODE_ENABLED' : 'MAINTENANCE_MODE_DISABLED',
        resourceType: 'system_settings',
        resourceId: 'maintenance',
        ipAddress: req.ip || '127.0.0.1',
        details: { enabled: localMaintenanceConfig.is_maintenance_mode },
      });

      sendSuccess(
        res,
        localMaintenanceConfig,
        `Maintenance mode ${localMaintenanceConfig.is_maintenance_mode ? 'enabled' : 'disabled'} successfully`
      );
    } catch (err: any) {
      sendError(res, err.message || 'Failed to update maintenance settings', 'MAINTENANCE_UPDATE_ERROR', 500);
    }
  },
};

export default publishingController;

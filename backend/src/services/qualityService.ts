import crypto from 'crypto';
import { getSupabaseAdminClient } from '../database/client';
import {
  runQualityInspection,
  QualityCheckIssue,
  QualityScanResult,
} from './qualityInspectionEngine';

export interface QualityInspectionRecord {
  id: string;
  status: 'running' | 'completed' | 'failed';
  overall_score: number;
  accessibility_score: number;
  responsive_score: number;
  typography_score: number;
  media_score: number;
  links_score: number;
  performance_score: number;
  total_checks: number;
  passed_checks: number;
  issue_count: number;
  critical_count: number;
  warning_count: number;
  info_count: number;
  summary: any;
  inspected_pages: string[];
  inspected_sections: string[];
  created_by?: string | null;
  created_at: string;
}

export interface QualityIssueRecord {
  id: string;
  inspection_id: string;
  category: QualityCheckIssue['category'];
  severity: QualityCheckIssue['severity'];
  rule_id: string;
  title: string;
  description: string;
  affected_page: string;
  affected_section?: string | null;
  element_selector?: string | null;
  suggested_fix?: string | null;
  can_auto_fix: boolean;
  auto_fix_payload?: any;
  status: 'unresolved' | 'in_progress' | 'resolved' | 'ignored';
  resolved_at?: string | null;
  resolved_by?: string | null;
  resolution_notes?: string | null;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface QualitySettingsRecord {
  id: string;
  auto_scan_on_publish: boolean;
  min_acceptable_score: number;
  enforce_wcag_22_aa: boolean;
  check_external_links: boolean;
  check_responsive_viewports: boolean;
  test_viewports: number[];
  ignored_rules: string[];
  excluded_pages: string[];
  updated_at: string;
}

// In-memory fallback stores
let memoryInspections: QualityInspectionRecord[] = [];
let memoryIssues: QualityIssueRecord[] = [];
let memorySettings: QualitySettingsRecord = {
  id: 'primary_settings',
  auto_scan_on_publish: true,
  min_acceptable_score: 85,
  enforce_wcag_22_aa: true,
  check_external_links: true,
  check_responsive_viewports: true,
  test_viewports: [375, 414, 768, 1024, 1280, 1440, 1920],
  ignored_rules: [],
  excluded_pages: [],
  updated_at: new Date().toISOString(),
};

export const qualityService = {
  /**
   * Executes a full quality scan and saves results to database and cache.
   */
  async runInspection(adminId?: string): Promise<{
    inspection: QualityInspectionRecord;
    issues: QualityIssueRecord[];
  }> {
    const supabase = getSupabaseAdminClient();

    // 1. Fetch content context from database or defaults
    let profileData: any = {
      full_name: 'Naga Seshu Kumar',
      email: 'nagaseshukumarbobbiti@gmail.com',
      github_url: 'https://github.com/bobbitinagaseshukumar',
      avatar_alt: 'Photograph of Naga Seshu Kumar, Full-Stack Engineer',
    };
    let projects: any[] = [
      {
        id: 'hulk-3d-ground-smash-portfolio',
        title: 'Hulk 3D Ground Smash Cinematic Portfolio',
        slug: 'hulk-3d-ground-smash-portfolio',
        thumbnail_url: '/assets/projects/hulk.png',
        thumbnail_alt: 'Hulk 3D Ground Smash WebGL preview',
      },
      {
        id: 'autonomous-ai-agents-platform',
        title: 'Autonomous Multi-Agent AI Development System',
        slug: 'autonomous-ai-agents-platform',
        thumbnail_url: '/assets/projects/ai.png',
        thumbnail_alt: 'Multi-Agent AI dashboard preview',
      },
    ];
    let skills: any[] = [];
    let resumes: any[] = [
      {
        id: 'res-1',
        title: 'Naga Seshu Kumar Resume 2026',
        file_path: 'resumes/seshu_kumar_resume_2026.pdf',
        is_published: true,
      },
    ];
    let certifications: any[] = [
      {
        id: 'cert-1',
        title: 'Full Stack Web Development & Node.js Architecture',
        credential_url: 'https://vignanlara.ac.in/verify/csm-101',
      },
    ];
    let customSections: any[] = [];

    if (supabase) {
      try {
        const [profRes, projRes, skRes, resRes, certRes, secRes] = await Promise.all([
          supabase.from('profiles').select('*').limit(1).maybeSingle(),
          supabase.from('projects').select('*').limit(20),
          supabase.from('skills').select('*').limit(50),
          supabase.from('resumes').select('*').eq('is_published', true),
          supabase.from('certifications').select('*').limit(20),
          supabase.from('site_sections').select('*').limit(20),
        ]);

        if (profRes.data) profileData = profRes.data;
        if (projRes.data && projRes.data.length > 0) projects = projRes.data;
        if (skRes.data) skills = skRes.data;
        if (resRes.data && resRes.data.length > 0) resumes = resRes.data;
        if (certRes.data && certRes.data.length > 0) certifications = certRes.data;
        if (secRes.data) customSections = secRes.data;
      } catch {}
    }

    // 2. Execute Inspection Engine
    const scanResult: QualityScanResult = await runQualityInspection({
      profileData,
      projects,
      skills,
      resumes,
      certifications,
      customSections,
    });

    const inspectionId = crypto.randomUUID();
    const now = new Date().toISOString();

    const inspectionRecord: QualityInspectionRecord = {
      id: inspectionId,
      status: 'completed',
      overall_score: scanResult.overallScore,
      accessibility_score: scanResult.accessibilityScore,
      responsive_score: scanResult.responsiveScore,
      typography_score: scanResult.typographyScore,
      media_score: scanResult.mediaScore,
      links_score: scanResult.linksScore,
      performance_score: scanResult.performanceScore,
      total_checks: scanResult.totalChecks,
      passed_checks: scanResult.passedChecks,
      issue_count: scanResult.issues.length,
      critical_count: scanResult.summary.criticalCount,
      warning_count: scanResult.summary.warningCount,
      info_count: scanResult.summary.infoCount,
      summary: scanResult.summary,
      inspected_pages: scanResult.inspectedPages,
      inspected_sections: scanResult.inspectedSections,
      created_by: adminId || null,
      created_at: now,
    };

    const issueRecords: QualityIssueRecord[] = scanResult.issues.map((i) => ({
      id: crypto.randomUUID(),
      inspection_id: inspectionId,
      category: i.category,
      severity: i.severity,
      rule_id: i.ruleId,
      title: i.title,
      description: i.description,
      affected_page: i.affectedPage,
      affected_section: i.affectedSection || null,
      element_selector: i.elementSelector || null,
      suggested_fix: i.suggestedFix || null,
      can_auto_fix: i.canAutoFix,
      auto_fix_payload: i.autoFixPayload || null,
      status: 'unresolved',
      resolved_at: null,
      resolved_by: null,
      resolution_notes: null,
      metadata: i.metadata || {},
      created_at: now,
      updated_at: now,
    }));

    // In-memory cache
    memoryInspections.unshift(inspectionRecord);
    if (memoryInspections.length > 20) memoryInspections.pop();

    memoryIssues = [...issueRecords, ...memoryIssues];
    if (memoryIssues.length > 500) memoryIssues = memoryIssues.slice(0, 500);

    // Persist to Neon PostgreSQL / Supabase
    if (supabase) {
      try {
        await supabase.from('quality_inspections').insert([inspectionRecord]);
        if (issueRecords.length > 0) {
          await supabase.from('quality_issues').insert(issueRecords);
        }
      } catch (err: any) {
        console.warn('[Quality DB Insert Warning]', err.message);
      }
    }

    return {
      inspection: inspectionRecord,
      issues: issueRecords,
    };
  },

  /**
   * Retrieves the latest inspection run and its issues.
   */
  async getLatestInspection(): Promise<{
    inspection: QualityInspectionRecord | null;
    issues: QualityIssueRecord[];
  }> {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data: latestInsp } = await supabase
          .from('quality_inspections')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (latestInsp) {
          const { data: issuesList } = await supabase
            .from('quality_issues')
            .select('*')
            .eq('inspection_id', latestInsp.id)
            .order('created_at', { ascending: false });

          return {
            inspection: latestInsp,
            issues: issuesList || [],
          };
        }
      } catch {}
    }

    // Fallback in-memory
    if (memoryInspections.length > 0) {
      const latest = memoryInspections[0];
      const issues = memoryIssues.filter((i) => i.inspection_id === latest.id);
      return { inspection: latest, issues };
    }

    // If no scans run yet, run one immediately
    return this.runInspection();
  },

  /**
   * Retrieves historical inspection runs for comparison.
   */
  async getInspectionHistory(limit: number = 10): Promise<QualityInspectionRecord[]> {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data } = await supabase
          .from('quality_inspections')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit);
        if (data && data.length > 0) return data;
      } catch {}
    }
    return memoryInspections.slice(0, limit);
  },

  /**
   * Retrieves issues with filtering.
   */
  async getIssues(filters: {
    category?: string;
    severity?: string;
    status?: string;
    page?: string;
    section?: string;
    search?: string;
  } = {}): Promise<QualityIssueRecord[]> {
    let list = [...memoryIssues];
    const supabase = getSupabaseAdminClient();

    if (supabase) {
      try {
        let query = supabase.from('quality_issues').select('*').order('created_at', { ascending: false }).limit(200);
        if (filters.category) query = query.eq('category', filters.category);
        if (filters.severity) query = query.eq('severity', filters.severity);
        if (filters.status) query = query.eq('status', filters.status);
        if (filters.page) query = query.eq('affected_page', filters.page);

        const { data } = await query;
        if (data && data.length > 0) list = data;
      } catch {}
    }

    if (filters.category) list = list.filter((i) => i.category === filters.category);
    if (filters.severity) list = list.filter((i) => i.severity === filters.severity);
    if (filters.status) list = list.filter((i) => i.status === filters.status);
    if (filters.page) list = list.filter((i) => i.affected_page === filters.page);
    if (filters.section) list = list.filter((i) => i.affected_section === filters.section);
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter(
        (i) => i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q)
      );
    }

    return list;
  },

  /**
   * Resolves or updates status of a quality issue.
   */
  async resolveIssue(
    id: string,
    status: 'unresolved' | 'in_progress' | 'resolved' | 'ignored',
    notes?: string,
    resolvedBy: string = 'Admin'
  ): Promise<QualityIssueRecord | null> {
    const issue = memoryIssues.find((i) => i.id === id);
    const now = new Date().toISOString();
    const resolvedAt = status === 'resolved' ? now : null;

    if (issue) {
      issue.status = status;
      issue.resolution_notes = notes || null;
      issue.resolved_by = resolvedBy;
      issue.resolved_at = resolvedAt;
      issue.updated_at = now;
    }

    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        await supabase
          .from('quality_issues')
          .update({
            status,
            resolution_notes: notes || null,
            resolved_by: resolvedBy,
            resolved_at: resolvedAt,
            updated_at: now,
          })
          .eq('id', id);
      } catch {}
    }

    return issue || null;
  },

  /**
   * Applies a safe automated fix with admin confirmation.
   */
  async applyAutoFix(
    issueId: string,
    adminEmail: string = 'Admin'
  ): Promise<{ success: boolean; message: string; issue: QualityIssueRecord | null }> {
    const issue = memoryIssues.find((i) => i.id === issueId);
    if (!issue || !issue.can_auto_fix || !issue.auto_fix_payload) {
      return { success: false, message: 'This issue does not support automated fixing.', issue: null };
    }

    const payload = issue.auto_fix_payload;
    const supabase = getSupabaseAdminClient();

    try {
      if (payload.type === 'profile_update' && supabase) {
        await supabase.from('profiles').update({ avatar_alt: payload.avatar_alt }).limit(1);
      } else if (payload.type === 'profile_social_update' && supabase) {
        await supabase.from('profiles').update({ github_url: payload.github_url }).limit(1);
      }

      // Mark issue as resolved
      const resolved = await this.resolveIssue(
        issueId,
        'resolved',
        `Automated fix applied: ${issue.suggested_fix}`,
        adminEmail
      );

      return {
        success: true,
        message: `Successfully applied fix: ${issue.suggested_fix}`,
        issue: resolved,
      };
    } catch (err: any) {
      return {
        success: false,
        message: `Failed to execute fix: ${err.message}`,
        issue,
      };
    }
  },

  /**
   * Retrieves quality control settings.
   */
  async getSettings(): Promise<QualitySettingsRecord> {
    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        const { data } = await supabase
          .from('quality_settings')
          .select('*')
          .eq('id', 'primary_settings')
          .single();
        if (data) memorySettings = { ...memorySettings, ...data };
      } catch {}
    }
    return memorySettings;
  },

  /**
   * Updates quality control settings.
   */
  async updateSettings(updates: Partial<QualitySettingsRecord>): Promise<QualitySettingsRecord> {
    memorySettings = {
      ...memorySettings,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    const supabase = getSupabaseAdminClient();
    if (supabase) {
      try {
        await supabase.from('quality_settings').update(memorySettings).eq('id', 'primary_settings');
      } catch {}
    }

    return memorySettings;
  },

  /**
   * Exports quality report in CSV or JSON format.
   */
  async exportReport(format: 'json' | 'csv' = 'json'): Promise<string> {
    const latest = await this.getLatestInspection();

    if (format === 'json') {
      return JSON.stringify(latest, null, 2);
    }

    // Convert issues to CSV
    const rows = [
      ['Category', 'Severity', 'Rule ID', 'Title', 'Page', 'Section', 'Status', 'Suggested Fix'].join(','),
    ];

    latest.issues.forEach((iss) => {
      rows.push(
        [
          `"${iss.category}"`,
          `"${iss.severity}"`,
          `"${iss.rule_id}"`,
          `"${iss.title.replace(/"/g, '""')}"`,
          `"${iss.affected_page}"`,
          `"${iss.affected_section || ''}"`,
          `"${iss.status}"`,
          `"${(iss.suggested_fix || '').replace(/"/g, '""')}"`,
        ].join(',')
      );
    });

    return rows.join('\n');
  },
};

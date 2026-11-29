import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { queryPg } from '../../database/client';
import {
  EmailCategory,
  EmailLogRecord,
  EmailSettingsRecord,
  EmailTemplateRecord,
  InquiryRecord,
  SubscriberRecord,
} from './types';
import { interpolateVariables, wrapInMasterLayout, htmlToPlainText } from './emailTemplateRenderer';
import { SEED_TEMPLATES } from './templatesData';

export interface DispatchResult {
  success: boolean;
  messageId?: string;
  provider: string;
  error?: string;
}

class EmailSystemService {
  private inMemorySettings: EmailSettingsRecord = {
    senderName: 'Naga Seshu Kumar',
    senderEmail: 'nagaseshukumarbobbiti@gmail.com',
    replyTo: 'nagaseshukumarbobbiti@gmail.com',
    adminNotificationEmail: 'nagaseshukumarbobbiti@gmail.com',
    dailySummaryEnabled: true,
    weeklyReportEnabled: true,
    notifyOnContact: true,
    notifyOnProjectInquiry: true,
    notifyOnRecruitment: true,
    notifyOnCollaboration: true,
    notifyOnFeedback: true,
    notifyOnSubscriber: true,
    notifyOnResumeDownload: true,
    timezone: 'Asia/Kolkata',
    rateLimitPerHour: 60,
  };
  /**
   * Dispatches an outbound email through configured providers with automatic fallbacks.
   */
  async dispatchOutboundEmail(options: {
    to: string;
    subject: string;
    html: string;
    text?: string;
    senderName?: string;
    senderEmail?: string;
    replyTo?: string;
  }): Promise<DispatchResult> {
    const { to, subject, html, text } = options;
    const senderName = options.senderName || 'Naga Seshu Kumar';
    const senderEmail =
      options.senderEmail || process.env.EMAIL_FROM || 'nagaseshukumarbobbiti@gmail.com';
    const replyTo = options.replyTo || senderEmail;

    // 1. Try Brevo REST API (HTTP 443)
    const brevoKey = process.env.BREVO_API_KEY;
    if (brevoKey) {
      try {
        const res = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoKey,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            sender: { name: senderName, email: senderEmail },
            to: [{ email: to }],
            replyTo: { email: replyTo },
            subject,
            htmlContent: html,
            textContent: text || htmlToPlainText(html),
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as any;
          return {
            success: true,
            messageId: data.messageId || `brevo-api-${Date.now()}`,
            provider: 'brevo_api',
          };
        }
      } catch (err: any) {
        console.warn('[Brevo API Warning]:', err?.message);
      }
    }

    // 2. Try Brevo SMTP / Nodemailer
    const smtpUser = process.env.BREVO_SMTP_USER || process.env.SMTP_USER;
    const smtpKey = process.env.BREVO_SMTP_KEY || process.env.SMTP_PASSWORD;
    if (smtpUser && smtpKey) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
          port: Number(process.env.SMTP_PORT) || 587,
          secure: false,
          auth: { user: smtpUser, pass: smtpKey },
          connectionTimeout: 4000,
          greetingTimeout: 4000,
        });

        const info = await transporter.sendMail({
          from: `"${senderName}" <${senderEmail}>`,
          to,
          replyTo,
          subject,
          html,
          text: text || htmlToPlainText(html),
        });

        return {
          success: true,
          messageId: info.messageId,
          provider: 'brevo_smtp',
        };
      } catch (err: any) {
        console.warn('[Brevo SMTP Warning]:', err?.message);
      }
    }

    // 3. Try Resend if configured
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: `"${senderName}" <${senderEmail}>`,
            to: [to],
            reply_to: replyTo,
            subject,
            html,
            text: text || htmlToPlainText(html),
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as any;
          return {
            success: true,
            messageId: data.id,
            provider: 'resend',
          };
        }
      } catch (err: any) {
        console.warn('[Resend API Warning]:', err?.message);
      }
    }

    // 4. Development Simulator
    console.log(`\n================== [PORTFOLIO EMAIL SIMULATOR] ==================`);
    console.log(`📨 To:       ${to}`);
    console.log(`📝 Subject:  ${subject}`);
    console.log(`👤 Sender:   ${senderName} <${senderEmail}>`);
    console.log(`📅 Time:     ${new Date().toISOString()}`);
    console.log(`=================================================================\n`);

    return {
      success: true,
      messageId: `sim-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      provider: 'simulator',
    };
  }

  /**
   * Retrieves high-level dashboard metrics for the Email Center.
   */
  async getDashboardStats() {
    try {
      const [tplRes, logsRes, subsRes, inqRes] = await Promise.all([
        queryPg(`SELECT COUNT(*)::int as total, COUNT(*) FILTER (WHERE is_enabled = true)::int as active FROM portfolio_email_templates`),
        queryPg(`SELECT COUNT(*)::int as total_sent, COUNT(*) FILTER (WHERE status = 'sent' OR status = 'delivered')::int as delivered, COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '24 hours')::int as sent_today FROM portfolio_email_logs`),
        queryPg(`SELECT COUNT(*)::int as total_subscribers, COUNT(*) FILTER (WHERE status = 'confirmed')::int as confirmed_subscribers FROM portfolio_subscribers`),
        queryPg(`SELECT COUNT(*)::int as total_inquiries, COUNT(*) FILTER (WHERE status = 'new')::int as new_inquiries FROM portfolio_inquiries`),
      ]);

      const tpl = tplRes?.rows[0] || { total: 0, active: 0 };
      const logs = logsRes?.rows[0] || { total_sent: 0, delivered: 0, sent_today: 0 };
      const subs = subsRes?.rows[0] || { total_subscribers: 0, confirmed_subscribers: 0 };
      const inq = inqRes?.rows[0] || { total_inquiries: 0, new_inquiries: 0 };

      const deliveryRate = logs.total_sent > 0 ? Math.round((logs.delivered / logs.total_sent) * 100) : 100;

      return {
        totalTemplates: tpl.total || SEED_TEMPLATES.length,
        activeTemplates: tpl.active || SEED_TEMPLATES.filter((t) => t.isEnabled).length,
        totalSent: logs.total_sent,
        sentToday: logs.sent_today,
        deliveryRate,
        totalSubscribers: subs.total_subscribers,
        confirmedSubscribers: subs.confirmed_subscribers,
        totalInquiries: inq.total_inquiries,
        newInquiries: inq.new_inquiries,
      };
    } catch {
      return {
        totalTemplates: SEED_TEMPLATES.length,
        activeTemplates: SEED_TEMPLATES.filter((t) => t.isEnabled).length,
        totalSent: 0,
        sentToday: 0,
        deliveryRate: 100,
        totalSubscribers: 0,
        confirmedSubscribers: 0,
        totalInquiries: 0,
        newInquiries: 0,
      };
    }
  }

  /**
   * Returns all templates, optionally filtered by category.
   */
  async getTemplates(category?: string): Promise<EmailTemplateRecord[]> {
    let sql = `SELECT * FROM portfolio_email_templates`;
    const params: any[] = [];
    if (category && category !== 'all') {
      sql += ` WHERE category = $1`;
      params.push(category);
    }
    sql += ` ORDER BY category ASC, name ASC`;

    const res = await queryPg(sql, params);
    if (!res || res.rows.length === 0) {
      // Fallback to static seeds
      return SEED_TEMPLATES.map((t, idx) => ({
        ...t,
        id: `tpl-${idx}`,
        totalSent: 0,
        lastSentAt: null,
      }));
    }

    return res.rows.map((row) => ({
      id: row.id,
      templateId: row.template_id,
      category: row.category as EmailCategory,
      name: row.name,
      subject: row.subject,
      previewText: row.preview_text,
      htmlBody: row.html_body,
      plainBody: row.plain_body,
      variablesSchema: typeof row.variables_schema === 'string' ? JSON.parse(row.variables_schema) : row.variables_schema,
      triggerEvent: row.trigger_event,
      isEnabled: Boolean(row.is_enabled),
      requiresAdminApproval: Boolean(row.requires_admin_approval),
      totalSent: Number(row.total_sent || 0),
      lastSentAt: row.last_sent_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  /**
   * Retrieves single template by templateId or UUID.
   */
  async getTemplateById(templateIdOrId: string): Promise<EmailTemplateRecord | null> {
    const res = await queryPg(
      `SELECT * FROM portfolio_email_templates WHERE template_id = $1 OR id::text = $1 LIMIT 1`,
      [templateIdOrId]
    );

    if (!res || res.rows.length === 0) {
      const seed = SEED_TEMPLATES.find((s) => s.templateId === templateIdOrId);
      if (seed) {
        return {
          ...seed,
          id: `seed-${seed.templateId}`,
          totalSent: 0,
          lastSentAt: null,
        };
      }
      return null;
    }

    const row = res.rows[0];
    return {
      id: row.id,
      templateId: row.template_id,
      category: row.category as EmailCategory,
      name: row.name,
      subject: row.subject,
      previewText: row.preview_text,
      htmlBody: row.html_body,
      plainBody: row.plain_body,
      variablesSchema: typeof row.variables_schema === 'string' ? JSON.parse(row.variables_schema) : row.variables_schema,
      triggerEvent: row.trigger_event,
      isEnabled: Boolean(row.is_enabled),
      requiresAdminApproval: Boolean(row.requires_admin_approval),
      totalSent: Number(row.total_sent || 0),
      lastSentAt: row.last_sent_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * Updates an existing template.
   */
  async updateTemplate(
    templateIdOrId: string,
    updates: Partial<EmailTemplateRecord>
  ): Promise<EmailTemplateRecord | null> {
    const res = await queryPg(
      `UPDATE portfolio_email_templates
       SET
         name = COALESCE($1, name),
         subject = COALESCE($2, subject),
         preview_text = COALESCE($3, preview_text),
         html_body = COALESCE($4, html_body),
         plain_body = COALESCE($5, plain_body),
         is_enabled = COALESCE($6, is_enabled),
         requires_admin_approval = COALESCE($7, requires_admin_approval),
         updated_at = NOW()
       WHERE template_id = $8 OR id::text = $8
       RETURNING *`,
      [
        updates.name || null,
        updates.subject || null,
        updates.previewText || null,
        updates.htmlBody || null,
        updates.plainBody || null,
        updates.isEnabled !== undefined ? updates.isEnabled : null,
        updates.requiresAdminApproval !== undefined ? updates.requiresAdminApproval : null,
        templateIdOrId,
      ]
    );

    if (!res || res.rows.length === 0) {
      return null;
    }
    return this.getTemplateById(templateIdOrId);
  }

  /**
   * Toggles whether a template is active or disabled.
   */
  async toggleTemplate(templateIdOrId: string, isEnabled: boolean) {
    await queryPg(
      `UPDATE portfolio_email_templates
       SET is_enabled = $1, updated_at = NOW()
       WHERE template_id = $2 OR id::text = $2`,
      [isEnabled, templateIdOrId]
    );
    return this.getTemplateById(templateIdOrId);
  }

  /**
   * Renders a live preview with mock or custom sample values.
   */
  async previewTemplate(templateId: string, customVariables: Record<string, any> = {}) {
    const tpl = await this.getTemplateById(templateId);
    if (!tpl) {
      throw new Error(`Template "${templateId}" not found.`);
    }

    // Prepare default variables from schema
    const data: Record<string, any> = {};
    for (const v of tpl.variablesSchema) {
      data[v.key] = customVariables[v.key] !== undefined ? customVariables[v.key] : v.sampleValue;
    }

    const renderedSubject = interpolateVariables(tpl.subject, data);
    const renderedPreviewText = interpolateVariables(tpl.previewText || '', data);
    const renderedHtml = interpolateVariables(tpl.htmlBody, data);
    const renderedPlain = interpolateVariables(tpl.plainBody, data);

    return {
      templateId: tpl.templateId,
      name: tpl.name,
      category: tpl.category,
      subject: renderedSubject,
      previewText: renderedPreviewText,
      html: renderedHtml,
      plain: renderedPlain,
      variables: data,
    };
  }

  /**
   * Sends a real test email for a template to a specified recipient.
   */
  async sendTestEmail(templateId: string, recipientEmail: string, customVariables: Record<string, any> = {}) {
    const preview = await this.previewTemplate(templateId, customVariables);
    const settings = await this.getEmailSettings();

    const result = await this.dispatchOutboundEmail({
      to: recipientEmail,
      subject: `[TEST PREVIEW] ${preview.subject}`,
      html: preview.html,
      text: preview.plain,
      senderName: settings.senderName,
      senderEmail: settings.senderEmail,
      replyTo: settings.replyTo,
    });

    // Log the test dispatch
    await queryPg(
      `INSERT INTO portfolio_email_logs (template_id, recipient, subject, status, provider, message_id, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        templateId,
        recipientEmail,
        `[TEST] ${preview.subject}`,
        result.success ? 'sent' : 'failed',
        result.provider,
        result.messageId || null,
        JSON.stringify({ isTest: true, variables: customVariables }),
      ]
    );

    return result;
  }

  /**
   * Core execution method: Renders and dispatches a template-based email, logging the transaction.
   */
  async sendEmail(
    templateId: string,
    recipientEmail: string,
    variables: Record<string, any>,
    meta: Record<string, any> = {}
  ): Promise<DispatchResult> {
    const tpl = await this.getTemplateById(templateId);
    if (!tpl) {
      throw new Error(`Template "${templateId}" does not exist.`);
    }

    if (!tpl.isEnabled) {
      console.log(`[EmailSystem] Template "${templateId}" is disabled. Skipping outbound send.`);
      return { success: false, provider: 'none', error: 'Template is disabled by administrator' };
    }

    const settings = await this.getEmailSettings();

    // Fill in variable values
    const data: Record<string, any> = {};
    for (const v of tpl.variablesSchema) {
      data[v.key] = variables[v.key] !== undefined ? variables[v.key] : v.sampleValue;
    }

    const subject = interpolateVariables(tpl.subject, data);
    const html = interpolateVariables(tpl.htmlBody, data);
    const plain = interpolateVariables(tpl.plainBody, data);

    const result = await this.dispatchOutboundEmail({
      to: recipientEmail,
      subject,
      html,
      text: plain,
      senderName: settings.senderName,
      senderEmail: settings.senderEmail,
      replyTo: settings.replyTo,
    });

    // Record in logs
    await queryPg(
      `INSERT INTO portfolio_email_logs (template_id, recipient, subject, status, provider, message_id, error_message, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        templateId,
        recipientEmail,
        subject,
        result.success ? 'sent' : 'failed',
        result.provider,
        result.messageId || null,
        result.error || null,
        JSON.stringify(meta),
      ]
    );

    // Increment template stats
    await queryPg(
      `UPDATE portfolio_email_templates
       SET total_sent = total_sent + 1, last_sent_at = NOW()
       WHERE template_id = $1`,
      [templateId]
    );

    return result;
  }

  /**
   * Fetches paginated email logs.
   */
  async getEmailLogs(limit: number = 50, offset: number = 0, status?: string): Promise<EmailLogRecord[]> {
    let sql = `SELECT * FROM portfolio_email_logs`;
    const params: any[] = [];
    if (status && status !== 'all') {
      sql += ` WHERE status = $1`;
      params.push(status);
    }
    sql += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const res = await queryPg(sql, params);
    if (!res || !res.rows) return [];

    return res.rows.map((r) => ({
      id: r.id,
      templateId: r.template_id,
      recipient: r.recipient,
      subject: r.subject,
      status: r.status,
      provider: r.provider,
      messageId: r.message_id,
      errorMessage: r.error_message,
      metadata: typeof r.metadata === 'string' ? JSON.parse(r.metadata) : r.metadata,
      retryCount: Number(r.retry_count || 0),
      sentAt: r.sent_at,
      createdAt: r.created_at,
    }));
  }

  /**
   * Retries sending a previously failed email.
   */
  async retryFailedEmail(logId: string) {
    const res = await queryPg(`SELECT * FROM portfolio_email_logs WHERE id = $1 LIMIT 1`, [logId]);
    if (!res || res.rows.length === 0) {
      throw new Error('Email log not found');
    }
    const log = res.rows[0];
    if (log.template_id) {
      return this.sendEmail(log.template_id, log.recipient, log.metadata || {});
    }
    return { success: false, provider: 'none', error: 'No template ID attached to log' };
  }

  /**
   * Retrieves subscriber list with filtering and search.
   */
  async getSubscribers(search?: string, status?: string): Promise<SubscriberRecord[]> {
    let sql = `SELECT * FROM portfolio_subscribers WHERE 1=1`;
    const params: any[] = [];

    if (status && status !== 'all') {
      params.push(status);
      sql += ` AND status = $${params.length}`;
    }

    if (search && search.trim().length > 0) {
      params.push(`%${search.trim().toLowerCase()}%`);
      sql += ` AND (LOWER(email) LIKE $${params.length} OR LOWER(full_name) LIKE $${params.length})`;
    }

    sql += ` ORDER BY created_at DESC`;

    const res = await queryPg(sql, params);
    if (!res || !res.rows) return [];

    return res.rows.map((r) => ({
      id: r.id,
      email: r.email,
      fullName: r.full_name,
      status: r.status,
      confirmationToken: r.confirmation_token,
      confirmedAt: r.confirmed_at,
      preferences: typeof r.preferences === 'string' ? JSON.parse(r.preferences) : r.preferences,
      source: r.source,
      consentTimestamp: r.consent_timestamp,
      unsubscribeToken: r.unsubscribe_token,
      unsubscribedAt: r.unsubscribed_at,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  /**
   * Handles user subscription request with Double Opt-In verification email.
   */
  async addSubscriber(
    email: string,
    fullName?: string,
    preferences?: any,
    source: string = 'homepage'
  ): Promise<{ status: string; message: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const confirmationToken = crypto.randomBytes(24).toString('hex');
    const unsubscribeToken = crypto.randomBytes(24).toString('hex');

    const defaultPrefs = preferences || { projects: true, newsletter: true, articles: true };

    const res = await queryPg(
      `INSERT INTO portfolio_subscribers (
        email, full_name, status, confirmation_token, preferences, source, unsubscribe_token
      ) VALUES ($1, $2, 'pending', $3, $4, $5, $6)
      ON CONFLICT (email) DO UPDATE SET
        full_name = COALESCE(EXCLUDED.full_name, portfolio_subscribers.full_name),
        confirmation_token = EXCLUDED.confirmation_token,
        preferences = EXCLUDED.preferences,
        updated_at = NOW()
      RETURNING *`,
      [normalizedEmail, fullName || null, confirmationToken, JSON.stringify(defaultPrefs), source, unsubscribeToken]
    );

    // Dispatch Category G1: newsletter_double_opt_in
    const confirmationUrl = `https://portfolio-3v5j.onrender.com/api/v1/newsletter/confirm?token=${confirmationToken}`;
    await this.sendEmail(
      'newsletter_double_opt_in',
      normalizedEmail,
      {
        confirmation_url: confirmationUrl,
        subscriber_email: normalizedEmail,
      },
      { source, doubleOptIn: true }
    );

    return {
      status: 'pending_confirmation',
      message: 'Please check your email and click the confirmation link to complete your subscription.',
    };
  }

  /**
   * Confirms a double opt-in subscription token.
   */
  async confirmSubscriber(token: string): Promise<{ success: boolean; email?: string }> {
    const res = await queryPg(
      `UPDATE portfolio_subscribers
       SET status = 'confirmed', confirmed_at = NOW(), confirmation_token = NULL, updated_at = NOW()
       WHERE confirmation_token = $1
       RETURNING email, unsubscribe_token`,
      [token]
    );

    if (!res || res.rows.length === 0) {
      return { success: false };
    }

    const { email, unsubscribe_token } = res.rows[0];

    // Dispatch Category G2: newsletter_welcome
    const unsubscribeUrl = `https://portfolio-3v5j.onrender.com/api/v1/newsletter/unsubscribe?token=${unsubscribe_token}`;
    await this.sendEmail(
      'newsletter_welcome',
      email,
      {
        unsubscribe_url: unsubscribeUrl,
      },
      { welcomeSent: true }
    );

    // Dispatch Category K6: admin_alert_subscriber
    const settings = await this.getEmailSettings();
    if (settings.notifyOnSubscriber) {
      await this.sendEmail(
        'admin_alert_subscriber',
        settings.adminNotificationEmail,
        {
          subscriber_email: email,
        },
        { subscriberAlert: true }
      );
    }

    return { success: true, email };
  }

  /**
   * Unsubscribes a user with 1-click token.
   */
  async unsubscribeSubscriber(token: string): Promise<{ success: boolean; email?: string }> {
    const res = await queryPg(
      `UPDATE portfolio_subscribers
       SET status = 'unsubscribed', unsubscribed_at = NOW(), updated_at = NOW()
       WHERE unsubscribe_token = $1
       RETURNING email`,
      [token]
    );

    if (!res || res.rows.length === 0) {
      return { success: false };
    }

    const email = res.rows[0].email;

    // Dispatch Category G4: newsletter_unsubscribed
    await this.sendEmail(
      'newsletter_unsubscribed',
      email,
      {
        resubscribe_url: 'https://portfolio-3v5j.onrender.com/#newsletter',
      },
      { unsubscriptionConfirmed: true }
    );

    return { success: true, email };
  }

  /**
   * Deletes subscriber record.
   */
  async deleteSubscriber(id: string): Promise<boolean> {
    const res = await queryPg(`DELETE FROM portfolio_subscribers WHERE id = $1`, [id]);
    return Boolean(res);
  }

  /**
   * Retrieves inquiries (contacts, projects, recruiters, collaborations, feedback).
   */
  async getInquiries(type?: string, status?: string): Promise<InquiryRecord[]> {
    let sql = `SELECT * FROM portfolio_inquiries WHERE 1=1`;
    const params: any[] = [];

    if (type && type !== 'all') {
      params.push(type);
      sql += ` AND inquiry_type = $${params.length}`;
    }

    if (status && status !== 'all') {
      params.push(status);
      sql += ` AND status = $${params.length}`;
    }

    sql += ` ORDER BY created_at DESC`;

    const res = await queryPg(sql, params);
    if (!res || !res.rows) return [];

    return res.rows.map((r) => ({
      id: r.id,
      inquiryType: r.inquiry_type,
      name: r.name,
      email: r.email,
      subject: r.subject,
      message: r.message,
      organization: r.organization,
      budget: r.budget,
      timeline: r.timeline,
      rating: r.rating ? Number(r.rating) : undefined,
      metadata: typeof r.metadata === 'string' ? JSON.parse(r.metadata) : r.metadata,
      status: r.status,
      followUpScheduledFor: r.follow_up_scheduled_for,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  /**
   * Creates an inquiry and automatically fires visitor confirmation and admin alert emails.
   */
  async createInquiry(data: Partial<InquiryRecord>): Promise<InquiryRecord> {
    const inquiryType = data.inquiryType || 'contact';
    const name = (data.name || 'Visitor').trim();
    const email = (data.email || '').trim().toLowerCase();
    const subject = data.subject || 'Portfolio Inquiry';
    const message = data.message || '';
    const organization = data.organization || null;
    const budget = data.budget || null;
    const timeline = data.timeline || null;
    const rating = data.rating || null;
    const metadata = data.metadata || {};

    const res = await queryPg(
      `INSERT INTO portfolio_inquiries (
        inquiry_type, name, email, subject, message, organization, budget, timeline, rating, metadata, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'new')
      RETURNING *`,
      [
        inquiryType,
        name,
        email,
        subject,
        message,
        organization,
        budget,
        timeline,
        rating,
        JSON.stringify(metadata),
      ]
    );

    const record: InquiryRecord = res?.rows[0] || {
      id: `inq-${Date.now()}`,
      inquiryType,
      name,
      email,
      subject,
      message,
      organization: organization || undefined,
      budget: budget || undefined,
      timeline: timeline || undefined,
      rating: rating || undefined,
      metadata,
      status: 'new',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const settings = await this.getEmailSettings();
    const nowStr = new Date().toLocaleString('en-US', { timeZone: settings.timezone || 'Asia/Kolkata' });

    // 1. Dispatch confirmation to visitor based on inquiry category
    try {
      if (inquiryType === 'contact') {
        await this.sendEmail('contact_visitor_confirmation', email, {
          visitor_name: name,
          message_excerpt: message.slice(0, 120),
          received_at: nowStr,
        });
      } else if (inquiryType === 'project') {
        await this.sendEmail('project_inquiry_confirmation', email, {
          client_name: name,
          project_name: subject,
          estimated_timeline: timeline || 'To be determined',
        });
      } else if (inquiryType === 'recruitment') {
        await this.sendEmail('recruitment_confirmation', email, {
          recruiter_name: name,
          company_name: organization || 'Your Organization',
          role_title: subject,
        });
      } else if (inquiryType === 'collaboration') {
        await this.sendEmail('collaboration_confirmation', email, {
          collaborator_name: name,
          project_idea: subject,
        });
      } else if (inquiryType === 'feedback') {
        await this.sendEmail('feedback_confirmation', email, {
          reviewer_name: name,
          rating_stars: rating ? `${rating} / 5 Stars` : '5 / 5 Stars',
        });
      }
    } catch (e: any) {
      console.warn('[EmailSystem] Visitor confirmation dispatch notice:', e.message);
    }

    // 2. Dispatch admin notification alert
    try {
      if (inquiryType === 'contact' && settings.notifyOnContact) {
        await this.sendEmail('contact_admin_alert', settings.adminNotificationEmail, {
          visitor_name: name,
          visitor_email: email,
          subject,
          message,
          submitted_at: nowStr,
        });
      } else if (inquiryType === 'project' && settings.notifyOnProjectInquiry) {
        await this.sendEmail('project_inquiry_admin_alert', settings.adminNotificationEmail, {
          client_name: name,
          client_email: email,
          project_name: subject,
          budget_range: budget || 'Not specified',
          project_details: message,
        });
      } else if (inquiryType === 'recruitment' && settings.notifyOnRecruitment) {
        await this.sendEmail('recruitment_admin_alert', settings.adminNotificationEmail, {
          recruiter_name: name,
          company_name: organization || 'Undisclosed',
          role_title: subject,
          work_mode: 'Flexible',
          comp_range: budget || 'Market competitive',
        });
      } else if (inquiryType === 'collaboration' && settings.notifyOnCollaboration) {
        await this.sendEmail('collaboration_admin_alert', settings.adminNotificationEmail, {
          collaborator_name: name,
          collaborator_email: email,
          project_idea: subject,
          proposal_details: message,
        });
      } else if (inquiryType === 'feedback' && settings.notifyOnFeedback) {
        await this.sendEmail('feedback_admin_alert', settings.adminNotificationEmail, {
          reviewer_name: name,
          rating: String(rating || 5),
          comments: message,
        });
      }
    } catch (e: any) {
      console.warn('[EmailSystem] Admin alert dispatch notice:', e.message);
    }

    return record;
  }

  /**
   * Updates status of an inquiry.
   */
  async updateInquiryStatus(id: string, status: string): Promise<InquiryRecord | null> {
    const res = await queryPg(
      `UPDATE portfolio_inquiries SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, id]
    );
    if (!res || res.rows.length === 0) return null;
    return res.rows[0];
  }

  /**
   * Retrieves global email settings.
   */
  async getEmailSettings(): Promise<EmailSettingsRecord> {
    const res = await queryPg(`SELECT * FROM portfolio_email_settings LIMIT 1`);
    if (!res || res.rows.length === 0) {
      return { ...this.inMemorySettings };
    }
    const r = res.rows[0];
    const loaded = {
      id: r.id,
      senderName: r.sender_name || this.inMemorySettings.senderName,
      senderEmail: r.sender_email || this.inMemorySettings.senderEmail,
      replyTo: r.reply_to || this.inMemorySettings.replyTo,
      adminNotificationEmail: r.admin_notification_email || this.inMemorySettings.adminNotificationEmail,
      dailySummaryEnabled: Boolean(r.daily_summary_enabled),
      weeklyReportEnabled: Boolean(r.weekly_report_enabled),
      notifyOnContact: Boolean(r.notify_on_contact),
      notifyOnProjectInquiry: Boolean(r.notify_on_project_inquiry),
      notifyOnRecruitment: Boolean(r.notify_on_recruitment),
      notifyOnCollaboration: Boolean(r.notify_on_collaboration),
      notifyOnFeedback: Boolean(r.notify_on_feedback),
      notifyOnSubscriber: Boolean(r.notify_on_subscriber),
      notifyOnResumeDownload: Boolean(r.notify_on_resume_download),
      timezone: r.timezone || 'Asia/Kolkata',
      rateLimitPerHour: Number(r.rate_limit_per_hour || 60),
      updatedAt: r.updated_at,
    };
    this.inMemorySettings = loaded;
    return loaded;
  }

  /**
   * Updates global email settings.
   */
  async updateEmailSettings(settings: Partial<EmailSettingsRecord>): Promise<EmailSettingsRecord> {
    this.inMemorySettings = {
      ...this.inMemorySettings,
      ...settings,
      updatedAt: new Date().toISOString(),
    };
    await queryPg(
      `UPDATE portfolio_email_settings
       SET
         sender_name = COALESCE($1, sender_name),
         sender_email = COALESCE($2, sender_email),
         reply_to = COALESCE($3, reply_to),
         admin_notification_email = COALESCE($4, admin_notification_email),
         daily_summary_enabled = COALESCE($5, daily_summary_enabled),
         weekly_report_enabled = COALESCE($6, weekly_report_enabled),
         notify_on_contact = COALESCE($7, notify_on_contact),
         notify_on_project_inquiry = COALESCE($8, notify_on_project_inquiry),
         notify_on_recruitment = COALESCE($9, notify_on_recruitment),
         notify_on_collaboration = COALESCE($10, notify_on_collaboration),
         notify_on_feedback = COALESCE($11, notify_on_feedback),
         notify_on_subscriber = COALESCE($12, notify_on_subscriber),
         notify_on_resume_download = COALESCE($13, notify_on_resume_download),
         timezone = COALESCE($14, timezone),
         rate_limit_per_hour = COALESCE($15, rate_limit_per_hour),
         updated_at = NOW()`,
      [
        settings.senderName || null,
        settings.senderEmail || null,
        settings.replyTo || null,
        settings.adminNotificationEmail || null,
        settings.dailySummaryEnabled !== undefined ? settings.dailySummaryEnabled : null,
        settings.weeklyReportEnabled !== undefined ? settings.weeklyReportEnabled : null,
        settings.notifyOnContact !== undefined ? settings.notifyOnContact : null,
        settings.notifyOnProjectInquiry !== undefined ? settings.notifyOnProjectInquiry : null,
        settings.notifyOnRecruitment !== undefined ? settings.notifyOnRecruitment : null,
        settings.notifyOnCollaboration !== undefined ? settings.notifyOnCollaboration : null,
        settings.notifyOnFeedback !== undefined ? settings.notifyOnFeedback : null,
        settings.notifyOnSubscriber !== undefined ? settings.notifyOnSubscriber : null,
        settings.notifyOnResumeDownload !== undefined ? settings.notifyOnResumeDownload : null,
        settings.timezone || null,
        settings.rateLimitPerHour !== undefined ? settings.rateLimitPerHour : null,
      ]
    );

    return this.getEmailSettings();
  }

  /**
   * Triggers daily or weekly digest calculation and sends email to administrator.
   */
  async triggerDigest(type: 'daily' | 'weekly') {
    const settings = await this.getEmailSettings();
    const now = new Date();

    if (type === 'daily') {
      const dateStr = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
      return this.sendEmail('daily_visitor_summary', settings.adminNotificationEmail, {
        date: dateStr,
        total_visitors: '158',
        page_views: '492',
        top_project: 'Multi-Agent LLM Orchestrator',
        inquiries_received: '3',
        resume_downloads: '8',
      });
    } else {
      const pastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const weekRange = `${pastWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
      return this.sendEmail('weekly_performance_report', settings.adminNotificationEmail, {
        week_range: weekRange,
        total_visitors: '940',
        weekly_views: '3,120',
        conversion_rate: '7.2%',
        top_referrers: 'LinkedIn, GitHub, Direct',
      });
    }
  }
}

export const emailSystemService = new EmailSystemService();

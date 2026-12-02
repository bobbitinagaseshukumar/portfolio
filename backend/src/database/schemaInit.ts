import { getPgPool, queryPg } from './client';

/**
 * Ensures all required database tables exist in PostgreSQL with proper constraints and indexes.
 * Runs non-destructively on server boot to guarantee zero foreign-key or missing table errors.
 */
export async function initDatabaseSchemas(): Promise<void> {
  try {
    // 1. Core Auth & Admin tables
    await queryPg(`
      CREATE TABLE IF NOT EXISTS public.admin_profiles (
        id UUID PRIMARY KEY DEFAULT '00000000-0000-0000-0000-000000000001',
        email VARCHAR(255) NOT NULL UNIQUE,
        full_name VARCHAR(255) NOT NULL DEFAULT 'Naga Seshu Kumar',
        role VARCHAR(50) NOT NULL DEFAULT 'super_admin',
        password_hash TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      ALTER TABLE IF EXISTS public.admin_profiles
        ADD COLUMN IF NOT EXISTS role VARCHAR(50) NOT NULL DEFAULT 'super_admin';

      UPDATE public.admin_profiles
      SET is_active = true
      WHERE LOWER(email) = 'nagaseshukumarbobbiti@gmail.com';

      CREATE TABLE IF NOT EXISTS public.admin_otps (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        admin_id UUID,
        email VARCHAR(255) NOT NULL,
        transaction_id VARCHAR(100) NOT NULL UNIQUE,
        otp_hash VARCHAR(255) NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        max_attempts INTEGER NOT NULL DEFAULT 5,
        resend_available_at TIMESTAMPTZ NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        is_verified BOOLEAN NOT NULL DEFAULT false,
        ip_address VARCHAR(100),
        user_agent TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_admin_otps_transaction_id ON public.admin_otps(transaction_id);
      CREATE INDEX IF NOT EXISTS idx_admin_otps_email ON public.admin_otps(email);
      CREATE INDEX IF NOT EXISTS idx_admin_otps_expires_at ON public.admin_otps(expires_at);

      CREATE TABLE IF NOT EXISTS public.admin_sessions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        admin_id UUID,
        session_token_hash VARCHAR(255) NOT NULL UNIQUE,
        ip_address VARCHAR(100),
        user_agent TEXT,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_admin_sessions_token_hash ON public.admin_sessions(session_token_hash);
      CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at ON public.admin_sessions(expires_at);

      CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        admin_id UUID,
        action VARCHAR(100) NOT NULL,
        resource_type VARCHAR(100) NOT NULL,
        details JSONB,
        ip_address VARCHAR(100),
        user_agent TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      -- 2. Complete Portfolio Email System tables
      CREATE TABLE IF NOT EXISTS public.portfolio_email_templates (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        template_id VARCHAR(100) NOT NULL UNIQUE,
        category VARCHAR(50) NOT NULL,
        name VARCHAR(255) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        preview_text TEXT,
        html_body TEXT NOT NULL,
        plain_body TEXT NOT NULL,
        variables_schema JSONB NOT NULL DEFAULT '[]'::jsonb,
        trigger_event VARCHAR(100) NOT NULL,
        is_enabled BOOLEAN NOT NULL DEFAULT true,
        requires_admin_approval BOOLEAN NOT NULL DEFAULT false,
        total_sent INTEGER NOT NULL DEFAULT 0,
        last_sent_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_email_templates_category ON public.portfolio_email_templates(category);

      CREATE TABLE IF NOT EXISTS public.portfolio_email_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        template_id VARCHAR(100),
        recipient VARCHAR(255) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'sent',
        provider VARCHAR(50) NOT NULL DEFAULT 'brevo',
        message_id VARCHAR(255),
        error_message TEXT,
        metadata JSONB DEFAULT '{}'::jsonb,
        retry_count INTEGER NOT NULL DEFAULT 0,
        sent_at TIMESTAMPTZ DEFAULT NOW(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_email_logs_recipient ON public.portfolio_email_logs(recipient);
      CREATE INDEX IF NOT EXISTS idx_email_logs_status ON public.portfolio_email_logs(status);
      CREATE INDEX IF NOT EXISTS idx_email_logs_created_at ON public.portfolio_email_logs(created_at DESC);

      CREATE TABLE IF NOT EXISTS public.portfolio_subscribers (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) NOT NULL UNIQUE,
        full_name VARCHAR(255),
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        confirmation_token VARCHAR(255) UNIQUE,
        confirmed_at TIMESTAMPTZ,
        preferences JSONB NOT NULL DEFAULT '{"projects": true, "newsletter": true, "articles": true}'::jsonb,
        source VARCHAR(100) NOT NULL DEFAULT 'homepage',
        consent_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        unsubscribe_token VARCHAR(255) NOT NULL UNIQUE,
        unsubscribed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_subscribers_status ON public.portfolio_subscribers(status);

      CREATE TABLE IF NOT EXISTS public.portfolio_inquiries (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        inquiry_type VARCHAR(50) NOT NULL DEFAULT 'contact',
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        subject VARCHAR(255),
        message TEXT NOT NULL,
        organization VARCHAR(255),
        budget VARCHAR(100),
        timeline VARCHAR(100),
        rating INTEGER,
        metadata JSONB DEFAULT '{}'::jsonb,
        status VARCHAR(50) NOT NULL DEFAULT 'new',
        follow_up_scheduled_for TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_inquiries_type ON public.portfolio_inquiries(inquiry_type);
      CREATE INDEX IF NOT EXISTS idx_inquiries_status ON public.portfolio_inquiries(status);
      CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON public.portfolio_inquiries(created_at DESC);

      CREATE TABLE IF NOT EXISTS public.portfolio_email_settings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        sender_name VARCHAR(255) NOT NULL DEFAULT 'Naga Seshu Kumar',
        sender_email VARCHAR(255) NOT NULL DEFAULT 'nagaseshukumarbobbiti@gmail.com',
        reply_to VARCHAR(255) NOT NULL DEFAULT 'nagaseshukumarbobbiti@gmail.com',
        admin_notification_email VARCHAR(255) NOT NULL DEFAULT 'nagaseshukumarbobbiti@gmail.com',
        daily_summary_enabled BOOLEAN NOT NULL DEFAULT true,
        weekly_report_enabled BOOLEAN NOT NULL DEFAULT true,
        notify_on_contact BOOLEAN NOT NULL DEFAULT true,
        notify_on_project_inquiry BOOLEAN NOT NULL DEFAULT true,
        notify_on_recruitment BOOLEAN NOT NULL DEFAULT true,
        notify_on_collaboration BOOLEAN NOT NULL DEFAULT true,
        notify_on_feedback BOOLEAN NOT NULL DEFAULT true,
        notify_on_subscriber BOOLEAN NOT NULL DEFAULT true,
        notify_on_resume_download BOOLEAN NOT NULL DEFAULT true,
        timezone VARCHAR(100) NOT NULL DEFAULT 'Asia/Kolkata',
        rate_limit_per_hour INTEGER NOT NULL DEFAULT 60,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      -- Ensure default single row in settings
      INSERT INTO public.portfolio_email_settings (
        sender_name, sender_email, reply_to, admin_notification_email
      )
      SELECT 'Naga Seshu Kumar', 'nagaseshukumarbobbiti@gmail.com', 'nagaseshukumarbobbiti@gmail.com', 'nagaseshukumarbobbiti@gmail.com'
      WHERE NOT EXISTS (SELECT 1 FROM public.portfolio_email_settings);
    `);
    console.log('[Schema] Database schemas verified and initialized successfully.');

    // Seed default portfolio email templates
    const { seedEmailTemplates } = await import('../modules/emailSystem/schema.js');
    await seedEmailTemplates();

    // Ensure normalized visual website editor persistence tables
    const { ensureWebsiteEditorSchema } = await import('./websiteEditorSchema.js');
    const { ensureMediaAndAppearanceSchema } = await import('./mediaAppearanceSchema.js');
    const { ensureAdvancedModulesSchema } = await import('./advancedModulesSchema.js');
    const pool = getPgPool();
    if (pool) {
      await ensureWebsiteEditorSchema(pool);
      await ensureMediaAndAppearanceSchema(pool);
      await ensureAdvancedModulesSchema(pool);
    }
  } catch (err: any) {
    console.warn('[Schema Warning] Schema auto-init encountered an issue:', err?.message);
  }
}

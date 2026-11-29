-- ==============================================================================
-- MODULE 26: COMPLETE BACKUP, RESTORE, DATA EXPORT & DISASTER RECOVERY SYSTEM
-- Migration: 20261129000026_backup_and_recovery.sql
-- Description: Establishes backup metadata registry, restore execution tracking,
-- disaster recovery points, automated schedules, and security audit logging.
-- ==============================================================================

-- 1. Main Backups Table
CREATE TABLE IF NOT EXISTS public.backups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  backup_type VARCHAR(30) NOT NULL CHECK (backup_type IN ('full', 'selective', 'scheduled', 'recovery_point')),
  status VARCHAR(30) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'failed', 'verified')),
  categories JSONB NOT NULL DEFAULT '[]'::JSONB,
  is_recovery_point BOOLEAN NOT NULL DEFAULT false,
  storage_path TEXT,
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  checksum_sha256 VARCHAR(64),
  record_counts JSONB NOT NULL DEFAULT '{}'::JSONB,
  file_references JSONB NOT NULL DEFAULT '[]'::JSONB,
  integrity_status VARCHAR(30) NOT NULL DEFAULT 'unverified' CHECK (integrity_status IN ('unverified', 'verified', 'corrupt', 'warning')),
  integrity_details JSONB NOT NULL DEFAULT '{}'::JSONB,
  verified_at TIMESTAMPTZ,
  payload JSONB,
  created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  error_message TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_backups_status ON public.backups(status);
CREATE INDEX IF NOT EXISTS idx_backups_type ON public.backups(backup_type);
CREATE INDEX IF NOT EXISTS idx_backups_recovery_point ON public.backups(is_recovery_point);
CREATE INDEX IF NOT EXISTS idx_backups_created_at ON public.backups(created_at DESC);

-- 2. Restore Operations Table
CREATE TABLE IF NOT EXISTS public.backup_restore_operations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_id UUID REFERENCES public.backups(id) ON DELETE SET NULL,
  operation_type VARCHAR(30) NOT NULL CHECK (operation_type IN ('full_restore', 'selective_restore', 'settings_restore', 'rollback')),
  pre_restore_recovery_point_id UUID REFERENCES public.backups(id) ON DELETE SET NULL,
  target_categories JSONB NOT NULL DEFAULT '[]'::JSONB,
  status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'failed', 'rolled_back')),
  affected_counts JSONB NOT NULL DEFAULT '{}'::JSONB,
  validation_report JSONB NOT NULL DEFAULT '{}'::JSONB,
  error_message TEXT,
  initiated_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_restore_ops_status ON public.backup_restore_operations(status);
CREATE INDEX IF NOT EXISTS idx_restore_ops_created ON public.backup_restore_operations(created_at DESC);

-- 3. Backup Schedule & Policy Configuration Table
CREATE TABLE IF NOT EXISTS public.backup_schedules (
  id VARCHAR(50) PRIMARY KEY DEFAULT 'primary_schedule',
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  frequency VARCHAR(20) NOT NULL DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  backup_type VARCHAR(30) NOT NULL DEFAULT 'full' CHECK (backup_type IN ('full', 'selective')),
  categories JSONB NOT NULL DEFAULT '["all"]'::JSONB,
  retention_days INTEGER NOT NULL DEFAULT 30 CHECK (retention_days >= 1 AND retention_days <= 365),
  max_backup_count INTEGER NOT NULL DEFAULT 15 CHECK (max_backup_count >= 3 AND max_backup_count <= 100),
  auto_verify BOOLEAN NOT NULL DEFAULT true,
  last_run_at TIMESTAMPTZ,
  last_run_status VARCHAR(20) DEFAULT 'none' CHECK (last_run_status IN ('success', 'failed', 'running', 'none')),
  last_run_message TEXT,
  next_run_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '1 day'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default backup schedule if not exists
INSERT INTO public.backup_schedules (id, is_enabled, frequency, backup_type, categories, retention_days, max_backup_count, auto_verify, next_run_at)
VALUES ('primary_schedule', true, 'daily', 'full', '["all"]'::JSONB, 30, 15, true, NOW() + INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

-- 4. Backup & Recovery Audit Trail Table
CREATE TABLE IF NOT EXISTS public.backup_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action VARCHAR(50) NOT NULL CHECK (action IN ('BACKUP_CREATED', 'BACKUP_VERIFIED', 'BACKUP_DOWNLOADED', 'BACKUP_DELETED', 'RESTORE_INITIATED', 'RESTORE_COMPLETED', 'RESTORE_FAILED', 'EXPORT_GENERATED', 'SCHEDULE_UPDATED', 'SCHEDULE_TRIGGERED')),
  backup_id UUID,
  performed_by VARCHAR(255) NOT NULL DEFAULT 'admin',
  details JSONB NOT NULL DEFAULT '{}'::JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_backup_audit_created ON public.backup_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_backup_audit_action ON public.backup_audit_logs(action);

-- Enable RLS
ALTER TABLE public.backups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_restore_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_audit_logs ENABLE ROW LEVEL SECURITY;

-- Service role bypass policies for robust administrative operation
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'backups' AND policyname = 'service_role_backups') THEN
    CREATE POLICY service_role_backups ON public.backups FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'backup_restore_operations' AND policyname = 'service_role_restores') THEN
    CREATE POLICY service_role_restores ON public.backup_restore_operations FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'backup_schedules' AND policyname = 'service_role_schedules') THEN
    CREATE POLICY service_role_schedules ON public.backup_schedules FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'backup_audit_logs' AND policyname = 'service_role_audit') THEN
    CREATE POLICY service_role_audit ON public.backup_audit_logs FOR ALL TO service_role USING (true) WITH CHECK (true);
  END IF;
END $$;

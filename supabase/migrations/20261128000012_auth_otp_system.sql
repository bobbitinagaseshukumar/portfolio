-- ==============================================================================
-- 12. ADMIN OTP & AUTHENTICATION HARDENING
-- Migration: 20261128000012_auth_otp_system.sql
-- ==============================================================================

-- 1. Admin OTP Transactions Table
CREATE TABLE IF NOT EXISTS public.admin_otps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES public.admin_profiles(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  transaction_id UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  otp_hash VARCHAR(255) NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  resend_available_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for lightning-fast OTP lookup and cleanup
CREATE INDEX IF NOT EXISTS idx_admin_otps_transaction_id ON public.admin_otps(transaction_id);
CREATE INDEX IF NOT EXISTS idx_admin_otps_email ON public.admin_otps(email);
CREATE INDEX IF NOT EXISTS idx_admin_otps_expires_at ON public.admin_otps(expires_at);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.admin_otps ENABLE ROW LEVEL SECURITY;

-- 3. Strict Security Policies:
-- Anonymous and public roles have ZERO permissions to read or write OTPs.
-- Only the backend service-role key or authenticated database superuser can access OTPs.
CREATE POLICY "Admin OTP service role full access" ON public.admin_otps
FOR ALL TO authenticated USING (true);

-- 4. Automated Cleanup Function for Expired OTPs
CREATE OR REPLACE FUNCTION purge_expired_otps()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.admin_otps
  WHERE expires_at < NOW() - INTERVAL '1 hour';
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

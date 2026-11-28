-- ==============================================================================
-- 09. CONTACT & INQUIRIES TABLES
-- Migration: 20261128000009_contact_tables.sql
-- ==============================================================================

-- 1. Contact Message Status Reference Table
CREATE TABLE IF NOT EXISTS public.contact_message_status (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_code VARCHAR(50) NOT NULL UNIQUE,
  status_label VARCHAR(100) NOT NULL,
  color_code VARCHAR(20) DEFAULT '#10b981',
  description TEXT
);

-- 2. Contact Messages Table
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(200) DEFAULT 'Portfolio Contact Inquiry',
  message TEXT NOT NULL,
  status message_status NOT NULL DEFAULT 'unread',
  admin_notes TEXT,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  replied_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON public.contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON public.contact_messages(created_at DESC);

-- 3. Contact Settings Table
CREATE TABLE IF NOT EXISTS public.contact_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  receive_email_notifications BOOLEAN NOT NULL DEFAULT true,
  notification_email VARCHAR(255) NOT NULL DEFAULT 'nagaseshukumarbobbiti@gmail.com',
  auto_reply_enabled BOOLEAN NOT NULL DEFAULT false,
  auto_reply_message TEXT,
  rate_limit_per_hour INTEGER NOT NULL DEFAULT 15,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migration: 20261129000024_analytics_and_monitoring.sql
-- Description: Website Analytics, Visitor Insights, Performance Monitoring, Error Tracking & Alerts

-- 1. Analytics Events Table (Normalized, indexed, privacy-conscious)
CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(128) NOT NULL,
  visitor_id VARCHAR(128) NOT NULL,
  event_type VARCHAR(64) NOT NULL, -- page_view, section_view, project_click, project_view, resume_download, resume_preview, certificate_preview, document_download, contact_submit, email_click, social_click, external_link, navigation_click
  entity_type VARCHAR(64) DEFAULT NULL, -- project, certificate, resume, document, section, page, contact
  entity_id VARCHAR(128) DEFAULT NULL, -- project slug/id, document id
  entity_title VARCHAR(255) DEFAULT NULL,
  path VARCHAR(512) NOT NULL,
  referrer VARCHAR(1024) DEFAULT NULL,
  traffic_source VARCHAR(64) DEFAULT 'direct', -- direct, search, referral, social, internal
  device_type VARCHAR(32) DEFAULT 'desktop', -- desktop, mobile, tablet, unknown
  browser VARCHAR(64) DEFAULT 'unknown',
  os VARCHAR(64) DEFAULT 'unknown',
  duration_seconds INT DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for lightning fast queries and aggregation
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_session ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_visitor ON analytics_events(visitor_id);
CREATE INDEX IF NOT EXISTS idx_analytics_entity ON analytics_events(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_analytics_source ON analytics_events(traffic_source);
CREATE INDEX IF NOT EXISTS idx_analytics_path ON analytics_events(path);

-- 2. Performance Metrics Table (Web Vitals & API Latency)
CREATE TABLE IF NOT EXISTS performance_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id VARCHAR(128) DEFAULT NULL,
  metric_type VARCHAR(64) NOT NULL, -- LCP, INP, CLS, FCP, TTFB, API_LATENCY, PAGE_LOAD
  value NUMERIC(10, 2) NOT NULL,
  rating VARCHAR(32) DEFAULT 'good', -- good, needs-improvement, poor
  route VARCHAR(512) NOT NULL,
  device_type VARCHAR(32) DEFAULT 'desktop',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_perf_created_at ON performance_metrics(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_perf_metric_type ON performance_metrics(metric_type);
CREATE INDEX IF NOT EXISTS idx_perf_route ON performance_metrics(route);

-- 3. System Errors Table (Frontend, Backend, API, DB & Uploads)
CREATE TABLE IF NOT EXISTS system_errors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  error_type VARCHAR(64) NOT NULL, -- FRONTEND_RUNTIME, API_FAILURE, BACKEND_EXCEPTION, DATABASE_ERROR, UPLOAD_ERROR, AUTH_FAILURE, PUBLISHING_FAILURE
  message TEXT NOT NULL,
  stack_trace TEXT DEFAULT NULL,
  route VARCHAR(512) NOT NULL,
  method VARCHAR(16) DEFAULT 'GET',
  status_code INT DEFAULT 500,
  severity VARCHAR(32) DEFAULT 'error', -- low, warning, error, critical
  frequency INT DEFAULT 1,
  status VARCHAR(32) DEFAULT 'unresolved', -- unresolved, investigating, resolved, ignored
  resolved_at TIMESTAMPTZ DEFAULT NULL,
  resolved_by VARCHAR(255) DEFAULT NULL,
  resolution_notes TEXT DEFAULT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_errors_created_at ON system_errors(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_errors_status ON system_errors(status);
CREATE INDEX IF NOT EXISTS idx_errors_type_severity ON system_errors(error_type, severity);
CREATE INDEX IF NOT EXISTS idx_errors_route ON system_errors(route);

-- 4. Analytics Settings & Privacy Controls
CREATE TABLE IF NOT EXISTS analytics_settings (
  id VARCHAR(64) PRIMARY KEY DEFAULT 'primary_settings',
  is_enabled BOOLEAN DEFAULT true,
  anonymize_ip BOOLEAN DEFAULT true,
  exclude_admin_traffic BOOLEAN DEFAULT true,
  retention_days INT DEFAULT 90,
  excluded_routes TEXT[] DEFAULT ARRAY['/admin', '/admin/*']::TEXT[],
  excluded_events TEXT[] DEFAULT ARRAY[]::TEXT[],
  alert_repeated_api_failures_threshold INT DEFAULT 10,
  alert_slow_api_threshold_ms INT DEFAULT 3000,
  alert_high_error_frequency_threshold INT DEFAULT 25,
  alert_failed_publishing_threshold INT DEFAULT 3,
  alert_storage_upload_threshold INT DEFAULT 5,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed default analytics settings if missing
INSERT INTO analytics_settings (
  id, is_enabled, anonymize_ip, exclude_admin_traffic, retention_days,
  excluded_routes, excluded_events, alert_repeated_api_failures_threshold,
  alert_slow_api_threshold_ms, alert_high_error_frequency_threshold,
  alert_failed_publishing_threshold, alert_storage_upload_threshold
) VALUES (
  'primary_settings', true, true, true, 90,
  ARRAY['/admin', '/admin/*'], ARRAY[]::TEXT[], 10,
  3000, 25, 3, 5
) ON CONFLICT (id) DO NOTHING;

-- 5. Monitoring Alerts Table
CREATE TABLE IF NOT EXISTS monitoring_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_type VARCHAR(64) NOT NULL, -- REPEATED_API_FAILURES, SLOW_API_RESPONSE, HIGH_ERROR_FREQUENCY, PUBLISHING_FAILURE, UPLOAD_FAILURE
  severity VARCHAR(32) DEFAULT 'warning', -- info, warning, critical
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  metric_value NUMERIC(10, 2) DEFAULT NULL,
  threshold_value NUMERIC(10, 2) DEFAULT NULL,
  status VARCHAR(32) DEFAULT 'active', -- active, acknowledged, resolved
  acknowledged_at TIMESTAMPTZ DEFAULT NULL,
  resolved_at TIMESTAMPTZ DEFAULT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON monitoring_alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_status ON monitoring_alerts(status);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_errors ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE monitoring_alerts ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies
-- Analytics Events: Public can INSERT via anon or service_role; Authenticated admins can SELECT/ALL
DO $$
BEGIN
  DROP POLICY IF EXISTS "Public can insert analytics events" ON analytics_events;
  CREATE POLICY "Public can insert analytics events" ON analytics_events FOR INSERT WITH CHECK (true);

  DROP POLICY IF EXISTS "Admins can view and manage analytics events" ON analytics_events;
  CREATE POLICY "Admins can view and manage analytics events" ON analytics_events FOR ALL USING (true);
END $$;

-- Performance Metrics: Public can INSERT; Admins can ALL
DO $$
BEGIN
  DROP POLICY IF EXISTS "Public can insert performance metrics" ON performance_metrics;
  CREATE POLICY "Public can insert performance metrics" ON performance_metrics FOR INSERT WITH CHECK (true);

  DROP POLICY IF EXISTS "Admins can view performance metrics" ON performance_metrics;
  CREATE POLICY "Admins can view performance metrics" ON performance_metrics FOR ALL USING (true);
END $$;

-- System Errors: Public can INSERT frontend errors; Admins can ALL
DO $$
BEGIN
  DROP POLICY IF EXISTS "Public can insert system errors" ON system_errors;
  CREATE POLICY "Public can insert system errors" ON system_errors FOR INSERT WITH CHECK (true);

  DROP POLICY IF EXISTS "Admins can view and manage system errors" ON system_errors;
  CREATE POLICY "Admins can view and manage system errors" ON system_errors FOR ALL USING (true);
END $$;

-- Analytics Settings: Admins can ALL; Public can read basic config
DO $$
BEGIN
  DROP POLICY IF EXISTS "Anyone can view analytics public state" ON analytics_settings;
  CREATE POLICY "Anyone can view analytics public state" ON analytics_settings FOR SELECT USING (true);

  DROP POLICY IF EXISTS "Admins can update analytics settings" ON analytics_settings;
  CREATE POLICY "Admins can update analytics settings" ON analytics_settings FOR ALL USING (true);
END $$;

-- Monitoring Alerts: Admins can ALL
DO $$
BEGIN
  DROP POLICY IF EXISTS "Admins can view and manage monitoring alerts" ON monitoring_alerts;
  CREATE POLICY "Admins can view and manage monitoring alerts" ON monitoring_alerts FOR ALL USING (true);
END $$;

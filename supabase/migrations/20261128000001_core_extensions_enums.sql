-- ==============================================================================
-- 01. CORE EXTENSIONS, ENUMS & UTILITY FUNCTIONS
-- Migration: 20261128000001_core_extensions_enums.sql
-- ==============================================================================

-- Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum: Content Publishing Status
DO $$ BEGIN
  CREATE TYPE content_status AS ENUM ('draft', 'published', 'archived', 'hidden');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Enum: Administrator Role Types
DO $$ BEGIN
  CREATE TYPE admin_role_type AS ENUM ('super_admin', 'editor', 'viewer');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Enum: Skill Proficiency Level
DO $$ BEGIN
  CREATE TYPE proficiency_level AS ENUM ('beginner', 'intermediate', 'advanced', 'expert');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Enum: Inbound Message Status
DO $$ BEGIN
  CREATE TYPE message_status AS ENUM ('unread', 'read', 'archived', 'replied');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Enum: Document Visibility
DO $$ BEGIN
  CREATE TYPE document_visibility AS ENUM ('public', 'private', 'restricted');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Utility Function: Automatic updated_at trigger
CREATE OR REPLACE FUNCTION trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

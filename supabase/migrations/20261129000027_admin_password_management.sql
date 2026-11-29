-- ==============================================================================
-- MODULE 27: ADMIN PASSWORD MANAGEMENT & DATABASE SYNCHRONIZATION
-- Migration: 20261129000027_admin_password_management.sql
-- Description: Adds password_hash column to admin_profiles for persistent,
-- cryptographically secure password storage and updates.
-- ==============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'admin_profiles' AND column_name = 'password_hash'
  ) THEN
    ALTER TABLE public.admin_profiles ADD COLUMN password_hash VARCHAR(255);
  END IF;
END $$;

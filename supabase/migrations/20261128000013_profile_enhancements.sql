-- ==============================================================================
-- 13. PROFILE ENHANCEMENTS & PUBLISHING WORKFLOW
-- Migration: 20261128000013_profile_enhancements.sql
-- ==============================================================================

-- 1. Extend profiles table with Prompt 7 requirements
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS short_intro TEXT,
  ADD COLUMN IF NOT EXISTS about_heading TEXT DEFAULT 'About Me',
  ADD COLUMN IF NOT EXISTS about_description TEXT,
  ADD COLUMN IF NOT EXISTS hero_image_url TEXT,
  ADD COLUMN IF NOT EXISTS background_image_url TEXT,
  ADD COLUMN IF NOT EXISTS availability_status VARCHAR(50) DEFAULT 'Available for Opportunities',
  ADD COLUMN IF NOT EXISTS interests TEXT[] DEFAULT ARRAY['Machine Learning', 'Three.js / WebGL', 'Full-Stack Architecture', 'Algorithms & Optimization'],
  ADD COLUMN IF NOT EXISTS career_objectives TEXT DEFAULT 'Aiming to build scalable, AI-powered applications and immersive real-time 3D web systems.',
  ADD COLUMN IF NOT EXISTS about_visible BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS is_draft BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ DEFAULT NOW();

-- 2. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_published ON public.profiles(is_published);

-- 3. Row Level Security verification
-- Ensure public can read published profiles, but only admins can update/insert
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Public read published profiles'
  ) THEN
    CREATE POLICY "Public read published profiles" ON public.profiles
      FOR SELECT
      TO anon, authenticated
      USING (is_published = true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Admin full access to profiles'
  ) THEN
    CREATE POLICY "Admin full access to profiles" ON public.profiles
      FOR ALL
      TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.admin_profiles
          WHERE admin_profiles.email = auth.email()
            AND admin_profiles.is_active = true
        )
      );
  END IF;
END $$;

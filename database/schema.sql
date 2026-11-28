-- ====================================================================
-- NAGA SESHU KUMAR — PORTFOLIO DATABASE SCHEMA (SUPABASE POSTGRESQL)
-- ====================================================================

-- 1. Profile Table
CREATE TABLE IF NOT EXISTS public.profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT 'Naga Seshu Kumar',
  role TEXT NOT NULL DEFAULT 'Future Full-Stack Software Engineer & AI/ML Enthusiast',
  tagline TEXT NOT NULL DEFAULT 'Crafting high-impact digital experiences with code, math, and cinematic engineering.',
  about TEXT NOT NULL DEFAULT 'I am a passionate Computer Science and Machine Learning student at Vignan Lara Institute of Technology & Science (Batch of 2029, CGPA: 9.2). Driven by curiosity, I build scalable web applications, explore modern full-stack architectures, and solve challenging programming problems.',
  location TEXT NOT NULL DEFAULT 'Andhra Pradesh, India',
  email TEXT NOT NULL DEFAULT 'nagaseshukumarbobbiti@gmail.com',
  github TEXT NOT NULL DEFAULT 'https://github.com/bobbitinagaseshukumar',
  linkedin TEXT DEFAULT 'https://linkedin.com',
  cgpa TEXT NOT NULL DEFAULT '9.2',
  graduation_year TEXT NOT NULL DEFAULT '2029',
  college TEXT NOT NULL DEFAULT 'Vignan Lara Institute of Technology & Science',
  degree TEXT NOT NULL DEFAULT 'B.Tech — CSM (Computer Science & Machine Learning)',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed Initial Profile Record
INSERT INTO public.profile (name, email, college, degree, cgpa, graduation_year, github)
SELECT 'Naga Seshu Kumar', 'nagaseshukumarbobbiti@gmail.com', 'Vignan Lara Institute of Technology & Science', 'B.Tech — CSM (Computer Science & Machine Learning)', '9.2', '2029', 'https://github.com/bobbitinagaseshukumar'
WHERE NOT EXISTS (SELECT 1 FROM public.profile);

-- 2. Skills Table
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  level TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  tech TEXT[] DEFAULT '{}',
  github_url TEXT NOT NULL,
  live_url TEXT,
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Education Table
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution TEXT NOT NULL,
  degree TEXT NOT NULL,
  year TEXT NOT NULL,
  score TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Messages Table
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security (RLS) Setup
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Allow public read access to portfolio data
CREATE POLICY "Allow public read access to profile" ON public.profile FOR SELECT USING (true);
CREATE POLICY "Allow public read access to skills" ON public.skills FOR SELECT USING (true);
CREATE POLICY "Allow public read access to projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Allow public read access to education" ON public.education FOR SELECT USING (true);

-- Allow public to send contact messages
CREATE POLICY "Allow public insert messages" ON public.messages FOR INSERT WITH CHECK (true);

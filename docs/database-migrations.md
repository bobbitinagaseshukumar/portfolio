# Database Migrations Guide

## 1. Directory Structure

All schema changes are tracked as timestamped SQL migrations in `supabase/migrations/`:

```text
supabase/migrations/
├── 20261128000001_core_extensions_enums.sql
├── 20261128000002_admin_auth_tables.sql
├── 20261128000003_profile_tables.sql
├── 20261128000004_education_skills_tables.sql
├── 20261128000005_projects_tech_tables.sql
├── 20261128000006_experience_learning_tables.sql
├── 20261128000007_achievements_certifications_tables.sql
├── 20261128000008_resume_documents_tables.sql
├── 20261128000009_contact_tables.sql
├── 20261128000010_site_config_publishing_tables.sql
├── 20261128000011_row_level_security.sql
└── all_migrations.sql    <-- Consolidated master script for 1-click execution
```

---

## 2. Applying Migrations to Supabase

### Option A: Supabase Dashboard SQL Editor (Recommended & Easiest)
1. Open your project on [supabase.com](https://supabase.com).
2. Navigate to **SQL Editor** in the left sidebar.
3. Open `supabase/migrations/all_migrations.sql`.
4. Copy the entire file and paste it into the SQL Editor.
5. Click **Run**.
6. All 36 tables, indexes, triggers, and RLS policies are created in seconds.

### Option B: Supabase CLI
```bash
# Link your remote Supabase project
supabase link --project-ref your-project-id

# Push all migrations
supabase db push
```

---

## 3. Applying Seed Data
After running migrations:
1. In the Supabase **SQL Editor**, open `supabase/seed/seed.sql`.
2. Click **Run**.
3. Verified developer details for Naga Seshu Kumar (B.Tech CSM 2029, 9.2 CGPA), categories, skills, and settings will be populated safely using `ON CONFLICT DO NOTHING`.

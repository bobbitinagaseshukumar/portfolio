# Supabase Database Setup & Operations Guide

## 1. Prerequisites
- A free account on [supabase.com](https://supabase.com).
- A newly created Supabase project (recommended region: `ap-south-1` Mumbai or `ap-southeast-1` Singapore).

---

## 2. Step-by-Step Setup Instructions

### Step 1: Execute Schema Migrations
1. Go to your Supabase project dashboard $\to$ **SQL Editor**.
2. Click **New Query**.
3. Paste the contents of `supabase/migrations/all_migrations.sql`.
4. Click **Run**.
5. Verify in **Table Editor** that all 36 tables appear with a green shield icon indicating Row Level Security is enabled.

### Step 2: Seed Verified Portfolio Data
1. In the **SQL Editor**, click **New Query**.
2. Paste the contents of `supabase/seed/seed.sql`.
3. Click **Run**.
4. Check the `profiles` table to verify Naga Seshu Kumar's record (CGPA: 9.2, Batch: 2029).

### Step 3: Retrieve Project API Credentials
1. Go to **Project Settings** $\to$ **API**.
2. Copy:
   - **Project URL** (e.g., `https://xyzcompany.supabase.co`)
   - **anon / public key** (Used by frontend and public backend requests)
   - **service_role key** (Secret key! Used ONLY by backend server environment)

### Step 4: Configure Environment Variables

#### In `.env` (Project Root):
```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key
```

#### In `frontend/.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

#### In `backend/.env`:
```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-public-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-secret-key
```

---

## 3. Backup & Recovery Recommendations
- Supabase automatically provides daily database backups for all projects.
- Point-in-time recovery (PITR) is available on Pro tiers.
- For local export backups:
  ```bash
  supabase db dump -f backup_$(date +%Y%m%d).sql
  ```

---

## 4. Common Setup Errors & Solutions
- **Error: `permission denied for schema public`**: Ensure RLS policies are applied using `supabase/migrations/20261128000011_row_level_security.sql`.
- **Error: `JWSError: invalid signature`**: Check that `SUPABASE_ANON_KEY` has not been truncated or copied with trailing spaces.
- **Error: `CORS blocked`**: In Supabase Dashboard $\to$ **Authentication** $\to$ **URL Configuration**, add your frontend domain (e.g. `https://portfolio-kumar-three.vercel.app`).

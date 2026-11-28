# Row Level Security (RLS) & Access Control Specification

## 1. Zero-Trust Security Model

In Supabase PostgreSQL, Row Level Security guarantees that database authorization is enforced at the database engine level, independent of API code or frontend state.

```text
┌─────────────────────────────────────────────────────────────────┐
│                       Incoming Request                          │
└────────────────────────────────┬────────────────────────────────┘
                                 │
                 ┌───────────────┴───────────────┐
                 │ What role does request carry? │
                 └───────────────┬───────────────┘
                                 │
         ┌───────────────────────┴───────────────────────┐
         ▼                                               ▼
   ANONYMOUS ROLE                                 SERVICE ROLE / AUTH
- Read rows with is_published = true          - Bypass RLS via service role
- Read status = 'published' only              - Full CRUD on all tables
- Insert contact_messages (with validation)   - Audit logging & versioning
- CANNOT read admin_*, contact_messages, logs - Token verification via JWT
```

---

## 2. Table-by-Table Policy Definitions

### Public Visitor Permissions
- **Profiles:** `FOR SELECT USING (is_published = true)`
- **Skills:** `FOR SELECT USING (is_published = true)`
- **Projects:** `FOR SELECT USING (status = 'published')`
- **Education:** `FOR SELECT USING (is_published = true)`
- **Experiences:** `FOR SELECT USING (status = 'published')`
- **Achievements:** `FOR SELECT USING (status = 'published')`
- **Certifications:** `FOR SELECT USING (status = 'published')`
- **Resume:** `FOR SELECT USING (is_active = true)`
- **Documents:** `FOR SELECT USING (visibility = 'public' AND status = 'published')`
- **Site Settings:** `FOR SELECT USING (true)`
- **Site Sections:** `FOR SELECT USING (is_enabled = true)`
- **Site Navigation:** `FOR SELECT USING (is_visible = true)`
- **Contact Messages:** `FOR INSERT WITH CHECK (length(name) >= 2 AND length(email) >= 5 AND length(message) >= 5)`

### Anonymous Blocklist (Zero Public Access)
- `admin_roles`
- `admin_role_permissions`
- `admin_profiles`
- `admin_sessions`
- `admin_audit_logs`
- `contact_messages` (SELECT, UPDATE, DELETE are blocked)
- `document_access_logs`
- `content_versions`
- `media_assets`
- Any draft, archived, or hidden records

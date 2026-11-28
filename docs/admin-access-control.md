# Administrator Access Control & Role-Based Permissions

This document defines the Role-Based Access Control (RBAC) model implemented for the portfolio's administrative ecosystem.

---

## 1. Role Definitions

Three distinct administrative roles are codified in the PostgreSQL database and enforced across both the API middleware and database Row Level Security (RLS) policies:

| Role Slug | Role Name | Description | Key Permissions |
| :--- | :--- | :--- | :--- |
| `super_admin` | **Super Administrator** | Full root authority over the entire portfolio system. Owned exclusively by Naga Seshu Kumar. | • Manage admin users & roles<br>• View security audit logs<br>• Full CRUD on all portfolio content<br>• System settings & credentials configuration<br>• Session revocation |
| `editor` | **Content Editor** | Content management authority without access to security configurations. | • Create and edit projects, skills, certificates<br>• Read contact messages<br>• Read-only access to portfolio settings<br>• No access to audit logs or admin users |
| `viewer` | **Portal Viewer** | Read-only auditing role. | • View admin overview analytics<br>• Read published and draft portfolio items<br>• No write or delete permissions |

---

## 2. Server-Side Middleware Enforcement

Role verification occurs in `backend/src/middleware/auth.ts`:

```typescript
// 1. Authentication requirement: validates session token
router.get('/overview', requireAuth, adminController.getOverview);

// 2. Super administrator requirement: verifies role hierarchy
router.get('/audit-logs', requireAuth, requireAdminRole(['super_admin']), adminController.getAuditLogs);
```

When a token is presented via `Authorization: Bearer <token>`:
1. The token is hashed using SHA-256.
2. The hash is looked up in `admin_sessions`.
3. The associated `admin_profiles` record and its linked `admin_roles` are resolved.
4. If `is_active` is false, access is denied (403 Forbidden).
5. The verified user object is mounted onto `req.admin`.

---

## 3. Database Row Level Security (RLS) Mapping

All administrative tables in Supabase PostgreSQL enforce Row Level Security:

```sql
-- Super administrators have unconditional management access
CREATE POLICY "Super Admins Full Access" ON public.admin_profiles
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_roles r
      WHERE r.id = admin_profiles.role_id AND r.slug = 'super-admin'
    )
  );

-- Audit logs are strictly append-only; updates and deletions are blocked
CREATE POLICY "Audit Logs Append Only" ON public.admin_audit_logs
  FOR INSERT
  TO authenticated
  WITH CHECK (true);
```

---

## 4. Allowlist Protection

The application adheres to a zero-trust allowlist approach:
- Self-registration is disabled at all layers.
- An incoming authentication attempt (via either email/password or Google) is evaluated against pre-approved administrator emails.
- Attempts by unlisted accounts trigger an immediate security audit record (`UNAUTHORIZED_LOGIN_ATTEMPT`) and are rejected with a generic message to prevent account enumeration.

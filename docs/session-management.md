# Session Management & Lifecycle Specification

This document details the session token creation, validation, storage, and revocation architecture.

---

## 1. Token Generation & Cryptographic Entropy

Admin session tokens are generated using Node.js's cryptographic pseudo-random number generator:

```typescript
// Generates 32 bytes (256 bits) of entropy formatted as a 64-character hex string
const rawSessionToken = crypto.randomBytes(32).toString('hex');
```

- **Entropy:** 256 bits (exceeds NIST guidelines for secure session identifiers).
- **Collision Probability:** Statistically negligible ($< 10^{-77}$).

---

## 2. Server-Side Hashing & Storage

Raw session tokens are **never stored** in the database or logs.
Only the SHA-256 hash of the session token is recorded:

```typescript
const sessionTokenHash = crypto.createHash('sha256').update(rawSessionToken).digest('hex');
```

In the PostgreSQL `admin_sessions` table:
```sql
CREATE TABLE public.admin_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES public.admin_profiles(id) ON DELETE CASCADE,
  session_token_hash TEXT NOT NULL UNIQUE,
  ip_address TEXT,
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

If the database were ever compromised, an attacker would possess only irreversible hashes, unable to construct the raw session tokens needed to authenticate.

---

## 3. Session Lifespan & Validation

- **Lifespan:** Exactly **24 hours** from issuance.
- **Client Storage:** Handled by `frontend/src/services/authService.ts`:
  - Token is stored in `localStorage` as `seshu_admin_token`.
  - Admin profile metadata is stored as `seshu_admin_user`.
- **Transmission:** Passed with each HTTP request in standard Bearer format:
  ```http
  Authorization: Bearer <session_token>
  ```
  or fallback custom header:
  ```http
  x-admin-token: <session_token>
  ```
- **Validation:**
  - `requireAuth` extracts the token.
  - Computes `SHA-256(token)`.
  - Validates expiry (`expires_at > NOW()`).
  - Verifies account status (`is_active = true`).

---

## 4. Session Revocation (Logout)

Upon calling `POST /api/v1/auth/logout`:
1. The session token hash is deleted from the active cache and `admin_sessions` table.
2. A security audit record (`LOGOUT`) is logged.
3. The client purges local storage.
4. Any subsequent requests presenting that token are immediately rejected with `401 Unauthorized`.

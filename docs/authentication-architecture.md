# Authentication Architecture & Security Specification

This document details the complete authentication, authorization, session management, and verification architecture designed for the personal developer portfolio of **Naga Seshu Kumar**.

---

## 1. Executive Summary & Design Principles

The administrative portal allows management of portfolio content (profile, skills, projects, certificates, and media). Because this is a private personal portfolio:

1. **Zero Public Registration:** No public user accounts can be registered. The application operates strictly on an authorized administrator allowlist model.
2. **Dual-Path Authentication:**
   - **Path A (Google OAuth):** Direct authentication with Google identity, strictly verified against the authorized administrator email allowlist on the server side.
   - **Path B (Password + Cryptographic Email OTP):** Two-factor authentication where password entry initiates a 6-digit numeric OTP dispatched exclusively to the verified administrator email.
3. **Defense-in-Depth:**
   - 256-bit cryptographically secure session tokens stored only as SHA-256 hashes in PostgreSQL.
   - Raw OTP codes are never persisted; only SHA-256 hashes are stored.
   - Constant-time hash verification (`crypto.timingSafeEqual`) to eliminate timing attacks.
   - Multi-tier rate limiting and strict cooldowns (60s resend cooldown, 10-minute expiry, max 5 failed attempts).
   - Tamper-proof audit logging (`admin_audit_logs`) tracking IP, user-agent, and lifecycle events.

---

## 2. Authentication Flow Diagrams

### Flow 1: Email + Password with Mandatory Email OTP

```
[Admin Browser]
      │
      │ 1. POST /api/v1/auth/login { email, password }
      ▼
[API Server] ────► Validates Email Against Admin Allowlist
      │            Validates Passcode / Password
      │
      ├────► Generates Cryptographic 6-Digit OTP (crypto.randomInt)
      ├────► Computes SHA-256 Hash of OTP
      ├────► Stores { transactionId, otpHash, expiresAt (10m) } in DB/Store
      │
      ▼
[Email Service] ──► Dispatches Styled HTML Email to nagaseshukumarbobbiti@gmail.com
      │
      │ 2. Response: { transactionId, maskedEmail, resendAvailableInSeconds: 60 }
      ▼
[Admin Browser]
      │
      │ 3. POST /api/v1/auth/verify-otp { transactionId, otpCode }
      ▼
[API Server] ────► Fetches Active Transaction
      ├────► Verifies Expiry (< 10 minutes)
      ├────► Verifies Max Attempts (< 5)
      ├────► Compares crypto.timingSafeEqual(hash(input), storedHash)
      │
      ├─[Valid]──► Consumes OTP Transaction (Single-Use, Prevents Replay)
      │          ► Generates 256-Bit Session Token (crypto.randomBytes)
      │          ► Stores SHA-256(sessionToken) in admin_sessions
      │          ► Logs Audit Event LOGIN_SUCCESS_OTP
      │          ► Returns { sessionToken, admin: { email, role: 'super_admin' }, expiresAt }
      │
      └─[Invalid]─► Increments attempts count
                 ► If attempts >= 5, purges transaction
                 ► Throws ValidationError with remaining attempts count
```

### Flow 2: Google OAuth Allowlist Verification

```
[Admin Browser] ──► Google Identity Sign-In Dialog
      │
      │ 1. Receives Google ID / Token & Email
      │ 2. POST /api/v1/auth/google { email, emailVerified: true }
      ▼
[API Server] ────► Validates verified email format
      │
      ├────► Queries admin_profiles table for authorized admin matching email
      │
      ├─[Allowlisted & Active]─► Generates 256-Bit Session Token
      │                       ► Persists session token hash in admin_sessions
      │                       ► Logs LOGIN_SUCCESS_GOOGLE
      │                       ► Returns 24-hour authenticated session
      │
      └─[Not Allowlisted]─────► Logs UNAUTHORIZED_GOOGLE_LOGIN_ATTEMPT
                              ► Rejects with 403 Forbidden
```

---

## 3. Technology Stack & Modules

| Module | Location | Purpose |
| :--- | :--- | :--- |
| **Token Service** | `backend/src/auth/tokenService.ts` | 6-digit OTP generation, 256-bit session token generation, SHA-256 hashing, timing-safe equality |
| **Email Service** | `backend/src/auth/emailService.ts` | Professional HTML template generation, cloud SMTP / Resend transport, development console simulator |
| **Audit Service** | `backend/src/auth/auditService.ts` | Tamper-proof audit trail logging to PostgreSQL `admin_audit_logs` |
| **Auth Service** | `backend/src/auth/authService.ts` | Core orchestrator for login, OTP dispatch, OTP verification, cooldown, Google OAuth, session validation, logout |
| **Auth Controller** | `backend/src/controllers/authController.ts` | REST handlers for `/api/v1/auth/*` |
| **Auth Middleware** | `backend/src/middleware/auth.ts` | `requireAuth` and `requireAdminRole` guards for protected routes |
| **Frontend Auth Client** | `frontend/src/services/authService.ts` | Local token storage, session recovery, login/OTP API client |
| **Frontend Auth Context** | `frontend/src/context/AuthContext.tsx` | Global React context with reactive authentication state |
| **Route Guard** | `frontend/src/components/ProtectedRoute.tsx` | Client-side route protection with loading and unauthorized states |

---

## 4. Primary Administrator Specification

- **Name:** Naga Seshu Kumar
- **Email:** `nagaseshukumarbobbiti@gmail.com`
- **Role:** `super_admin`
- **Education:** B.Tech in Computer Science & Machine Learning (2025–2029)
- **Institution:** Vignan's Lara Institute of Technology & Science, Vadlamudi, Guntur
- **CGPA:** 9.2 / 10.0

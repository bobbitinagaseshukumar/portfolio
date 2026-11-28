# Google OAuth 2.0 Integration & Setup Guide

This guide describes how Google Sign-In is configured, verified, and restricted to the pre-authorized administrator allowlist.

---

## 1. Overview & Verification Strategy

The portfolio supports single-click Google authentication for authorized administrators.

**Critical Security Rule:**
Authentication is not just handled on the client. Even if a user authenticates with Google on the client, the backend strictly verifies:
1. That the email address has `email_verified: true` from Google.
2. That the email address matches an active, authorized administrator in `admin_profiles` or primary administrator configuration (`nagaseshukumarbobbiti@gmail.com`).

If an unauthorized person attempts to sign in with their Google account, access is rejected with a `403 Forbidden` and logged in `admin_audit_logs`.

---

## 2. Google Cloud Console Setup

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project (e.g., `seshu-portfolio`).
3. Navigate to **APIs & Services > OAuth consent screen**:
   - User Type: **External**.
   - App Name: `Naga Seshu Kumar Portfolio`.
   - User support email: `nagaseshukumarbobbiti@gmail.com`.
   - Scopes: `openid`, `email`, `profile`.
4. Navigate to **Credentials > Create Credentials > OAuth client ID**:
   - Application type: **Web application**.
   - Authorized JavaScript origins:
     - `http://localhost:5173` (Development frontend)
     - `http://localhost:5000` (Development backend)
     - `https://your-production-portfolio.vercel.app`
   - Authorized redirect URIs:
     - `http://localhost:5173/admin/login`
     - `https://your-production-portfolio.vercel.app/admin/login`
5. Copy the **Client ID** and **Client Secret**.

---

## 3. Environment Variable Configuration

### Frontend (`frontend/.env`)
```env
VITE_GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
```

### Backend (`backend/.env`)
```env
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
```

---

## 4. API Endpoint Reference

- **Route:** `POST /api/v1/auth/google`
- **Rate Limit:** Sensitive Action Limiter (15 req/hour in prod)
- **Request Body:**
  ```json
  {
    "email": "nagaseshukumarbobbiti@gmail.com",
    "emailVerified": true,
    "idToken": "google_id_token_string"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Google administrator identity verified successfully.",
    "data": {
      "sessionToken": "a6b7c8...",
      "admin": {
        "id": "00000000-0000-0000-0000-000000000001",
        "email": "nagaseshukumarbobbiti@gmail.com",
        "fullName": "Naga Seshu Kumar",
        "role": "super_admin",
        "isActive": true
      },
      "expiresAt": "2026-11-29T22:00:00.000Z"
    }
  }
  ```

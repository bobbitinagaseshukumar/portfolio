# Security Guidelines & Secret Management

## 1. Secrets Handling Policy
- **Zero Secrets in Source Control:** `.env` files are strictly excluded via `.gitignore`. Never commit API keys, service role tokens, database connection strings, or administrative credentials.
- **Frontend Isolation:** Client-side bundles can be inspected by anyone using browser developer tools. Only variables prefixed with `VITE_` are exposed, and they must contain **only public non-sensitive values** (e.g., Supabase Anon Key).
- **Backend Service Keys:** `SUPABASE_SERVICE_ROLE_KEY` bypasses RLS policies and must strictly remain on the backend server environment.

## 2. Network Security
- **CORS Protection:** Configured in `backend/src/app.ts` to restrict API requests to approved frontend origins in production.
- **Content Security & Validation:** Input validation routines sanitize user submissions before database insertion.
- **Rate Limiting & Timeouts:** Client and server-side timeouts prevent hanging socket connections.

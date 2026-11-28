# Backend Architecture & REST API Documentation

Production-ready Node.js & Express REST API for Naga Seshu Kumar's cinematic developer portfolio.

---

## 🏗 Architecture & Design Principles

The backend is built around a layered architecture:
- **`src/config/`**: Centralized environment variable validation, CORS policies, and server parameters.
- **`src/middleware/`**: Helmet security headers, request ID propagation, request logging, rate limiting, request validation, and centralized error handling.
- **`src/controllers/`**: HTTP request handlers returning uniform `{ success, message, data, timestamp }` JSON envelopes.
- **`src/routes/v1/`**: Versioned API routes mounted under `/api/v1/*`.
- **`src/utils/`**: Standard response envelope helpers (`sendSuccess`, `sendError`) and custom typed error classes (`AppError`, `NotFoundError`, etc.).
- **`src/app.ts`**: Express application pipeline definition.
- **`src/server.ts`**: Server startup, port listening, and graceful shutdown signal handlers (`SIGTERM`, `SIGINT`).

---

## 🔒 Security Hardening

- **Helmet:** Secure HTTP headers with CSP, framing controls, and XSS protection.
- **CORS Allowlist:** Validates origins, permits trusted frontend domains and Vercel deployments.
- **Body Size Caps:** JSON and URL-encoded payloads capped at 50kb to prevent payload inflation attacks.
- **Rate Limiting:**
  - Standard endpoints: 300 requests per 15-minute window.
  - Sensitive mutation endpoints (e.g., `/contact`): 15 submissions per hour.
- **Request Tracking:** Every request receives an `X-Request-Id` UUID header.
- **Production Error Masking:** Stack traces and internal database errors are hidden in production mode.

---

## 📡 Versioned Route Catalog (`/api/v1`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/health` | Service health status, environment, and uptime |
| `GET` | `/api/v1/profile` | Developer identity and bio |
| `PUT` | `/api/v1/profile` | Updates profile records |
| `GET` | `/api/v1/education` | Academic enrollment and records (B.Tech CSM 2029) |
| `GET` | `/api/v1/skills` | Programming languages and frameworks catalog |
| `GET` | `/api/v1/projects` | Case studies and GitHub repository showcases |
| `GET` | `/api/v1/experience` | Professional and open-source experience |
| `GET` | `/api/v1/achievements` | Academic and project awards |
| `GET` | `/api/v1/certifications` | Technical certifications |
| `GET` | `/api/v1/resume` | Structured resume summary and download link |
| `GET` | `/api/v1/documents` | Verified technical documents |
| `GET` | `/api/v1/social-links` | Social profiles (GitHub, LinkedIn, Email) |
| `POST`| `/api/v1/contact` | Submits contact inquiries (validated + rate-limited) |
| `GET` | `/api/v1/admin/overview` | Admin dashboard metrics and status |
| `GET` | `/api/v1/publishing/status` | Current deployment and publishing status |
| `GET` | `/api/v1/settings` | Website configuration settings |

*Note: Backward-compatible aliases are also available at `/api/*` for seamless client compatibility.*

---

## 💻 Development & Testing Commands

```bash
# Run server in development with hot reload:
npm run dev

# Run automated test suite:
npm test

# Build production bundle:
npm run build

# Start production server:
npm start
```

---

## 🚀 Render Deployment Setup

- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm run start`
- **Health Check Path:** `/api/v1/health`

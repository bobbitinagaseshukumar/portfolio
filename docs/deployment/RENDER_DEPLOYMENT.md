# Render Cloud Deployment Guide

## 1. Web Service Configuration
When deploying the Express backend to **Render**:

| Parameter | Setting |
|---|---|
| **Name** | `seshu-portfolio-api` |
| **Region** | Singapore (`ap-southeast-1`) or Oregon (`us-west-1`) |
| **Branch** | `main` or `master` |
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm run start` |
| **Health Check Path** | `/api/v1/health` |
| **Auto-Deploy** | Yes |

---

## 2. Environment Variables on Render

| Variable | Recommended Value | Purpose |
|---|---|---|
| `NODE_ENV` | `production` | Enables production security & suppresses stack traces |
| `PORT` | `10000` | Standard Render HTTP binding port |
| `FRONTEND_URL` | `https://portfolio-kumar-three.vercel.app` | CORS authorization for production frontend |
| `SUPABASE_URL` | `https://your-project.supabase.co` | Cloud database URL |
| `SUPABASE_ANON_KEY` | *(from Supabase dashboard)* | Public client key |
| `SUPABASE_SERVICE_ROLE_KEY` | *(from Supabase dashboard)* | Private service key for admin functions |

---

## 3. Zero-Downtime Deployment & Probes
- Render sends continuous `GET /api/v1/health` requests during rolling deployments.
- The previous server instance remains active until the new instance responds with `HTTP 200 OK`.
- Graceful shutdown handles `SIGTERM`, ensuring all in-flight requests complete before the process exits.

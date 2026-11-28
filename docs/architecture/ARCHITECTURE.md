# Architecture & System Design

## 1. System Topology Overview
The portfolio is structured as a decoupled monorepo comprising:
- **Frontend SPA:** React 19, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, GSAP, and Lenis.
- **Backend API:** Node.js, Express, TypeScript, REST architecture.
- **Database Layer:** Supabase Managed PostgreSQL with Row-Level Security (RLS).
- **Hosting Targets:** Vercel (Frontend edge CDN) and Render (Backend web service).

```mermaid
flowchart LR
    Client[Web Browser / Client] -->|HTTPS| Vercel[Vercel CDN - Frontend SPA]
    Client -->|REST API Requests| Render[Render Web Service - Express API]
    Render -->|PostgreSQL Protocol| Supabase[(Supabase Database)]
    Vercel -->|Direct Realtime/Auth| Supabase
```

## 2. Directory Separation & Responsibilities
- `frontend/src/api/`: Centralized HTTP communication with timeout controls and typed responses.
- `frontend/src/engine3d/`: High-performance real-time WebGL engine with priority asset pipeline, camera choreography, and chapter scroll synchronization.
- `frontend/src/admin/`: CMS Portal for managing profile, skills, case studies, and theme configuration.
- `backend/src/app.ts`: Express application pipeline with CORS, JSON body parser, request logger, route mounting, 404, and global error middleware.
- `backend/src/server.ts`: Server startup entry point handling environment loading, port binding, and graceful shutdown.

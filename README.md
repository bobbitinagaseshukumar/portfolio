# Naga Seshu Kumar — Cinematic Developer Portfolio

A personal developer portfolio combining high-performance real-time 3D graphics, smooth scroll-synchronized chapters, a Node.js/Express REST API, and a secure Supabase CMS backend.

---

## 🛠 Technology Stack

### Frontend
- **Framework:** React 19 + TypeScript
- **Bundler:** Vite
- **Styling:** Tailwind CSS v4
- **3D Graphics:** Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`)
- **Animation & Physics:** GSAP, ScrollTrigger, Lenis Smooth Scroll
- **Routing:** Deep linking & React Router

### Backend
- **Runtime:** Node.js
- **Framework:** Express
- **Language:** TypeScript (`tsc`, `tsx`)
- **Architecture:** Decoupled REST API (Controller, Service, Middleware layers)

### Cloud & Database
- **Database:** Supabase Managed PostgreSQL with Row-Level Security (RLS)
- **Frontend Hosting:** Vercel
- **Backend Hosting:** Render

---

## 📁 Repository Structure

```text
portfolio/
├── frontend/                  # React 19 + Vite + Three.js application
│   ├── public/                # Static assets, 3D models, textures
│   ├── src/
│   │   ├── admin/             # 3D Admin CMS Portal
│   │   ├── animations/        # GSAP & ScrollTrigger bindings
│   │   ├── api/               # Reusable API Client with health check
│   │   ├── assets/            # Component images and icons
│   │   ├── components/        # Portfolio UI sections and components
│   │   ├── config/            # Frontend environment configuration
│   │   ├── engine3d/          # Real-time 3D rendering engine
│   │   ├── hooks/             # Custom React hooks (useApi, etc.)
│   │   ├── layouts/           # Page layouts
│   │   ├── pages/             # Route pages
│   │   ├── router/            # App routes and deep linking
│   │   ├── styles/            # Design tokens and theme constants
│   │   ├── three/             # Three.js & R3F bridge
│   │   └── utils/             # Helper formatters and utilities
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── backend/                   # Express + TypeScript REST API
│   ├── src/
│   │   ├── app.ts             # Express application setup
│   │   ├── server.ts          # Server entry point with graceful shutdown
│   │   ├── config/            # Server configuration
│   │   ├── controllers/       # Route request handlers
│   │   ├── middleware/        # Request logger, error and 404 handlers
│   │   ├── routes/            # API route definitions
│   │   └── services/          # Business logic layer
│   ├── package.json
│   └── tsconfig.json
│
├── supabase/                  # Database migrations, seed data, and RLS policies
│   ├── migrations/
│   ├── seed/
│   ├── policies/
│   └── config/
│
├── docs/                      # Technical documentation
│   ├── architecture/
│   ├── api/
│   ├── database/
│   ├── deployment/
│   ├── security/
│   └── project-plan/
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher recommended)
- npm (v9.0.0 or higher)

### Installation
Clone the repository and install all workspace dependencies from the root directory:
```bash
npm install
```

---

## 💻 Development Commands

### Running Frontend Independently
```bash
# Starts Vite dev server at http://localhost:3000
npm run dev --workspace=frontend

# Or navigate directly:
cd frontend
npm run dev
```

### Running Backend Independently
```bash
# Starts Express server with hot-reload at http://localhost:5000
npm run dev --workspace=backend

# Or navigate directly:
cd backend
npm run dev
```

### Running Both Concurrently
```bash
npm run dev:all
```

---

## 🔍 Health Check & Validation
Once the backend is started, visit:
```text
http://localhost:5000/api/health
```
Response:
```json
{
  "status": "ok",
  "service": "Naga Seshu Kumar Portfolio API",
  "environment": "development",
  "timestamp": "2026-11-28T21:40:00.000Z",
  "uptime": 12.34
}
```

---

## 🔒 Git & Branching Strategy
- `main` or `master`: Production-ready code deployed to Vercel/Render.
- `feat/*`: Feature branches for new stages or 3D chapters.
- `fix/*`: Bugfixes.
- **Commit Conventions:** Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).

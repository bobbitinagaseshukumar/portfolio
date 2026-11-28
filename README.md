# Naga Seshu Kumar — Cinematic 3D Developer Portfolio & Admin CMS

A AAA-grade personal developer portfolio featuring a real-time 3D Hulk ground-smash opening cinematic, physics-driven stone debris, procedural Web Audio sound synthesis, interactive skills/projects/education showcase, and a dedicated multi-factor admin portal.

## 🚀 Key Highlights

- **Real-Time 3D Hulk Ground-Smash Cinematic Intro**:
  - Live WebGL rendering via Three.js with zero video/GIF dependencies.
  - Sky entry & high-velocity dive.
  - Earth-shaking ground smash with dynamic screen flash, trauma-based 6-DOF camera shake, and procedural Web Audio sub-bass impact sound.
  - 120+ physics-driven stone fragments erupting outward and towards the camera for realistic depth.
  - Radial glowing green gamma earth fracture cracks.
  - Hero rise & roar with pulsing gamma veins and radiant emerald eyes.
  - Seamless camera choreography transitioning into the public portfolio.
  - Complete controls: Skip intro, Replay intro, Audio mute/unmute toggle.

- **Verified Academic & Personal Profile**:
  - **Name**: Naga Seshu Kumar
  - **Degree**: B.Tech — CSM (Computer Science & Machine Learning)
  - **Institution**: Vignan Lara Institute of Technology & Science
  - **Graduation Target**: 2029
  - **Academic Standing**: 9.2 CGPA
  - **Core Skills**: Python, Java, JavaScript, React, Node.js, SQL, Git, GitHub, Three.js / WebGL.

- **Full-Stack Architecture**:
  - **Frontend**: React 19 + TypeScript + Vite + Three.js + Tailwind CSS v4 + Lucide Icons.
  - **Backend**: Express + TypeScript + RESTful endpoints + Supabase integration.
  - **Database & Auth**: Supabase PostgreSQL with RLS policies and SQL migrations included.
  - **Admin CMS**: Instant live editor for profile details, education, skills, projects, contact inquiries, and 3D theme settings.

---

## 🛠️ Project Structure

```
portfolio/
├── frontend/                # React + Vite + Three.js + Tailwind CSS
│   ├── src/
│   │   ├── cinematic/      # Real-time 3D Hulk Ground Smash Engine
│   │   │   ├── HulkCinematic.tsx
│   │   │   ├── CinematicScene.ts
│   │   │   ├── ProceduralTitan.ts
│   │   │   ├── GroundSystem.ts
│   │   │   ├── DebrisSystem.ts
│   │   │   ├── ParticleSystem.ts
│   │   │   ├── CameraRig.ts
│   │   │   └── AudioSynthesizer.ts
│   │   ├── components/     # Navbar, Hero, About, Skills, Projects, Education, Contact, Footer
│   │   ├── admin/          # Admin Portal & CMS Dashboard
│   │   ├── App.tsx
│   │   └── main.tsx
├── backend/                 # Express + TypeScript API
│   ├── src/
│   │   └── index.ts        # Endpoints for profile, skills, projects, education, messages
├── database/
│   └── schema.sql          # Supabase PostgreSQL tables & RLS policies
└── package.json
```

---

## 💻 Running Locally

### 1. Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to experience the real-time 3D cinematic intro and portfolio.

### 2. Run Backend
```bash
cd backend
npm install
npm run dev
```
Server runs on [http://localhost:5000](http://localhost:5000).

---

## 🔐 Admin Portal Access

Click **Admin** in the navigation bar or access `/admin`.
- **Default Passcode**: `2029` (your graduation year) or `seshukumar`

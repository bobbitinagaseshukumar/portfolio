# Deployment & Hosting Guide

## 1. Target Platforms
- **Frontend SPA:** Hosted on **Vercel** with global edge CDN caching.
- **Backend API:** Hosted on **Render** as a managed Web Service.
- **Database & Storage:** Hosted on **Supabase** (AWS ap-south-1 region recommended).

---

## 2. Frontend Deployment on Vercel
1. Link GitHub repository to Vercel.
2. Build Settings:
   - **Framework Preset:** Vite
   - **Root Directory:** `./` or `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `frontend/dist`
3. Environment Variables to configure in Vercel Dashboard:
   - `VITE_API_BASE_URL`: Production backend URL (e.g., `https://portfolio-api.onrender.com/api`)
   - `VITE_SUPABASE_URL`: Supabase project URL
   - `VITE_SUPABASE_ANON_KEY`: Supabase anon key

---

## 3. Backend Deployment on Render
1. Create a new **Web Service** on Render connected to GitHub.
2. Build Settings:
   - **Environment:** Node
   - **Root Directory:** `backend`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
3. Environment Variables to configure in Render Dashboard:
   - `PORT`: `10000` (Render default)
   - `NODE_ENV`: `production`
   - `FRONTEND_URL`: Production frontend URL (e.g., `https://portfolio-kumar-three.vercel.app`)
   - `SUPABASE_URL`: Supabase project URL
   - `SUPABASE_ANON_KEY`: Supabase anon public key
   - `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role secret key

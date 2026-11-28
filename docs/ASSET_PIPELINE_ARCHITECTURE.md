# 3D Asset Pipeline, Model Loading & Admin Architecture

## Overview
This document specifies the technical architecture for 3D model loading, texture handling, animation management, preloading queues, and the cybernetic Admin Portal in Naga Seshu Kumar's cinematic portfolio.

---

## 1. Asset Registry Schema (`AssetRegistry.ts`)
The `AssetRegistry` acts as the single source of truth for all 3D assets in the application.

```typescript
export type AssetType = 'model' | 'texture' | 'environment' | 'audio' | 'font';
export type LoadingPriority = 'critical' | 'high' | 'medium' | 'low';

export interface AssetEntry {
  id: string;
  name: string;
  type: AssetType;
  path: string;
  priority: LoadingPriority;
  preload: boolean;
  expectedSizeBytes?: number;
  chapterBinding?: string;
  description?: string;
}
```

### Registered Asset Categories
- **Critical:** Core materials and fallbacks.
- **High:** Chapter hero models and primary textures.
- **Medium:** Supporting environment objects and secondary maps.
- **Low:** Ambient particles, secondary props, and non-blocking audio.

---

## 2. Model Loader & Resilient Fallbacks (`ModelLoader.ts`)
- Utilizes `three/examples/jsm/loaders/GLTFLoader.js` with DRACO compression readiness.
- Automatically retries network fetches up to 2 times upon failure.
- If a 404 error occurs or an asset cannot be parsed, `ModelLoader` generates a procedural wireframe placeholder mesh (`THREE.OctahedronGeometry`) with a warning log. This guarantees that **WebGL scenes never crash or turn pitch black**.

---

## 3. Texture Pipeline & Color Space Standards (`TexturePipeline.ts`)
Three.js r152+ enforces strict color space standards:
- **SRGBColorSpace:** Applied to diffuse, albedo, and emissive maps (`isSRGB = true`).
- **LinearSRGBColorSpace:** Applied to normal, roughness, metalness, and ambient occlusion maps (`isSRGB = false`).
- **Anisotropy:** Dynamically capped to the GPU's `maxAnisotropy` capability (typically 8–16).
- **Procedural Fallback:** Generates a 2x2 checkerboard texture instantly if an image fails to load.

---

## 4. Cache & Memory Management (`AssetCache.ts`)
- In-memory Map storing loaded GLTF assets and animations.
- Clones models safely using `.clone(true)` while sharing geometry and material definitions to conserve VRAM.
- Provides deep disposal routines that walk the scene graph to call `.dispose()` on geometries, materials, and textures.

---

## 5. Animation Controller (`AnimationController.ts`)
- Wraps `THREE.AnimationMixer`.
- Supports named clip registration, play, pause, stop, and crossfade (`crossFadeTo`) over arbitrary durations.
- Configurable playback speeds (`timeScale`) and loop modes (`LoopRepeat`, `LoopOnce`).

---

## 6. Preload Priority Pipeline (`AssetPipeline.ts`)
- Prioritizes loading in stages: `critical` -> `high` -> `medium` -> `low`.
- Emits progress events to React via `useAssetPipeline()`.
- Supports chapter-specific prefetching when a visitor approaches a new section.

---

## 7. Admin CMS 3D Effects & Theme System (`Admin3DBackground.tsx`)
- Lightweight Three.js scene running in the background of the Admin Portal.
- Renders an interactive cybernetic wireframe icosahedron with an inner octahedron core, grid floor, and floating particle constellation.
- Parallax responsiveness to mouse cursor movement.
- **Dynamic Themes:**
  - **Cinematic Emerald:** Gamma matrix theme (default).
  - **Cyber Cyan:** Sci-fi hologram theme.
  - **Obsidian Violet:** Royal midnight cyberpunk theme.
- **Database Synchronization:** Direct integration with Supabase (`profile`, `skills`, `projects`, `messages`) and one-click database purge & reset to ensure clean, authentic developer details (Naga Seshu Kumar, B.Tech CSM 2029, CGPA 9.2).

---

## 8. Deep Linking & Vercel SPA Configuration
- Direct navigation to `/admin`, `/admin/dashboard`, or `/engine-test` bypasses the cinematic intro and opens the target interface directly.
- `vercel.json` provides universal SPA rewrites to `/index.html`, eliminating 404 errors or blank screens on page reloads or deep links on Vercel.

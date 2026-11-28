# 3D Environment Framework & Visual Quality Architecture

This document describes the 3D environment architecture, procedural atmospheric systems, lighting presets, custom GLSL shader utilities, and quality-aware post-processing implemented in STEP 7.

---

## 1. EnvironmentManager Architecture

The `EnvironmentManager` (`frontend/src/engine3d/environment/EnvironmentManager.ts`) centralizes all environmental elements:

```
[EnvironmentManager]
        │
        ├── [ProceduralEnvironment] ──► Background Sky Dome + Horizon Grid Plane
        ├── [Atmospheric Fog]        ──► Dynamic Exponential / Linear Fog with GSAP Transitions
        ├── [EnvironmentParticles]  ──► Atmospheric Particle Fields (Cosmic Drift, Starlight, Energy Sparks)
        └── [LightingSystem]        ──► Multi-Source Lighting & Hemisphere Fill
```

---

## 2. Environment Configuration Presets

Pre-configured presets defined in `EnvironmentConfig.ts`:

1. **`DeepCosmic`** (Default):
   - Background: `#040806` (Obsidian)
   - Fog: Exponential 2 (`density: 0.035`, color: `#050a07`)
   - Lighting: `dramaticCinematic`
   - Particles: `cosmicDrift` (300 floating ambient motes with sinusoidal motion)
   - Horizon Grid: Enabled (`#064e3b`)

2. **`EmeraldNebula`**:
   - Background: `#06140d`
   - Fog: Exponential 2 (`density: 0.045`, color: `#071b12`)
   - Lighting: `neonEmerald`
   - Particles: `energySparks` (250 rising micro-sparks)
   - Horizon Grid: Enabled (`#10b981`)

3. **`StudioClean`**:
   - Background: `#0b110e`
   - Fog: Linear (`near: 10`, `far: 45`, color: `#0e1713`)
   - Lighting: `studio`
   - Particles: `starlight` (450 twinkling stars)
   - Horizon Grid: Enabled (`#1f2937`)

4. **`MinimalVoid`**:
   - Background: `#000000` (Pure black void)
   - Fog: Minimal (`density: 0.02`)
   - Lighting: `minimalAmbient`
   - Particles: `none`
   - Horizon Grid: Disabled

---

## 3. Lighting Architecture

The enhanced `LightingSystem` incorporates:
- **Hemisphere Ambient Fill (`HemisphereLight`)**: Blends sky color (`#064e3b` / `#94a3b8`) with ground bounce (`#020403`) for realistic global illumination.
- **Directional Key Light (`DirectionalLight`)**: Casts PCF soft shadows with quality-tuned shadow map resolution ($512^2\text{--}2048^2$).
- **Color Temperature & Intensity**: Pre-calibrated for `studio`, `dramaticCinematic`, `minimalAmbient`, and `neonEmerald`.

---

## 4. Custom Shader Utilities (`ShaderUtilities.ts`)

1. **Fresnel Edge Glow Material (`createFresnelMaterial`)**:
   - Calculates $\text{viewDir} \cdot \vec{n}$ to illuminate object perimeters without heavy post-processing bloom.
2. **Scanline Wire Pulse Material (`createScanlineGridMaterial`)**:
   - Procedural screen/world-space spatial scanlines with animated `uTime` pulse.
3. **Animated Noise Wave Material (`createNoiseGradientMaterial`)**:
   - Generates trigonometric procedural gradient waves driven by `uTime`.

---

## 5. Post-Processing Pipeline (`PostProcessing.ts`)

Designed with crisp text readability in mind:
- **Tone Mapping**: ACESFilmic tone mapping with exposure grading ($1.0\text{--}1.2$) for cinematic contrast without washing out content.
- **Radial Vignette Overlay**: Procedural screen-space radial quad darkening the viewport edges while keeping center text completely legible.
- **Quality Adaptation**:
  - `LOW`: Vignette disabled, tone mapping set to Linear, exposure $1.0$.
  - `MEDIUM`: Vignette intensity $0.25$, ACES tone mapping, exposure $1.1$.
  - `HIGH`: Vignette intensity $0.40$, ACES tone mapping, exposure $1.2$.

---

## 6. Development Test Environment

To access the interactive 3D test suite:
1. Open Admin Portal (`Passcode: 2029`).
2. Navigate to **3D & Theme Controls**.
3. Click **Launch Reusable 3D Engine Test Environment**.
4. Test environment presets (`DeepCosmic`, `EmeraldNebula`, `StudioClean`, `MinimalVoid`), particle fields, camera angles, and post-processing toggles live.

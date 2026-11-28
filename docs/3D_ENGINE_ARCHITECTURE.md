# 3D Real-Time Engine Architecture

This document outlines the architecture, lifecycle, and component structure of the reusable 3D WebGL engine foundation created in STEP 5.

## 1. Engine Core Subsystems

```
frontend/src/engine3d/
├── types.ts                    # Universal types (QualityConfig, CameraPreset, SceneLifecycle, etc.)
├── WebGLDetector.ts            # WebGL/WebGL2 hardware check & GPU vendor/renderer detection
├── PerformanceManager.ts       # Adaptive quality management (LOW, MEDIUM, HIGH) and clamped DPR
├── CameraManager.ts            # Perspective camera, FOV, target interpolation, preset manager
├── CameraController.ts         # Parallax mouse response & smooth damping
├── LightingSystem.ts           # Reusable lighting presets (studio, dramaticCinematic, minimalAmbient, neonEmerald)
├── MaterialLibrary.ts          # Central cache for reusable Standard, Metallic, Glass, Emissive, Holographic materials
├── ModelCache.ts               # In-memory singleton avoiding duplicate GLTF/GLB downloads
├── ModelLoader.ts              # Three.js GLTFLoader wrapper with fine-grained download progress
├── ModelPreloader.ts           # Asset queue preloader with aggregate loading progress percentage
├── ParticleSystem.ts           # Configurable particle architecture (count, spread, velocity, wrap-around bounds)
├── PostProcessing.ts           # Quality-tiered tone mapping (ACESFilmic/Linear) & exposure controls
├── PointerController.ts        # Centralized pointer tracking, normalized device coordinates (NDC), and velocity
├── InteractionManager.ts       # Non-blocking 3D raycasting for hover, enter, leave, and click events
├── ScrollController.ts         # Single-instance Lenis smooth scroll synchronized with GSAP ScrollTrigger
├── AnimationManager.ts         # Central RAF ticker with max-delta clamping and tab visibility auto-pause
├── TransitionController.ts     # Generic crossfade and camera transition orchestrator
├── SceneRegistry.ts            # Registry containing modular scenes (GeometricShowcase, ParticleField, LightingStudio)
├── SceneManager.ts             # Orchestrates registering, activating, and updating modular scenes
├── Engine3D.ts                 # Master lifecycle manager binding all subsystems together
├── PortfolioCanvas.tsx         # Production React component with fallback and reduced-motion detection
├── DebugOverlay.tsx            # Real-time engineering diagnostic HUD (FPS, active scene, camera, DPR, scroll)
├── StaticVisualFallback.tsx    # High-performance CSS visual fallback for non-WebGL/reduced-motion environments
└── EngineTestPage.tsx          # Development test environment for scenes, lighting, materials, and quality tiers
```

## 2. Master Engine Lifecycle

The `Engine3D` master class enforces a strict 14-step sequential lifecycle:

1. **Initialize**: Instantiates configuration and singleton controllers.
2. **Detect WebGL**: Evaluates WebGL/WebGL2 capability via `WebGLDetector`. If unsupported, safely fails over to `StaticVisualFallback`.
3. **Initialize Renderer**: Creates `THREE.WebGLRenderer` configured with clamped DPR ($0.75\text{--}2.0$), soft shadow mapping, and power preference.
4. **Initialize Camera**: Sets up `CameraManager` and `CameraController` with predefined presets.
5. **Initialize Lighting**: Mounts `LightingSystem` and configures shadows based on `QualityConfig`.
6. **Register Scenes**: Registers modular scenes from `SceneRegistry`.
7. **Load Required Assets**: Queries `ModelCache` or preloads models via `ModelPreloader`.
8. **Activate Scene**: Activates default scene and sets initial camera coordinates.
9. **Update Animations**: Subscribes `Engine3D.update()` to `AnimationManager` ticker loop.
10. **Respond to Resize**: Adapts canvas aspect ratio, projection matrices, and render buffer sizes on window resize.
11. **Respond to Quality Changes**: Subscribes to `PerformanceManager` to adapt DPR, shadow maps, and particle counts dynamically.
12. **Pause on Hidden**: Automatically suspends rendering when the browser tab is hidden or minimized.
13. **Resume on Visible**: Resumes rendering immediately when the tab regains focus, resetting the clock to prevent delta-time spikes.
14. **Safe Disposal**: Complete recursive disposal of geometries, textures, materials, event listeners, RAF loops, and render targets.

# Performance & Debugging Guide

This guide documents the quality adaptation tiers, memory leak prevention strategies, and debugging tools.

## 1. Quality Tiers (`PerformanceManager.ts`)

The engine defines three standardized performance quality tiers:

### LOW Tier
- **Device Pixel Ratio**: Capped at $1.0$.
- **Shadows**: Disabled.
- **Particle Density**: $35\%$ capacity.
- **Post-Processing**: Linear tone mapping, minimal passes.
- **Antialiasing**: Disabled.

### MEDIUM Tier
- **Device Pixel Ratio**: Capped at $1.5$.
- **Shadows**: Enabled ($1024 \times 1024$ shadow map).
- **Particle Density**: $70\%$ capacity.
- **Post-Processing**: ACESFilmic tone mapping.
- **Antialiasing**: Enabled.

### HIGH Tier
- **Device Pixel Ratio**: Capped at $2.0$ (never unbound to avoid GPU thermal throttling on 4K/Retina displays).
- **Shadows**: Enabled ($2048 \times 2048$ shadow map).
- **Particle Density**: $100\%$ capacity.
- **Post-Processing**: ACESFilmic tone mapping with enhanced exposure.
- **Antialiasing**: Enabled with PCF soft shadows.

## 2. Development Debug Overlay (`DebugOverlay.tsx`)

In development, the debug HUD displays live metrics in the lower right corner:
- **FPS**: Real-time render frames per second.
- **Active Scene**: Name of the active scene from `SceneRegistry`.
- **Quality / DPR**: Current tier (`LOW`, `MEDIUM`, `HIGH`) and active device pixel ratio.
- **Camera Pos**: Precise $(x, y, z)$ coordinates of the camera.
- **Scroll**: Normalized document scroll percentage ($0\%\text{--}100\%$).

## 3. Memory & Resource Disposal Rules

To guarantee zero memory leaks when scenes switch or unmount:
1. All geometry instances must be explicitly disposed (`geometry.dispose()`).
2. All material instances must be disposed (`material.dispose()`).
3. Texture maps must be disposed (`texture.dispose()`).
4. RAF animation loops must be cancelled with `cancelAnimationFrame`.
5. Event listeners on `window` and `document` must be removed in `.dispose()`.

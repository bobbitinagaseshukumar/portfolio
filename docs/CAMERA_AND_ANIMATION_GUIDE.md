# Camera & Animation Choreography Guide

This document explains the camera management, interactive parallax, and centralized animation systems.

## 1. Camera Manager (`CameraManager.ts`)

`CameraManager` maintains the central `PerspectiveCamera` and provides smooth interpolated movements between camera presets.

### Available Presets
- `overview`: Position `[0, 3, 9]`, Target `[0, 0, 0]` (FOV 45°)
- `closeUp`: Position `[0, 1.2, 4.2]`, Target `[0, 1.0, 0]` (FOV 40°)
- `cinematicLow`: Position `[2.5, 0.5, 6]`, Target `[0, 1.5, 0]` (FOV 50°)
- `heroAngle`: Position `[-3, 2.5, 7]`, Target `[0, 1, 0]` (FOV 45°)

### Transitioning to Presets
```typescript
// Smoothly animate the camera to a preset over 1.2 seconds
engine.cameraManager.transitionToPreset('cinematicLow', 1.2);

// Or transition to custom 3D coordinates:
engine.cameraManager.transitionTo(
  new THREE.Vector3(0, 5, 10),
  new THREE.Vector3(0, 1, 0),
  1.5
);
```

## 2. Interactive Parallax (`CameraController.ts`)

`CameraController` reads normalized coordinates from `PointerController` and applies a damped, subtle offset to camera position without conflicting with programmatic transitions:

```typescript
// Adjust parallax sensitivity:
engine.cameraController.setParallaxStrength(0.4);

// Temporarily disable interactive parallax during cinematic scenes:
engine.cameraController.setEnabled(false);
```

## 3. Scroll Synchronization (`ScrollController.ts`)

The engine integrates `Lenis` for virtualized smooth scrolling coupled with GSAP `ScrollTrigger`:

```typescript
const scroll = ScrollController.getInstance();

// Subscribe to normalized scroll progress (0.0 to 1.0):
const unsubscribe = scroll.subscribe((state) => {
  console.log('Scroll progress:', state.progress);
  console.log('Scroll velocity:', state.velocity);
  console.log('Direction:', state.direction); // 'up' | 'down' | 'idle'
});
```

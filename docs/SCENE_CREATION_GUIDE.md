# Scene Creation & Registration Guide

This guide describes how future developers can create and add new 3D scenes without modifying the core engine.

## 1. The `SceneLifecycle` Interface

Every 3D scene must implement the `SceneLifecycle` interface (`frontend/src/engine3d/types.ts`):

```typescript
export interface SceneLifecycle {
  name: string;
  init: (scene: THREE.Scene, camera: THREE.PerspectiveCamera, engine: any) => Promise<void> | void;
  update: (delta: number, time: number) => void;
  activate: () => void;
  deactivate: () => void;
  dispose: () => void;
  getCameraPreset?: () => CameraPreset;
}
```

## 2. Creating a New Scene

Create a new file in `frontend/src/engine3d/` or export it from `SceneRegistry.ts`:

```typescript
import * as THREE from 'three';
import type { SceneLifecycle, CameraPreset } from './types';
import type { MaterialLibrary } from './MaterialLibrary';

export class CustomExhibitionScene implements SceneLifecycle {
  public name = 'CustomExhibition';
  public group: THREE.Group = new THREE.Group();
  private mesh!: THREE.Mesh;

  public init(scene: THREE.Scene, camera: THREE.PerspectiveCamera, engine: any) {
    const materials = engine.materialLibrary as MaterialLibrary;

    // Use cached materials from MaterialLibrary to avoid memory leaks
    const mat = materials.getMetallic(0x10b981, 0.2);
    const geo = new THREE.BoxGeometry(2, 2, 2);

    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.castShadow = true;
    this.group.add(this.mesh);

    scene.add(this.group);
  }

  public update(delta: number, time: number) {
    if (this.mesh) {
      this.mesh.rotation.x += delta * 0.5;
      this.mesh.rotation.y += delta * 0.7;
    }
  }

  public activate() {
    this.group.visible = true;
  }

  public deactivate() {
    this.group.visible = false;
  }

  public getCameraPreset(): CameraPreset {
    return {
      name: 'exhibitionAngle',
      position: new THREE.Vector3(0, 3, 8),
      target: new THREE.Vector3(0, 0, 0),
    };
  }

  public dispose() {
    this.group.clear();
  }
}
```

## 3. Registering the Scene

In `Engine3D.ts` (or via `engine.sceneManager.register`):

```typescript
this.sceneManager.register(new CustomExhibitionScene());
```

To switch to your scene dynamically:
```typescript
engine.sceneManager.activate('CustomExhibition');
```
The `SceneManager` handles hiding the old scene, making the new scene visible, and smoothly transitioning the camera to the scene's designated preset.

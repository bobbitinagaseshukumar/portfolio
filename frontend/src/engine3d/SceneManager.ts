import * as THREE from 'three';
import type { SceneLifecycle } from './types';
import { CameraManager } from './CameraManager';

/**
 * SceneManager:
 * Manages the registration, switching, and lifecycle execution
 * of all modular 3D scenes.
 */
export class SceneManager {
  private scenes: Map<string, SceneLifecycle> = new Map();
  private activeScene: SceneLifecycle | null = null;
  private threeScene: THREE.Scene;
  private cameraManager: CameraManager;
  private engine: any;

  constructor(threeScene: THREE.Scene, cameraManager: CameraManager, engine: any) {
    this.threeScene = threeScene;
    this.cameraManager = cameraManager;
    this.engine = engine;
  }

  public register(scene: SceneLifecycle) {
    if (this.scenes.has(scene.name)) return;
    this.scenes.set(scene.name, scene);
    scene.init(this.threeScene, this.cameraManager.camera, this.engine);
    scene.deactivate(); // Initially hidden until activated
  }

  public async activate(name: string, transitionDuration: number = 0.8) {
    const targetScene = this.scenes.get(name);
    if (!targetScene) {
      console.warn(`[SceneManager] Scene "${name}" not found in registry.`);
      return;
    }

    if (this.activeScene === targetScene) return;

    if (this.activeScene) {
      this.activeScene.deactivate();
    }

    this.activeScene = targetScene;
    targetScene.activate();

    // Align camera if scene provides a preset
    const preset = targetScene.getCameraPreset?.();
    if (preset) {
      this.cameraManager.transitionTo(preset.position, preset.target, transitionDuration);
    }
  }

  public getActiveScene(): SceneLifecycle | null {
    return this.activeScene;
  }

  public getSceneNames(): string[] {
    return Array.from(this.scenes.keys());
  }

  public update(delta: number, time: number) {
    this.activeScene?.update(delta, time);
  }

  public dispose() {
    this.scenes.forEach((scene) => scene.dispose());
    this.scenes.clear();
    this.activeScene = null;
  }
}

import * as THREE from 'three';
import { CameraManager } from './CameraManager';
import type { PointerState } from './types';

/**
 * CameraController:
 * Provides subtle interactive mouse parallax, smooth damping, and path tracking.
 */
export class CameraController {
  private cameraManager: CameraManager;
  private enabled: boolean = true;
  private parallaxStrength: number = 0.4;
  private currentOffset: THREE.Vector3 = new THREE.Vector3();
  private targetOffset: THREE.Vector3 = new THREE.Vector3();

  constructor(cameraManager: CameraManager) {
    this.cameraManager = cameraManager;
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public setParallaxStrength(strength: number) {
    this.parallaxStrength = strength;
  }

  public handlePointer(pointer: PointerState) {
    if (!this.enabled) return;
    // Parallax offset relative to camera orientation
    this.targetOffset.set(
      pointer.normalizedX * this.parallaxStrength,
      pointer.normalizedY * this.parallaxStrength * 0.6,
      0
    );
  }

  public update(delta: number) {
    if (!this.enabled) return;
    const lerpFactor = Math.min(1.0, delta * 4.0);
    this.currentOffset.lerp(this.targetOffset, lerpFactor);

    // Apply offset smoothly without fighting presets
    this.cameraManager.camera.position.x += (this.currentOffset.x * 0.05);
    this.cameraManager.camera.position.y += (this.currentOffset.y * 0.05);
  }
}

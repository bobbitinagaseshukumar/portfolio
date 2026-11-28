import * as THREE from 'three';
import type { CameraPreset } from './types';

/**
 * CameraManager:
 * Controls the central PerspectiveCamera, FOV, target interpolation,
 * and predefined camera angle presets.
 */
export class CameraManager {
  public camera: THREE.PerspectiveCamera;
  public target: THREE.Vector3 = new THREE.Vector3(0, 0, 0);

  private presets: Map<string, CameraPreset> = new Map();
  private isTransitioning: boolean = false;
  private transitionAlpha: number = 0;
  private transitionStartPos = new THREE.Vector3();
  private transitionEndPos = new THREE.Vector3();
  private transitionStartTarget = new THREE.Vector3();
  private transitionEndTarget = new THREE.Vector3();
  private transitionDuration: number = 1.0;

  constructor(fov: number = 45, aspect: number = 16 / 9) {
    this.camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 1000);
    this.camera.position.set(0, 2, 8);
    this.camera.lookAt(this.target);

    this.registerDefaultPresets();
  }

  private registerDefaultPresets() {
    this.registerPreset({
      name: 'overview',
      position: new THREE.Vector3(0, 3, 9),
      target: new THREE.Vector3(0, 0, 0),
      fov: 45,
    });
    this.registerPreset({
      name: 'closeUp',
      position: new THREE.Vector3(0, 1.2, 4.2),
      target: new THREE.Vector3(0, 1.0, 0),
      fov: 40,
    });
    this.registerPreset({
      name: 'cinematicLow',
      position: new THREE.Vector3(2.5, 0.5, 6),
      target: new THREE.Vector3(0, 1.5, 0),
      fov: 50,
    });
    this.registerPreset({
      name: 'heroAngle',
      position: new THREE.Vector3(-3, 2.5, 7),
      target: new THREE.Vector3(0, 1, 0),
      fov: 45,
    });
  }

  public registerPreset(preset: CameraPreset) {
    this.presets.set(preset.name, preset);
  }

  public getPreset(name: string): CameraPreset | undefined {
    return this.presets.get(name);
  }

  public resize(width: number, height: number) {
    if (height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  public setFov(fov: number) {
    this.camera.fov = fov;
    this.camera.updateProjectionMatrix();
  }

  public transitionTo(
    endPos: THREE.Vector3,
    endTarget: THREE.Vector3,
    duration: number = 1.2
  ) {
    this.transitionStartPos.copy(this.camera.position);
    this.transitionEndPos.copy(endPos);
    this.transitionStartTarget.copy(this.target);
    this.transitionEndTarget.copy(endTarget);
    this.transitionDuration = Math.max(0.1, duration);
    this.transitionAlpha = 0;
    this.isTransitioning = true;
  }

  public transitionToPreset(presetName: string, duration: number = 1.2) {
    const preset = this.presets.get(presetName);
    if (!preset) return;
    this.transitionTo(preset.position, preset.target, duration);
    if (preset.fov) {
      this.setFov(preset.fov);
    }
  }

  public update(delta: number) {
    if (this.isTransitioning) {
      this.transitionAlpha += delta / this.transitionDuration;
      const t = Math.min(1.0, this.transitionAlpha);
      // Smooth easeInOutQuad
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

      this.camera.position.lerpVectors(this.transitionStartPos, this.transitionEndPos, eased);
      this.target.lerpVectors(this.transitionStartTarget, this.transitionEndTarget, eased);
      this.camera.lookAt(this.target);

      if (t >= 1.0) {
        this.isTransitioning = false;
      }
    } else {
      this.camera.lookAt(this.target);
    }
  }
}

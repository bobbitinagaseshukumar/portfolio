import * as THREE from 'three';

/**
 * CameraRig:
 * Orchestrates camera choreography, tracking targets, and provides
 * a trauma-based 6-DOF camera shake system for intense impact physics.
 */
export class CameraRig {
  public camera: THREE.PerspectiveCamera;
  public basePosition: THREE.Vector3 = new THREE.Vector3(0, 1.8, 14);
  public lookAtTarget: THREE.Vector3 = new THREE.Vector3(0, 2, 0);

  private trauma: number = 0; // 0 to 1
  private shakeOffset: THREE.Vector3 = new THREE.Vector3();
  private shakeRotation: THREE.Euler = new THREE.Euler();
  private shakeTime: number = 0;

  constructor(aspect: number) {
    this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 150);
    this.camera.position.copy(this.basePosition);
    this.camera.lookAt(this.lookAtTarget);
  }

  public resize(aspect: number) {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Adds trauma (0.0 to 1.0)
   */
  public addTrauma(amount: number) {
    this.trauma = Math.min(1.0, this.trauma + amount);
  }

  /**
   * Update camera position and shake
   */
  public update(delta: number) {
    const dt = Math.min(delta, 0.05);

    // Apply trauma decay
    if (this.trauma > 0) {
      this.shakeTime += dt * 35;
      const shakePower = Math.pow(this.trauma, 2); // Non-linear shake feel

      const yaw = (Math.sin(this.shakeTime * 1.3) * 0.08) * shakePower;
      const pitch = (Math.cos(this.shakeTime * 1.7) * 0.08) * shakePower;
      const roll = (Math.sin(this.shakeTime * 2.1) * 0.05) * shakePower;

      const offsetX = (Math.sin(this.shakeTime * 1.1) * 0.5) * shakePower;
      const offsetY = (Math.cos(this.shakeTime * 1.5) * 0.5) * shakePower;
      const offsetZ = (Math.sin(this.shakeTime * 1.9) * 0.3) * shakePower;

      this.shakeOffset.set(offsetX, offsetY, offsetZ);
      this.shakeRotation.set(pitch, yaw, roll);

      // Decay trauma
      this.trauma = Math.max(0, this.trauma - dt * 0.75);
    } else {
      this.shakeOffset.set(0, 0, 0);
      this.shakeRotation.set(0, 0, 0);
    }

    // Apply combined position and rotation
    this.camera.position.copy(this.basePosition).add(this.shakeOffset);
    this.camera.lookAt(this.lookAtTarget);

    this.camera.rotation.x += this.shakeRotation.x;
    this.camera.rotation.y += this.shakeRotation.y;
    this.camera.rotation.z += this.shakeRotation.z;
  }
}

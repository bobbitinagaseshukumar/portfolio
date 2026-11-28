import * as THREE from 'three';

export type ParticleType = 'cosmicDrift' | 'starlight' | 'energySparks' | 'none';

/**
 * EnvironmentParticles:
 * Reusable, high-performance ambient particle system supporting
 * cosmic drift, starlight, and energy spark fields.
 */
export class EnvironmentParticles {
  public group: THREE.Group;
  private points: THREE.Points | null = null;
  private positions: Float32Array = new Float32Array(0);
  private velocities: Float32Array = new Float32Array(0);
  private currentType: ParticleType = 'cosmicDrift';
  private baseCount: number = 300;

  constructor() {
    this.group = new THREE.Group();
    this.setPreset('cosmicDrift');
  }

  public setPreset(type: ParticleType) {
    this.currentType = type;
    this.clear();

    if (type === 'none') return;

    let count = 300;
    let size = 0.15;
    let color = 0x10b981;

    if (type === 'starlight') {
      count = 450;
      size = 0.12;
      color = 0xa7f3d0;
    } else if (type === 'energySparks') {
      count = 250;
      size = 0.22;
      color = 0x34d399;
    }

    this.baseCount = count;
    const geo = new THREE.BufferGeometry();
    this.positions = new Float32Array(count * 3);
    this.velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      this.positions[i * 3] = (Math.random() - 0.5) * 35;
      this.positions[i * 3 + 1] = Math.random() * 20;
      this.positions[i * 3 + 2] = (Math.random() - 0.5) * 35;

      this.velocities[i * 3] = (Math.random() - 0.5) * 0.15;
      this.velocities[i * 3 + 1] = type === 'energySparks' ? 0.3 + Math.random() * 0.4 : (Math.random() - 0.5) * 0.2;
      this.velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.15;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    const mat = new THREE.PointsMaterial({
      color,
      size,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.points = new THREE.Points(geo, mat);
    this.group.add(this.points);
  }

  public applyQuality(multiplier: number) {
    if (!this.points) return;
    const activeCount = Math.floor(this.baseCount * multiplier);
    this.points.geometry.setDrawRange(0, activeCount);
  }

  public update(delta: number, time: number) {
    if (!this.points || this.currentType === 'none') return;
    const dt = Math.min(delta, 0.05);
    const count = this.positions.length / 3;

    for (let i = 0; i < count; i++) {
      if (this.currentType === 'energySparks') {
        this.positions[i * 3 + 1] += this.velocities[i * 3 + 1] * dt * 8;
        if (this.positions[i * 3 + 1] > 20) {
          this.positions[i * 3 + 1] = 0;
        }
      } else {
        this.positions[i * 3] += (this.velocities[i * 3] + Math.sin(time + i) * 0.01) * dt * 5;
        this.positions[i * 3 + 1] += (this.velocities[i * 3 + 1] + Math.cos(time + i) * 0.01) * dt * 5;
        this.positions[i * 3 + 2] += this.velocities[i * 3 + 2] * dt * 5;

        if (this.positions[i * 3 + 1] < 0) this.positions[i * 3 + 1] = 20;
        if (this.positions[i * 3 + 1] > 20) this.positions[i * 3 + 1] = 0;
      }
    }

    this.points.geometry.attributes.position.needsUpdate = true;
  }

  private clear() {
    if (this.points) {
      this.points.geometry.dispose();
      (this.points.material as THREE.Material).dispose();
      this.group.remove(this.points);
      this.points = null;
    }
  }

  public dispose() {
    this.clear();
    this.group.clear();
  }
}

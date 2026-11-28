import * as THREE from 'three';

export interface ParticleConfig {
  count: number;
  size: number;
  speed: number;
  spread: THREE.Vector3;
  color: number;
  opacity: number;
  direction?: THREE.Vector3;
  interactive?: boolean;
}

/**
 * Generic ParticleSystem:
 * Configurable particle cloud supporting ambient floating motes,
 * vortex spirals, or linear directional drift.
 */
export class ParticleSystem {
  public group: THREE.Group;
  private points: THREE.Points;
  private positions: Float32Array;
  private velocities: Float32Array;
  private config: ParticleConfig;
  private baseCount: number;

  constructor(config: Partial<ParticleConfig> = {}) {
    this.group = new THREE.Group();
    this.config = {
      count: config.count || 250,
      size: config.size || 0.15,
      speed: config.speed || 0.5,
      spread: config.spread || new THREE.Vector3(20, 15, 20),
      color: config.color || 0x10b981,
      opacity: config.opacity || 0.6,
      direction: config.direction || new THREE.Vector3(0, -1, 0),
      interactive: config.interactive ?? true,
    };

    this.baseCount = this.config.count;
    const geo = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.config.count * 3);
    this.velocities = new Float32Array(this.config.count * 3);

    for (let i = 0; i < this.config.count; i++) {
      this.positions[i * 3] = (Math.random() - 0.5) * this.config.spread.x;
      this.positions[i * 3 + 1] = Math.random() * this.config.spread.y;
      this.positions[i * 3 + 2] = (Math.random() - 0.5) * this.config.spread.z;

      this.velocities[i * 3] = (Math.random() - 0.5) * 0.2;
      const dirY = this.config.direction ? this.config.direction.y : -1;
      this.velocities[i * 3 + 1] = dirY * this.config.speed * (0.5 + Math.random() * 0.5);
      this.velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

    const mat = new THREE.PointsMaterial({
      color: this.config.color,
      size: this.config.size,
      transparent: true,
      opacity: this.config.opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.points = new THREE.Points(geo, mat);
    this.group.add(this.points);
  }

  public setQualityMultiplier(multiplier: number) {
    const activeCount = Math.floor(this.baseCount * multiplier);
    this.points.geometry.setDrawRange(0, activeCount);
  }

  public update(delta: number, time: number) {
    const dt = Math.min(delta, 0.05);
    const count = this.config.count;

    for (let i = 0; i < count; i++) {
      this.positions[i * 3] += (this.velocities[i * 3] + Math.sin(time + i) * 0.02) * dt * 10;
      this.positions[i * 3 + 1] += this.velocities[i * 3 + 1] * dt * 5;
      this.positions[i * 3 + 2] += (this.velocities[i * 3 + 2] + Math.cos(time + i) * 0.02) * dt * 10;

      // Wrap around bounds
      if (this.positions[i * 3 + 1] < 0) {
        this.positions[i * 3 + 1] = this.config.spread.y;
      } else if (this.positions[i * 3 + 1] > this.config.spread.y) {
        this.positions[i * 3 + 1] = 0;
      }
    }

    this.points.geometry.attributes.position.needsUpdate = true;
  }

  public dispose() {
    this.points.geometry.dispose();
    (this.points.material as THREE.Material).dispose();
    this.group.clear();
  }
}

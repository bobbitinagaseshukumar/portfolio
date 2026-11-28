import * as THREE from 'three';

/**
 * ParticleSystem:
 * - Ambient atmospheric floating green/gold motes
 * - Explosive radial dust cloud billowing outward from impact
 * - Fast expanding 3D shockwave ring
 */
export class ParticleSystem {
  public group: THREE.Group;

  // 1. Ambient particles
  private ambientParticles: THREE.Points;
  private ambientPositions: Float32Array;

  // 2. Shockwave blast particles
  private blastParticles: THREE.Points;
  private blastPositions: Float32Array;
  private blastVelocities: Float32Array;
  private blastActive: boolean = false;
  private readonly blastCount = 600;

  // 3. Shockwave mesh ring
  private shockwaveRing: THREE.Mesh;
  private shockwaveScale: number = 0.1;
  private shockwaveActive: boolean = false;

  constructor() {
    this.group = new THREE.Group();

    // Setup ambient embers
    const ambientCount = 350;
    const ambientGeo = new THREE.BufferGeometry();
    this.ambientPositions = new Float32Array(ambientCount * 3);
    for (let i = 0; i < ambientCount; i++) {
      this.ambientPositions[i * 3] = (Math.random() - 0.5) * 40;
      this.ambientPositions[i * 3 + 1] = Math.random() * 20;
      this.ambientPositions[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    ambientGeo.setAttribute('position', new THREE.BufferAttribute(this.ambientPositions, 3));

    const ambientMat = new THREE.PointsMaterial({
      color: 0x4ade80,
      size: 0.18,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });
    this.ambientParticles = new THREE.Points(ambientGeo, ambientMat);
    this.group.add(this.ambientParticles);

    // Setup shockwave blast dust particles
    const blastGeo = new THREE.BufferGeometry();
    this.blastPositions = new Float32Array(this.blastCount * 3);
    this.blastVelocities = new Float32Array(this.blastCount * 3);
    for (let i = 0; i < this.blastCount; i++) {
      this.blastPositions[i * 3] = 0;
      this.blastPositions[i * 3 + 1] = -10;
      this.blastPositions[i * 3 + 2] = 0;
    }
    blastGeo.setAttribute('position', new THREE.BufferAttribute(this.blastPositions, 3));

    const blastMat = new THREE.PointsMaterial({
      color: 0x22c55e,
      size: 0.35,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    this.blastParticles = new THREE.Points(blastGeo, blastMat);
    this.group.add(this.blastParticles);

    // Setup shockwave ring
    const ringGeo = new THREE.RingGeometry(0.5, 1.4, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x86efac,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    this.shockwaveRing = new THREE.Mesh(ringGeo, ringMat);
    this.shockwaveRing.rotation.x = -Math.PI / 2;
    this.shockwaveRing.position.y = 0.08;
    this.group.add(this.shockwaveRing);
  }

  /**
   * Explode shockwave and blast dust
   */
  public explode() {
    this.blastActive = true;
    (this.blastParticles.material as THREE.PointsMaterial).opacity = 0.9;

    for (let i = 0; i < this.blastCount; i++) {
      // Start at ground zero
      this.blastPositions[i * 3] = 0;
      this.blastPositions[i * 3 + 1] = 0.1;
      this.blastPositions[i * 3 + 2] = 0;

      // Radial blast direction with upward cone
      const angle = Math.random() * Math.PI * 2;
      const speed = 6 + Math.random() * 14;
      const up = 1.5 + Math.random() * 7;

      this.blastVelocities[i * 3] = Math.cos(angle) * speed;
      this.blastVelocities[i * 3 + 1] = up;
      this.blastVelocities[i * 3 + 2] = Math.sin(angle) * speed;
    }
    this.blastParticles.geometry.attributes.position.needsUpdate = true;

    // Trigger ring
    this.shockwaveActive = true;
    this.shockwaveScale = 0.2;
    (this.shockwaveRing.material as THREE.MeshBasicMaterial).opacity = 0.85;
  }

  public update(delta: number, time: number) {
    const dt = Math.min(delta, 0.05);

    // Update ambient particles (gently floating with wind)
    for (let i = 0; i < this.ambientPositions.length / 3; i++) {
      this.ambientPositions[i * 3 + 1] -= dt * 0.4;
      this.ambientPositions[i * 3] += Math.sin(time + i) * 0.015;
      if (this.ambientPositions[i * 3 + 1] < 0) {
        this.ambientPositions[i * 3 + 1] = 20;
      }
    }
    this.ambientParticles.geometry.attributes.position.needsUpdate = true;

    // Update shockwave ring
    if (this.shockwaveActive) {
      this.shockwaveScale += dt * 32.0;
      this.shockwaveRing.scale.set(this.shockwaveScale, this.shockwaveScale, 1);
      const ringMat = this.shockwaveRing.material as THREE.MeshBasicMaterial;
      ringMat.opacity = Math.max(0, ringMat.opacity - dt * 1.4);
      if (ringMat.opacity <= 0) {
        this.shockwaveActive = false;
      }
    }

    // Update blast dust particles
    if (this.blastActive) {
      const mat = this.blastParticles.material as THREE.PointsMaterial;
      mat.opacity = Math.max(0, mat.opacity - dt * 0.45);

      for (let i = 0; i < this.blastCount; i++) {
        // Apply friction and gravity
        this.blastVelocities[i * 3] *= 0.95;
        this.blastVelocities[i * 3 + 1] -= 9.8 * dt * 0.4; // Light gravity
        this.blastVelocities[i * 3 + 2] *= 0.95;

        this.blastPositions[i * 3] += this.blastVelocities[i * 3] * dt;
        this.blastPositions[i * 3 + 1] += this.blastVelocities[i * 3 + 1] * dt;
        this.blastPositions[i * 3 + 2] += this.blastVelocities[i * 3 + 2] * dt;

        if (this.blastPositions[i * 3 + 1] < 0.05) {
          this.blastPositions[i * 3 + 1] = 0.05;
        }
      }
      this.blastParticles.geometry.attributes.position.needsUpdate = true;

      if (mat.opacity <= 0.01) {
        this.blastActive = false;
      }
    }
  }

  public reset() {
    this.blastActive = false;
    this.shockwaveActive = false;
    (this.blastParticles.material as THREE.PointsMaterial).opacity = 0;
    (this.shockwaveRing.material as THREE.MeshBasicMaterial).opacity = 0;
  }
}

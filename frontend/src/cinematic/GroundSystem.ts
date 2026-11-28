import * as THREE from 'three';

/**
 * GroundSystem:
 * Realistic rocky ground terrain with procedural displacement and
 * dynamic glowing green gamma fissure cracks expanding radially on impact.
 */
export class GroundSystem {
  public group: THREE.Group;
  private groundMesh: THREE.Mesh;
  private crackGroup: THREE.Group;
  private crackLines: THREE.Line[] = [];
  private crackMaterials: THREE.LineBasicMaterial[] = [];
  private impactRing: THREE.Mesh;

  constructor() {
    this.group = new THREE.Group();

    // 1. Rocky ground plane with subtle geometric variations
    const groundGeo = new THREE.PlaneGeometry(80, 80, 64, 64);
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      // Subtle terrain roughness, depressed slightly at crater center (0,0)
      const dist = Math.sqrt(x * x + y * y);
      const craterDepth = dist < 4 ? -0.35 * Math.cos((dist / 4) * (Math.PI / 2)) : 0;
      const noise = (Math.sin(x * 0.8) * Math.cos(y * 0.8) + Math.sin(x * 2.3) * 0.2) * 0.15;
      posAttr.setZ(i, craterDepth + noise);
    }
    groundGeo.computeVertexNormals();

    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x0c120e,
      roughness: 0.9,
      metalness: 0.1,
    });

    this.groundMesh = new THREE.Mesh(groundGeo, groundMat);
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.receiveShadow = true;
    this.group.add(this.groundMesh);

    // 2. Radial glowing ground cracks
    this.crackGroup = new THREE.Group();
    this.crackGroup.position.y = 0.03; // Just above ground
    this.group.add(this.crackGroup);

    this.createRadialCracks();

    // 3. Central glowing crater impact ring
    const ringGeo = new THREE.RingGeometry(0.3, 1.8, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    this.impactRing = new THREE.Mesh(ringGeo, ringMat);
    this.impactRing.rotation.x = -Math.PI / 2;
    this.impactRing.position.y = 0.04;
    this.group.add(this.impactRing);
  }

  private createRadialCracks() {
    const numCracks = 14;
    for (let i = 0; i < numCracks; i++) {
      const angle = (i / numCracks) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const points: THREE.Vector3[] = [];
      const segments = 12;
      let currentR = 0.2;
      let currentAngle = angle;

      points.push(new THREE.Vector3(0, 0, 0));

      for (let s = 1; s <= segments; s++) {
        currentR += 0.4 + Math.random() * 0.5;
        currentAngle += (Math.random() - 0.5) * 0.35;
        const x = Math.cos(currentAngle) * currentR;
        const z = Math.sin(currentAngle) * currentR;
        points.push(new THREE.Vector3(x, 0, z));
      }

      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0,
      });

      const line = new THREE.Line(lineGeo, lineMat);
      this.crackLines.push(line);
      this.crackMaterials.push(lineMat);
      this.crackGroup.add(line);
    }
  }

  /**
   * Expand and illuminate cracks based on progress (0 to 1)
   */
  public triggerCracks(progress: number) {
    // Scale cracks outward
    const scale = THREE.MathUtils.lerp(0.05, 1.0, Math.min(progress * 1.8, 1));
    this.crackGroup.scale.set(scale, 1, scale);

    // Fade opacity and glow
    const opacity = progress < 0.2 ? progress * 5 : Math.max(0.2, 1 - (progress - 0.2) * 0.6);
    for (const mat of this.crackMaterials) {
      mat.opacity = opacity;
    }

    // Impact ring flash and fade
    if (this.impactRing.material instanceof THREE.MeshBasicMaterial) {
      this.impactRing.material.opacity = Math.max(0, 1 - progress * 1.5);
      const ringScale = 1 + progress * 4;
      this.impactRing.scale.set(ringScale, ringScale, 1);
    }
  }

  public reset() {
    this.crackGroup.scale.set(0.01, 1, 0.01);
    for (const mat of this.crackMaterials) {
      mat.opacity = 0;
    }
    if (this.impactRing.material instanceof THREE.MeshBasicMaterial) {
      this.impactRing.material.opacity = 0;
    }
  }
}

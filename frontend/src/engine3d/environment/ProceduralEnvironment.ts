import * as THREE from 'three';

/**
 * ProceduralEnvironment:
 * Generates procedural atmospheric depth, distant horizon grid,
 * and background sky hemisphere for environments.
 */
export class ProceduralEnvironment {
  public group: THREE.Group;
  private horizonGrid: THREE.GridHelper;
  private skyDome: THREE.Mesh;
  private groundPlane: THREE.Mesh;

  constructor() {
    this.group = new THREE.Group();

    // 1. Procedural Horizon Grid
    this.horizonGrid = new THREE.GridHelper(80, 80, 0x10b981, 0x064e3b);
    this.horizonGrid.position.y = -1.2;
    (this.horizonGrid.material as THREE.Material).transparent = true;
    (this.horizonGrid.material as THREE.Material).opacity = 0.25;
    this.group.add(this.horizonGrid);

    // 2. Subtle Dark Ground Plane
    const groundGeo = new THREE.PlaneGeometry(100, 100);
    const groundMat = new THREE.MeshBasicMaterial({
      color: 0x030604,
      transparent: true,
      opacity: 0.85,
    });
    this.groundPlane = new THREE.Mesh(groundGeo, groundMat);
    this.groundPlane.rotation.x = -Math.PI / 2;
    this.groundPlane.position.y = -1.22;
    this.group.add(this.groundPlane);

    // 3. Background Atmospheric Sky Dome
    const domeGeo = new THREE.SphereGeometry(60, 32, 16);
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0x040806,
      side: THREE.BackSide,
    });
    this.skyDome = new THREE.Mesh(domeGeo, domeMat);
    this.group.add(this.skyDome);
  }

  public setGridEnabled(enabled: boolean) {
    this.horizonGrid.visible = enabled;
    this.groundPlane.visible = enabled;
  }

  public setGridColor(color: number) {
    (this.horizonGrid.material as THREE.LineBasicMaterial).color.setHex(color);
  }

  public setSkyColor(color: number) {
    (this.skyDome.material as THREE.MeshBasicMaterial).color.setHex(color);
  }

  public update(delta: number, time: number) {
    // Subtle breathing drift of horizon grid
    if (this.horizonGrid.visible) {
      this.horizonGrid.position.z = (time * 0.5) % 1.0 - 1.2;
    }
    // Very slow rotation of distant sky dome
    this.skyDome.rotation.y += delta * 0.015;
  }

  public dispose() {
    this.horizonGrid.geometry.dispose();
    (this.horizonGrid.material as THREE.Material).dispose();

    this.groundPlane.geometry.dispose();
    (this.groundPlane.material as THREE.Material).dispose();

    this.skyDome.geometry.dispose();
    (this.skyDome.material as THREE.Material).dispose();

    this.group.clear();
  }
}

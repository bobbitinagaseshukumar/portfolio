import * as THREE from 'three';

/**
 * MaterialLibrary:
 * Central repository of reusable Three.js materials to prevent continuous
 * garbage collection churn and memory fragmentation.
 */
export class MaterialLibrary {
  private cache: Map<string, THREE.Material> = new Map();

  public getStandard(color: number = 0x10b981, roughness: number = 0.4): THREE.MeshStandardMaterial {
    const key = `standard_${color}_${roughness}`;
    if (!this.cache.has(key)) {
      this.cache.set(
        key,
        new THREE.MeshStandardMaterial({
          color,
          roughness,
          metalness: 0.2,
        })
      );
    }
    return this.cache.get(key) as THREE.MeshStandardMaterial;
  }

  public getMetallic(color: number = 0xd1d5db, roughness: number = 0.15): THREE.MeshStandardMaterial {
    const key = `metallic_${color}_${roughness}`;
    if (!this.cache.has(key)) {
      this.cache.set(
        key,
        new THREE.MeshStandardMaterial({
          color,
          roughness,
          metalness: 0.95,
        })
      );
    }
    return this.cache.get(key) as THREE.MeshStandardMaterial;
  }

  public getGlass(color: number = 0xa7f3d0): THREE.MeshPhysicalMaterial {
    const key = `glass_${color}`;
    if (!this.cache.has(key)) {
      this.cache.set(
        key,
        new THREE.MeshPhysicalMaterial({
          color,
          transmission: 0.9,
          opacity: 1,
          transparent: true,
          roughness: 0.1,
          ior: 1.5,
          thickness: 0.5,
        })
      );
    }
    return this.cache.get(key) as THREE.MeshPhysicalMaterial;
  }

  public getEmissive(color: number = 0x22c55e, intensity: number = 1.0): THREE.MeshStandardMaterial {
    const key = `emissive_${color}_${intensity}`;
    if (!this.cache.has(key)) {
      this.cache.set(
        key,
        new THREE.MeshStandardMaterial({
          color: 0x050a07,
          emissive: color,
          emissiveIntensity: intensity,
          roughness: 0.2,
        })
      );
    }
    return this.cache.get(key) as THREE.MeshStandardMaterial;
  }

  public getMatte(color: number = 0x18181b): THREE.MeshStandardMaterial {
    const key = `matte_${color}`;
    if (!this.cache.has(key)) {
      this.cache.set(
        key,
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.95,
          metalness: 0.05,
        })
      );
    }
    return this.cache.get(key) as THREE.MeshStandardMaterial;
  }

  public getHolographic(color: number = 0x4ade80): THREE.MeshBasicMaterial {
    const key = `holo_${color}`;
    if (!this.cache.has(key)) {
      this.cache.set(
        key,
        new THREE.MeshBasicMaterial({
          color,
          wireframe: true,
          transparent: true,
          opacity: 0.65,
          blending: THREE.AdditiveBlending,
        })
      );
    }
    return this.cache.get(key) as THREE.MeshBasicMaterial;
  }

  public dispose() {
    this.cache.forEach((mat) => mat.dispose());
    this.cache.clear();
  }
}

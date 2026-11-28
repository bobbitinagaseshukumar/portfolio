import * as THREE from 'three';

/**
 * ModelCache:
 * Singleton in-memory store for loaded 3D models and geometries.
 */
export class ModelCache {
  private static instance: ModelCache;
  private cache: Map<string, THREE.Group | THREE.Object3D> = new Map();

  public static getInstance(): ModelCache {
    if (!ModelCache.instance) {
      ModelCache.instance = new ModelCache();
    }
    return ModelCache.instance;
  }

  public has(url: string): boolean {
    return this.cache.has(url);
  }

  public get(url: string): THREE.Group | THREE.Object3D | undefined {
    const original = this.cache.get(url);
    if (!original) return undefined;
    // Return a clone to allow independent scene positioning
    return original.clone(true);
  }

  public set(url: string, model: THREE.Group | THREE.Object3D) {
    this.cache.set(url, model);
  }

  public clear() {
    this.cache.forEach((obj) => {
      obj.traverse((child) => {
        if ((child as any).geometry) {
          (child as any).geometry.dispose();
        }
        if ((child as any).material) {
          if (Array.isArray((child as any).material)) {
            (child as any).material.forEach((m: any) => m.dispose());
          } else {
            (child as any).material.dispose();
          }
        }
      });
    });
    this.cache.clear();
  }
}

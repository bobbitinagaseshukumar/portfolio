import * as THREE from 'three';

export interface CachedModelData {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
  sizeKb: number;
  timestamp: number;
}

/**
 * AssetCache:
 * Singleton reference-aware storage for loaded 3D models, geometry buffers,
 * and animation tracks. Prevents redundant downloads and memory fragmentation.
 */
export class AssetCache {
  private static instance: AssetCache;
  private modelCache: Map<string, CachedModelData> = new Map();

  public static getInstance(): AssetCache {
    if (!AssetCache.instance) {
      AssetCache.instance = new AssetCache();
    }
    return AssetCache.instance;
  }

  private constructor() {}

  public has(url: string): boolean {
    return this.modelCache.has(url);
  }

  public set(url: string, scene: THREE.Group, animations: THREE.AnimationClip[] = [], sizeKb: number = 0) {
    this.modelCache.set(url, {
      scene,
      animations,
      sizeKb,
      timestamp: Date.now(),
    });
  }

  public get(url: string): { scene: THREE.Group; animations: THREE.AnimationClip[] } | null {
    const data = this.modelCache.get(url);
    if (!data) return null;
    return {
      scene: data.scene.clone(true),
      animations: data.animations.slice(),
    };
  }

  public invalidate(url: string) {
    const data = this.modelCache.get(url);
    if (data) {
      data.scene.traverse((child) => {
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
      this.modelCache.delete(url);
    }
  }

  public clear() {
    this.modelCache.forEach((_, url) => this.invalidate(url));
    this.modelCache.clear();
  }

  public getCacheSize(): { count: number; totalEstimatedKb: number } {
    let totalEstimatedKb = 0;
    this.modelCache.forEach((data) => {
      totalEstimatedKb += data.sizeKb;
    });
    return { count: this.modelCache.size, totalEstimatedKb };
  }
}

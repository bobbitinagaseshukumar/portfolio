import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AssetCache } from './AssetCache';
import { AnimationController } from './AnimationController';

export interface ModelLoadResult {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
  controller: AnimationController;
  isFallback: boolean;
}

export interface ModelProgress {
  url: string;
  loaded: number;
  total: number;
  percentage: number;
}

/**
 * ModelLoader:
 * Advanced asynchronous 3D model loader with caching, automatic retry attempts,
 * animation extraction, and resilient procedural fallback generation.
 */
export class ModelLoader {
  private loader: GLTFLoader;
  private cache: AssetCache;

  constructor() {
    this.loader = new GLTFLoader();
    this.cache = AssetCache.getInstance();
  }

  /**
   * Generates a procedural placeholder mesh when an asset is missing or fails to load
   */
  private createFallbackModel(name: string = 'Asset'): THREE.Group {
    const grp = new THREE.Group();
    grp.name = `Fallback_${name}`;

    const geo = new THREE.OctahedronGeometry(1.0, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x064e3b,
      emissive: 0x10b981,
      emissiveIntensity: 0.5,
      wireframe: true,
    });

    const mesh = new THREE.Mesh(geo, mat);
    grp.add(mesh);
    return grp;
  }

  public async load(
    url: string,
    onProgress?: (p: ModelProgress) => void,
    retries: number = 2
  ): Promise<ModelLoadResult> {
    // 1. Check in-memory cache
    if (this.cache.has(url)) {
      const cached = this.cache.get(url)!;
      return {
        scene: cached.scene,
        animations: cached.animations,
        controller: new AnimationController(cached.scene, cached.animations),
        isFallback: false,
      };
    }

    // 2. Network fetch with retry attempts
    let attempt = 0;
    while (attempt <= retries) {
      try {
        const result = await this.fetchGLTF(url, onProgress);
        this.cache.set(url, result.scene, result.animations, 500);
        return {
          scene: result.scene.clone(true),
          animations: result.animations,
          controller: new AnimationController(result.scene, result.animations),
          isFallback: false,
        };
      } catch (err) {
        attempt++;
        if (attempt > retries) {
          console.warn(`[ModelLoader] Model at "${url}" failed after ${retries} retries. Providing procedural fallback.`, err);
          const fallback = this.createFallbackModel(url);
          return {
            scene: fallback,
            animations: [],
            controller: new AnimationController(fallback, []),
            isFallback: true,
          };
        }
      }
    }

    const fallback = this.createFallbackModel(url);
    return {
      scene: fallback,
      animations: [],
      controller: new AnimationController(fallback, []),
      isFallback: true,
    };
  }

  private fetchGLTF(
    url: string,
    onProgress?: (p: ModelProgress) => void
  ): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> {
    return new Promise((resolve, reject) => {
      this.loader.load(
        url,
        (gltf) => {
          resolve({
            scene: gltf.scene,
            animations: gltf.animations || [],
          });
        },
        (xhr) => {
          if (onProgress && xhr.total > 0) {
            onProgress({
              url,
              loaded: xhr.loaded,
              total: xhr.total,
              percentage: Math.round((xhr.loaded / xhr.total) * 100),
            });
          }
        },
        (error) => {
          reject(error);
        }
      );
    });
  }
}

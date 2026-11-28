import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { ModelCache } from './ModelCache';

export interface ModelLoadProgress {
  url: string;
  loaded: number;
  total: number;
  percentage: number;
}

/**
 * ModelLoader:
 * Asynchronously loads GLTF/GLB models, queries ModelCache first,
 * and reports fine-grained download progress.
 */
export class ModelLoader {
  private loader: GLTFLoader;
  private cache: ModelCache;

  constructor() {
    this.loader = new GLTFLoader();
    this.cache = ModelCache.getInstance();
  }

  public async load(
    url: string,
    onProgress?: (p: ModelLoadProgress) => void
  ): Promise<THREE.Group> {
    // 1. Check cache
    if (this.cache.has(url)) {
      return this.cache.get(url) as THREE.Group;
    }

    // 2. Fetch via GLTFLoader
    return new Promise((resolve, reject) => {
      this.loader.load(
        url,
        (gltf) => {
          this.cache.set(url, gltf.scene);
          resolve(gltf.scene.clone(true));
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
          console.warn(`[ModelLoader] Failed to load model at ${url}:`, error);
          reject(error);
        }
      );
    });
  }
}

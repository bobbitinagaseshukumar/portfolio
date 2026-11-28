import * as THREE from 'three';

export type TextureMapType = 'color' | 'normal' | 'roughness' | 'metalness' | 'ao' | 'emissive' | 'alpha';

export interface TextureLoadOptions {
  type?: TextureMapType;
  wrapS?: THREE.Wrapping;
  wrapT?: THREE.Wrapping;
  repeat?: [number, number];
  anisotropy?: number;
}

/**
 * TexturePipeline:
 * Centralized texture manager handling strict color space calibration
 * (sRGB for diffuse/emissive vs Linear for PBR data), anisotropic filtering,
 * texture pooling, and graceful fallback generation.
 */
export class TexturePipeline {
  private static instance: TexturePipeline;
  private loader: THREE.TextureLoader;
  private cache: Map<string, THREE.Texture> = new Map();
  private maxAnisotropy: number = 8;
  private fallbackTexture: THREE.CanvasTexture;

  public static getInstance(): TexturePipeline {
    if (!TexturePipeline.instance) {
      TexturePipeline.instance = new TexturePipeline();
    }
    return TexturePipeline.instance;
  }

  private constructor() {
    this.loader = new THREE.TextureLoader();
    this.fallbackTexture = this.createFallbackTexture();
  }

  public setMaxAnisotropy(max: number) {
    this.maxAnisotropy = Math.max(1, max);
  }

  /**
   * Generates a 2x2 procedural fallback canvas texture
   */
  private createFallbackTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 2;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(0, 0, 2, 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  public async loadTexture(
    url: string,
    options: TextureLoadOptions = {}
  ): Promise<THREE.Texture> {
    const type = options.type || 'color';
    const cacheKey = `${url}_${type}`;

    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    return new Promise((resolve) => {
      this.loader.load(
        url,
        (texture) => {
          // 1. Color space calibration
          if (type === 'color' || type === 'emissive') {
            texture.colorSpace = THREE.SRGBColorSpace;
          } else {
            texture.colorSpace = THREE.LinearSRGBColorSpace;
          }

          // 2. Wrapping & Filtering
          texture.wrapS = options.wrapS || THREE.RepeatWrapping;
          texture.wrapT = options.wrapT || THREE.RepeatWrapping;
          if (options.repeat) {
            texture.repeat.set(options.repeat[0], options.repeat[1]);
          }

          // 3. Anisotropic filtering
          texture.anisotropy = options.anisotropy || this.maxAnisotropy;
          texture.generateMipmaps = true;
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.magFilter = THREE.LinearFilter;
          texture.needsUpdate = true;

          this.cache.set(cacheKey, texture);
          resolve(texture);
        },
        undefined,
        (err) => {
          console.warn(`[TexturePipeline] Failed loading texture from "${url}". Using procedural fallback.`, err);
          resolve(this.fallbackTexture);
        }
      );
    });
  }

  public has(url: string, type: TextureMapType = 'color'): boolean {
    return this.cache.has(`${url}_${type}`);
  }

  public disposeTexture(url: string, type: TextureMapType = 'color') {
    const key = `${url}_${type}`;
    const tex = this.cache.get(key);
    if (tex && tex !== this.fallbackTexture) {
      tex.dispose();
      this.cache.delete(key);
    }
  }

  public clear() {
    this.cache.forEach((tex) => {
      if (tex !== this.fallbackTexture) {
        tex.dispose();
      }
    });
    this.cache.clear();
    this.fallbackTexture.dispose();
  }
}

import * as THREE from 'three';
import type { QualityConfig } from './types';

/**
 * PostProcessing:
 * Quality-aware rendering post-pipeline managing tone mapping, exposure,
 * and cinematic color grading while ensuring crisp readability of portfolio content.
 */
export class PostProcessing {
  private renderer: THREE.WebGLRenderer;
  private isEnabled: boolean = true;
  private vignetteMesh: THREE.Mesh | null = null;
  private postScene: THREE.Scene;
  private postCamera: THREE.OrthographicCamera;

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
    this.postScene = new THREE.Scene();
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    this.configureRenderer();
    this.createVignettePass();
  }

  private configureRenderer() {
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  private createVignettePass() {
    // Screen-space radial vignette quad
    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uIntensity: { value: 0.35 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uIntensity;
        varying vec2 vUv;
        void main() {
          vec2 center = vUv - 0.5;
          float dist = length(center);
          float vignette = smoothstep(0.75, 0.25, dist);
          gl_FragColor = vec4(0.0, 0.0, 0.0, (1.0 - vignette) * uIntensity);
        }
      `,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });

    this.vignetteMesh = new THREE.Mesh(geo, mat);
    this.postScene.add(this.vignetteMesh);
  }

  public applyQuality(config: QualityConfig) {
    this.isEnabled = config.postProcessing;
    if (config.level === 'LOW') {
      this.renderer.toneMapping = THREE.LinearToneMapping;
      this.renderer.toneMappingExposure = 1.0;
      if (this.vignetteMesh) this.vignetteMesh.visible = false;
    } else if (config.level === 'MEDIUM') {
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.1;
      if (this.vignetteMesh) {
        this.vignetteMesh.visible = true;
        (this.vignetteMesh.material as THREE.ShaderMaterial).uniforms.uIntensity.value = 0.25;
      }
    } else {
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.2;
      if (this.vignetteMesh) {
        this.vignetteMesh.visible = true;
        (this.vignetteMesh.material as THREE.ShaderMaterial).uniforms.uIntensity.value = 0.4;
      }
    }
  }

  public setVignetteEnabled(enabled: boolean) {
    if (this.vignetteMesh) {
      this.vignetteMesh.visible = enabled;
    }
  }

  public render(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    // 1. Render primary 3D scene
    this.renderer.render(scene, camera);

    // 2. Render post-processing vignette overlay if enabled
    if (this.isEnabled && this.vignetteMesh?.visible) {
      this.renderer.autoClear = false;
      this.renderer.render(this.postScene, this.postCamera);
      this.renderer.autoClear = true;
    }
  }

  public dispose() {
    if (this.vignetteMesh) {
      this.vignetteMesh.geometry.dispose();
      (this.vignetteMesh.material as THREE.Material).dispose();
      this.postScene.remove(this.vignetteMesh);
      this.vignetteMesh = null;
    }
  }
}

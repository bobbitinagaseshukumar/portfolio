import * as THREE from 'three';
import type { QualityConfig } from './types';

export type LightingPreset = 'studio' | 'dramaticCinematic' | 'minimalAmbient' | 'neonEmerald';

/**
 * LightingSystem:
 * Configurable, high-performance lighting presets with shadow maps
 * optimized according to the device's QualityConfig.
 */
export class LightingSystem {
  public group: THREE.Group;
  private ambientLight: THREE.AmbientLight;
  private directionalLight: THREE.DirectionalLight;
  private rimLight: THREE.PointLight;
  private spotLight: THREE.SpotLight;

  constructor() {
    this.group = new THREE.Group();

    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.group.add(this.ambientLight);

    this.directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    this.directionalLight.position.set(8, 14, 10);
    this.directionalLight.castShadow = true;
    this.group.add(this.directionalLight);

    this.rimLight = new THREE.PointLight(0x10b981, 1.5, 25);
    this.rimLight.position.set(-8, 6, -6);
    this.group.add(this.rimLight);

    this.spotLight = new THREE.SpotLight(0x34d399, 2.0, 30, Math.PI / 6, 0.4);
    this.spotLight.position.set(0, 15, 0);
    this.group.add(this.spotLight);

    this.setPreset('studio');
  }

  public applyQuality(config: QualityConfig) {
    this.directionalLight.castShadow = config.shadows;
    if (config.shadows) {
      this.directionalLight.shadow.mapSize.width = config.shadowMapSize;
      this.directionalLight.shadow.mapSize.height = config.shadowMapSize;
      this.directionalLight.shadow.bias = -0.0005;
      this.directionalLight.shadow.camera.near = 0.5;
      this.directionalLight.shadow.camera.far = 40;
      this.directionalLight.shadow.camera.left = -10;
      this.directionalLight.shadow.camera.right = 10;
      this.directionalLight.shadow.camera.top = 10;
      this.directionalLight.shadow.camera.bottom = -10;
    }
  }

  public setPreset(preset: LightingPreset) {
    switch (preset) {
      case 'studio':
        this.ambientLight.color.setHex(0xe2e8f0);
        this.ambientLight.intensity = 0.6;
        this.directionalLight.color.setHex(0xffffff);
        this.directionalLight.intensity = 1.3;
        this.rimLight.intensity = 0.5;
        this.spotLight.intensity = 0.3;
        break;

      case 'dramaticCinematic':
        this.ambientLight.color.setHex(0x0a100d);
        this.ambientLight.intensity = 0.25;
        this.directionalLight.color.setHex(0xa7f3d0);
        this.directionalLight.intensity = 1.8;
        this.rimLight.color.setHex(0x059669);
        this.rimLight.intensity = 2.5;
        this.spotLight.intensity = 1.8;
        break;

      case 'minimalAmbient':
        this.ambientLight.color.setHex(0xffffff);
        this.ambientLight.intensity = 1.0;
        this.directionalLight.intensity = 0.4;
        this.rimLight.intensity = 0;
        this.spotLight.intensity = 0;
        break;

      case 'neonEmerald':
        this.ambientLight.color.setHex(0x06140d);
        this.ambientLight.intensity = 0.3;
        this.directionalLight.color.setHex(0x34d399);
        this.directionalLight.intensity = 1.5;
        this.rimLight.color.setHex(0x10b981);
        this.rimLight.intensity = 3.2;
        this.spotLight.color.setHex(0x6ee7b7);
        this.spotLight.intensity = 2.2;
        break;
    }
  }

  public dispose() {
    this.group.clear();
  }
}

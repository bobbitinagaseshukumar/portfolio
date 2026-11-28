import * as THREE from 'three';
import gsap from 'gsap';
import { ENVIRONMENT_PRESETS } from './EnvironmentConfig';
import type { EnvironmentPreset } from './EnvironmentConfig';
import { ProceduralEnvironment } from './ProceduralEnvironment';
import type { LightingSystem } from '../LightingSystem';

/**
 * EnvironmentManager:
 * Central controller orchestrating procedural environment elements,
 * atmospheric depth, dynamic fog transitions, and lighting synchronization.
 */
export class EnvironmentManager {
  private scene: THREE.Scene;
  private lightingSystem: LightingSystem;
  public proceduralEnv: ProceduralEnvironment;
  private currentPreset: EnvironmentPreset;
  private activeTween: gsap.core.Tween | null = null;

  constructor(scene: THREE.Scene, lightingSystem: LightingSystem, initialPresetKey: string = 'DeepCosmic') {
    this.scene = scene;
    this.lightingSystem = lightingSystem;
    this.proceduralEnv = new ProceduralEnvironment();
    this.scene.add(this.proceduralEnv.group);

    this.currentPreset = ENVIRONMENT_PRESETS[initialPresetKey] || ENVIRONMENT_PRESETS.DeepCosmic;
    this.applyPreset(this.currentPreset, true);
  }

  public applyPreset(preset: EnvironmentPreset, immediate: boolean = false) {
    if (this.activeTween) {
      this.activeTween.kill();
      this.activeTween = null;
    }

    this.currentPreset = preset;

    // 1. Background Color
    if (this.scene.background instanceof THREE.Color) {
      if (immediate) {
        this.scene.background.setHex(preset.backgroundColor);
      } else {
        const targetColor = new THREE.Color(preset.backgroundColor);
        gsap.to(this.scene.background, {
          r: targetColor.r,
          g: targetColor.g,
          b: targetColor.b,
          duration: 1.0,
        });
      }
    } else {
      this.scene.background = new THREE.Color(preset.backgroundColor);
    }

    // 2. Procedural Sky & Grid
    this.proceduralEnv.setSkyColor(preset.backgroundColor);
    this.proceduralEnv.setGridEnabled(preset.gridEnabled);
    this.proceduralEnv.setGridColor(preset.gridColor);

    // 3. Fog Configuration & Transitions
    if (preset.fog.type === 'exp2') {
      const density = preset.fog.density ?? 0.035;
      if (!this.scene.fog || !(this.scene.fog instanceof THREE.FogExp2)) {
        this.scene.fog = new THREE.FogExp2(preset.fog.color, density);
      } else {
        if (immediate) {
          this.scene.fog.color.setHex(preset.fog.color);
          this.scene.fog.density = density;
        } else {
          const fogColor = new THREE.Color(preset.fog.color);
          gsap.to(this.scene.fog.color, {
            r: fogColor.r,
            g: fogColor.g,
            b: fogColor.b,
            duration: 1.0,
          });
          gsap.to(this.scene.fog, {
            density,
            duration: 1.0,
          });
        }
      }
    } else {
      const near = preset.fog.near ?? 10;
      const far = preset.fog.far ?? 45;
      this.scene.fog = new THREE.Fog(preset.fog.color, near, far);
    }

    // 4. Lighting Preset
    this.lightingSystem.setPreset(preset.lightingPreset);
  }

  public switchEnvironment(presetKey: string, duration: number = 1.0) {
    const preset = ENVIRONMENT_PRESETS[presetKey];
    if (!preset) {
      console.warn(`[EnvironmentManager] Unknown environment preset: ${presetKey}`);
      return;
    }
    this.applyPreset(preset, duration <= 0);
  }

  public getCurrentPreset(): EnvironmentPreset {
    return this.currentPreset;
  }

  public update(delta: number, time: number) {
    this.proceduralEnv.update(delta, time);
  }

  public dispose() {
    if (this.activeTween) {
      this.activeTween.kill();
      this.activeTween = null;
    }
    this.proceduralEnv.dispose();
  }
}

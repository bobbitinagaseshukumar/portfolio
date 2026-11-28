import type { LightingPreset } from '../LightingSystem';
import type { QualityLevel } from '../types';

export interface FogConfig {
  type: 'exp2' | 'linear';
  color: number;
  density?: number; // for exp2
  near?: number;    // for linear
  far?: number;     // for linear
}

export interface EnvironmentPreset {
  id: string;
  name: string;
  backgroundColor: number;
  fog: FogConfig;
  lightingPreset: LightingPreset;
  particlePreset: 'cosmicDrift' | 'starlight' | 'energySparks' | 'none';
  gridEnabled: boolean;
  gridColor: number;
  bloomEnabled: boolean;
  minQuality?: QualityLevel;
}

/**
 * ENVIRONMENT_PRESETS:
 * Reusable, configuration-driven environment presets.
 */
export const ENVIRONMENT_PRESETS: Record<string, EnvironmentPreset> = {
  DeepCosmic: {
    id: 'DeepCosmic',
    name: 'Deep Cosmic Obsidian',
    backgroundColor: 0x040806,
    fog: {
      type: 'exp2',
      color: 0x050a07,
      density: 0.035,
    },
    lightingPreset: 'dramaticCinematic',
    particlePreset: 'cosmicDrift',
    gridEnabled: true,
    gridColor: 0x064e3b,
    bloomEnabled: true,
  },
  EmeraldNebula: {
    id: 'EmeraldNebula',
    name: 'Emerald Nebula Glow',
    backgroundColor: 0x06140d,
    fog: {
      type: 'exp2',
      color: 0x071b12,
      density: 0.045,
    },
    lightingPreset: 'neonEmerald',
    particlePreset: 'energySparks',
    gridEnabled: true,
    gridColor: 0x10b981,
    bloomEnabled: true,
  },
  StudioClean: {
    id: 'StudioClean',
    name: 'Architectural Studio',
    backgroundColor: 0x0b110e,
    fog: {
      type: 'linear',
      color: 0x0e1713,
      near: 10,
      far: 45,
    },
    lightingPreset: 'studio',
    particlePreset: 'starlight',
    gridEnabled: true,
    gridColor: 0x1f2937,
    bloomEnabled: false,
  },
  MinimalVoid: {
    id: 'MinimalVoid',
    name: 'Minimalist Dark Void',
    backgroundColor: 0x000000,
    fog: {
      type: 'exp2',
      color: 0x000000,
      density: 0.02,
    },
    lightingPreset: 'minimalAmbient',
    particlePreset: 'none',
    gridEnabled: false,
    gridColor: 0x000000,
    bloomEnabled: false,
    minQuality: 'LOW',
  },
};

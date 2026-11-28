import * as THREE from 'three';

export type QualityLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface QualityConfig {
  level: QualityLevel;
  dpr: number;
  shadows: boolean;
  shadowMapSize: number;
  particlesCountMultiplier: number;
  postProcessing: boolean;
  antialias: boolean;
}

export interface CameraPreset {
  name: string;
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov?: number;
}

export interface SceneLifecycle {
  name: string;
  init: (container: THREE.Scene, camera: THREE.PerspectiveCamera, engine: any) => Promise<void> | void;
  update: (delta: number, time: number) => void;
  activate: () => void;
  deactivate: () => void;
  dispose: () => void;
  getCameraPreset?: () => CameraPreset;
}

export interface PointerState {
  x: number;
  y: number;
  normalizedX: number;
  normalizedY: number;
  velocityX: number;
  velocityY: number;
  isDown: boolean;
}

export interface ScrollState {
  progress: number;
  velocity: number;
  direction: 'up' | 'down' | 'idle';
  currentSection: number;
}

import type { QualityLevel, QualityConfig } from './types';
import { WebGLDetector } from './WebGLDetector';

/**
 * PerformanceManager:
 * Manages device benchmarking, quality level adjustments (LOW, MEDIUM, HIGH),
 * clamped DPR, and quality change listeners.
 */
export class PerformanceManager {
  private currentLevel: QualityLevel = 'HIGH';
  private config!: QualityConfig;
  private listeners: Set<(config: QualityConfig) => void> = new Set();

  constructor() {
    this.detectInitialQuality();
  }

  private detectInitialQuality() {
    // Check saved preference
    const saved = localStorage.getItem('engine3d_quality_override') as QualityLevel | null;
    if (saved && (saved === 'LOW' || saved === 'MEDIUM' || saved === 'HIGH')) {
      this.setQuality(saved, false);
      return;
    }

    const detector = WebGLDetector.detect();
    if (!detector.webgl) {
      this.setQuality('LOW', false);
      return;
    }

    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const cores = navigator.hardwareConcurrency || 4;
    const deviceMemory = (navigator as any).deviceMemory || 4;

    // Heuristic detection: mobile or low resource hardware gets MEDIUM/LOW
    if (isMobile || cores <= 4 || deviceMemory <= 3) {
      this.setQuality('MEDIUM', false);
    } else {
      this.setQuality('HIGH', false);
    }
  }

  public setQuality(level: QualityLevel, persist: boolean = true) {
    this.currentLevel = level;
    if (persist) {
      localStorage.setItem('engine3d_quality_override', level);
    }

    const baseDpr = window.devicePixelRatio || 1;

    switch (level) {
      case 'LOW':
        this.config = {
          level: 'LOW',
          dpr: Math.min(baseDpr, 1.0),
          shadows: false,
          shadowMapSize: 512,
          particlesCountMultiplier: 0.35,
          postProcessing: false,
          antialias: false,
        };
        break;
      case 'MEDIUM':
        this.config = {
          level: 'MEDIUM',
          dpr: Math.min(baseDpr, 1.5),
          shadows: true,
          shadowMapSize: 1024,
          particlesCountMultiplier: 0.7,
          postProcessing: true,
          antialias: true,
        };
        break;
      case 'HIGH':
      default:
        this.config = {
          level: 'HIGH',
          dpr: Math.min(baseDpr, 2.0), // Capped at 2.0 for thermal and power efficiency
          shadows: true,
          shadowMapSize: 2048,
          particlesCountMultiplier: 1.0,
          postProcessing: true,
          antialias: true,
        };
        break;
    }

    this.notifyListeners();
  }

  public getConfig(): QualityConfig {
    return this.config;
  }

  public getQualityLevel(): QualityLevel {
    return this.currentLevel;
  }

  public subscribe(callback: (config: QualityConfig) => void): () => void {
    this.listeners.add(callback);
    callback(this.config);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners() {
    this.listeners.forEach((cb) => cb(this.config));
  }
}

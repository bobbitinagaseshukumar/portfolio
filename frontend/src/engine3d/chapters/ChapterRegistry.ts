import * as THREE from 'three';
import type { LightingPreset } from '../LightingSystem';
import type { QualityLevel } from '../types';

export interface ResponsiveCameraSetting {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
}

export interface ChapterCameraConfig {
  desktop: ResponsiveCameraSetting;
  tablet: ResponsiveCameraSetting;
  mobile: ResponsiveCameraSetting;
  duration?: number;
  easing?: string;
}

export interface PortfolioChapter {
  id: string;
  name: string;
  sectionId: string;
  scrollRange: [number, number]; // [startProgress, endProgress]
  camera: ChapterCameraConfig;
  lightingPreset: LightingPreset;
  sceneObjectName: string;
  enabled: boolean;
  interaction?: {
    hoverable: boolean;
    clickable: boolean;
  };
  minQuality?: QualityLevel;
}

/**
 * PORTFOLIO_CHAPTERS:
 * Configuration-driven registry of the 11 portfolio 3D chapters.
 * No hardcoded visual choreography inside React components.
 */
export const PORTFOLIO_CHAPTERS: PortfolioChapter[] = [
  {
    id: 'intro',
    name: 'Introduction',
    sectionId: 'hero',
    scrollRange: [0.0, 0.08],
    camera: {
      desktop: { position: new THREE.Vector3(0, 2.2, 7.5), target: new THREE.Vector3(0, 0, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(0, 2.0, 8.5), target: new THREE.Vector3(0, 0, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 1.8, 10.0), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 1.2,
      easing: 'power2.inOut',
    },
    lightingPreset: 'neonEmerald',
    sceneObjectName: 'IntroCrystal',
    enabled: true,
  },
  {
    id: 'about',
    name: 'About Me',
    sectionId: 'about',
    scrollRange: [0.08, 0.18],
    camera: {
      desktop: { position: new THREE.Vector3(2.8, 1.5, 6.5), target: new THREE.Vector3(0, 0.2, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(2.2, 1.6, 7.5), target: new THREE.Vector3(0, 0.2, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 2.5, 9.0), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 1.0,
      easing: 'power2.inOut',
    },
    lightingPreset: 'dramaticCinematic',
    sceneObjectName: 'AboutMonolith',
    enabled: true,
  },
  {
    id: 'skills',
    name: 'Skills & Tech',
    sectionId: 'skills',
    scrollRange: [0.18, 0.30],
    camera: {
      desktop: { position: new THREE.Vector3(-3.0, 2.5, 7.0), target: new THREE.Vector3(0, 0.5, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(-2.2, 2.2, 8.0), target: new THREE.Vector3(0, 0.5, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 3.0, 9.5), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 1.0,
      easing: 'power2.out',
    },
    lightingPreset: 'studio',
    sceneObjectName: 'SkillsConstellation',
    enabled: true,
  },
  {
    id: 'projects',
    name: 'Featured Projects',
    sectionId: 'projects',
    scrollRange: [0.30, 0.44],
    camera: {
      desktop: { position: new THREE.Vector3(3.2, 2.0, 6.8), target: new THREE.Vector3(0, 0.3, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(2.4, 1.8, 7.8), target: new THREE.Vector3(0, 0.3, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 2.2, 9.2), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 1.0,
      easing: 'power2.inOut',
    },
    lightingPreset: 'neonEmerald',
    sceneObjectName: 'ProjectsPrism',
    enabled: true,
  },
  {
    id: 'education',
    name: 'Education',
    sectionId: 'education',
    scrollRange: [0.44, 0.54],
    camera: {
      desktop: { position: new THREE.Vector3(-2.5, 1.6, 6.5), target: new THREE.Vector3(0, 0.4, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(-1.8, 1.8, 7.5), target: new THREE.Vector3(0, 0.4, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 2.0, 9.0), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 1.0,
      easing: 'power2.out',
    },
    lightingPreset: 'studio',
    sceneObjectName: 'EducationPedestal',
    enabled: true,
  },
  {
    id: 'learning',
    name: 'Learning Journey',
    sectionId: 'learning',
    scrollRange: [0.54, 0.64],
    camera: {
      desktop: { position: new THREE.Vector3(0, 3.5, 7.8), target: new THREE.Vector3(0, 0.5, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(0, 3.0, 8.8), target: new THREE.Vector3(0, 0.5, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 3.0, 10.0), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 1.0,
      easing: 'power2.inOut',
    },
    lightingPreset: 'dramaticCinematic',
    sceneObjectName: 'LearningSpiral',
    enabled: true,
  },
  {
    id: 'achievements',
    name: 'Achievements',
    sectionId: 'achievements',
    scrollRange: [0.64, 0.72],
    camera: {
      desktop: { position: new THREE.Vector3(2.8, 2.2, 6.5), target: new THREE.Vector3(0, 0.5, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(2.0, 2.0, 7.5), target: new THREE.Vector3(0, 0.5, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 2.5, 9.0), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 0.9,
      easing: 'power2.out',
    },
    lightingPreset: 'neonEmerald',
    sceneObjectName: 'AchievementOctahedron',
    enabled: true,
  },
  {
    id: 'certifications',
    name: 'Certifications',
    sectionId: 'certifications',
    scrollRange: [0.72, 0.80],
    camera: {
      desktop: { position: new THREE.Vector3(-2.8, 1.8, 6.8), target: new THREE.Vector3(0, 0.2, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(-2.0, 1.8, 7.8), target: new THREE.Vector3(0, 0.2, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 2.2, 9.2), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 0.9,
      easing: 'power2.inOut',
    },
    lightingPreset: 'studio',
    sceneObjectName: 'CertMedallion',
    enabled: true,
  },
  {
    id: 'resume',
    name: 'Resume & Documents',
    sectionId: 'resume',
    scrollRange: [0.80, 0.88],
    camera: {
      desktop: { position: new THREE.Vector3(2.2, 1.4, 6.2), target: new THREE.Vector3(0, 0.1, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(1.6, 1.5, 7.2), target: new THREE.Vector3(0, 0.1, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 1.8, 8.8), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 0.9,
      easing: 'power2.out',
    },
    lightingPreset: 'minimalAmbient',
    sceneObjectName: 'ResumeSlate',
    enabled: true,
  },
  {
    id: 'contact',
    name: 'Contact & Connect',
    sectionId: 'contact',
    scrollRange: [0.88, 0.96],
    camera: {
      desktop: { position: new THREE.Vector3(-2.5, 1.8, 6.5), target: new THREE.Vector3(0, 0.3, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(-1.8, 1.8, 7.5), target: new THREE.Vector3(0, 0.3, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 2.0, 9.0), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 1.0,
      easing: 'power2.inOut',
    },
    lightingPreset: 'neonEmerald',
    sceneObjectName: 'ContactBeacon',
    enabled: true,
  },
  {
    id: 'outro',
    name: 'Outro',
    sectionId: 'outro',
    scrollRange: [0.96, 1.0],
    camera: {
      desktop: { position: new THREE.Vector3(0, 2.0, 7.0), target: new THREE.Vector3(0, 0, 0), fov: 45 },
      tablet: { position: new THREE.Vector3(0, 2.0, 8.0), target: new THREE.Vector3(0, 0, 0), fov: 50 },
      mobile: { position: new THREE.Vector3(0, 2.0, 9.5), target: new THREE.Vector3(0, 0, 0), fov: 55 },
      duration: 1.0,
      easing: 'power2.out',
    },
    lightingPreset: 'minimalAmbient',
    sceneObjectName: 'OutroTorus',
    enabled: true,
  },
];

export class ChapterRegistry {
  public static getAllChapters(): PortfolioChapter[] {
    return PORTFOLIO_CHAPTERS.filter((c) => c.enabled);
  }

  public static getChapterById(id: string): PortfolioChapter | undefined {
    return PORTFOLIO_CHAPTERS.find((c) => c.id === id);
  }

  public static getChapterBySectionId(sectionId: string): PortfolioChapter | undefined {
    return PORTFOLIO_CHAPTERS.find((c) => c.sectionId === sectionId);
  }

  public static getChapterForProgress(progress: number): PortfolioChapter {
    const clamped = Math.max(0, Math.min(1, progress));
    for (const chapter of PORTFOLIO_CHAPTERS) {
      if (clamped >= chapter.scrollRange[0] && clamped <= chapter.scrollRange[1]) {
        return chapter;
      }
    }
    return PORTFOLIO_CHAPTERS[PORTFOLIO_CHAPTERS.length - 1];
  }
}

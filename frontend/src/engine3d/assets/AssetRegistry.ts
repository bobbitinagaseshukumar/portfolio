export type AssetType = 'model' | 'texture' | 'hdr' | 'audio' | 'font';
export type LoadingPriority = 'critical' | 'high' | 'medium' | 'low';

export interface AssetEntry {
  id: string;
  name: string;
  type: AssetType;
  path: string;
  format: string;
  priority: LoadingPriority;
  preload: boolean;
  lazy: boolean;
  cache: boolean;
  expectedSizeKb: number;
  chapterId?: string;
  metadata?: Record<string, any>;
}

/**
 * ASSET_CATALOG:
 * Centralized, configuration-driven asset registry.
 * Eliminates scattered or hardcoded asset URLs across components.
 */
export const ASSET_CATALOG: AssetEntry[] = [
  // Core Critical Shaders & Textures
  {
    id: 'tex_grid_scanline',
    name: 'Cyber Grid Scanline Pattern',
    type: 'texture',
    path: '/assets/textures/grid_scanline.png',
    format: 'png',
    priority: 'critical',
    preload: true,
    lazy: false,
    cache: true,
    expectedSizeKb: 45,
    chapterId: 'intro',
  },
  {
    id: 'tex_noise_perlin',
    name: 'Atmospheric Perlin Noise Map',
    type: 'texture',
    path: '/assets/textures/noise_perlin.png',
    format: 'png',
    priority: 'high',
    preload: true,
    lazy: false,
    cache: true,
    expectedSizeKb: 128,
    chapterId: 'about',
  },

  // Chapter 3D Models
  {
    id: 'model_crystal_node',
    name: 'Crystal Monolith Geometry',
    type: 'model',
    path: '/assets/models/crystal_node.glb',
    format: 'glb',
    priority: 'high',
    preload: false,
    lazy: true,
    cache: true,
    expectedSizeKb: 450,
    chapterId: 'intro',
  },
  {
    id: 'model_skills_core',
    name: 'Skills Constellation Mesh',
    type: 'model',
    path: '/assets/models/skills_core.glb',
    format: 'glb',
    priority: 'medium',
    preload: false,
    lazy: true,
    cache: true,
    expectedSizeKb: 650,
    chapterId: 'skills',
  },
  {
    id: 'model_projects_prism',
    name: 'Projects Holographic Prism',
    type: 'model',
    path: '/assets/models/projects_prism.glb',
    format: 'glb',
    priority: 'medium',
    preload: false,
    lazy: true,
    cache: true,
    expectedSizeKb: 520,
    chapterId: 'projects',
  },
  {
    id: 'model_education_pedestal',
    name: 'Education Tiered Pedestal',
    type: 'model',
    path: '/assets/models/education_pedestal.glb',
    format: 'glb',
    priority: 'low',
    preload: false,
    lazy: true,
    cache: true,
    expectedSizeKb: 480,
    chapterId: 'education',
  },
  {
    id: 'model_contact_beacon',
    name: 'Contact Signal Beacon',
    type: 'model',
    path: '/assets/models/contact_beacon.glb',
    format: 'glb',
    priority: 'low',
    preload: false,
    lazy: true,
    cache: true,
    expectedSizeKb: 380,
    chapterId: 'contact',
  },

  // Audio Ambience
  {
    id: 'audio_ambient_sub',
    name: 'Sub-Bass Ambient Hum',
    type: 'audio',
    path: '/assets/audio/ambient_sub.mp3',
    format: 'mp3',
    priority: 'low',
    preload: false,
    lazy: true,
    cache: true,
    expectedSizeKb: 250,
  },
];

export class AssetRegistry {
  public static getAll(): AssetEntry[] {
    return ASSET_CATALOG;
  }

  public static getById(id: string): AssetEntry | undefined {
    return ASSET_CATALOG.find((entry) => entry.id === id);
  }

  public static getByChapter(chapterId: string): AssetEntry[] {
    return ASSET_CATALOG.filter((entry) => entry.chapterId === chapterId);
  }

  public static getByPriority(priority: LoadingPriority): AssetEntry[] {
    return ASSET_CATALOG.filter((entry) => entry.priority === priority);
  }

  public static getPreloadQueue(): AssetEntry[] {
    return ASSET_CATALOG.filter((entry) => entry.preload);
  }
}

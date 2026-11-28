import { AssetRegistry, type AssetEntry, type LoadingPriority } from './AssetRegistry';
import { ModelLoader } from './ModelLoader';
import { TexturePipeline } from './TexturePipeline';

export interface PipelineProgress {
  totalAssets: number;
  completedAssets: number;
  percentage: number;
  currentAsset: string;
  isComplete: boolean;
}

/**
 * AssetPipeline:
 * High-level asset orchestration engine executing prioritized loading queues
 * (critical -> high -> medium -> low), chapter-based on-demand loading,
 * and unified progress aggregation.
 */
export class AssetPipeline {
  private static instance: AssetPipeline;
  private modelLoader: ModelLoader;
  private texturePipeline: TexturePipeline;
  private loadedAssets: Set<string> = new Set();
  private inFlightLoads: Map<string, Promise<any>> = new Map();
  private listeners: Set<(p: PipelineProgress) => void> = new Set();

  public static getInstance(): AssetPipeline {
    if (!AssetPipeline.instance) {
      AssetPipeline.instance = new AssetPipeline();
    }
    return AssetPipeline.instance;
  }

  private constructor() {
    this.modelLoader = new ModelLoader();
    this.texturePipeline = TexturePipeline.getInstance();
  }

  /**
   * Preloads all critical and initial assets in priority order
   */
  public async preloadCritical(onProgress?: (p: PipelineProgress) => void): Promise<void> {
    const queue = AssetRegistry.getPreloadQueue();
    // Sort by priority: critical -> high -> medium -> low
    const priorityOrder: Record<LoadingPriority, number> = {
      critical: 0,
      high: 1,
      medium: 2,
      low: 3,
    };
    queue.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    const total = queue.length;
    let completed = 0;

    for (const entry of queue) {
      onProgress?.({
        totalAssets: total,
        completedAssets: completed,
        percentage: Math.round((completed / total) * 100),
        currentAsset: entry.name,
        isComplete: false,
      });

      await this.loadAsset(entry);
      completed++;
    }

    const finalSummary: PipelineProgress = {
      totalAssets: total,
      completedAssets: completed,
      percentage: 100,
      currentAsset: 'Complete',
      isComplete: true,
    };

    onProgress?.(finalSummary);
    this.notify(finalSummary);
  }

  /**
   * Loads a single asset entry respecting deduplication and asset type
   */
  public async loadAsset(entry: AssetEntry): Promise<any> {
    if (this.loadedAssets.has(entry.id)) {
      return Promise.resolve();
    }

    if (this.inFlightLoads.has(entry.id)) {
      return this.inFlightLoads.get(entry.id);
    }

    let promise: Promise<any>;

    switch (entry.type) {
      case 'model':
        promise = this.modelLoader.load(entry.path);
        break;
      case 'texture':
        promise = this.texturePipeline.loadTexture(entry.path);
        break;
      default:
        promise = Promise.resolve();
        break;
    }

    this.inFlightLoads.set(entry.id, promise);

    try {
      const res = await promise;
      this.loadedAssets.add(entry.id);
      return res;
    } finally {
      this.inFlightLoads.delete(entry.id);
    }
  }

  /**
   * Preloads all assets associated with a specific chapter
   */
  public async preloadChapter(chapterId: string): Promise<void> {
    const chapterAssets = AssetRegistry.getByChapter(chapterId);
    await Promise.allSettled(chapterAssets.map((entry) => this.loadAsset(entry)));
  }

  public isLoaded(assetId: string): boolean {
    return this.loadedAssets.has(assetId);
  }

  public subscribe(cb: (p: PipelineProgress) => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private notify(p: PipelineProgress) {
    this.listeners.forEach((cb) => cb(p));
  }
}

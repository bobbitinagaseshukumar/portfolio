import { ModelLoader } from './ModelLoader';
import type { ModelLoadProgress } from './ModelLoader';

export interface PreloadSummary {
  totalAssets: number;
  completedAssets: number;
  overallPercentage: number;
  isComplete: boolean;
}

/**
 * ModelPreloader:
 * Queues a list of model URLs, downloads and caches them ahead of time,
 * providing aggregate progress updates.
 */
export class ModelPreloader {
  private loader: ModelLoader;
  private queue: string[] = [];
  private progressMap: Map<string, number> = new Map();

  constructor() {
    this.loader = new ModelLoader();
  }

  public add(url: string) {
    if (!this.queue.includes(url)) {
      this.queue.push(url);
      this.progressMap.set(url, 0);
    }
  }

  public async start(onUpdate?: (summary: PreloadSummary) => void): Promise<void> {
    if (this.queue.length === 0) {
      onUpdate?.({
        totalAssets: 0,
        completedAssets: 0,
        overallPercentage: 100,
        isComplete: true,
      });
      return;
    }

    const total = this.queue.length;
    let completed = 0;

    const promises = this.queue.map(async (url) => {
      try {
        await this.loader.load(url, (p: ModelLoadProgress) => {
          this.progressMap.set(url, p.percentage);
          this.report(total, completed, onUpdate);
        });
      } catch (e) {
        console.warn(`[ModelPreloader] Skipped failed asset: ${url}`);
      } finally {
        completed++;
        this.progressMap.set(url, 100);
        this.report(total, completed, onUpdate);
      }
    });

    await Promise.allSettled(promises);
  }

  private report(total: number, completed: number, cb?: (summary: PreloadSummary) => void) {
    let sumPercentages = 0;
    this.progressMap.forEach((val) => {
      sumPercentages += val;
    });
    const overallPercentage = Math.round(sumPercentages / total);

    cb?.({
      totalAssets: total,
      completedAssets: completed,
      overallPercentage,
      isComplete: completed >= total,
    });
  }
}

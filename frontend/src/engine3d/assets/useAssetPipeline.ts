import { useEffect, useState } from 'react';
import { AssetPipeline, type PipelineProgress } from './AssetPipeline';

/**
 * useAssetPipeline:
 * React hook exposing asset preloading status, loading progress,
 * and chapter-level asset management.
 */
export function useAssetPipeline() {
  const [pipeline] = useState(() => AssetPipeline.getInstance());
  const [progress, setProgress] = useState<PipelineProgress>({
    totalAssets: 0,
    completedAssets: 0,
    percentage: 100,
    currentAsset: 'Idle',
    isComplete: true,
  });
  const [isPreloading, setIsPreloading] = useState(false);

  useEffect(() => {
    const unsub = pipeline.subscribe((p) => {
      setProgress(p);
      if (p.isComplete) {
        setIsPreloading(false);
      }
    });
    return () => unsub();
  }, [pipeline]);

  const preloadCriticalAssets = async () => {
    setIsPreloading(true);
    await pipeline.preloadCritical();
  };

  const preloadChapter = async (chapterId: string) => {
    await pipeline.preloadChapter(chapterId);
  };

  const isAssetLoaded = (assetId: string) => {
    return pipeline.isLoaded(assetId);
  };

  return {
    isPreloading,
    progress,
    preloadCriticalAssets,
    preloadChapter,
    isAssetLoaded,
  };
}

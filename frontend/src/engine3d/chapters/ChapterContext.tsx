import React, { createContext, useContext, useEffect, useState } from 'react';
import type { PortfolioChapter } from './ChapterRegistry';
import { ChapterRegistry, PORTFOLIO_CHAPTERS } from './ChapterRegistry';
import type { ChapterScrollSynchronizer, ChapterProgressState } from './ChapterScrollSynchronizer';
import type { Engine3D } from '../Engine3D';
import type { QualityLevel } from '../types';

interface ChapterContextValue {
  activeChapter: PortfolioChapter;
  chapterProgress: number;
  globalProgress: number;
  scrollDirection: 'up' | 'down' | 'idle';
  quality: QualityLevel;
  hasWebGL: boolean;
  isEngineReady: boolean;
  navigateToChapter: (chapterId: string) => void;
  navigateToSection: (sectionId: string) => void;
  setSynchronizer: (sync: ChapterScrollSynchronizer | null) => void;
  setEngine: (engine: Engine3D | null) => void;
}

const ChapterContext = createContext<ChapterContextValue | null>(null);

export const ChapterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [engine, setEngineState] = useState<Engine3D | null>(null);
  const [synchronizer, setSynchronizerState] = useState<ChapterScrollSynchronizer | null>(null);

  const [activeChapter, setActiveChapter] = useState<PortfolioChapter>(ChapterRegistry.getAllChapters()[0]);
  const [chapterProgress, setChapterProgress] = useState(0);
  const [globalProgress, setGlobalProgress] = useState(0);
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down' | 'idle'>('idle');
  const [quality, setQuality] = useState<QualityLevel>('HIGH');
  const [hasWebGL] = useState(true);
  const [isEngineReady, setIsEngineReady] = useState(false);

  useEffect(() => {
    if (!synchronizer) return;

    const unsub = synchronizer.subscribe((state: ChapterProgressState) => {
      setActiveChapter(state.activeChapter);
      setChapterProgress(state.chapterProgress);
      setGlobalProgress(state.globalProgress);
      setScrollDirection(state.direction);
    });

    return () => unsub();
  }, [synchronizer]);

  useEffect(() => {
    if (!engine) {
      setIsEngineReady(false);
      return;
    }

    setIsEngineReady(true);
    const unsubQual = engine.performanceManager.subscribe((cfg) => {
      setQuality(cfg.level);
    });

    return () => unsubQual();
  }, [engine]);

  const navigateToChapter = (chapterId: string) => {
    if (synchronizer) {
      synchronizer.navigateToChapter(chapterId);
      return;
    }
    navigateToSection(chapterId);
  };

  const navigateToSection = (sectionId: string) => {
    if (synchronizer) {
      synchronizer.navigateToSection(sectionId);
      return;
    }
    if (typeof document !== 'undefined') {
      const target = document.getElementById(sectionId);
      if (target) {
        const navOffset = 84;
        const y = target.getBoundingClientRect().top + window.scrollY - navOffset;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        if (window.history?.replaceState) {
          window.history.replaceState(null, '', `#${sectionId}`);
        }
      }
    }
  };

  return (
    <ChapterContext.Provider
      value={{
        activeChapter,
        chapterProgress,
        globalProgress,
        scrollDirection,
        quality,
        hasWebGL,
        isEngineReady,
        navigateToChapter,
        navigateToSection,
        setSynchronizer: setSynchronizerState,
        setEngine: setEngineState,
      }}
    >
      {children}
    </ChapterContext.Provider>
  );
};

export const useChapter = (): ChapterContextValue => {
  const ctx = useContext(ChapterContext);
  if (!ctx) {
    return {
      activeChapter: PORTFOLIO_CHAPTERS[0],
      chapterProgress: 0,
      globalProgress: 0,
      scrollDirection: 'down',
      quality: 'HIGH' as QualityLevel,
      hasWebGL: false,
      isEngineReady: false,
      navigateToChapter: (chapterId: string) => {
        if (typeof document !== 'undefined') {
          const el = document.getElementById(chapterId);
          el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      },
      navigateToSection: (sectionId: string) => {
        if (typeof document !== 'undefined') {
          const el = document.getElementById(sectionId);
          if (el) {
            const y = el.getBoundingClientRect().top + window.scrollY - 84;
            window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
          }
        }
      },
      setSynchronizer: () => {},
      setEngine: () => {},
    };
  }
  return ctx;
};

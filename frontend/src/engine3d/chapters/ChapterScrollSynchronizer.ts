import { ScrollController } from '../ScrollController';
import { ChapterRegistry } from './ChapterRegistry';
import type { PortfolioChapter } from './ChapterRegistry';
import { ChapterTransitionController } from './ChapterTransitionController';
import type { ScrollState } from '../types';

export interface ChapterProgressState {
  activeChapter: PortfolioChapter;
  chapterProgress: number; // 0.0 to 1.0 within active chapter range
  globalProgress: number;  // 0.0 to 1.0 across full page
  direction: 'up' | 'down' | 'idle';
  velocity: number;
}

/**
 * ChapterScrollSynchronizer:
 * Binds ScrollController (Lenis + ScrollTrigger) to the 11 portfolio chapters,
 * calculating normalized progress and driving chapter transitions.
 */
export class ChapterScrollSynchronizer {
  private scrollController: ScrollController;
  private transitionController: ChapterTransitionController;
  private unsubscribeScroll?: () => void;
  private listeners: Set<(state: ChapterProgressState) => void> = new Set();
  private currentState!: ChapterProgressState;

  constructor(transitionController: ChapterTransitionController) {
    this.scrollController = ScrollController.getInstance();
    this.transitionController = transitionController;

    const initialChapter = ChapterRegistry.getAllChapters()[0];
    this.currentState = {
      activeChapter: initialChapter,
      chapterProgress: 0,
      globalProgress: 0,
      direction: 'idle',
      velocity: 0,
    };

    this.bindScroll();
  }

  private bindScroll() {
    this.unsubscribeScroll = this.scrollController.subscribe((scrollState: ScrollState) => {
      this.handleScrollUpdate(scrollState);
    });
  }

  private handleScrollUpdate(scrollState: ScrollState) {
    const globalProgress = scrollState.progress;
    const targetChapter = ChapterRegistry.getChapterForProgress(globalProgress);

    // Calculate progress within chapter bounds
    const [start, end] = targetChapter.scrollRange;
    const range = Math.max(0.001, end - start);
    const chapterProgress = Math.max(0, Math.min(1, (globalProgress - start) / range));

    this.currentState = {
      activeChapter: targetChapter,
      chapterProgress,
      globalProgress,
      direction: scrollState.direction,
      velocity: scrollState.velocity,
    };

    // Drive 3D chapter transition if chapter changed
    if (this.transitionController.getCurrentChapter()?.id !== targetChapter.id) {
      this.transitionController.transitionToChapter(targetChapter);
    }

    this.notifyListeners();
  }

  public subscribe(cb: (state: ChapterProgressState) => void): () => void {
    this.listeners.add(cb);
    cb(this.currentState);
    return () => this.listeners.delete(cb);
  }

  private notifyListeners() {
    this.listeners.forEach((cb) => cb(this.currentState));
  }

  public navigateToSection(sectionId: string) {
    const el = document.getElementById(sectionId);
    if (el) {
      this.scrollController.scrollTo(el);
    }
  }

  public navigateToChapter(chapterId: string) {
    const chapter = ChapterRegistry.getChapterById(chapterId);
    if (chapter) {
      this.navigateToSection(chapter.sectionId);
    }
  }

  public getState(): ChapterProgressState {
    return this.currentState;
  }

  public dispose() {
    this.unsubscribeScroll?.();
    this.listeners.clear();
  }
}

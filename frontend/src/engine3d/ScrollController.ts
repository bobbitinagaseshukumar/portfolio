import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ScrollState } from './types';

gsap.registerPlugin(ScrollTrigger);

/**
 * ScrollController:
 * Coordinates a single Lenis smooth-scroll instance with GSAP ScrollTrigger,
 * exposing normalized progress (0 to 1), velocity, and direction.
 */
export class ScrollController {
  private static instance: ScrollController | null = null;
  private lenis: Lenis | null = null;
  private state: ScrollState = {
    progress: 0,
    velocity: 0,
    direction: 'idle',
    currentSection: 0,
  };
  private listeners: Set<(state: ScrollState) => void> = new Set();
  private rafId: number | null = null;

  public static getInstance(): ScrollController {
    if (!ScrollController.instance) {
      ScrollController.instance = new ScrollController();
    }
    return ScrollController.instance;
  }

  private constructor() {
    this.initLenis();
  }

  private initLenis() {
    if (typeof window === 'undefined') return;

    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

    // Synchronize Lenis with ScrollTrigger
    this.lenis.on('scroll', (e: any) => {
      ScrollTrigger.update();
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, e.scroll / maxScroll)) : 0;

      this.state.progress = progress;
      this.state.velocity = e.velocity || 0;
      this.state.direction = e.direction === 1 ? 'down' : e.direction === -1 ? 'up' : 'idle';

      this.notifyListeners();
    });

    // Central Lenis RAF loop
    const animate = (time: number) => {
      this.lenis?.raf(time);
      this.rafId = requestAnimationFrame(animate);
    };
    this.rafId = requestAnimationFrame(animate);

    // Update ScrollTrigger on refresh
    ScrollTrigger.scrollerProxy(document.body, {
      scrollTop: (value) => {
        if (arguments.length && value !== undefined) {
          this.lenis?.scrollTo(value);
        }
        return this.lenis?.scroll || window.scrollY;
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      },
    });

    ScrollTrigger.addEventListener('refresh', () => this.lenis?.resize());
    ScrollTrigger.refresh();
  }

  public getState(): ScrollState {
    return this.state;
  }

  public subscribe(callback: (state: ScrollState) => void): () => void {
    this.listeners.add(callback);
    callback(this.state);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners() {
    this.listeners.forEach((cb) => cb(this.state));
  }

  public scrollTo(target: string | number | HTMLElement) {
    this.lenis?.scrollTo(target);
  }

  public dispose() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.lenis?.destroy();
    this.lenis = null;
    this.listeners.clear();
    ScrollController.instance = null;
  }
}

/**
 * AnimationManager:
 * Central RequestAnimationFrame ticker for the 3D engine with delta-time
 * clamping, visibility-change detection, and paused/resumed lifecycle hooks.
 */
export class AnimationManager {
  private isRunning: boolean = false;
  private isPaused: boolean = false;
  private lastTime: number = 0;
  private callbacks: Set<(delta: number, elapsed: number) => void> = new Set();
  private rafId: number | null = null;
  private elapsedTime: number = 0;
  private maxDelta: number = 0.1; // Clamp maximum delta to avoid spiral of death

  constructor() {
    this.bindVisibility();
  }

  private bindVisibility() {
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  private onVisibilityChange = () => {
    if (document.hidden) {
      this.pause();
    } else {
      this.resume();
    }
  };

  public subscribe(callback: (delta: number, elapsed: number) => void): () => void {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.isPaused = false;
    this.lastTime = performance.now();
    this.tick(this.lastTime);
  }

  public pause() {
    this.isPaused = true;
  }

  public resume() {
    if (!this.isRunning) {
      this.start();
      return;
    }
    this.isPaused = false;
    this.lastTime = performance.now();
  }

  private tick = (currentTime: number) => {
    if (!this.isRunning) return;
    this.rafId = requestAnimationFrame(this.tick);

    if (this.isPaused) return;

    const rawDelta = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;
    const delta = Math.min(rawDelta, this.maxDelta);
    this.elapsedTime += delta;

    this.callbacks.forEach((cb) => cb(delta, this.elapsedTime));
  };

  public stop() {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public dispose() {
    this.stop();
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.callbacks.clear();
  }
}

import * as THREE from 'three';

export interface AnimationPlayOptions {
  loop?: THREE.AnimationActionLoopStyles;
  timeScale?: number;
  crossfadeDuration?: number;
  clampWhenFinished?: boolean;
}

/**
 * AnimationController:
 * Wraps THREE.AnimationMixer, providing clip listing, smooth crossfading,
 * speed control, loop management, and state inspection.
 */
export class AnimationController {
  private root: THREE.Object3D;
  private mixer: THREE.AnimationMixer;
  private clips: Map<string, THREE.AnimationClip> = new Map();
  private actions: Map<string, THREE.AnimationAction> = new Map();
  private activeAction: THREE.AnimationAction | null = null;
  private activeClipName: string | null = null;

  constructor(root: THREE.Object3D, animations: THREE.AnimationClip[] = []) {
    this.root = root;
    this.mixer = new THREE.AnimationMixer(root);
    this.registerClips(animations);
  }

  public getRoot(): THREE.Object3D {
    return this.root;
  }

  public registerClips(animations: THREE.AnimationClip[]) {
    animations.forEach((clip) => {
      this.clips.set(clip.name, clip);
      const action = this.mixer.clipAction(clip);
      this.actions.set(clip.name, action);
    });
  }

  public getClipNames(): string[] {
    return Array.from(this.clips.keys());
  }

  public getActiveClipName(): string | null {
    return this.activeClipName;
  }

  public isPlaying(): boolean {
    return Boolean(this.activeAction?.isRunning());
  }

  public play(name: string, options: AnimationPlayOptions = {}): boolean {
    const action = this.actions.get(name);
    if (!action) {
      console.warn(`[AnimationController] Clip "${name}" not found.`);
      return false;
    }

    const duration = options.crossfadeDuration ?? 0.5;
    action.setLoop(options.loop ?? THREE.LoopRepeat, Infinity);
    action.clampWhenFinished = options.clampWhenFinished ?? false;
    action.timeScale = options.timeScale ?? 1.0;

    if (this.activeAction && this.activeAction !== action) {
      // Smooth crossfade from previous action
      action.reset();
      action.play();
      this.activeAction.crossFadeTo(action, duration, true);
    } else {
      action.reset();
      action.play();
    }

    this.activeAction = action;
    this.activeClipName = name;
    return true;
  }

  public pause() {
    if (this.activeAction) {
      this.activeAction.paused = true;
    }
  }

  public resume() {
    if (this.activeAction) {
      this.activeAction.paused = false;
    }
  }

  public stop() {
    if (this.activeAction) {
      this.activeAction.stop();
      this.activeAction = null;
      this.activeClipName = null;
    }
  }

  public setSpeed(speed: number) {
    if (this.activeAction) {
      this.activeAction.timeScale = speed;
    }
  }

  public update(delta: number) {
    this.mixer.update(delta);
  }

  public dispose() {
    this.stop();
    this.mixer.stopAllAction();
    this.actions.clear();
    this.clips.clear();
  }
}

import gsap from 'gsap';
import * as THREE from 'three';

export interface TransitionOptions {
  duration?: number;
  onStart?: () => void;
  onUpdate?: (progress: number) => void;
  onComplete?: () => void;
}

/**
 * TransitionController:
 * Orchestrates crossfades, camera travel, and lighting transitions between scenes.
 */
export class TransitionController {
  private currentTimeline: gsap.core.Timeline | null = null;

  public crossfade(
    outgoing: THREE.Object3D,
    incoming: THREE.Object3D,
    options: TransitionOptions = {}
  ): gsap.core.Timeline {
    this.kill();

    const duration = options.duration || 1.0;
    const tl = gsap.timeline({
      onStart: options.onStart,
      onUpdate: () => {
        options.onUpdate?.(tl.progress());
      },
      onComplete: options.onComplete,
    });

    incoming.visible = true;

    // Fade out outgoing, fade in incoming
    tl.to(
      outgoing.position,
      {
        y: outgoing.position.y - 1.5,
        duration,
        ease: 'power2.inOut',
      },
      0
    );

    tl.fromTo(
      incoming.position,
      { y: incoming.position.y + 1.5 },
      {
        y: incoming.position.y,
        duration,
        ease: 'power2.out',
      },
      0
    );

    this.currentTimeline = tl;
    return tl;
  }

  public play() {
    this.currentTimeline?.play();
  }

  public pause() {
    this.currentTimeline?.pause();
  }

  public reverse() {
    this.currentTimeline?.reverse();
  }

  public restart() {
    this.currentTimeline?.restart();
  }

  public kill() {
    if (this.currentTimeline) {
      this.currentTimeline.kill();
      this.currentTimeline = null;
    }
  }

  public dispose() {
    this.kill();
  }
}

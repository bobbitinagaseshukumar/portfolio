import gsap from 'gsap';
import type { PortfolioChapter } from './ChapterRegistry';
import type { CameraManager } from '../CameraManager';
import type { LightingSystem } from '../LightingSystem';
import type { ChapterSceneObjects } from './ChapterSceneObjects';

/**
 * ChapterTransitionController:
 * Coordinates smooth, safe transitions between chapters, handling
 * responsive camera presets, lighting adjustments, object visibility,
 * and rapid-scroll cancellation.
 */
export class ChapterTransitionController {
  private cameraManager: CameraManager;
  private lightingSystem: LightingSystem;
  private sceneObjects: ChapterSceneObjects;
  private currentChapter: PortfolioChapter | null = null;
  private currentTween: gsap.core.Tween | null = null;

  constructor(
    cameraManager: CameraManager,
    lightingSystem: LightingSystem,
    sceneObjects: ChapterSceneObjects
  ) {
    this.cameraManager = cameraManager;
    this.lightingSystem = lightingSystem;
    this.sceneObjects = sceneObjects;
  }

  private getDeviceTier(): 'desktop' | 'tablet' | 'mobile' {
    if (typeof window === 'undefined') return 'desktop';
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
  }

  public transitionToChapter(chapter: PortfolioChapter, immediate: boolean = false) {
    if (this.currentChapter?.id === chapter.id) return;

    // 1. Cancel in-flight transition
    if (this.currentTween) {
      this.currentTween.kill();
      this.currentTween = null;
    }

    const previousChapter = this.currentChapter;
    this.currentChapter = chapter;

    // 2. Adjust Lighting Preset
    this.lightingSystem.setPreset(chapter.lightingPreset);

    // 3. Object Visibility Transition
    if (previousChapter) {
      const prevObj = this.sceneObjects.getObject(previousChapter.sceneObjectName);
      if (prevObj) {
        if (immediate) {
          prevObj.visible = false;
        } else {
          gsap.to(prevObj.scale, {
            x: 0.01,
            y: 0.01,
            z: 0.01,
            duration: 0.4,
            onComplete: () => {
              prevObj.visible = false;
              prevObj.scale.set(1, 1, 1);
            },
          });
        }
      }
    }

    const nextObj = this.sceneObjects.getObject(chapter.sceneObjectName);
    if (nextObj) {
      nextObj.visible = true;
      if (!immediate) {
        gsap.fromTo(
          nextObj.scale,
          { x: 0.01, y: 0.01, z: 0.01 },
          { x: 1, y: 1, z: 1, duration: 0.6, ease: 'back.out(1.4)' }
        );
      } else {
        nextObj.scale.set(1, 1, 1);
      }
    }

    // 4. Responsive Camera Movement
    const tier = this.getDeviceTier();
    const cameraSettings = chapter.camera[tier] || chapter.camera.desktop;

    if (immediate) {
      this.cameraManager.camera.position.copy(cameraSettings.position);
      this.cameraManager.target.copy(cameraSettings.target);
      this.cameraManager.setFov(cameraSettings.fov);
    } else {
      this.cameraManager.setFov(cameraSettings.fov);
      this.cameraManager.transitionTo(
        cameraSettings.position,
        cameraSettings.target,
        chapter.camera.duration || 1.0
      );
    }
  }

  public getCurrentChapter(): PortfolioChapter | null {
    return this.currentChapter;
  }

  public dispose() {
    if (this.currentTween) {
      this.currentTween.kill();
      this.currentTween = null;
    }
    this.currentChapter = null;
  }
}

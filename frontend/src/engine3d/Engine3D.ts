import * as THREE from 'three';
import { WebGLDetector } from './WebGLDetector';
import { PerformanceManager } from './PerformanceManager';
import { CameraManager } from './CameraManager';
import { CameraController } from './CameraController';
import { LightingSystem } from './LightingSystem';
import { MaterialLibrary } from './MaterialLibrary';
import { ParticleSystem } from './ParticleSystem';
import { PostProcessing } from './PostProcessing';
import { PointerController } from './PointerController';
import { InteractionManager } from './InteractionManager';
import { ScrollController } from './ScrollController';
import { AnimationManager } from './AnimationManager';
import { TransitionController } from './TransitionController';
import { SceneManager } from './SceneManager';
import {
  GeometricShowcaseScene,
  ParticleFieldScene,
  LightingStudioScene,
  PortfolioChaptersScene,
} from './SceneRegistry';
import { EnvironmentManager } from './environment/EnvironmentManager';
import { EnvironmentParticles } from './environment/EnvironmentParticles';
import { EnvironmentAnimator } from './environment/EnvironmentAnimator';
import type { QualityConfig } from './types';

export interface EngineInitOptions {
  container: HTMLElement;
  initialScene?: string;
  debug?: boolean;
}

/**
 * Engine3D:
 * Master Singleton/Coordinator managing the unified 3D engine lifecycle:
 * WebGL verification, renderer initialization, cameras, materials,
 * scenes, scroll synchronization, pointer interaction, and disposal.
 */
export class Engine3D {
  public container: HTMLElement;
  public renderer!: THREE.WebGLRenderer;
  public scene!: THREE.Scene;

  // Subsystems
  public performanceManager: PerformanceManager;
  public cameraManager!: CameraManager;
  public cameraController!: CameraController;
  public lightingSystem!: LightingSystem;
  public materialLibrary!: MaterialLibrary;
  public particleSystem!: ParticleSystem;
  public postProcessing!: PostProcessing;
  public pointerController!: PointerController;
  public interactionManager!: InteractionManager;
  public scrollController: ScrollController;
  public animationManager: AnimationManager;
  public transitionController: TransitionController;
  public sceneManager!: SceneManager;
  public environmentManager!: EnvironmentManager;
  public environmentParticles!: EnvironmentParticles;
  public environmentAnimator!: EnvironmentAnimator;

  private isInitialized: boolean = false;
  private unsubscribeQuality?: () => void;
  private unsubscribeAnimation?: () => void;

  constructor(options: EngineInitOptions) {
    this.container = options.container;
    this.performanceManager = new PerformanceManager();
    this.scrollController = ScrollController.getInstance();
    this.animationManager = new AnimationManager();
    this.transitionController = new TransitionController();

    this.init(options.initialScene || 'GeometricShowcase');
  }

  private init(initialScene: string) {
    // 1. Detect WebGL
    if (!WebGLDetector.isSupported()) {
      console.warn('[Engine3D] WebGL unsupported. Initializing in fallback mode.');
      return;
    }

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const initialConfig = this.performanceManager.getConfig();

    // 2. Initialize WebGLRenderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: initialConfig.antialias,
      powerPreference: 'high-performance',
      alpha: true,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(initialConfig.dpr);
    this.renderer.shadowMap.enabled = initialConfig.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.container.appendChild(this.renderer.domElement);

    // 3. Root Three.js Scene
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050807, 0.04);

    // 4. Camera & Controllers
    this.cameraManager = new CameraManager(45, width / height);
    this.cameraController = new CameraController(this.cameraManager);

    // 5. Lighting & Materials
    this.lightingSystem = new LightingSystem();
    this.lightingSystem.applyQuality(initialConfig);
    this.scene.add(this.lightingSystem.group);

    this.materialLibrary = new MaterialLibrary();

    // 6. Environment System & Particles
    this.environmentManager = new EnvironmentManager(this.scene, this.lightingSystem);
    this.environmentParticles = new EnvironmentParticles();
    this.scene.add(this.environmentParticles.group);
    this.environmentAnimator = new EnvironmentAnimator(
      this.environmentManager,
      this.environmentParticles,
      this.materialLibrary
    );

    // 7. PostProcessing
    this.postProcessing = new PostProcessing(this.renderer);
    this.postProcessing.applyQuality(initialConfig);

    // 8. Pointer & Interaction
    this.pointerController = new PointerController(window);
    this.interactionManager = new InteractionManager(this.pointerController, this.cameraManager.camera);

    // 9. Scene Manager & Registry
    this.sceneManager = new SceneManager(this.scene, this.cameraManager, this);
    this.sceneManager.register(new GeometricShowcaseScene());
    this.sceneManager.register(new ParticleFieldScene());
    this.sceneManager.register(new LightingStudioScene());
    this.sceneManager.register(new PortfolioChaptersScene());

    // 10. Activate default scene
    this.sceneManager.activate(initialScene);

    // 11. Listen to Quality changes
    this.unsubscribeQuality = this.performanceManager.subscribe((cfg: QualityConfig) => {
      this.onQualityChange(cfg);
    });

    // 12. Connect animation loop
    this.unsubscribeAnimation = this.animationManager.subscribe((delta, elapsed) => {
      this.update(delta, elapsed);
    });
    this.animationManager.start();

    // 13. Handle window resize
    window.addEventListener('resize', this.onResize);

    this.isInitialized = true;
  }

  private onQualityChange(cfg: QualityConfig) {
    if (!this.renderer) return;
    this.renderer.setPixelRatio(cfg.dpr);
    this.renderer.shadowMap.enabled = cfg.shadows;
    this.lightingSystem?.applyQuality(cfg);
    this.postProcessing?.applyQuality(cfg);
    this.environmentParticles?.applyQuality(cfg.particlesCountMultiplier);
  }

  private onResize = () => {
    if (!this.container || !this.renderer) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.cameraManager.resize(w, h);
  };

  private update(delta: number, elapsed: number) {
    if (!this.isInitialized) return;

    // 1. Pointer & Interaction
    const pointer = this.pointerController.getState();
    this.cameraController.handlePointer(pointer);
    this.cameraController.update(delta);
    this.interactionManager.update();

    // 2. Camera transition step
    this.cameraManager.update(delta);

    // 3. Environment procedural updates & particles
    this.environmentAnimator?.update(delta, elapsed);

    // 4. Active Scene step
    this.sceneManager.update(delta, elapsed);

    // 5. Render
    this.postProcessing.render(this.scene, this.cameraManager.camera);
  }

  public resize() {
    this.onResize();
  }

  public dispose() {
    this.isInitialized = false;
    window.removeEventListener('resize', this.onResize);

    this.unsubscribeQuality?.();
    this.unsubscribeAnimation?.();
    this.animationManager.dispose();

    this.sceneManager?.dispose();
    this.environmentAnimator?.dispose();
    this.environmentParticles?.dispose();
    this.environmentManager?.dispose();
    this.materialLibrary?.dispose();
    this.lightingSystem?.dispose();
    this.postProcessing?.dispose();
    this.pointerController?.dispose();
    this.interactionManager?.dispose();
    this.transitionController?.dispose();

    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentElement) {
        this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
      }
    }
  }
}

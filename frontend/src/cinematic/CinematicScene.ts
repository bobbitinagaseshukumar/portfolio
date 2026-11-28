import * as THREE from 'three';
import { ProceduralTitan } from './ProceduralTitan';
import { GroundSystem } from './GroundSystem';
import { DebrisSystem } from './DebrisSystem';
import { ParticleSystem } from './ParticleSystem';
import { CameraRig } from './CameraRig';
import { AudioSynthesizer } from './AudioSynthesizer';

export interface CinematicCallbacks {
  onProgress?: (progress: number, phaseName: string) => void;
  onComplete?: () => void;
  onFlash?: (active: boolean) => void;
}

/**
 * CinematicScene:
 * Master controller orchestrating the entire 3D real-time Hulk ground smash.
 */
export class CinematicScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private cameraRig: CameraRig;
  private titan: ProceduralTitan;
  private ground: GroundSystem;
  private debris: DebrisSystem;
  private particles: ParticleSystem;
  public audio: AudioSynthesizer;

  // Lighting
  private ambientLight: THREE.AmbientLight;
  private dirLight: THREE.DirectionalLight;
  private greenSpotlight: THREE.SpotLight;
  private impactPointLight: THREE.PointLight;

  // Animation timeline state
  private isRunning: boolean = true;
  private isCompleted: boolean = false;
  private clock: THREE.Clock;
  private elapsedTime: number = 0;
  private callbacks: CinematicCallbacks;
  private smashTriggered: boolean = false;
  private windTriggered: boolean = false;
  private roarTriggered: boolean = false;

  constructor(container: HTMLElement, callbacks: CinematicCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.clock = new THREE.Clock();

    // Setup WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    container.appendChild(this.renderer.domElement);

    // Scene & Dark Atmospheric Fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x040806);
    this.scene.fog = new THREE.FogExp2(0x050a07, 0.038);

    // Camera Rig
    const aspect = container.clientWidth / container.clientHeight;
    this.cameraRig = new CameraRig(aspect);

    // Audio Engine
    this.audio = new AudioSynthesizer();

    // Scene Elements
    this.ground = new GroundSystem();
    this.scene.add(this.ground.group);

    this.debris = new DebrisSystem();
    this.scene.add(this.debris.group);

    this.particles = new ParticleSystem();
    this.scene.add(this.particles.group);

    this.titan = new ProceduralTitan();
    this.scene.add(this.titan.group);

    // Initial Titan positioning (high in sky)
    this.titan.group.position.set(0, 36, 0);

    // Lighting setup
    this.ambientLight = new THREE.AmbientLight(0x0a1a0f, 0.9);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xa7f3d0, 1.2);
    this.dirLight.position.set(10, 25, 15);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.width = 2048;
    this.dirLight.shadow.mapSize.height = 2048;
    this.dirLight.shadow.camera.near = 0.5;
    this.dirLight.shadow.camera.far = 60;
    this.dirLight.shadow.camera.left = -20;
    this.dirLight.shadow.camera.right = 20;
    this.dirLight.shadow.camera.top = 20;
    this.dirLight.shadow.camera.bottom = -20;
    this.scene.add(this.dirLight);

    // Dramatic Green Backlight
    this.greenSpotlight = new THREE.SpotLight(0x22c55e, 5.0, 45, Math.PI / 4, 0.5);
    this.greenSpotlight.position.set(0, 30, -10);
    this.greenSpotlight.target = this.titan.group;
    this.scene.add(this.greenSpotlight);

    // Flash light on ground impact
    this.impactPointLight = new THREE.PointLight(0x4ade80, 0, 30, 2);
    this.impactPointLight.position.set(0, 0.5, 0);
    this.scene.add(this.impactPointLight);

    // Handle Window Resize
    window.addEventListener('resize', this.onResize);

    // Start loop
    this.animate();
  }

  private onResize = () => {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.renderer.setSize(width, height);
    this.cameraRig.resize(width / height);
  };

  /**
   * Main Cinematic Timeline Loop
   */
  private animate = () => {
    if (!this.isRunning) return;
    requestAnimationFrame(this.animate);

    const delta = this.clock.getDelta();
    this.elapsedTime += delta;
    const t = this.elapsedTime;

    // Timeline phases
    if (t < 2.0) {
      // PHASE 1: DARK CINEMATIC INTRO (0.0s - 2.0s)
      const p = t / 2.0;
      this.callbacks.onProgress?.(p * 0.15, 'Atmospheric Tension...');
      this.cameraRig.basePosition.set(0, 1.2 + p * 0.3, 16 - p * 2);
      this.cameraRig.lookAtTarget.set(0, 0.8, 0);
      this.titan.group.position.y = 40;
    } else if (t < 5.2) {
      // PHASE 2: SKY ENTRY & DESCENT (2.0s - 5.2s)
      const p = (t - 2.0) / 3.2;
      this.callbacks.onProgress?.(0.15 + p * 0.25, 'Incoming Celestial Impact...');

      if (!this.windTriggered) {
        this.audio.playWindRush(3.5);
        this.windTriggered = true;
      }

      // Camera tilts smoothly upward to meet descending titan
      this.cameraRig.basePosition.set(0, 2.0 + p * 1.5, 14 - p * 3);
      this.cameraRig.lookAtTarget.set(0, 2.0 + (1 - p) * 12, 0);

      // Titan drops from y=36 to y=6
      const dropY = THREE.MathUtils.lerp(36, 6, Math.pow(p, 2.2));
      this.titan.group.position.y = dropY;
      this.titan.setJumpPose();
    } else if (t < 6.2) {
      // PHASE 3: FINAL DIVE & COCKING THE SMASH (5.2s - 6.2s)
      const p = (t - 5.2) / 1.0;
      this.callbacks.onProgress?.(0.4 + p * 0.15, 'Terminal Velocity...');

      // Rapid drop to ground level
      const dropY = THREE.MathUtils.lerp(6, 0.05, Math.pow(p, 1.8));
      this.titan.group.position.y = dropY;

      // Transition to strike pose
      this.titan.lerpPose('impact', p);

      this.cameraRig.basePosition.set(0, 2.5 - p * 0.8, 10 - p * 2);
      this.cameraRig.lookAtTarget.set(0, 0.5, 0);
    } else if (t < 6.4) {
      // PHASE 4: THE GROUND SMASH (6.2s - 6.4s)
      if (!this.smashTriggered) {
        this.smashTriggered = true;
        this.callbacks.onProgress?.(0.65, 'GROUND SMASH!');

        // 1. Audio
        this.audio.playGroundSmash();

        // 2. Camera Trauma Shake
        this.cameraRig.addTrauma(1.0);

        // 3. Debris & Particles
        this.debris.explode();
        this.particles.explode();

        // 4. Impact Flash Light
        this.impactPointLight.intensity = 18.0;
        this.callbacks.onFlash?.(true);
        setTimeout(() => this.callbacks.onFlash?.(false), 120);
      }

      this.titan.group.position.y = 0;
      this.titan.setImpactPose();
    } else if (t < 9.5) {
      // PHASE 5: SHOCKWAVE EXPANSION & SETTLING (6.4s - 9.5s)
      const p = (t - 6.4) / 3.1;
      this.callbacks.onProgress?.(0.65 + p * 0.2, 'Seismic Aftermath...');

      // Fade impact light
      this.impactPointLight.intensity = Math.max(0, 18.0 * (1 - p * 2));

      // Expand cracks
      this.ground.triggerCracks(p);

      // Titan holds impact crouch pose
      this.titan.setImpactPose();

      // Camera slowly tracks around the impact crater
      const angle = (t - 6.4) * 0.18;
      this.cameraRig.basePosition.set(Math.sin(angle) * 7.5, 2.0, Math.cos(angle) * 7.5);
      this.cameraRig.lookAtTarget.set(0, 0.7, 0);
    } else if (t < 13.5) {
      // PHASE 6: THE TITAN RISES & ROARS (9.5s - 13.5s)
      const p = (t - 9.5) / 4.0;
      this.callbacks.onProgress?.(0.85 + p * 0.12, 'Gamma Surge...');

      if (!this.roarTriggered && p > 0.3) {
        this.audio.playTitanRoar();
        this.roarTriggered = true;
        this.cameraRig.addTrauma(0.35); // Subtle tremor on roar
      }

      // Smooth rise from crouch to stand
      this.titan.lerpPose('rise', Math.min(p * 1.5, 1));
      this.titan.updateBreathing(t);

      // Camera rises to frame the towering titan
      this.cameraRig.basePosition.set(0, 2.2 + p * 0.5, 7.0 - p * 0.5);
      this.cameraRig.lookAtTarget.set(0, 2.3, 0);
    } else {
      // PHASE 7: TRANSITION INTO PORTFOLIO (13.5s - 15.0s)
      const p = Math.min((t - 13.5) / 1.5, 1);
      this.callbacks.onProgress?.(1.0, 'Entering Portfolio...');

      this.titan.setRisePose();
      this.titan.updateBreathing(t);

      // Smooth camera pull back into showcase perspective
      this.cameraRig.basePosition.set(0, 3.2, 10 + p * 2);
      this.cameraRig.lookAtTarget.set(0, 2.4, 0);

      if (!this.isCompleted) {
        this.isCompleted = true;
        this.callbacks.onComplete?.();
      }
    }

    // Update Subsystems
    this.ground.triggerCracks(Math.max(0, (t - 6.2) / 6.0));
    this.debris.update(delta);
    this.particles.update(delta, t);
    this.cameraRig.update(delta);

    // Render Scene
    this.renderer.render(this.scene, this.cameraRig.camera);
  };

  /**
   * Fast skip to portfolio completion
   */
  public skip() {
    this.elapsedTime = 14.5;
    this.titan.group.position.y = 0;
    this.titan.setRisePose();
    this.ground.triggerCracks(1.0);
    this.cameraRig.basePosition.set(0, 3.2, 11);
    this.cameraRig.lookAtTarget.set(0, 2.4, 0);
    this.isCompleted = true;
    this.callbacks.onComplete?.();
  }

  /**
   * Replay the full cinematic from 0s
   */
  public replay() {
    this.elapsedTime = 0;
    this.smashTriggered = false;
    this.windTriggered = false;
    this.roarTriggered = false;
    this.isCompleted = false;
    this.titan.group.position.set(0, 36, 0);
    this.titan.setJumpPose();
    this.ground.reset();
    this.debris.reset();
    this.particles.reset();
  }

  public destroy() {
    this.isRunning = false;
    window.removeEventListener('resize', this.onResize);
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement) {
      this.renderer.domElement.parentElement.removeChild(this.renderer.domElement);
    }
  }
}

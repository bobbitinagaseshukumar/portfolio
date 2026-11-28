import * as THREE from 'three';
import type { SceneLifecycle, CameraPreset } from './types';
import { MaterialLibrary } from './MaterialLibrary';
import { ParticleSystem } from './ParticleSystem';
import { ChapterSceneObjects } from './chapters/ChapterSceneObjects';
import { ChapterTransitionController } from './chapters/ChapterTransitionController';
import { ChapterScrollSynchronizer } from './chapters/ChapterScrollSynchronizer';
import { ChapterRegistry } from './chapters/ChapterRegistry';

/**
 * GeometricShowcaseScene:
 * Baseline engineering test scene with geometric primitives
 * validating metallic, glass, emissive, and holographic materials.
 */
export class GeometricShowcaseScene implements SceneLifecycle {
  public name = 'GeometricShowcase';
  public group: THREE.Group = new THREE.Group();
  private rotatingMesh!: THREE.Mesh;
  private satellites: THREE.Mesh[] = [];

  public init(scene: THREE.Scene, _camera: THREE.PerspectiveCamera, engine: any) {
    const materials = engine.materialLibrary as MaterialLibrary;

    // Center Torus Knot testing metallic material
    const knotGeo = new THREE.TorusKnotGeometry(1.2, 0.35, 128, 32);
    this.rotatingMesh = new THREE.Mesh(knotGeo, materials.getMetallic(0x10b981, 0.25));
    this.rotatingMesh.castShadow = true;
    this.rotatingMesh.receiveShadow = true;
    this.group.add(this.rotatingMesh);

    // Satellites testing glass, emissive, and holographic
    const sat1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 0), materials.getGlass(0x6ee7b7));
    sat1.position.set(3, 0.5, 0);
    this.satellites.push(sat1);
    this.group.add(sat1);

    const sat2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), materials.getEmissive(0x34d399, 1.5));
    sat2.position.set(-3, -0.5, 0);
    this.satellites.push(sat2);
    this.group.add(sat2);

    const sat3 = new THREE.Mesh(new THREE.OctahedronGeometry(0.6, 0), materials.getHolographic(0x4ade80));
    sat3.position.set(0, 2.5, 0);
    this.satellites.push(sat3);
    this.group.add(sat3);

    scene.add(this.group);
  }

  public update(delta: number, time: number) {
    if (this.rotatingMesh) {
      this.rotatingMesh.rotation.x += delta * 0.4;
      this.rotatingMesh.rotation.y += delta * 0.6;
    }
    this.satellites.forEach((sat, i) => {
      const angle = time * 0.8 + (i * Math.PI * 2) / 3;
      const radius = 3.2;
      sat.position.x = Math.cos(angle) * radius;
      sat.position.z = Math.sin(angle) * radius;
      sat.rotation.x += delta;
      sat.rotation.y += delta * 1.2;
    });
  }

  public activate() {
    this.group.visible = true;
  }

  public deactivate() {
    this.group.visible = false;
  }

  public getCameraPreset(): CameraPreset {
    return {
      name: 'overview',
      position: new THREE.Vector3(0, 2, 7.5),
      target: new THREE.Vector3(0, 0, 0),
    };
  }

  public dispose() {
    this.group.clear();
  }
}

/**
 * ParticleFieldScene:
 * Validates dynamic particle swarms and pointer responses.
 */
export class ParticleFieldScene implements SceneLifecycle {
  public name = 'ParticleField';
  public group: THREE.Group = new THREE.Group();
  private particles!: ParticleSystem;

  public init(scene: THREE.Scene) {
    this.particles = new ParticleSystem({
      count: 400,
      size: 0.18,
      speed: 0.6,
      color: 0x34d399,
      spread: new THREE.Vector3(25, 18, 25),
    });
    this.group.add(this.particles.group);
    scene.add(this.group);
  }

  public update(delta: number, time: number) {
    this.particles?.update(delta, time);
  }

  public activate() {
    this.group.visible = true;
  }

  public deactivate() {
    this.group.visible = false;
  }

  public getCameraPreset(): CameraPreset {
    return {
      name: 'wide',
      position: new THREE.Vector3(0, 4, 11),
      target: new THREE.Vector3(0, 1, 0),
    };
  }

  public dispose() {
    this.particles?.dispose();
    this.group.clear();
  }
}

/**
 * LightingStudioScene:
 * Validates lighting cast shadows, plane ground bounce, and highlights.
 */
export class LightingStudioScene implements SceneLifecycle {
  public name = 'LightingStudio';
  public group: THREE.Group = new THREE.Group();
  private sphereMesh!: THREE.Mesh;

  public init(scene: THREE.Scene, _camera: THREE.PerspectiveCamera, engine: any) {
    const materials = engine.materialLibrary as MaterialLibrary;

    // Ground platform
    const floorGeo = new THREE.CylinderGeometry(5, 5, 0.4, 32);
    const floor = new THREE.Mesh(floorGeo, materials.getMatte(0x0f1712));
    floor.position.y = -1.2;
    floor.receiveShadow = true;
    this.group.add(floor);

    // Center metallic sphere
    const sphereGeo = new THREE.SphereGeometry(1.2, 32, 32);
    this.sphereMesh = new THREE.Mesh(sphereGeo, materials.getMetallic(0xe2e8f0, 0.1));
    this.sphereMesh.position.y = 0.5;
    this.sphereMesh.castShadow = true;
    this.sphereMesh.receiveShadow = true;
    this.group.add(this.sphereMesh);

    scene.add(this.group);
  }

  public update(delta: number, time: number) {
    if (this.sphereMesh) {
      this.sphereMesh.position.y = 0.5 + Math.sin(time * 2) * 0.2;
      this.sphereMesh.rotation.y += delta * 0.5;
    }
  }

  public activate() {
    this.group.visible = true;
  }

  public deactivate() {
    this.group.visible = false;
  }

  public getCameraPreset(): CameraPreset {
    return {
      name: 'studioFocus',
      position: new THREE.Vector3(3, 2.5, 6),
      target: new THREE.Vector3(0, 0.5, 0),
    };
  }

  public dispose() {
    this.group.clear();
  }
}

/**
 * PortfolioChaptersScene:
 * Master 3D scene coordinating all 11 portfolio chapters with neutral
 * geometric objects, reactive transitions, and Lenis scroll synchrony.
 */
export class PortfolioChaptersScene implements SceneLifecycle {
  public name = 'PortfolioChapters';
  public group: THREE.Group = new THREE.Group();
  public sceneObjects!: ChapterSceneObjects;
  public transitionController!: ChapterTransitionController;
  public scrollSynchronizer!: ChapterScrollSynchronizer;

  public init(scene: THREE.Scene, _camera: THREE.PerspectiveCamera, engine: any) {
    this.sceneObjects = new ChapterSceneObjects(engine.materialLibrary);
    this.sceneObjects.getAllObjects().forEach((obj) => {
      this.group.add(obj);
    });

    this.transitionController = new ChapterTransitionController(
      engine.cameraManager,
      engine.lightingSystem,
      this.sceneObjects
    );

    this.scrollSynchronizer = new ChapterScrollSynchronizer(this.transitionController);

    // Initial chapter
    const initialChapter = ChapterRegistry.getAllChapters()[0];
    this.transitionController.transitionToChapter(initialChapter, true);

    scene.add(this.group);
  }

  public update(delta: number, time: number) {
    this.sceneObjects?.update(delta, time);
  }

  public activate() {
    this.group.visible = true;
  }

  public deactivate() {
    this.group.visible = false;
  }

  public getCameraPreset(): CameraPreset {
    const chapter = this.transitionController?.getCurrentChapter() || ChapterRegistry.getAllChapters()[0];
    return {
      name: chapter.name,
      position: chapter.camera.desktop.position,
      target: chapter.camera.desktop.target,
      fov: chapter.camera.desktop.fov,
    };
  }

  public dispose() {
    this.scrollSynchronizer?.dispose();
    this.transitionController?.dispose();
    this.sceneObjects?.dispose();
    this.group.clear();
  }
}


import * as THREE from 'three';
import type { MaterialLibrary } from '../MaterialLibrary';

/**
 * ChapterSceneObjects:
 * Generates neutral geometric placeholder 3D meshes for each of the 11 portfolio chapters.
 * Fully modular and cleanly replaceable in future visual production stages.
 */
export class ChapterSceneObjects {
  private materials: MaterialLibrary;
  private objects: Map<string, THREE.Group> = new Map();

  constructor(materials: MaterialLibrary) {
    this.materials = materials;
    this.buildAllObjects();
  }

  private buildAllObjects() {
    this.objects.set('IntroCrystal', this.createIntroCrystal());
    this.objects.set('AboutMonolith', this.createAboutMonolith());
    this.objects.set('SkillsConstellation', this.createSkillsConstellation());
    this.objects.set('ProjectsPrism', this.createProjectsPrism());
    this.objects.set('EducationPedestal', this.createEducationPedestal());
    this.objects.set('LearningSpiral', this.createLearningSpiral());
    this.objects.set('AchievementOctahedron', this.createAchievementOctahedron());
    this.objects.set('CertMedallion', this.createCertMedallion());
    this.objects.set('ResumeSlate', this.createResumeSlate());
    this.objects.set('ContactBeacon', this.createContactBeacon());
    this.objects.set('OutroTorus', this.createOutroTorus());

    // Initially hide all objects
    this.objects.forEach((grp) => {
      grp.visible = false;
    });
  }

  // 1. Intro Crystal
  private createIntroCrystal(): THREE.Group {
    const grp = new THREE.Group();
    const crystal = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.2, 0),
      this.materials.getMetallic(0x10b981, 0.2)
    );
    crystal.castShadow = true;
    grp.add(crystal);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.0, 0.04, 16, 64),
      this.materials.getHolographic(0x34d399)
    );
    ring.rotation.x = Math.PI / 3;
    grp.add(ring);
    return grp;
  }

  // 2. About Monolith
  private createAboutMonolith(): THREE.Group {
    const grp = new THREE.Group();
    const monolith = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 2.4, 0.6),
      this.materials.getMetallic(0x064e3b, 0.3)
    );
    monolith.castShadow = true;
    grp.add(monolith);

    const wire = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 2.5, 0.7),
      this.materials.getHolographic(0x4ade80)
    );
    grp.add(wire);
    return grp;
  }

  // 3. Skills Constellation
  private createSkillsConstellation(): THREE.Group {
    const grp = new THREE.Group();
    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 16, 16),
      this.materials.getGlass(0xa7f3d0)
    );
    grp.add(center);

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const node = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.3, 0),
        this.materials.getEmissive(0x22c55e, 1.2)
      );
      node.position.set(Math.cos(angle) * 2.2, Math.sin(angle) * 1.5, Math.sin(angle * 2) * 0.8);
      grp.add(node);
    }
    return grp;
  }

  // 4. Projects Prism
  private createProjectsPrism(): THREE.Group {
    const grp = new THREE.Group();
    const prism = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.2, 2.2, 3),
      this.materials.getGlass(0x10b981)
    );
    prism.castShadow = true;
    grp.add(prism);

    const halo = new THREE.Mesh(
      new THREE.RingGeometry(1.8, 2.0, 32),
      this.materials.getHolographic(0x86efac)
    );
    halo.rotation.x = -Math.PI / 2;
    grp.add(halo);
    return grp;
  }

  // 5. Education Pedestal
  private createEducationPedestal(): THREE.Group {
    const grp = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(2.0, 2.4, 0.4, 24),
      this.materials.getMatte(0x0a140e)
    );
    base.position.y = -1.2;
    base.receiveShadow = true;
    grp.add(base);

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(1.0, 32, 32),
      this.materials.getMetallic(0xe2e8f0, 0.1)
    );
    orb.position.y = 0.5;
    orb.castShadow = true;
    grp.add(orb);
    return grp;
  }

  // 6. Learning Spiral
  private createLearningSpiral(): THREE.Group {
    const grp = new THREE.Group();
    for (let i = 0; i < 12; i++) {
      const t = i / 12;
      const angle = t * Math.PI * 4;
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.15, 0.5),
        this.materials.getEmissive(0x34d399, 0.8 + t)
      );
      step.position.set(Math.cos(angle) * 1.5, (t - 0.5) * 3, Math.sin(angle) * 1.5);
      grp.add(step);
    }
    return grp;
  }

  // 7. Achievement Octahedron
  private createAchievementOctahedron(): THREE.Group {
    const grp = new THREE.Group();
    const octa = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.3, 0),
      this.materials.getMetallic(0xfbbf24, 0.2) // Gold-emerald sheen
    );
    octa.castShadow = true;
    grp.add(octa);
    return grp;
  }

  // 8. Certification Medallion
  private createCertMedallion(): THREE.Group {
    const grp = new THREE.Group();
    const medal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.4, 0.25, 6),
      this.materials.getMetallic(0x34d399, 0.3)
    );
    medal.rotation.x = Math.PI / 2;
    grp.add(medal);
    return grp;
  }

  // 9. Resume Slate
  private createResumeSlate(): THREE.Group {
    const grp = new THREE.Group();
    const slate = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 2.6, 0.1),
      this.materials.getMatte(0x18181b)
    );
    grp.add(slate);

    const border = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 2.7, 0.12),
      this.materials.getHolographic(0x10b981)
    );
    grp.add(border);
    return grp;
  }

  // 10. Contact Beacon
  private createContactBeacon(): THREE.Group {
    const grp = new THREE.Group();
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 24, 24),
      this.materials.getEmissive(0x4ade80, 1.8)
    );
    grp.add(sphere);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.6, 0.05, 16, 48),
      this.materials.getHolographic(0x86efac)
    );
    grp.add(ring);
    return grp;
  }

  // 11. Outro Torus
  private createOutroTorus(): THREE.Group {
    const grp = new THREE.Group();
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.4, 24, 64),
      this.materials.getGlass(0x059669)
    );
    torus.castShadow = true;
    grp.add(torus);
    return grp;
  }

  public getObject(name: string): THREE.Group | undefined {
    return this.objects.get(name);
  }

  public getAllObjects(): Map<string, THREE.Group> {
    return this.objects;
  }

  public update(delta: number, time: number) {
    this.objects.forEach((grp, name) => {
      if (!grp.visible) return;
      grp.rotation.y += delta * 0.4;
      if (name === 'IntroCrystal') {
        grp.rotation.x = Math.sin(time) * 0.2;
      } else if (name === 'SkillsConstellation') {
        grp.rotation.z += delta * 0.2;
      } else if (name === 'ContactBeacon') {
        const pulse = 1 + Math.sin(time * 3) * 0.08;
        grp.scale.set(pulse, pulse, pulse);
      }
    });
  }

  public dispose() {
    this.objects.forEach((grp) => {
      grp.traverse((child) => {
        if ((child as any).geometry) {
          (child as any).geometry.dispose();
        }
      });
      grp.clear();
    });
    this.objects.clear();
  }
}

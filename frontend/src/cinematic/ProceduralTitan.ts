import * as THREE from 'three';

/**
 * ProceduralTitan:
 * High-fidelity 3D muscular green superhero character with articulated
 * skeletal hierarchy, muscular definition, and dynamic animation poses.
 */
export class ProceduralTitan {
  public group: THREE.Group;
  
  // Skeletal parts for animation
  private pelvis!: THREE.Group;
  private spine!: THREE.Group;
  private chest!: THREE.Group;
  private head!: THREE.Group;
  private leftUpperArm!: THREE.Group;
  private leftForearm!: THREE.Group;
  private leftFist!: THREE.Group;
  private rightUpperArm!: THREE.Group;
  private rightForearm!: THREE.Group;
  private rightFist!: THREE.Group;
  private leftThigh!: THREE.Group;
  private leftShin!: THREE.Group;
  private leftFoot!: THREE.Group;
  private rightThigh!: THREE.Group;
  private rightShin!: THREE.Group;
  private rightFoot!: THREE.Group;

  // Glowing eyes and gamma vein materials
  private eyeMaterial!: THREE.MeshBasicMaterial;
  private skinMaterial!: THREE.MeshStandardMaterial;
  private pantsMaterial!: THREE.MeshStandardMaterial;

  constructor() {
    this.group = new THREE.Group();
    this.initMaterials();
    this.buildAnatomy();
    this.setJumpPose(); // Default to sky dive pose
  }

  private initMaterials() {
    // Hyper-realistic gamma green skin with subtle roughness & emissive veins
    this.skinMaterial = new THREE.MeshStandardMaterial({
      color: 0x1f6630, // Deep muscular green
      roughness: 0.45,
      metalness: 0.15,
      emissive: 0x0a2612,
      emissiveIntensity: 0.35,
    });

    // Dark distressed combat pants/shorts
    this.pantsMaterial = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.85,
      metalness: 0.05,
    });

    // Radiant emerald eyes
    this.eyeMaterial = new THREE.MeshBasicMaterial({
      color: 0x39ff14,
    });
  }

  private buildAnatomy() {
    // Root / Pelvis
    this.pelvis = new THREE.Group();
    this.pelvis.position.y = 1.9;
    this.group.add(this.pelvis);

    const pelvisMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.7, 0.8),
      this.pantsMaterial
    );
    this.pelvis.add(pelvisMesh);

    // Spine / Abdomen
    this.spine = new THREE.Group();
    this.spine.position.y = 0.45;
    this.pelvis.add(this.spine);

    const absMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.48, 0.8, 12),
      this.skinMaterial
    );
    this.spine.add(absMesh);

    // Chest / Upper Torso
    this.chest = new THREE.Group();
    this.chest.position.y = 0.65;
    this.spine.add(this.chest);

    // Massive V-shaped pectoral torso
    const chestGeom = new THREE.CylinderGeometry(0.95, 0.6, 1.0, 14);
    chestGeom.scale(1.2, 1.0, 0.75);
    const chestMesh = new THREE.Mesh(chestGeom, this.skinMaterial);
    chestMesh.castShadow = true;
    this.chest.add(chestMesh);

    // Pec muscle definition
    const pecLeft = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.35), this.skinMaterial);
    pecLeft.position.set(-0.35, 0.1, 0.35);
    pecLeft.rotation.z = -0.15;
    this.chest.add(pecLeft);

    const pecRight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.35), this.skinMaterial);
    pecRight.position.set(0.35, 0.1, 0.35);
    pecRight.rotation.z = 0.15;
    this.chest.add(pecRight);

    // Massive Trapezius
    const trapMesh = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.6), this.skinMaterial);
    trapMesh.position.set(0, 0.55, -0.05);
    this.chest.add(trapMesh);

    // Neck & Head
    this.head = new THREE.Group();
    this.head.position.set(0, 0.75, 0.05);
    this.chest.add(this.head);

    const headGeom = new THREE.CylinderGeometry(0.32, 0.36, 0.65, 12);
    headGeom.scale(0.9, 1.0, 1.05);
    const headMesh = new THREE.Mesh(headGeom, this.skinMaterial);
    this.head.add(headMesh);

    // Heavy brow & jaw
    const jawMesh = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.4), this.skinMaterial);
    jawMesh.position.set(0, -0.15, 0.2);
    this.head.add(jawMesh);

    // Radiant Eyes
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), this.eyeMaterial);
    leftEye.position.set(-0.16, 0.08, 0.38);
    this.head.add(leftEye);

    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), this.eyeMaterial);
    rightEye.position.set(0.16, 0.08, 0.38);
    this.head.add(rightEye);

    // LEFT ARM (Impact arm)
    this.leftUpperArm = new THREE.Group();
    this.leftUpperArm.position.set(-1.1, 0.4, 0);
    this.chest.add(this.leftUpperArm);

    // Left Shoulder / Deltoid
    const leftDelt = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 12), this.skinMaterial);
    leftDelt.scale.set(1.1, 1.3, 1.0);
    this.leftUpperArm.add(leftDelt);

    // Left Bicep
    const leftBicep = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.9, 12), this.skinMaterial);
    leftBicep.position.y = -0.45;
    this.leftUpperArm.add(leftBicep);

    this.leftForearm = new THREE.Group();
    this.leftForearm.position.y = -0.9;
    this.leftUpperArm.add(this.leftForearm);

    const leftForearmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.34, 0.9, 12), this.skinMaterial);
    leftForearmMesh.position.y = -0.45;
    this.leftForearm.add(leftForearmMesh);

    this.leftFist = new THREE.Group();
    this.leftFist.position.y = -0.95;
    this.leftForearm.add(this.leftFist);

    const leftFistMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.5), this.skinMaterial);
    this.leftFist.add(leftFistMesh);

    // RIGHT ARM
    this.rightUpperArm = new THREE.Group();
    this.rightUpperArm.position.set(1.1, 0.4, 0);
    this.chest.add(this.rightUpperArm);

    const rightDelt = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 12), this.skinMaterial);
    rightDelt.scale.set(1.1, 1.3, 1.0);
    this.rightUpperArm.add(rightDelt);

    const rightBicep = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.9, 12), this.skinMaterial);
    rightBicep.position.y = -0.45;
    this.rightUpperArm.add(rightBicep);

    this.rightForearm = new THREE.Group();
    this.rightForearm.position.y = -0.9;
    this.rightUpperArm.add(this.rightForearm);

    const rightForearmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.34, 0.9, 12), this.skinMaterial);
    rightForearmMesh.position.y = -0.45;
    this.rightForearm.add(rightForearmMesh);

    this.rightFist = new THREE.Group();
    this.rightFist.position.y = -0.95;
    this.rightForearm.add(this.rightFist);

    const rightFistMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.5), this.skinMaterial);
    this.rightFist.add(rightFistMesh);

    // LEFT LEG
    this.leftThigh = new THREE.Group();
    this.leftThigh.position.set(-0.45, -0.3, 0);
    this.pelvis.add(this.leftThigh);

    const leftThighPants = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.42, 1.0, 12), this.pantsMaterial);
    leftThighPants.position.y = -0.5;
    this.leftThigh.add(leftThighPants);

    this.leftShin = new THREE.Group();
    this.leftShin.position.y = -1.0;
    this.leftThigh.add(this.leftShin);

    const leftShinMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.34, 1.1, 12), this.skinMaterial);
    leftShinMesh.position.y = -0.55;
    this.leftShin.add(leftShinMesh);

    this.leftFoot = new THREE.Group();
    this.leftFoot.position.y = -1.1;
    this.leftShin.add(this.leftFoot);

    const leftFootMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.75), this.skinMaterial);
    leftFootMesh.position.set(0, -0.14, 0.2);
    this.leftFoot.add(leftFootMesh);

    // RIGHT LEG
    this.rightThigh = new THREE.Group();
    this.rightThigh.position.set(0.45, -0.3, 0);
    this.pelvis.add(this.rightThigh);

    const rightThighPants = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.42, 1.0, 12), this.pantsMaterial);
    rightThighPants.position.y = -0.5;
    this.rightThigh.add(rightThighPants);

    this.rightShin = new THREE.Group();
    this.rightShin.position.y = -1.0;
    this.rightThigh.add(this.rightShin);

    const rightShinMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.34, 1.1, 12), this.skinMaterial);
    rightShinMesh.position.y = -0.55;
    this.rightShin.add(rightShinMesh);

    this.rightFoot = new THREE.Group();
    this.rightFoot.position.y = -1.1;
    this.rightShin.add(this.rightFoot);

    const rightFootMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.75), this.skinMaterial);
    rightFootMesh.position.set(0, -0.14, 0.2);
    this.rightFoot.add(rightFootMesh);

    // Cast shadows
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }

  /**
   * Sky Dive / Jump pose: High velocity aerodynamic downward plunge
   */
  public setJumpPose() {
    this.pelvis.position.y = 1.9;
    this.pelvis.rotation.set(0.4, 0, 0);
    this.spine.rotation.set(0.2, 0, 0);
    this.chest.rotation.set(0.3, 0, 0);
    this.head.rotation.set(0.6, 0, 0);

    // Left arm raised back and ready to strike
    this.leftUpperArm.rotation.set(-2.2, 0.4, -0.5);
    this.leftForearm.rotation.set(-1.4, 0, 0);

    // Right arm trailing back
    this.rightUpperArm.rotation.set(-1.8, -0.3, 0.6);
    this.rightForearm.rotation.set(-0.8, 0, 0);

    // Legs trailing
    this.leftThigh.rotation.set(0.6, 0, -0.3);
    this.leftShin.rotation.set(0.8, 0, 0);
    this.rightThigh.rotation.set(0.5, 0, 0.3);
    this.rightShin.rotation.set(0.9, 0, 0);
  }

  /**
   * Ground Smash Impact pose: Three-point superhero crouch landing
   * Massive left fist planted squarely into the earth
   */
  public setImpactPose() {
    this.pelvis.position.y = 0.65;
    this.pelvis.rotation.set(0.25, 0.2, 0);
    this.spine.rotation.set(0.6, 0.1, 0);
    this.chest.rotation.set(0.5, 0.1, 0);
    this.head.rotation.set(0.4, 0.2, 0);

    // Left arm driven straight down into the ground
    this.leftUpperArm.rotation.set(1.4, 0.1, -0.2);
    this.leftForearm.rotation.set(0.1, 0, 0);

    // Right arm swung back for momentum balance
    this.rightUpperArm.rotation.set(-1.2, -0.5, 0.9);
    this.rightForearm.rotation.set(-1.1, 0, 0);

    // Left leg bent in deep forward brace
    this.leftThigh.rotation.set(-1.5, 0.4, -0.4);
    this.leftShin.rotation.set(2.2, 0, 0);
    this.leftFoot.rotation.set(-0.6, 0, 0);

    // Right leg back with knee close to ground
    this.rightThigh.rotation.set(-0.4, -0.6, 0.8);
    this.rightShin.rotation.set(2.0, 0, 0);
    this.rightFoot.rotation.set(0.4, 0, 0);
  }

  /**
   * Hero Roar / Rise pose: Titan stands tall, radiates energy, chest pumped forward
   */
  public setRisePose() {
    this.pelvis.position.y = 1.95;
    this.pelvis.rotation.set(0, 0, 0);
    this.spine.rotation.set(-0.05, 0, 0);
    this.chest.rotation.set(-0.15, 0, 0);
    this.head.rotation.set(-0.25, 0, 0); // Head tilted slightly up with intense gaze

    // Powerful side stance arms
    this.leftUpperArm.rotation.set(0.1, 0.2, -0.6);
    this.leftForearm.rotation.set(-0.6, 0, 0);

    this.rightUpperArm.rotation.set(0.1, -0.2, 0.6);
    this.rightForearm.rotation.set(-0.6, 0, 0);

    // Strong wide stance
    this.leftThigh.rotation.set(0, 0, -0.25);
    this.leftShin.rotation.set(0.1, 0, 0);
    this.rightThigh.rotation.set(0, 0, 0.25);
    this.rightShin.rotation.set(0.1, 0, 0);

    // Intensify eye & skin emissive glow
    this.eyeMaterial.color.setHex(0x4ade80);
    this.skinMaterial.emissive.setHex(0x166534);
    this.skinMaterial.emissiveIntensity = 0.7;
  }

  /**
   * Smooth interpolation between poses using linear interpolation
   */
  public lerpPose(target: 'jump' | 'impact' | 'rise', alpha: number) {
    if (target === 'impact') {
      // Lerp from jump to impact
      this.pelvis.position.y = THREE.MathUtils.lerp(1.9, 0.65, alpha);
      this.pelvis.rotation.x = THREE.MathUtils.lerp(0.4, 0.25, alpha);
      this.chest.rotation.x = THREE.MathUtils.lerp(0.3, 0.5, alpha);
      this.leftUpperArm.rotation.x = THREE.MathUtils.lerp(-2.2, 1.4, alpha);
      this.rightUpperArm.rotation.x = THREE.MathUtils.lerp(-1.8, -1.2, alpha);
      this.leftThigh.rotation.x = THREE.MathUtils.lerp(0.6, -1.5, alpha);
      this.leftShin.rotation.x = THREE.MathUtils.lerp(0.8, 2.2, alpha);
    } else if (target === 'rise') {
      // Lerp from impact to rise
      this.pelvis.position.y = THREE.MathUtils.lerp(0.65, 1.95, alpha);
      this.pelvis.rotation.x = THREE.MathUtils.lerp(0.25, 0, alpha);
      this.chest.rotation.x = THREE.MathUtils.lerp(0.5, -0.15, alpha);
      this.head.rotation.x = THREE.MathUtils.lerp(0.4, -0.25, alpha);
      this.leftUpperArm.rotation.x = THREE.MathUtils.lerp(1.4, 0.1, alpha);
      this.leftUpperArm.rotation.z = THREE.MathUtils.lerp(-0.2, -0.6, alpha);
      this.rightUpperArm.rotation.x = THREE.MathUtils.lerp(-1.2, 0.1, alpha);
      this.leftThigh.rotation.x = THREE.MathUtils.lerp(-1.5, 0, alpha);
      this.leftShin.rotation.x = THREE.MathUtils.lerp(2.2, 0.1, alpha);
      this.rightThigh.rotation.x = THREE.MathUtils.lerp(-0.4, 0, alpha);
      this.rightShin.rotation.x = THREE.MathUtils.lerp(2.0, 0.1, alpha);
    }
  }

  /**
   * Subtle breathing motion
   */
  public updateBreathing(time: number) {
    const breath = Math.sin(time * 2.5) * 0.03;
    this.chest.scale.set(1 + breath, 1 + breath, 1 + breath);
  }
}

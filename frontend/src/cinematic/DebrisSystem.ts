import * as THREE from 'three';

interface RockPhysics {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  angularVelocity: THREE.Vector3;
  initialPos: THREE.Vector3;
  scale: number;
  active: boolean;
}

/**
 * DebrisSystem:
 * Physics-driven flying rocks, fractured stone debris, and fragments
 * launched outward and towards the camera upon ground smash.
 */
export class DebrisSystem {
  public group: THREE.Group;
  private rocks: RockPhysics[] = [];
  private readonly numRocks = 120;
  private gravity = -26.0;

  constructor() {
    this.group = new THREE.Group();
    this.initRocks();
  }

  private initRocks() {
    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x272e28,
      roughness: 0.85,
      metalness: 0.15,
    });

    const geometries = [
      new THREE.DodecahedronGeometry(0.3, 0),
      new THREE.IcosahedronGeometry(0.25, 0),
      new THREE.BoxGeometry(0.35, 0.25, 0.3),
      new THREE.TetrahedronGeometry(0.32, 0),
    ];

    for (let i = 0; i < this.numRocks; i++) {
      const geo = geometries[i % geometries.length];
      const mesh = new THREE.Mesh(geo, rockMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const scale = 0.35 + Math.random() * 0.95;
      mesh.scale.set(scale, scale, scale);

      // Hidden initially under or at ground level
      mesh.position.set(0, -5, 0);
      mesh.visible = false;
      this.group.add(mesh);

      this.rocks.push({
        mesh,
        velocity: new THREE.Vector3(),
        angularVelocity: new THREE.Vector3(
          (Math.random() - 0.5) * 15,
          (Math.random() - 0.5) * 15,
          (Math.random() - 0.5) * 15
        ),
        initialPos: new THREE.Vector3(),
        scale,
        active: false,
      });
    }
  }

  /**
   * Explode rocks outward from impact point (0, 0, 0)
   */
  public explode() {
    for (let i = 0; i < this.rocks.length; i++) {
      const rock = this.rocks[i];
      rock.active = true;
      rock.mesh.visible = true;

      // Start clustered around impact origin
      const startAngle = Math.random() * Math.PI * 2;
      const startDist = Math.random() * 0.8;
      const x = Math.cos(startAngle) * startDist;
      const z = Math.sin(startAngle) * startDist;
      const y = 0.1 + Math.random() * 0.3;

      rock.mesh.position.set(x, y, z);
      rock.initialPos.copy(rock.mesh.position);

      // Radial speed and upward lift
      let speed = 7.0 + Math.random() * 16.0;
      let angle = startAngle + (Math.random() - 0.5) * 0.5;
      let verticalLift = 6.0 + Math.random() * 15.0;

      // Make a select 15% of rocks fly directly towards camera (z > 0) for cinematic depth
      if (i < 18) {
        speed = 12.0 + Math.random() * 10.0;
        angle = Math.PI / 2 + (Math.random() - 0.5) * 0.8; // towards camera
        verticalLift = 4.0 + Math.random() * 9.0;
      }

      rock.velocity.set(
        Math.cos(angle) * speed,
        verticalLift,
        Math.sin(angle) * speed
      );
    }
  }

  /**
   * Physics step for debris
   */
  public update(delta: number) {
    const dt = Math.min(delta, 0.05);

    for (const rock of this.rocks) {
      if (!rock.active) continue;

      // Velocity & Gravity
      rock.velocity.y += this.gravity * dt;
      rock.mesh.position.addScaledVector(rock.velocity, dt);

      // Tumbling rotation
      rock.mesh.rotation.x += rock.angularVelocity.x * dt;
      rock.mesh.rotation.y += rock.angularVelocity.y * dt;
      rock.mesh.rotation.z += rock.angularVelocity.z * dt;

      // Ground collision bounce
      if (rock.mesh.position.y <= 0.1) {
        rock.mesh.position.y = 0.1;
        rock.velocity.y = -rock.velocity.y * 0.35; // Bounciness damping
        rock.velocity.x *= 0.7; // Friction
        rock.velocity.z *= 0.7;

        // If stopped bouncing
        if (Math.abs(rock.velocity.y) < 0.5) {
          rock.velocity.set(0, 0, 0);
          rock.angularVelocity.set(0, 0, 0);
        }
      }
    }
  }

  public reset() {
    for (const rock of this.rocks) {
      rock.active = false;
      rock.mesh.visible = false;
      rock.mesh.position.set(0, -5, 0);
      rock.velocity.set(0, 0, 0);
    }
  }
}

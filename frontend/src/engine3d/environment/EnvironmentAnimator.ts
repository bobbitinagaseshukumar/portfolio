import type { EnvironmentManager } from './EnvironmentManager';
import type { EnvironmentParticles } from './EnvironmentParticles';
import type { MaterialLibrary } from '../MaterialLibrary';

/**
 * EnvironmentAnimator:
 * Drives environmental procedural motion (fog breathing, particle drift,
 * horizon grid travel, and shader time updates).
 */
export class EnvironmentAnimator {
  private envManager: EnvironmentManager;
  private particles: EnvironmentParticles;
  private materialLibrary: MaterialLibrary;

  constructor(
    envManager: EnvironmentManager,
    particles: EnvironmentParticles,
    materialLibrary: MaterialLibrary
  ) {
    this.envManager = envManager;
    this.particles = particles;
    this.materialLibrary = materialLibrary;
  }

  public update(delta: number, elapsed: number) {
    // 1. Update procedural sky and grid
    this.envManager.update(delta, elapsed);

    // 2. Update environmental particles
    this.particles.update(delta, elapsed);

    // 3. Update all active shader time uniforms
    this.materialLibrary.updateShaders(elapsed);
  }

  public dispose() {
    // Cleanup if needed
  }
}

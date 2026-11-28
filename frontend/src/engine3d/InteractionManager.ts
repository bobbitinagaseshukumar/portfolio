import * as THREE from 'three';
import { PointerController } from './PointerController';

export interface InteractiveObject {
  object: THREE.Object3D;
  onHoverEnter?: () => void;
  onHoverLeave?: () => void;
  onClick?: () => void;
}

/**
 * InteractionManager:
 * Raycasting and hit-testing engine connecting pointer movement
 * to interactive 3D meshes without blocking DOM UI elements.
 */
export class InteractionManager {
  private raycaster: THREE.Raycaster;
  private pointerController: PointerController;
  private camera: THREE.PerspectiveCamera;
  private registeredObjects: Map<THREE.Object3D, InteractiveObject> = new Map();
  private currentHovered: THREE.Object3D | null = null;

  constructor(pointerController: PointerController, camera: THREE.PerspectiveCamera) {
    this.raycaster = new THREE.Raycaster();
    this.pointerController = pointerController;
    this.camera = camera;
    window.addEventListener('click', this.onClick);
  }

  public register(interactive: InteractiveObject) {
    this.registeredObjects.set(interactive.object, interactive);
  }

  public unregister(object: THREE.Object3D) {
    this.registeredObjects.delete(object);
    if (this.currentHovered === object) {
      this.currentHovered = null;
    }
  }

  public update() {
    const pointer = this.pointerController.getState();
    this.raycaster.setFromCamera(
      new THREE.Vector2(pointer.normalizedX, pointer.normalizedY),
      this.camera
    );

    const candidates = Array.from(this.registeredObjects.keys());
    const intersects = this.raycaster.intersectObjects(candidates, true);

    if (intersects.length > 0) {
      const topHit = intersects[0].object;
      let targetObj: THREE.Object3D | null = topHit;

      // Find top registered parent
      while (targetObj && !this.registeredObjects.has(targetObj)) {
        targetObj = targetObj.parent;
      }

      if (targetObj && targetObj !== this.currentHovered) {
        if (this.currentHovered) {
          this.registeredObjects.get(this.currentHovered)?.onHoverLeave?.();
        }
        this.currentHovered = targetObj;
        this.registeredObjects.get(targetObj)?.onHoverEnter?.();
      }
    } else {
      if (this.currentHovered) {
        this.registeredObjects.get(this.currentHovered)?.onHoverLeave?.();
        this.currentHovered = null;
      }
    }
  }

  private onClick = () => {
    if (this.currentHovered) {
      this.registeredObjects.get(this.currentHovered)?.onClick?.();
    }
  };

  public dispose() {
    window.removeEventListener('click', this.onClick);
    this.registeredObjects.clear();
    this.currentHovered = null;
  }
}

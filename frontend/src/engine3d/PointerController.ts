import type { PointerState } from './types';

/**
 * PointerController:
 * Centralized tracking of pointer coordinates, normalized NDC (-1 to 1),
 * velocity, and mouse/touch down states.
 */
export class PointerController {
  private state: PointerState = {
    x: 0,
    y: 0,
    normalizedX: 0,
    normalizedY: 0,
    velocityX: 0,
    velocityY: 0,
    isDown: false,
  };

  private prevX: number = 0;
  private prevY: number = 0;
  private element: HTMLElement | Window;

  constructor(element: HTMLElement | Window = window) {
    this.element = element;
    this.bindEvents();
  }

  private bindEvents() {
    this.element.addEventListener('pointermove', this.onPointerMove as EventListener, { passive: true });
    this.element.addEventListener('pointerdown', this.onPointerDown as EventListener, { passive: true });
    this.element.addEventListener('pointerup', this.onPointerUp as EventListener, { passive: true });
  }

  private onPointerMove = (e: PointerEvent) => {
    const width = window.innerWidth || 1;
    const height = window.innerHeight || 1;

    this.state.x = e.clientX;
    this.state.y = e.clientY;

    this.state.normalizedX = (e.clientX / width) * 2 - 1;
    this.state.normalizedY = -(e.clientY / height) * 2 + 1;

    this.state.velocityX = e.clientX - this.prevX;
    this.state.velocityY = e.clientY - this.prevY;

    this.prevX = e.clientX;
    this.prevY = e.clientY;
  };

  private onPointerDown = () => {
    this.state.isDown = true;
  };

  private onPointerUp = () => {
    this.state.isDown = false;
  };

  public getState(): PointerState {
    return this.state;
  }

  public dispose() {
    this.element.removeEventListener('pointermove', this.onPointerMove as EventListener);
    this.element.removeEventListener('pointerdown', this.onPointerDown as EventListener);
    this.element.removeEventListener('pointerup', this.onPointerUp as EventListener);
  }
}

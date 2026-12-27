// "Double-click to walk there", as in the Haram explorer: the way is found, a gold ring marks
// the place, and the visitor walks there turning towards it. With reduced motion they arrive
// with a short fade instead.

import { Mesh, MeshBasicMaterial, RingGeometry, type BufferAttribute, type Object3D, type PerspectiveCamera, type Scene, type Vector3, type WebGLRenderer } from 'three';
import { RouteFinder, type Point, type WalkableGround } from './navigation';
import { PointPicker } from './point-picker';
import type { Walker } from './walker';

/** Double-clicking further away than this does nothing (the way would be very long). */
const MAX_WALK_DISTANCE = 220;

export interface WalkToOptions {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  /** The element the 3D view fills. */
  view: HTMLElement;
  /** Where the fade is laid over the view. */
  overlay: HTMLElement;
  walker: Walker;
  ground: WalkableGround;
  /** Whether a visible point belongs to a floor one can walk on; by default, whether it lies on the ground. */
  isFloor?(point: Vector3, distance: number): boolean;
  /** Finds a way of its own where the grid does not apply (a deck, a floor above another); undefined to use the grid. */
  route?(from: Point, target: Vector3): Point[] | null | undefined;
  /** Where the visitor stands. */
  position(): Point;
  /** Where the destination is now, on a floor that moves (a ship); null when it stands still. */
  movingDestination?(): Vector3 | null;
  /** Puts the visitor somewhere, facing the same way. */
  place(point: Point): void;
  reducedMotion(): boolean;
  /** There is no way there. */
  onNoWay(): void;
}

export class WalkTo {
  private readonly picker: PointPicker;
  private readonly ring: Mesh<RingGeometry, MeshBasicMaterial>;
  private readonly flatRing: Float32Array;
  private readonly fade: HTMLDivElement;
  private timer = 0;

  constructor(private readonly options: WalkToOptions) {
    this.picker = new PointPicker(options.renderer, options.scene, options.camera);
    this.ring = new Mesh(
      new RingGeometry(0.32, 0.48, 40, 1).rotateX(-Math.PI / 2),
      new MeshBasicMaterial({ color: '#f0cf55', transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false, fog: false })
    );
    this.ring.name = 'walk-destination';
    this.ring.visible = false;
    this.ring.renderOrder = 1;
    this.ring.frustumCulled = false;
    this.flatRing = Float32Array.from((this.ring.geometry.getAttribute('position') as BufferAttribute).array);
    options.scene.add(this.ring as Object3D);
    this.fade = document.createElement('div');
    this.fade.className = 'hc-fade';
    this.fade.setAttribute('aria-hidden', 'true');
    options.overlay.prepend(this.fade);
  }

  /** Walks to the ground under the pointer. Returns whether there was ground to walk to. */
  go(clientX: number, clientY: number): boolean {
    const { options } = this;
    const { ground, walker } = options;
    this.ring.visible = false;
    const target = this.picker.pick(clientX, clientY, options.view);
    if (!target) return false;
    const distance = target.distanceTo(options.camera.position);
    if (distance > MAX_WALK_DISTANCE) return false;
    const floor = options.isFloor
      ? options.isFloor(target, distance)
      : Math.abs(target.y - ground.groundHeight(target.x, target.z)) < 0.45 + distance * 0.012;
    if (!floor) return false; // a wall, an object or water — nothing to walk to

    const from = options.position();
    let route = options.route?.(from, target);
    if (route === undefined) route = new RouteFinder(ground, from, target).find(from, target);
    if (!route || route.length === 0) {
      options.onNoWay();
      return true;
    }
    const destination = route[route.length - 1];
    if (options.reducedMotion()) {
      // No camera motion: arrive with a short fade, facing the same way.
      this.fade.classList.add('is-active');
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => {
        options.place(destination);
        this.fade.classList.remove('is-active');
      }, 260);
      return true;
    }
    walker.walkPath(route);
    this.layRing(destination, options.route && destination.x === target.x && destination.z === target.z ? target.y : null);
    return true;
  }

  /** Every frame: the ring goes once the walk has ended. */
  update(): void {
    if (!this.ring.visible) return;
    if (!this.options.walker.isWalkingPath) this.ring.visible = false;
    const now = this.options.movingDestination?.();
    if (now) this.ring.position.set(now.x, now.y + 0.05, now.z);
  }

  /** Lays the ring on the ground, following its slope. */
  private layRing(at: Point, floor: number | null): void {
    const { ground } = this.options;
    const height = floor ?? ground.groundHeight(at.x, at.z);
    const position = this.ring.geometry.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < position.count; i++) {
      const x = this.flatRing[i * 3];
      const z = this.flatRing[i * 3 + 2];
      const y = floor === null ? ground.groundHeight(at.x + x, at.z + z) - height : 0;
      position.setY(i, Math.max(-0.4, Math.min(0.4, y)));
    }
    position.needsUpdate = true;
    this.ring.position.set(at.x, height + 0.05, at.z);
    this.ring.visible = true;
  }

  dispose(): void {
    window.clearTimeout(this.timer);
    this.picker.dispose();
    this.ring.removeFromParent();
    this.ring.geometry.dispose();
    this.ring.material.dispose();
    this.fade.remove();
  }
}

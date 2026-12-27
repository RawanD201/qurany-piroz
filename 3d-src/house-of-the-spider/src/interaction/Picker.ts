import * as THREE from 'three';
import type { IPicker } from '../core/modules';
import type { HotspotId, PickResult } from '../core/types';

export interface PickerOptions {
  /** Objects tagged with userData.hotspot (markers, the spiders, the fly and parcels, the egg sac, the young, the post, the bush, the retreat, the home). */
  getObjects: () => THREE.Object3D[];
  /** Which part of the web a point of its plane (z = 0) belongs to, or null. */
  classifyWeb: (x: number, y: number) => HotspotId | null;
}

const VALID: ReadonlySet<string> = new Set<HotspotId>([
  'parable',
  'web',
  'hub',
  'radii',
  'spiral',
  'frame',
  'silk',
  'dew',
  'female',
  'feminine',
  'male',
  'prey',
  'tear',
  'retreat',
  'eggSac',
  'young',
  'home',
]);

/**
 * Semantic picking. Solid things are raycast; the web itself, whose threads
 * are far thinner than a pixel, is picked where the ray crosses its plane and
 * named by the part it falls in (hub, spokes, spiral, frame, a tear).
 */
export class Picker implements IPicker {
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();

  constructor(private readonly opts: PickerOptions) {}

  pick(ndcX: number, ndcY: number, camera: THREE.PerspectiveCamera): PickResult | null {
    this.ndc.set(ndcX, ndcY);
    this.raycaster.setFromCamera(this.ndc, camera);
    this.raycaster.far = 6000;
    const ray = this.raycaster.ray;

    let best: PickResult | null = null;
    const objects = this.opts.getObjects().filter((o) => o.visible);
    const hits = this.raycaster.intersectObjects(objects, false);
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.hotspot) o = o.parent;
      const id = o?.userData.hotspot as string | undefined;
      if (id && VALID.has(id)) {
        best = { hotspot: id as HotspotId, point: h.point.clone(), distance: h.distance };
        break;
      }
    }

    // The plane of the web.
    const d = ray.direction;
    if (Math.abs(d.z) > 1e-4) {
      const t = -ray.origin.z / d.z;
      if (t > 0 && (!best || t < best.distance)) {
        const p = ray.origin.clone().addScaledVector(d, t);
        const id = this.opts.classifyWeb(p.x, p.y);
        if (id) best = { hotspot: id, point: p, distance: t };
      }
    }
    return best;
  }
}

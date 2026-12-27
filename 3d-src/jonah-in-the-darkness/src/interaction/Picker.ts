import * as THREE from 'three';
import type { IPicker } from '../core/modules';
import type { HotspotId, PickResult } from '../core/types';
import { terrainHeight } from '../world/layout';

export interface PickerOptions {
  /** Objects tagged with userData.hotspot (markers, the ship, the fish, the light, the plant, the town). */
  getObjects: () => THREE.Object3D[];
  /** Height of the water surface at (x, z). */
  seaHeight: (x: number, z: number) => number;
  /** True while the camera is inside the fish (only what is within can be picked). */
  inside: () => boolean;
}

const VALID: ReadonlySet<string> = new Set<HotspotId>([
  'yunus',
  'town',
  'ship',
  'lots',
  'sea',
  'fish',
  'light',
  'darkness',
  'supplication',
  'shore',
  'gourd',
  'companion',
]);

/**
 * Semantic picking. Objects are raycast (markers first — they are small and
 * deliberate targets); otherwise the ray is marched against the ground and
 * the water surface, so clicking the sand opens "the shore" and clicking the
 * water opens "the sea".
 */
export class Picker implements IPicker {
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly p = new THREE.Vector3();

  constructor(private readonly opts: PickerOptions) {}

  pick(ndcX: number, ndcY: number, camera: THREE.PerspectiveCamera): PickResult | null {
    this.ndc.set(ndcX, ndcY);
    this.raycaster.setFromCamera(this.ndc, camera);
    this.raycaster.far = 5000;
    const ray = this.raycaster.ray;
    const objects = this.opts.getObjects().filter((o) => o.visible && o.parent?.visible !== false);
    const hits = this.raycaster.intersectObjects(objects, false);
    let best: PickResult | null = null;
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.hotspot) o = o.parent;
      const id = o?.userData.hotspot as string | undefined;
      if (!id || !VALID.has(id)) continue;
      // Markers win over the larger objects behind them.
      const isMarker = h.object.parent?.name === 'HotspotMarkers';
      if (!best || isMarker) {
        best = { hotspot: id as HotspotId, point: h.point.clone(), distance: h.distance };
        if (isMarker) break;
      }
    }
    if (best) return best;
    if (this.opts.inside()) return null;
    return this.march(ray.origin, ray.direction, 4000);
  }

  private march(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): PickResult | null {
    const p = this.p;
    const startSea = this.opts.seaHeight(origin.x, origin.z);
    const below = origin.y < startSea;
    let t = 0.3;
    while (t < maxDist) {
      p.copy(origin).addScaledVector(dir, t);
      const ground = terrainHeight(p.x, p.z);
      if (p.y <= ground) {
        return { hotspot: ground > -1.5 ? 'shore' : 'sea', point: p.clone(), distance: t };
      }
      const sea = this.opts.seaHeight(p.x, p.z);
      if (!below && p.y <= sea) return { hotspot: 'sea', point: p.clone(), distance: t };
      if (below && p.y >= sea) return { hotspot: 'sea', point: p.clone(), distance: t };
      if (p.y > 400 && dir.y >= 0) return null;
      t += Math.max(0.4, t * 0.02);
    }
    return null;
  }
}

import * as THREE from 'three';
import type { IPicker } from '../core/modules';
import type { HotspotId, PickResult } from '../core/types';
import {
  CAMP_RADIUS,
  LOCATIONS,
  PASSAGE_LENGTH,
  corridorCenterX,
  isSeaArea,
  terrainHeight,
  toS,
} from '../world/layout';
import { type SeaState, corridorHalfWidth, ridgeHeight, wallTopY } from '../world/seaMath';

export interface PickerOptions {
  getSeaState: () => Readonly<SeaState>;
  /** Objects tagged with userData.hotspot (markers, figures, tents, city). */
  getObjects: () => THREE.Object3D[];
  getSunDir: () => THREE.Vector3;
  /** False where there is nothing to read about. */
  active: () => boolean;
}

const VALID: ReadonlySet<string> = new Set<HotspotId>([
  'shoreline',
  'sea',
  'opening',
  'waterWalls',
  'crossingPath',
  'distantLandscape',
  'encampment',
  'city',
  'israelites',
  'pursuers',
  'farShore',
  'strikePoint',
  'sunrise',
]);

/**
 * Semantic picking. Scenery objects are raycast normally; the sea, the water
 * walls, the passage floor and the land are hit-tested analytically by
 * marching along the ray against the same functions the shaders use, which is
 * exact for the animated water and much cheaper than raycasting big meshes.
 */
export class Picker implements IPicker {
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();

  constructor(private readonly opts: PickerOptions) {
    this.raycaster.params.Points = { threshold: 0 };
  }

  pick(ndcX: number, ndcY: number, camera: THREE.PerspectiveCamera): PickResult | null {
    if (!this.opts.active()) return null;
    this.ndc.set(ndcX, ndcY);
    this.raycaster.setFromCamera(this.ndc, camera);
    this.raycaster.far = 8000;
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

    const world = this.march(ray.origin, ray.direction, best ? best.distance : 8000);
    if (world && (!best || world.distance < best.distance)) best = world;
    if (best) return best;

    // Sky: the sun (near sunrise/morning) is clickable.
    const sun = this.opts.getSunDir();
    if (sun.y > -0.03 && ray.direction.angleTo(sun) < THREE.MathUtils.degToRad(6)) {
      return { hotspot: 'sunrise', point: ray.origin.clone().addScaledVector(ray.direction, 3000), distance: 3000 };
    }
    return null;
  }

  private march(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): PickResult | null {
    const st = this.opts.getSeaState();
    let t = 0.3;
    const p = new THREE.Vector3();
    let prevT = t;
    while (t < maxDist) {
      p.copy(origin).addScaledVector(dir, t);
      if (p.y > 450 && dir.y >= 0) return null;
      const kind = this.classify(p, st);
      if (kind) {
        // Refine by bisection between prevT and t.
        let lo = prevT;
        let hi = t;
        for (let i = 0; i < 8; i++) {
          const mid = (lo + hi) / 2;
          p.copy(origin).addScaledVector(dir, mid);
          if (this.classify(p, st)) hi = mid;
          else lo = mid;
        }
        p.copy(origin).addScaledVector(dir, hi);
        const k = this.classify(p, st) ?? kind;
        return { hotspot: k, point: p.clone(), distance: hi };
      }
      prevT = t;
      t += Math.max(0.4, t * 0.012);
    }
    return null;
  }

  /** Returns the hotspot if point p is inside something solid (water or ground), else null. */
  private classify(p: THREE.Vector3, st: Readonly<SeaState>): HotspotId | null {
    const s = toS(p.z);
    const ground = terrainHeight(p.x, p.z);
    const inSeaRange = s > 0 && s < PASSAGE_LENGTH;
    const lateral = Math.abs(p.x - corridorCenterX(s));
    const hw = inSeaRange ? corridorHalfWidth(s, st) : 0;

    if (inSeaRange && hw > 0.5 && lateral < hw) {
      // Inside the opened passage: only the floor is solid.
      if (p.y <= ground) return 'crossingPath';
      return null;
    }
    if (inSeaRange && hw > 0.5 && lateral < hw + 8 && p.y > ground && p.y < wallTopY(s, st) + 1) {
      return 'waterWalls';
    }
    if (isSeaArea(p.x, p.z)) {
      const surface = inSeaRange ? ridgeHeight(s, lateral, st) : 0;
      if (p.y <= Math.max(surface, ground)) {
        if (p.y <= ground && ground > -0.2) return this.landKind(p);
        if (surface > 1.5) return lateral < hw + 40 ? 'waterWalls' : 'opening';
        if (Math.hypot(p.x - LOCATIONS.strikePoint.x, p.z - LOCATIONS.strikePoint.z) < 14) return 'strikePoint';
        return 'sea';
      }
      return null;
    }
    if (p.y <= ground) return this.landKind(p);
    return null;
  }

  private landKind(p: THREE.Vector3): HotspotId {
    const s = toS(p.z);
    if (Math.hypot(p.x - LOCATIONS.strikePoint.x, p.z - LOCATIONS.strikePoint.z) < 14) return 'strikePoint';
    if (Math.hypot(p.x - LOCATIONS.camp.x, p.z - LOCATIONS.camp.z) < CAMP_RADIUS * 1.2) return 'encampment';
    if (Math.hypot(p.x - LOCATIONS.city.x, p.z - LOCATIONS.city.z) < 420) return 'city';
    if (s < 0 && s > -240 && Math.abs(p.x) < 700) return 'shoreline';
    if (s > PASSAGE_LENGTH && s < PASSAGE_LENGTH + 320 && Math.abs(p.x) < 700) return 'farShore';
    return 'distantLandscape';
  }
}

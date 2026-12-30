import * as THREE from 'three';
import type { Obstacle, ObstacleTag } from '../controls/Collision';
import type { IPicker } from '../core/modules';
import type { HotspotId, PickResult } from '../core/types';
import { hollowSdf } from '../world/destruction';
import { LOCATIONS, groundKind } from '../world/layout';

export interface PickerOptions {
  /** Objects tagged with userData.hotspot (markers, figures, the procession), or userData.hotspotOf(instanceId). */
  getObjects: () => THREE.Object3D[];
  /** Building / ruin boxes of the current state. */
  getObstacles: () => readonly Obstacle[];
  groundHeight: (x: number, z: number) => number;
  isAftermath: () => boolean;
}

const VALID: ReadonlySet<string> = new Set<HotspotId>([
  'town',
  'townGate',
  'streets',
  'houses',
  'square',
  'fields',
  'landscape',
  'estate',
  'estateGate',
  'forecourt',
  'hall',
  'storerooms',
  'treasures',
  'garden',
  'procession',
  'litter',
  'townspeople',
  'advisers',
  'admirers',
  'knowledgeable',
  'formerGenerations',
  'fissures',
  'hollow',
  'onlookers',
  'names',
]);

/** Plants, rocks and the like only stand in the way of feet and cameras. */
const ONLY_IN_THE_WAY: ReadonlySet<ObstacleTag> = new Set<ObstacleTag>(['part', 'prop', 'plant', 'rock']);

/**
 * Semantic picking. Small objects (markers, figures, the procession) are
 * raycast; buildings and the dwelling's parts are tested as boxes, and the
 * ground by marching along the ray — exact for the sunken ground and cheap
 * enough for hovering.
 */
export class Picker implements IPicker {
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly p = new THREE.Vector3();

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
      while (o && !o.userData.hotspot && !o.userData.hotspotOf) o = o.parent;
      const of = o?.userData.hotspotOf as ((instance: number | undefined) => HotspotId) | undefined;
      const id = (of ? of(h.instanceId) : o?.userData.hotspot) as string | undefined;
      if (id && VALID.has(id)) {
        best = { hotspot: id as HotspotId, point: h.point.clone(), distance: h.distance };
        break;
      }
    }

    const box = this.boxes(ray, best ? best.distance : 6000);
    if (box && (!best || box.distance < best.distance)) best = box;
    const ground = this.march(ray.origin, ray.direction, best ? best.distance : 6000);
    if (ground && (!best || ground.distance < best.distance)) best = ground;
    return best;
  }

  private boxes(ray: THREE.Ray, maxDist: number): PickResult | null {
    let bestT = maxDist;
    let bestO: Obstacle | null = null;
    const o = ray.origin;
    const d = ray.direction;
    for (const ob of this.opts.getObstacles()) {
      if (ONLY_IN_THE_WAY.has(ob.tag)) continue;
      let t: number | null;
      if (ob.kind === 'rect') {
        // Into the box's local frame (rotation about y).
        const c = Math.cos(ob.rot);
        const s = Math.sin(ob.rot);
        const ox = o.x - ob.x;
        const oz = o.z - ob.z;
        const lox = ox * c - oz * s;
        const loz = ox * s + oz * c;
        const ldx = d.x * c - d.z * s;
        const ldz = d.x * s + d.z * c;
        t = slab3(lox, o.y, loz, ldx, d.y, ldz, -ob.hw, ob.y0, -ob.hd, ob.hw, ob.y1, ob.hd);
      } else {
        t = slab3(o.x - ob.x, o.y, o.z - ob.z, d.x, d.y, d.z, -ob.r, ob.y0, -ob.r, ob.r, ob.y1, ob.r);
      }
      if (t !== null && t < bestT) {
        bestT = t;
        bestO = ob;
      }
    }
    if (!bestO) return null;
    const point = o.clone().addScaledVector(d, bestT);
    return { hotspot: this.obstacleHotspot(bestO, point), point, distance: bestT };
  }

  private obstacleHotspot(ob: Obstacle, p: THREE.Vector3): HotspotId {
    switch (ob.tag) {
      case 'courtyard':
      case 'houses':
        return 'houses';
      case 'well':
        return 'square';
      case 'oldRuin':
        return 'formerGenerations';
      case 'estateWall':
        return 'estate';
      case 'estateGate':
        return 'estateGate';
      case 'colonnade':
      case 'pool':
        return 'forecourt';
      case 'hall':
      case 'household':
        return 'hall';
      case 'storerooms':
        return 'storerooms';
      case 'treasures':
        return 'treasures';
      case 'garden':
        return 'garden';
      case 'ruin':
        return 'fissures';
      default:
        return Math.hypot(p.x - LOCATIONS.westGate.x, p.z - LOCATIONS.westGate.z) < 22 ? 'townGate' : 'town';
    }
  }

  private march(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): PickResult | null {
    const p = this.p;
    let t = 0.3;
    let prevT = t;
    const g = this.opts.groundHeight;
    while (t < maxDist) {
      p.copy(origin).addScaledVector(dir, t);
      if (p.y > 700 && dir.y >= 0) return null;
      if (p.y <= g(p.x, p.z)) {
        let lo = prevT;
        let hi = t;
        for (let i = 0; i < 10; i++) {
          const mid = (lo + hi) / 2;
          p.copy(origin).addScaledVector(dir, mid);
          if (p.y <= g(p.x, p.z)) hi = mid;
          else lo = mid;
        }
        p.copy(origin).addScaledVector(dir, hi);
        return { hotspot: this.groundHotspot(p.x, p.z), point: p.clone(), distance: hi };
      }
      prevT = t;
      t += Math.max(0.35, t * 0.012);
    }
    return null;
  }

  private groundHotspot(x: number, z: number): HotspotId {
    if (this.opts.isAftermath()) {
      const d = hollowSdf(x, z);
      if (d < -1) return 'hollow';
      if (d < 22) return 'fissures';
    }
    return groundKind(x, z);
  }
}

/** Ray vs axis-aligned box; returns the entry distance (>= 0) or null. */
function slab3(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  minX: number,
  minY: number,
  minZ: number,
  maxX: number,
  maxY: number,
  maxZ: number,
): number | null {
  let tmin = 0;
  let tmax = Infinity;
  const axes: Array<[number, number, number, number]> = [
    [ox, dx, minX, maxX],
    [oy, dy, minY, maxY],
    [oz, dz, minZ, maxZ],
  ];
  for (const [o, d, lo, hi] of axes) {
    if (Math.abs(d) < 1e-9) {
      if (o < lo || o > hi) return null;
      continue;
    }
    let t1 = (lo - o) / d;
    let t2 = (hi - o) / d;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }
  return tmin;
}

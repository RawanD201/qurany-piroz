import * as THREE from 'three';
import type { Obstacle, ObstacleTag } from '../controls/obstacles';
import type { IPicker } from '../core/modules';
import type { HotspotId, PickResult } from '../core/types';
import { LOCATIONS, groundKind, townDistance } from '../world/layout';

export interface PickerOptions {
  /** Objects tagged with userData.hotspot (markers, figures, the messengers' light). */
  getObjects: () => THREE.Object3D[];
  /** Building / ruin boxes of the current state. */
  getObstacles: () => readonly Obstacle[];
  groundHeight: (x: number, z: number) => number;
  isAftermath: () => boolean;
}

const VALID: ReadonlySet<string> = new Set<HotspotId>([
  'township',
  'gate',
  'streets',
  'houses',
  'courtyard',
  'square',
  'lotsHouse',
  'road',
  'fields',
  'departureRoute',
  'pass',
  'townspeople',
  'household',
  'wife',
  'messengers',
  'overturned',
  'stones',
  'landscape',
  'identification',
]);

/** What is built onto houses, plants and rocks only stand in the way of feet and cameras. */
const ONLY_IN_THE_WAY: ReadonlySet<ObstacleTag> = new Set<ObstacleTag>(['part', 'cloth', 'plant', 'rock']);

/**
 * Semantic picking. Small objects (markers, figures, the light) are raycast;
 * buildings and ruins are tested as boxes, and the ground by marching along
 * the ray — exact for the deformed ground and cheap enough for hovering.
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
      while (o && !o.userData.hotspot) o = o.parent;
      const id = o?.userData.hotspot as string | undefined;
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
      } else if (ob.kind === 'tilted') {
        // Into its own axes.
        const [hx, hy, hz] = ob.half;
        const a = ob.axes;
        const own = (i: number, x: number, y: number, z: number): number => a[i] * x + a[i + 1] * y + a[i + 2] * z;
        const [px, py, pz] = [o.x - ob.x, o.y - ob.y, o.z - ob.z];
        t = slab3(own(0, px, py, pz), own(3, px, py, pz), own(6, px, py, pz), own(0, d.x, d.y, d.z), own(3, d.x, d.y, d.z), own(6, d.x, d.y, d.z), -hx, -hy, -hz, hx, hy, hz);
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
      case 'lotsHouse':
        return 'lotsHouse';
      case 'courtyard':
        return 'courtyard';
      case 'houses':
        return 'houses';
      case 'well':
      case 'stall':
        return 'square';
      case 'ruin':
        return 'overturned';
      default: {
        const nearGate =
          Math.hypot(p.x - LOCATIONS.eastGate.x, p.z - LOCATIONS.eastGate.z) < 22 || Math.hypot(p.x - LOCATIONS.westGate.x, p.z - LOCATIONS.westGate.z) < 22;
        return nearGate ? 'gate' : 'township';
      }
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
    if (this.opts.isAftermath() && townDistance(x, z) < 50) return 'overturned';
    const k = groundKind(x, z);
    switch (k) {
      case 'route':
        return 'departureRoute';
      case 'pass':
        return 'pass';
      default:
        return k;
    }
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

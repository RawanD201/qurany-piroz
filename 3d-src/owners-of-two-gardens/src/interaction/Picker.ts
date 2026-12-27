import * as THREE from 'three';
import type { Obstacle } from '../controls/Collision';
import type { IPicker } from '../core/modules';
import type { HotspotId, PickResult } from '../core/types';
import { GARDENS, GATE_HALF, gardenAt, groundKind } from '../world/layout';

export interface PickerOptions {
  /** Objects tagged with userData.hotspot (markers, figures, workers). */
  getObjects: () => THREE.Object3D[];
  /** Walls, rows, palms, the arbor and the bridge. */
  getObstacles: () => readonly Obstacle[];
  groundHeight: (x: number, z: number) => number;
  /** 0 flourishing .. 1 ruined. */
  ruin: () => number;
}

const VALID: ReadonlySet<string> = new Set<HotspotId>([
  'gardens',
  'grapevines',
  'arbor',
  'datePalms',
  'tillage',
  'river',
  'channels',
  'entrance',
  'crossing',
  'spring',
  'overlook',
  'surroundings',
  'owner',
  'companion',
  'workers',
  'ruinedTrellises',
  'lostWater',
  'barrenGround',
  'witheredPalms',
  'lesson',
  'identities',
]);

/** In the ruined gardens, scenery opens the panels about what became of it. */
function ruinVariant(id: HotspotId, ruined: boolean): HotspotId {
  if (!ruined) return id;
  switch (id) {
    case 'grapevines':
    case 'arbor':
      return 'ruinedTrellises';
    case 'datePalms':
      return 'witheredPalms';
    case 'river':
    case 'channels':
    case 'spring':
      return 'lostWater';
    case 'tillage':
      return 'barrenGround';
    default:
      return id;
  }
}

/**
 * Semantic picking. Small objects (markers, figures) are raycast; walls,
 * rows, palms and the arbor are tested as simple volumes, and the ground by
 * marching along the ray.
 */
export class Picker implements IPicker {
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly p = new THREE.Vector3();

  constructor(private readonly opts: PickerOptions) {}

  pick(ndcX: number, ndcY: number, camera: THREE.PerspectiveCamera): PickResult | null {
    this.ndc.set(ndcX, ndcY);
    this.raycaster.setFromCamera(this.ndc, camera);
    this.raycaster.far = 4000;
    const ray = this.raycaster.ray;
    const ruined = this.opts.ruin() > 0.5;

    let best: PickResult | null = null;
    const objects = this.opts.getObjects().filter((o) => o.visible && isShown(o));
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
    const box = this.volumes(ray, best ? best.distance : 4000, ruined);
    if (box && (!best || box.distance < best.distance)) best = box;
    const ground = this.march(ray.origin, ray.direction, best ? best.distance : 4000, ruined);
    if (ground && (!best || ground.distance < best.distance)) best = ground;
    return best;
  }

  private volumes(ray: THREE.Ray, maxDist: number, ruined: boolean): PickResult | null {
    let bestT = maxDist;
    let bestO: Obstacle | null = null;
    const o = ray.origin;
    const d = ray.direction;
    for (const ob of this.opts.getObstacles()) {
      // Quick reject by distance to the ray's start.
      if (Math.abs(ob.x - o.x) > maxDist + 20 && Math.abs(ob.z - o.z) > maxDist + 20) continue;
      let t: number | null;
      if (ob.kind === 'rect') {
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
    return { hotspot: ruinVariant(this.obstacleHotspot(bestO, point), ruined), point, distance: bestT };
  }

  private obstacleHotspot(ob: Obstacle, p: THREE.Vector3): HotspotId {
    switch (ob.tag) {
      case 'row':
        return 'grapevines';
      case 'arbor':
        return 'arbor';
      case 'palm':
      case 'palmCrown':
        return 'datePalms';
      case 'bridge':
        return 'crossing';
      case 'pillar':
        return 'entrance';
      default: {
        const nearGate = GARDENS.some((g) => Math.abs(p.x - g.gateX) < 3 && Math.abs(p.z) < GATE_HALF + 8);
        return nearGate ? 'entrance' : 'gardens';
      }
    }
  }

  private march(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number, ruined: boolean): PickResult | null {
    const p = this.p;
    let t = 0.3;
    let prevT = t;
    const g = this.opts.groundHeight;
    while (t < maxDist) {
      p.copy(origin).addScaledVector(dir, t);
      if (p.y > 600 && dir.y >= 0) return null;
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
        return { hotspot: this.groundHotspot(p.x, p.z, ruined), point: p.clone(), distance: hi };
      }
      prevT = t;
      t += Math.max(0.3, t * 0.012);
    }
    return null;
  }

  private groundHotspot(x: number, z: number, ruined: boolean): HotspotId {
    const k = groundKind(x, z);
    if (ruined && gardenAt(x, z) && k !== 'entrance' && k !== 'arbor' && k !== 'datePalms' && k !== 'grapevines' && k !== 'channels') return 'barrenGround';
    return ruinVariant(k, ruined);
  }
}

/** False if the object or any ancestor is hidden. */
function isShown(o: THREE.Object3D): boolean {
  let p: THREE.Object3D | null = o;
  while (p) {
    if (!p.visible) return false;
    p = p.parent;
  }
  return true;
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

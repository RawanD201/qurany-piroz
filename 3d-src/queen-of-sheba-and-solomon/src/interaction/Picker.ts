import * as THREE from 'three';
import type { NamedObstacle } from '../controls/Collision';
import type { IPicker } from '../core/modules';
import type { HotspotId, PickResult } from '../core/types';
import { COURT, SHEBA, locationAt, originX, towerHouses } from '../world/layout';

export interface PickerOptions {
  /** Objects (or groups) tagged with userData.hotspot: people, the throne, the hoopoe, markers… */
  getObjects: () => THREE.Object3D[];
  /** Walls, pillars and buildings as boxes. */
  getObstacles: () => readonly NamedObstacle[];
  groundHeight: (x: number, z: number) => number;
}

const inRect = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x >= x0 && x <= x1 && z >= z0 && z <= z1;

/** Which information panel belongs to a point on the ground (world coordinates). */
export function regionAt(x: number, z: number): HotspotId {
  const loc = locationAt(x);
  const lx = x - originX(loc);
  if (loc === 'sheba') {
    const S = SHEBA;
    const h = S.hall;
    if (inRect(lx, z, h.x0, h.x1, h.z0, h.z1)) {
      if (Math.abs(lx) > 5.4 && Math.abs(lx) < 7.6 && z > S.bench.z0 - 1 && z < S.bench.z1 + 1) return 'advisers';
      if (inRect(lx, z, S.dais.x0, S.dais.x1, S.dais.z0, S.dais.z1)) return 'throne';
      return 'shebaHall';
    }
    if (inRect(lx, z, S.terrace.x0, S.terrace.x1, S.terrace.z0, S.terrace.z1 + 4)) return 'sunTerrace';
    if (inRect(lx, z, S.podium.x0, S.podium.x1, S.podium.z0, S.stair.z1)) return 'shebaPalace';
    const g = S.gardens;
    if (inRect(lx, z, g.x0, g.x1, S.stair.z1, g.z1 + 10)) return 'shebaGardens';
    for (const t of towerHouses()) if (Math.hypot(t.x - lx, t.z - z) < Math.max(t.w, t.d) * 0.5 + 14) return 'towerHouses';
    return 'sheba';
  }
  const C = COURT;
  const gh = C.glassHall;
  if (inRect(lx, z, gh.x0, gh.x1, gh.z0, gh.z1) || inRect(lx, z, C.passage.x0, C.passage.x1, C.passage.z0, C.passage.z1)) return 'glassHall';
  const h = C.hall;
  if (inRect(lx, z, h.x0, h.x1, h.z0, C.portico.z1)) return 'courtHall';
  return 'court';
}

/**
 * Semantic picking. Small objects are raycast; walls and buildings are tested
 * as boxes, and the ground by marching along the ray.
 */
export class Picker implements IPicker {
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private readonly p = new THREE.Vector3();

  constructor(private readonly opts: PickerOptions) {}

  pick(ndcX: number, ndcY: number, camera: THREE.PerspectiveCamera): PickResult | null {
    this.ndc.set(ndcX, ndcY);
    this.raycaster.setFromCamera(this.ndc, camera);
    this.raycaster.far = 3000;
    const ray = this.raycaster.ray;

    let best: PickResult | null = null;
    const objects = this.opts.getObjects().filter((o) => o.visible);
    const hits = this.raycaster.intersectObjects(objects, true);
    for (const h of hits) {
      if (!isVisible(h.object)) continue;
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.hotspot) o = o.parent;
      if (!o) continue;
      const resolve = o.userData.resolveHotspot as ((p: THREE.Vector3) => HotspotId) | undefined;
      const id = resolve ? resolve(h.point) : (o.userData.hotspot as HotspotId);
      best = { hotspot: id, point: h.point.clone(), distance: h.distance };
      break;
    }
    const box = this.boxes(ray, best ? best.distance : 3000);
    if (box && (!best || box.distance < best.distance)) best = box;
    const ground = this.march(ray.origin, ray.direction, best ? best.distance : 3000);
    if (ground && (!best || ground.distance < best.distance)) best = ground;
    return best;
  }

  private boxes(ray: THREE.Ray, maxDist: number): PickResult | null {
    let bestT = maxDist;
    let bestO: NamedObstacle | null = null;
    const o = ray.origin;
    const d = ray.direction;
    for (const ob of this.opts.getObstacles()) {
      if (ob.when && !ob.when()) continue;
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
    let id: HotspotId;
    if (bestO.tag === 'tree') id = point.x < 0 ? 'shebaGardens' : 'court';
    else if (bestO.tag === 'wall') id = 'court';
    else id = bestO.tag;
    return { hotspot: id, point, distance: bestT };
  }

  private march(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): PickResult | null {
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
        return { hotspot: regionAt(p.x, p.z), point: p.clone(), distance: hi };
      }
      prevT = t;
      t += Math.max(0.3, t * 0.012);
    }
    return null;
  }
}

function isVisible(o: THREE.Object3D): boolean {
  let n: THREE.Object3D | null = o;
  while (n) {
    if (!n.visible) return false;
    n = n.parent;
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

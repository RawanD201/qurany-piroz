import * as THREE from 'three';
import type { IPicker } from '../core/modules';
import type { HotspotId, PickResult } from '../core/types';
import { CAVE_BOUNDS, CAVE_ORIGIN, caveSDF } from '../world/cave/caveShape';
import { sunVisibility } from '../world/cave/caveLighting';
import { distanceToSleepers } from '../controls/Collision';
import { groundKind } from '../world/layout';

export interface PickerOptions {
  /** Objects tagged with userData.hotspot (markers, the drape, the dog, figures). */
  getObjects: () => THREE.Object3D[];
  /** Terrain height as drawn. */
  terrain: (x: number, z: number) => number;
  /** Direction towards the key light (for "is this patch in sunlight?"). */
  sunDir: () => THREE.Vector3;
}

const VALID: ReadonlySet<string> = new Set<HotspotId>([
  'cave',
  'entrance',
  'sleepers',
  'cleft',
  'dog',
  'sunlight',
  'timeline',
  'duration',
  'number',
  'companions',
  'inscription',
  'city',
  'coin',
  'path',
  'valley',
  'generations',
  'seasons',
  'people',
  'building',
  'location',
]);

/**
 * Semantic picking. Small objects are raycast; the ground and the rock of the
 * cave are found by marching along the ray through "solid" space (below the
 * terrain and outside the cave's open space), so clicks work identically
 * inside and outside the cave.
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
    const solid = this.march(ray.origin, ray.direction, best ? best.distance : 6000);
    if (solid && (!best || solid.distance < best.distance - 0.05)) best = solid;
    return best;
  }

  private isSolid(x: number, y: number, z: number): boolean {
    if (y >= this.opts.terrain(x, z)) return false;
    const lx = x - CAVE_ORIGIN.x;
    const ly = y - CAVE_ORIGIN.y;
    const lz = z - CAVE_ORIGIN.z;
    const b = CAVE_BOUNDS;
    if (lx > b.minX && lx < b.maxX && ly > b.minY && ly < b.maxY && lz > b.minZ && lz < b.maxZ) return caveSDF(lx, ly, lz) > 0;
    return true;
  }

  private march(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): PickResult | null {
    const p = this.p;
    let t = 0.2;
    let prevT = 0;
    const b = CAVE_BOUNDS;
    while (t < maxDist) {
      p.copy(origin).addScaledVector(dir, t);
      if (p.y > 900 && dir.y >= 0) return null;
      if (this.isSolid(p.x, p.y, p.z)) {
        let lo = prevT;
        let hi = t;
        for (let i = 0; i < 10; i++) {
          const mid = (lo + hi) / 2;
          p.copy(origin).addScaledVector(dir, mid);
          if (this.isSolid(p.x, p.y, p.z)) hi = mid;
          else lo = mid;
        }
        p.copy(origin).addScaledVector(dir, hi);
        return { hotspot: this.classify(p), point: p.clone(), distance: hi };
      }
      prevT = t;
      const lx = p.x - CAVE_ORIGIN.x;
      const lz = p.z - CAVE_ORIGIN.z;
      const nearCave = lx > b.minX - 2 && lx < b.maxX + 2 && lz > b.minZ - 2 && lz < b.maxZ + 2 && p.y < CAVE_ORIGIN.y + b.maxY + 2;
      t += nearCave ? 0.12 : Math.max(0.35, t * 0.012);
    }
    return null;
  }

  private classify(p: THREE.Vector3): HotspotId {
    const lx = p.x - CAVE_ORIGIN.x;
    const ly = p.y - CAVE_ORIGIN.y;
    const lz = p.z - CAVE_ORIGIN.z;
    const b = CAVE_BOUNDS;
    const underHill = p.y < this.opts.terrain(p.x, p.z) - 0.2;
    if (underHill && lx > b.minX && lx < b.maxX && lz > -1.6 && lz < b.maxZ && ly < b.maxY) {
      const L = this.opts.sunDir();
      if (lz < 9.5 && L.y > 0 && sunVisibility(lx, ly, lz, L.x, L.y, L.z) > 0.4) return 'sunlight';
      if (distanceToSleepers(lx, lz) < 1.2) return 'sleepers';
      if (lx > 3.4 && lz > 11) return 'cleft';
      if (lz < 4) return 'entrance';
      return 'cave';
    }
    const k = groundKind(p.x, p.z);
    switch (k) {
      case 'terrace':
        return 'entrance';
      case 'path':
        return 'path';
      case 'city':
        return 'city';
      case 'valley':
        return 'valley';
      default:
        return Math.abs(p.x) < 70 && p.z > -8 && p.z < 120 ? 'cave' : 'valley';
    }
  }
}

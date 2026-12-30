import { BufferAttribute, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SurfaceKind } from '../../build/surfaces';
import { outline } from '../../controls/solid/outline';
import type { Obstacle } from '../../core/types';

/** Seen from anywhere, or only from close by. */
export type Tier = 'main' | 'fine';

export interface Batch {
  kind: SurfaceKind;
  tier: Tier;
  geometry: BufferGeometry;
}

/** Collects shapes by surface and square, and merges them into a few meshes. */
export class PieceCollector {
  private readonly groups = new Map<string, { kind: SurfaceKind; tier: Tier; list: BufferGeometry[] }>();
  private key = '0,0';
  private base = 0;
  /** What stands in the way: everything that is added, but for the dark of openings. */
  readonly solids: Obstacle[] = [];

  /** `tile`: side of the squares that are merged and hidden together. */
  constructor(private readonly tile = 78) {}

  /** Everything added until the next call belongs to the square of this point; `base` is the ground there. */
  at(x: number, z: number, base: number): void {
    this.key = `${Math.round(x / this.tile)},${Math.round(z / this.tile)}`;
    this.base = base;
  }

  /** `glow`: how strongly lamplight shows in a dark opening at night. */
  add(kind: SurfaceKind, geo: BufferGeometry, tier: Tier = 'main', glow = 0): void {
    if (kind !== 'dark' && geo.userData.solid !== false) {
      const o = outline(geo, geo.userData.yaw as number | undefined);
      if (o) this.solids.push(o);
    }
    const n = geo.getAttribute('position').count;
    geo.setAttribute('aBase', new BufferAttribute(new Float32Array(n).fill(this.base), 1));
    if (kind === 'dark') geo.setAttribute('aGlow', new BufferAttribute(new Float32Array(n).fill(glow), 1));
    const id = `${this.key}|${kind}|${tier}`;
    let g = this.groups.get(id);
    if (!g) this.groups.set(id, (g = { kind, tier, list: [] }));
    g.list.push(geo);
  }

  build(): Batch[] {
    const out: Batch[] = [];
    for (const { kind, tier, list } of this.groups.values()) {
      const geometry = mergeGeometries(list);
      for (const g of list) g.dispose();
      if (!geometry) throw new Error(`could not merge ${kind}`);
      geometry.computeBoundingSphere();
      out.push({ kind, tier, geometry });
    }
    this.groups.clear();
    return out;
  }
}

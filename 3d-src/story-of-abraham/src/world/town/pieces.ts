import { BufferAttribute, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SurfaceKind } from '../../build/surfaces';
import { fit } from '../../controls/solid/fit';
import type { Obstacle } from '../../controls/solid/solids';

/** Seen from anywhere, or only from close by. */
export type Tier = 'main' | 'fine';

export interface Batch {
  kind: SurfaceKind;
  tier: Tier;
  geometry: BufferGeometry;
}

/** Side of the squares that are merged and hidden together. */
const TILE = 78;

/** Steps (`userData.step`) count as so much lower (m): whoever goes up touches the next one but one already. */
const EASY = 0.16;

/** Collects shapes by surface and square, and merges them into a few meshes. */
export class PieceCollector {
  private readonly groups = new Map<string, { kind: SurfaceKind; tier: Tier; list: BufferGeometry[] }>();
  private key = '0,0';
  /** The room that everything added takes up. */
  readonly solids: Obstacle[] = [];

  /** Everything added until the next call belongs to the square of this point. */
  at(x: number, z: number): void {
    this.key = `${Math.round(x / TILE)},${Math.round(z / TILE)}`;
  }

  /** `glow`: how strongly lamplight shows in a dark opening at night. */
  add(kind: SurfaceKind, geo: BufferGeometry, tier: Tier = 'main', glow = 0): void {
    // A dark opening is only painted on.
    if (kind !== 'dark') this.solids.push(...fit(geo).map((o) => (geo.userData.step ? { ...o, top: o.top - EASY } : o)));
    if (kind === 'dark') geo.setAttribute('aGlow', new BufferAttribute(new Float32Array(geo.getAttribute('position').count).fill(glow), 1));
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

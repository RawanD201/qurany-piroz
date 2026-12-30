/** A land outside Egypt: its ground, boulders and plants, and where one can walk on it. */
import { Group } from 'three';
import { present, visitor } from '../controls/solid/bodies';
import { Solids } from '../controls/solid/solids';
import { VISITOR, slide } from '../controls/solid/walk';
import { createRng } from '../core/noise';
import { worldNoise } from '../core/simplex';
import type { ICollision } from '../core/modules';
import type { QualityProfile, SurfaceKind } from '../core/types';
import { Flora, type Plant, type PlantKind } from '../plants/Flora';
import { LandGround } from '../world/land/LandGround';
import { LANDS, type LandId } from '../world/land/lands';
import type { XZ } from '../world/layout';
import { type SharedUniforms, kitUniforms } from '../world/sharedUniforms';
import type { Stage } from './Scene';
import type { Things } from '../controls/solid/things';
import type { Vector3 } from 'three';

function planting(id: LandId, k: number, ground: (x: number, z: number) => number): Record<PlantKind, Plant[]> {
  const def = LANDS[id];
  const rng = createRng(id.length * 811 + 5);
  const out: Record<PlantKind, Plant[]> = { palm: [], tree: [], shrub: [], tuft: [], reed: [], rock: [] };
  const put = (kind: PlantKind, x: number, z: number, scale: number): void => {
    const rot = rng() * Math.PI * 2;
    if (!def.bare?.some((b) => Math.hypot(x - b.x, z - b.z) < b.r)) out[kind].push({ x, z, scale, rot });
  };
  const steep = (x: number, z: number): number => Math.hypot(ground(x + 2.5, z) - ground(x - 2.5, z), ground(x, z + 2.5) - ground(x, z - 2.5)) / 5;
  const onPath = (x: number, z: number, w: number): boolean =>
    def.paths.some((p) =>
      p.some((b, i) => {
        if (!i) return false;
        const a = p[i - 1];
        const [dx, dz] = [b.x - a.x, b.z - a.z];
        const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)));
        return Math.hypot(x - a.x - dx * t, z - a.z - dz * t) < w;
      }),
    );
  const onPad = (x: number, z: number, share: number): boolean => def.pads.some((p) => Math.hypot(x - p.x, z - p.z) < p.r * share);
  const kept = (x: number, z: number): boolean => (def.clear ?? []).some((p) => Math.hypot(x - p.x, z - p.z) < p.r);
  const oasis = (x: number, z: number): number => (def.oases ?? []).reduce((m, o) => Math.max(m, 1 - Math.hypot(x - o.x, z - o.z) / o.r), 0);
  const some = Math.max(0.35, k);
  // Boulders beneath the slopes, stones and dry bushes on the plain.
  for (let i = 0; i < 5200 * some; i++) {
    const far = rng() < 0.45;
    const r = far ? 120 + rng() * 780 : Math.sqrt(rng()) * 190;
    const a = rng() * Math.PI * 2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const s = steep(x, z);
    if (s > 1.1 || onPath(x, z, 3.2)) continue;
    const thick = worldNoise.noise(x * 0.012 + 3, z * 0.012);
    const pick = rng();
    const green = Math.max(def.growth, oasis(x, z));
    if (pick < 0.42) {
      const near = s > 0.16;
      if (onPad(x, z, 0.92) || rng() > 0.35 + s * 2.4) continue;
      if (kept(x, z)) continue;
      put('rock', x, z, near ? 0.5 + rng() ** 3 * 4.6 : 0.14 + rng() ** 3 * 1.1);
    } else if (pick < 0.66) {
      if (s < 0.5 && !onPad(x, z, 0.8) && !kept(x, z) && rng() < green * 1.6 + thick * 0.4) put('shrub', x, z, 0.5 + rng() * 0.75);
    } else if (s < 0.6 && !onPad(x, z, 0.55) && rng() < green * 1.8 + thick * 0.5 + 0.08) put('tuft', x, z, 0.6 + rng() * 0.8);
  }
  // Where water is near, dry grass stands closer.
  for (const o of def.oases ?? []) {
    for (let i = 0; i < o.r * o.r * 0.32 * some; i++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * o.r;
      const [x, z] = [o.x + Math.cos(a) * r, o.z + Math.sin(a) * r];
      if (worldNoise.noise(x * 0.07, z * 0.07 + 4) < -0.12 || onPad(x, z, 0.75) || onPath(x, z, 2.6) || steep(x, z) > 0.55) continue;
      put('tuft', x, z, 0.45 + rng() * 0.75);
    }
  }
  if (id === 'madyan') {
    for (let i = 0; i < 26; i++) {
      const a = rng() * Math.PI * 2;
      const r = 32 + rng() ** 1.4 * 78;
      const [x, z] = [Math.cos(a) * r + 6, Math.sin(a) * r + 4];
      if (!onPath(x, z, 4) && !kept(x, z)) put(rng() < 0.62 ? 'palm' : 'tree', x, z, 0.75 + rng() * 0.45);
    }
    // The tree whose shade is turned to (28:24).
    put('tree', 37, 29, 1.35);
    for (let i = 0; i < 9; i++) put('palm', 128 + 26 * Math.cos(i * 1.1) + rng() * 8, -78 - 24 * Math.abs(Math.sin(i * 1.1)) - 6, 0.8 + rng() * 0.4);
    for (let i = 0; i < 30; i++) {
      const [x, z] = [-420 + rng() * 840, -120 + rng() * 520];
      if (steep(x, z) < 0.25 && !onPath(x, z, 6) && Math.hypot(x, z) > 110) put('tree', x, z, 0.55 + rng() * 0.45);
    }
  } else if (id === 'mount') {
    // The tree from which he was called (28:30).
    put('tree', 268, 236, 1.4);
    for (let i = 0; i < 26; i++) {
      const a = rng() * Math.PI * 2;
      const r = 9 + rng() * 34;
      put(rng() < 0.4 ? 'shrub' : 'tuft', 268 + Math.cos(a) * r, 236 + Math.sin(a) * r, 0.5 + rng() * 0.7);
    }
    for (let i = 0; i < 16; i++) {
      const [x, z] = [-420 + rng() * 800, -380 + rng() * 700];
      if (steep(x, z) < 0.22 && !onPath(x, z, 6) && !onPad(x, z, 1)) put('tree', x, z, 0.5 + rng() * 0.35);
    }
  } else {
    for (let i = 0; i < 14; i++) {
      const [x, z] = [-420 + rng() * 840, -60 + rng() * 480];
      if (steep(x, z) < 0.22 && !onPath(x, z, 6) && !onPad(x, z, 1.05)) put('tree', x, z, 0.5 + rng() * 0.35);
    }
  }
  return out;
}

export class LandStage implements Stage, ICollision {
  readonly object = new Group();
  /** Trees, bushes and stones of the land. */
  readonly solids: Solids;
  /** What the scene has set down on it. */
  things: Things | null = null;
  private readonly land: LandGround;
  private flora: Flora;

  constructor(readonly id: LandId, private readonly shared: SharedUniforms, quality: QualityProfile) {
    this.object.name = `Stage ${id}`;
    this.land = new LandGround(shared, quality, LANDS[id], id);
    this.flora = this.grow(quality);
    this.solids = new Solids(this.land.ground, this.flora.solids);
    this.object.add(this.land.mesh);
  }

  private grow(q: QualityProfile): Flora {
    const f = new Flora({
      uniforms: kitUniforms(this.shared),
      level: q.level,
      shadows: q.shadows,
      plants: planting(this.id as LandId, q.vegetationScale, this.land.ground),
      ground: this.land.ground,
      chunk: 220,
      far: 90,
    });
    this.object.add(f.object);
    return f;
  }

  ground(x: number, z: number): number {
    return this.land.ground(x, z);
  }

  floor(x: number, z: number): number {
    return this.land.ground(x, z);
  }

  setFall(k: number): void {
    this.land.setFall(k);
  }

  update(eye: Vector3): void {
    this.flora.update(eye);
  }

  // ---------------------------------------------------------------- walking

  groundHeight(x: number, z: number): number {
    return this.land.ground(x, z);
  }

  private slope(x: number, z: number): number {
    const g = this.land.ground;
    return Math.hypot(g(x + 1.5, z) - g(x - 1.5, z), g(x, z + 1.5) - g(x, z - 1.5)) / 3;
  }

  isWalkable(x: number, z: number): boolean {
    if (Math.hypot(x, z) > 1500 || this.slope(x, z) > 0.95) return false;
    return !this.solids.hit(x, z, VISITOR) && !this.things?.hit(x, z, VISITOR);
  }

  move(x: number, z: number, dx: number, dz: number, out: XZ): XZ {
    return slide(x, z, dx, dz, (px, pz) => this.isWalkable(px, pz), out);
  }

  nearestWalkable(x: number, z: number, out: XZ): XZ {
    for (let r = 0; r < 400; r += r < 6 ? 0.5 : r < 40 ? 2 : 8) {
      const n = r ? Math.max(12, Math.round(r * 0.6)) : 1;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        // Not into the middle of a group either.
        if (!this.isWalkable(x + Math.cos(a) * r, z + Math.sin(a) * r) || present.depth(x + Math.cos(a) * r, z + Math.sin(a) * r, VISITOR, visitor) > 0) continue;
        out.x = x + Math.cos(a) * r;
        out.z = z + Math.sin(a) * r;
        return out;
      }
    }
    out.x = 0;
    out.z = 60;
    return out;
  }

  surfaceAt(x: number, z: number): SurfaceKind {
    return this.slope(x, z) > 0.55 ? 'rock' : 'sand';
  }

  dispose(): void {
    this.flora.dispose();
    this.land.dispose();
    this.object.removeFromParent();
  }
}

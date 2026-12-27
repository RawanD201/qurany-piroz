/** A land: its ground, boulders and plants, the houses that stand on it, and where one can walk. */
import { Group, type Vector3 } from 'three';
import type { ICollision } from '../core/modules';
import { createRng } from '../core/noise';
import { worldNoise } from '../core/simplex';
import type { QualityProfile, StageId, SurfaceKind } from '../core/types';
import { Flora, type Plant, type PlantKind } from '../plants/Flora';
import { LandGround } from '../world/land/LandGround';
import { HILLS, LANDS } from '../world/land/lands';
import type { XZ } from '../world/layout';
import { type SharedUniforms, kitUniforms } from '../world/sharedUniforms';
import { Idols } from '../world/town/Idols';
import { Town } from '../world/town/Town';
import { buildCourt, buildKingsHall } from '../world/town/civic';
import { COURT, KING, TOWN_R, courtFloor, houses, townFloor, townHouses, within } from '../world/town/plan';
import type { Obstacle, Stage } from './Scene';

type Height = (x: number, z: number) => number;

function planting(id: StageId, k: number, ground: Height, free: (x: number, z: number) => boolean): Record<PlantKind, Plant[]> {
  const def = LANDS[id];
  const rng = createRng(id.length * 811 + 5);
  const out: Record<PlantKind, Plant[]> = { palm: [], tree: [], shrub: [], tuft: [], reed: [], rock: [] };
  const put = (kind: PlantKind, x: number, z: number, scale: number): void => {
    const rot = rng() * Math.PI * 2;
    if (!def.bare?.some((b) => Math.hypot(x - b.x, z - b.z) < b.r) && free(x, z)) out[kind].push({ x, z, scale, rot });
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
  const barren = id === 'valley';
  // Boulders beneath the slopes, stones and dry bushes on the level.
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
      if (onPad(x, z, 0.92) || rng() > (id === 'town' ? 0.12 : 0.35) + s * 2.4) continue;
      if (kept(x, z)) continue;
      put('rock', x, z, near ? 0.5 + rng() ** 3 * (barren ? 4.6 : 2.6) : 0.14 + rng() ** 3 * 1.1);
    } else if (barren) {
      // Only here and there a dry bush: no crops grow in this valley.
      if (pick > 0.965 && s < 0.5 && !kept(x, z) && !onPad(x, z, 1)) put('shrub', x, z, 0.35 + rng() * 0.4);
    } else if (pick < 0.66) {
      if (s < 0.5 && !onPad(x, z, 0.8) && !kept(x, z) && rng() < green * 1.6 + thick * 0.4) put('shrub', x, z, 0.5 + rng() * 0.75);
    } else if (s < 0.6 && !onPad(x, z, id === 'town' ? 1 : 0.55) && rng() < green * 1.8 + thick * 0.5 + 0.08) put('tuft', x, z, 0.6 + rng() * 0.8);
  }
  // Where more grows, grass stands closer.
  for (const o of def.oases ?? []) {
    if (Math.hypot(o.x, o.z) > 500) continue;
    for (let i = 0; i < o.r * o.r * 0.3 * some; i++) {
      const a = rng() * Math.PI * 2;
      const r = Math.sqrt(rng()) * o.r;
      const [x, z] = [o.x + Math.cos(a) * r, o.z + Math.sin(a) * r];
      if (worldNoise.noise(x * 0.07, z * 0.07 + 4) < -0.12 || onPad(x, z, 0.75) || onPath(x, z, 2.6) || steep(x, z) > 0.55) continue;
      put('tuft', x, z, 0.45 + rng() * 0.75);
    }
  }
  if (id === 'town') {
    // Orchards in rows, where water is led to them.
    for (const o of def.oases ?? []) {
      const turn = rng() * 1.5;
      for (let i = -9; i <= 9; i++) {
        for (let j = -9; j <= 9; j++) {
          const [u, v] = [i * 8.6 + (rng() - 0.5) * 1.8, j * 8.6 + (rng() - 0.5) * 1.8];
          const [x, z] = [o.x + u * Math.cos(turn) - v * Math.sin(turn), o.z + u * Math.sin(turn) + v * Math.cos(turn)];
          if (Math.hypot(u, v) > o.r * 0.86 || rng() < 0.22 || onPath(x, z, 5) || kept(x, z)) continue;
          put('tree', x, z, 0.5 + rng() * 0.3);
        }
      }
    }
    for (let i = 0; i < 26; i++) {
      // A few trees in the open spots between the houses.
      const [x, z] = [(rng() - 0.5) * 2 * TOWN_R * 0.8, (rng() - 0.5) * 2 * TOWN_R * 0.8];
      if (free(x, z) && free(x + 2, z) && free(x - 2, z) && free(x, z + 2) && free(x, z - 2) && !onPath(x, z, 4)) put('tree', x, z, 0.55 + rng() * 0.3);
    }
  } else if (id === 'hills') {
    // The shade by the tent.
    put('tree', HILLS.tree.x, HILLS.tree.z, 1.5);
    put('tree', HILLS.tree.x - 9, HILLS.tree.z + 16, 1.15);
    put('tree', HILLS.tent.x + 18, HILLS.tent.z - 14, 1.05);
    for (let i = 0; i < 1500 * some; i++) {
      const far = rng() < 0.7;
      const r = far ? 100 + rng() ** 0.8 * 700 : 30 + rng() * 120;
      const a = rng() * Math.PI * 2;
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      const grove = worldNoise.noise(x * 0.006 + 9, z * 0.006);
      if (steep(x, z) > 0.62 || onPath(x, z, 5) || kept(x, z) || onPad(x, z, 1) || rng() > 0.45 + grove * 0.9) continue;
      put('tree', x, z, 0.5 + rng() * 0.55);
    }
  }
  return out;
}

export class LandStage implements Stage, ICollision {
  readonly object = new Group();
  /** Things of the scene that nobody walks through. */
  obstacles: readonly Obstacle[] = [];
  readonly town: Town | null = null;
  /** The images in their court; only in the town. */
  readonly idols: Idols | null = null;
  private readonly land: LandGround;
  private flora: Flora;

  constructor(readonly id: StageId, private readonly shared: SharedUniforms, quality: QualityProfile) {
    this.object.name = `Stage ${id}`;
    this.land = new LandGround(shared, quality, LANDS[id], id);
    const { ground } = this.land;
    if (id === 'town') {
      this.town = new Town({
        shared,
        quality,
        ground,
        at: { x: 0, z: 0 },
        houses: townHouses(ground),
        more: (out) => {
          buildCourt(out, ground, quality.level);
          buildKingsHall(out, ground, quality.level);
        },
      });
      this.idols = new Idols(shared, quality, courtFloor(ground));
      this.object.add(this.idols.object);
    } else if (id === 'hills') {
      this.town = new Town({ shared, quality, ground, at: HILLS.town, houses: houses(ground, HILLS.town, 68, [], 88), distant: true });
    }
    if (this.town) this.object.add(this.town.object);
    this.flora = this.grow(quality);
    this.object.add(this.land.mesh);
  }

  private grow(q: QualityProfile): Flora {
    const f = new Flora({
      uniforms: kitUniforms(this.shared),
      level: q.level,
      shadows: q.shadows,
      plants: planting(this.id, q.vegetationScale, this.land.ground, (x, z) => !this.built(x, z)),
      ground: this.land.ground,
      chunk: 220,
      far: this.id === 'hills' ? 60 : 90,
    });
    this.object.add(f.object);
    return f;
  }

  private built(x: number, z: number): boolean {
    if (!this.town) return false;
    return (this.id === 'town' && (within(COURT, x, z, 1) || within(KING, x, z, 1))) || this.town.blocked(x, z);
  }

  ground(x: number, z: number): number {
    return this.land.ground(x, z);
  }

  floor(x: number, z: number): number {
    return this.id === 'town' ? townFloor(this.land.ground, x, z) : this.land.ground(x, z);
  }

  /** As it is before any scene has changed it. */
  reset(): void {
    this.idols?.reset();
  }

  update(eye: Vector3, night: number): void {
    this.flora.update(eye);
    this.town?.update(eye, night);
  }

  // ---------------------------------------------------------------- walking

  groundHeight(x: number, z: number): number {
    return this.floor(x, z);
  }

  private slope(x: number, z: number): number {
    const g = this.land.ground;
    return Math.hypot(g(x + 1.5, z) - g(x - 1.5, z), g(x, z + 1.5) - g(x, z - 1.5)) / 3;
  }

  isWalkable(x: number, z: number): boolean {
    if (Math.hypot(x, z) > 1500 || this.slope(x, z) > 0.95) return false;
    if (this.obstacles.some((o) => Math.hypot(x - o.x, z - o.z) < o.r)) return false;
    return !this.town?.blocked(x, z) && !this.walledIn(x, z);
  }

  /** The walls and edges of the court and of the king's hall. */
  private walledIn(x: number, z: number): boolean {
    if (this.id !== 'town') return false;
    const f = this.floor(x, z);
    for (const [dx, dz] of [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]]) if (Math.abs(this.floor(x + dx, z + dz) - f) > 0.62) return true;
    const court = Math.max(COURT.x0 - x, x - COURT.x1, COURT.z0 - z, z - COURT.z1);
    return court > -1.2 && court < 0.4 && !(z > COURT.z1 - 2 && Math.abs(x) < 2.6);
  }

  move(x: number, z: number, dx: number, dz: number, out: XZ): XZ {
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.75));
    const [sx, sz] = [dx / steps, dz / steps];
    let [cx, cz] = [x, z];
    for (let i = 0; i < steps; i++) {
      if (this.isWalkable(cx + sx, cz + sz)) [cx, cz] = [cx + sx, cz + sz];
      else if (Math.abs(sx) > 1e-6 && this.isWalkable(cx + sx, cz)) cx += sx;
      else if (Math.abs(sz) > 1e-6 && this.isWalkable(cx, cz + sz)) cz += sz;
      else break;
    }
    out.x = cx;
    out.z = cz;
    return out;
  }

  nearestWalkable(x: number, z: number, out: XZ): XZ {
    for (let r = 0; r < 400; r += r < 40 ? 2 : 8) {
      const n = r ? Math.max(12, Math.round(r * 0.6)) : 1;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        if (!this.isWalkable(x + Math.cos(a) * r, z + Math.sin(a) * r)) continue;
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
    return this.slope(x, z) > 0.55 || Math.abs(this.floor(x, z) - this.ground(x, z)) > 0.1 ? 'rock' : 'sand';
  }

  dispose(): void {
    this.flora.dispose();
    this.town?.dispose();
    this.idols?.dispose();
    this.land.dispose();
    this.object.removeFromParent();
  }
}

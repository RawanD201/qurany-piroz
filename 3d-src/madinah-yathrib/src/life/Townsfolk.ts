/**
 * The people and animals of the oasis on an ordinary day: walkers in the lanes and on the
 * roads, buyers and sellers at the stalls, talk at the corners, women and girls at the
 * wells, hands at work in the palm gardens; camels that draw water up from the wells,
 * flocks, donkeys, and caravans on the road to Makkah and to Syria. Everyone is faceless
 * and in undyed cloth, and nobody stands for anyone known by name. By day they are many,
 * fewer in the heat of noon, and hardly anyone walks at night.
 *
 * The oasis is large: whoever stands somewhere always stands there, but only those near
 * the visitor are drawn, and walkers far behind set out again nearby.
 * ARTISTIC RECONSTRUCTION.
 */
import { Color, CylinderGeometry, DynamicDrawUsage, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { TAU, damp, mulberry32, smoothstep, wrapAngle } from '../core/math';
import type { FrameContext, QualityProfile } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { Company, type Walker, animalModel, createWalker, personModels, personStride, stride } from '../figures/Company';
import { camelWithPack, donkeyWithPack } from '../figures/loads';
import { Footprints } from '../figures/Footprints';
import { PERSON, UNDYED } from '../figures/people';
import { laneEdge } from '../world/cover';
import { LEAVES, MARKETS, ROADS, SETTLEMENTS } from '../world/map/geography';
import type { Plan } from '../world/map/plan';
import { FRAME, type Things, type WellSite } from '../world/town/things';
import { Track, Ways, type XZ, rounded } from './paths';

interface Person {
  w: Walker;
  model: number;
  tint: Color;
  way: XZ[];
  at: number;
  back: boolean;
  /** Keeps a little to one side of the way. */
  side: number;
  speed: number;
  /** Seconds to stand still. */
  wait: number;
  /** Abroad when the town is at least this lively. */
  rank: number;
}

/** Someone who stays where they are. */
interface Stander {
  w: Walker;
  model: number;
  tint: Color;
  rank: number;
}

interface Beast {
  w: Walker;
  model: number;
  tint: Color;
  home: XZ;
  range: number;
  goal: [number, number];
  wait: number;
  /** A camel that draws water. */
  well?: WellSite;
}

interface Caravan {
  track: Track;
  /** How far its head has come. */
  s: number;
  walkers: Array<{ w: Walker; model: number; tint: Color; behind: number; person: boolean }>;
}

const KINDS = ['camel', 'sheep', 'goat', 'donkey', 'horse'] as const;
type Kind = (typeof KINDS)[number];
const STRIDE = [1.9, 0.72, 0.72, 1.08, 1.5] as const;
/** The same beasts with their loads. */
const PACKED = { camel: 5, donkey: 6 } as const;
const COATS: ReadonlyArray<readonly number[]> = [
  [0xffffff, 0xe6d8c6, 0xd2bfa6, 0xb49a80],
  [0xffffff, 0xeadfcb, 0xf4ecdd, 0x7d6a58],
  [0xffffff, 0x8f7a68, 0xd8c6b0, 0x5c4c42],
  [0xffffff, 0xd8c6b0, 0xc2b4a4],
  [0xffffff, 0xc8b8a4, 0x9b8a78],
];

/** Beyond this many metres nobody can be made out. */
const FAR = 270;
/** How far a camel walks from a well to bring up its water, and how deep that is. */
const DRAW = 11;
const START = 3.1;

/** How lively the oasis is, by the hour: 0 asleep .. 1 the busiest of the morning. */
export function bustle(hour: number): number {
  const day = smoothstep(4.6, 7.2, hour) * (1 - smoothstep(18.2, 21.6, hour));
  const heat = smoothstep(11.2, 12.6, hour) * (1 - smoothstep(14.6, 16.2, hour));
  return 0.05 + 0.95 * day * (1 - 0.5 * heat);
}

/** Where the camel at a well is at a moment: 0 beside the well .. 1 with the bucket up. */
export function drawing(time: number, seed: number): { out: number; back: boolean; still: boolean } {
  const t = ((time + seed * 40) % 40) / 40;
  if (t < 0.06) return { out: 0, back: false, still: true };
  if (t < 0.46) return { out: (t - 0.06) / 0.4, back: false, still: false };
  if (t < 0.6) return { out: 1, back: false, still: true };
  if (t < 0.92) return { out: 1 - (t - 0.6) / 0.32, back: true, still: false };
  return { out: 0, back: true, still: true };
}

export interface TownsfolkOptions {
  uniforms: SharedUniforms;
  quality: QualityProfile;
  plan: Plan;
  things: Things;
  ground: (x: number, z: number) => number;
  /** Whether something stands there. */
  busy: (x: number, z: number, r: number) => boolean;
}

export class Townsfolk {
  readonly object = new Group();
  readonly people: Person[] = [];
  readonly standers: Stander[] = [];
  readonly beasts: Beast[] = [];
  readonly caravans: Caravan[] = [];
  private readonly ways: Ways;
  private readonly prints: Footprints;
  private readonly crowd: Company;
  private readonly herd: Company;
  private readonly ropes: InstancedMesh;
  private readonly rng = mulberry32(8128);
  private lively = -1;
  private readonly was = new Vector3(1e6, 0, 0);
  private readonly ahead = new Vector3();
  private turn = 0;
  private look = 0;
  private hereStand: Stander[] = [];
  private hereBeasts: Beast[] = [];

  constructor(private readonly o: TownsfolkOptions) {
    this.object.name = 'townsfolk';
    const { quality, uniforms, ground } = o;
    const { rng } = this;
    const { level } = quality;
    this.ways = new Ways(o.plan.lanes);
    this.prints = new Footprints(level === 'low' ? 500 : 2600, { uTime: uniforms.uTime, uSunDir: uniforms.uKeyDir }, ground, (x, z) => (o.busy(x, z, 0) ? 0.35 : 0.8));
    this.crowd = new Company({
      uniforms,
      models: personModels(level === 'high' ? 1 : level === 'medium' ? 1.35 : 1.8),
      prints: this.prints,
      capacity: quality.people + 16,
      distances: level === 'high' ? [20, 62] : level === 'medium' ? [14, 48] : [8, 34],
      shadows: quality.shadows,
      ground,
    });
    const fine = level === 'high' ? 1.35 : level === 'medium' ? 1.8 : 2.3;
    this.herd = new Company({
      uniforms,
      models: [...KINDS.map((k) => animalModel(k, fine)), camelWithPack(fine), donkeyWithPack(fine)],
      materials: this.crowd.materials,
      prints: this.prints,
      capacity: Math.max(30, quality.animals + 14),
      distances: level === 'low' ? [10, 34] : [22, 80],
      shadows: quality.shadows,
      ground,
    });
    this.ropes = new InstancedMesh(new CylinderGeometry(1, 1, 1, 6), new MeshStandardMaterial({ color: 0x8a7650, roughness: 1 }), 40);
    this.ropes.instanceMatrix.setUsage(DynamicDrawUsage);
    this.ropes.frustumCulled = false;
    this.ropes.castShadow = quality.shadows;
    this.ropes.count = 0;
    this.ropes.name = 'well-ropes';
    this.object.add(this.prints.mesh, this.crowd.object, this.herd.object, this.ropes);

    this.addStanders();
    for (let i = 0; i < quality.people * 0.5; i++) {
      const w = createWalker(rng(), 0.93 + rng() * 0.12);
      Object.assign(w, { x: 1e5, z: 1e5 });
      const p: Person = { w, model: this.anyone(), tint: this.cloth(), way: [], at: 0, back: false, side: (rng() - 0.5) * 1.1, speed: 0.95 + rng() * 0.45, wait: 0, rank: rng() };
      this.people.push(p);
    }
    this.addBeasts();
    this.addCaravans();
  }

  private cloth(): Color {
    const { rng } = this;
    return new Color().setHex(UNDYED[Math.floor(rng() * UNDYED.length)]).multiplyScalar(0.8 + rng() * 0.25);
  }

  private anyone(): number {
    const r = this.rng();
    return r < 0.42 ? PERSON.man : r < 0.74 ? PERSON.woman : r < 0.87 ? PERSON.elder : r < 0.94 ? PERSON.bearer : PERSON.jar;
  }

  private stand(x: number, z: number, yaw: number, model: number, rank = this.rng()): void {
    const w = createWalker(this.rng(), 0.93 + this.rng() * 0.12);
    Object.assign(w, { x, z, yaw });
    this.standers.push({ w, model, tint: this.cloth(), rank });
  }

  private addStanders(): void {
    const { rng } = this;
    const { plan, things, busy } = this.o;
    const facing = (ax: number, az: number, bx: number, bz: number): number => Math.atan2(bx - ax, bz - az);
    // A seller behind each stall and buyers in front.
    for (const s of things.stalls) {
      const put = (lx: number, lz: number, yaw: number, model: number, rank: number): void => {
        const [c, q] = [Math.cos(s.yaw), Math.sin(s.yaw)];
        const [x, z] = [s.x + lx * c + lz * q, s.z - lx * q + lz * c];
        if (!busy(x, z, 0.3)) this.stand(x, z, yaw, model, rank);
      };
      put((rng() - 0.5) * 1.4, -s.d / 2 - 0.5, s.yaw + (rng() - 0.5) * 0.4, rng() < 0.6 ? PERSON.man : PERSON.elder, rng() * 0.45);
      const n = Math.floor(rng() * 3);
      for (let i = 0; i < n; i++) put((i - 0.5) * 1.1 + rng() * 0.4, s.d / 2 + 0.65 + rng() * 0.4, s.yaw + Math.PI + (rng() - 0.5) * 0.6, this.anyone(), 0.25 + rng() * 0.6);
    }
    // At the wells, water is fetched morning and evening.
    for (const w of things.wells) {
      const n = w.drawn ? 1 : 1 + Math.floor(rng() * 4);
      for (let i = 0; i < n; i++) {
        const a = w.drawn ? w.yaw + 2.2 : rng() * TAU;
        const r = w.r + 0.95 + rng() * 0.5;
        const [x, z] = [w.x + Math.sin(a) * r, w.z + Math.cos(a) * r];
        if (!busy(x, z, 0.25)) this.stand(x, z, facing(x, z, w.x, w.z) + (rng() - 0.5) * 0.5, w.drawn ? PERSON.man : rng() < 0.55 ? PERSON.jar : PERSON.woman, rng() * 0.8);
      }
    }
    // Two or three talking, in every quarter.
    for (const s of SETTLEMENTS) {
      for (let g = 0, tries = 0; g < s.houses / 7 && tries < 90; tries++) {
        const a = rng() * TAU;
        const d = Math.sqrt(rng()) * s.r * 0.85;
        const [cx, cz] = [s.x + Math.cos(a) * d, s.z + Math.sin(a) * d];
        if (laneEdge(cx, cz) > 3.5 || busy(cx, cz, 1.2)) continue;
        const size = 2 + Math.floor(rng() * 2.4);
        const turn = rng() * TAU;
        const rank = rng();
        const women = rng() < 0.3;
        for (let k = 0; k < size; k++) {
          const b = turn + (k / size) * TAU + (rng() - 0.5) * 0.3;
          const [x, z] = [cx + Math.cos(b) * 0.74, cz + Math.sin(b) * 0.74];
          this.stand(x, z, facing(x, z, cx, cz) + (rng() - 0.5) * 0.3, women ? PERSON.woman : rng() < 0.7 ? PERSON.man : PERSON.elder, rank);
        }
        g++;
      }
    }
    // Work among the palms.
    for (const g of plan.gardens) {
      const n = 1 + Math.floor(rng() * 2.6);
      for (let i = 0; i < n; i++) {
        const [lx, lz] = [(rng() - 0.5) * (g.w - 12), (rng() - 0.5) * (g.d - 12)];
        const [c, q] = [Math.cos(g.yaw), Math.sin(g.yaw)];
        const [x, z] = [g.x + lx * c + lz * q, g.z - lx * q + lz * c];
        if (!busy(x, z, 0.4)) this.stand(x, z, rng() * TAU, rng() < 0.3 ? PERSON.bearer : rng() < 0.75 ? PERSON.man : PERSON.woman, rng() * 0.9);
      }
    }
  }

  /** People and animals that stand about: where a market is at its liveliest. */
  standing(): Array<{ x: number; z: number }> {
    return [...this.standers, ...this.beasts].map((p) => p.w);
  }

  /** Puts someone on a way, `along` of it already behind them. */
  private setOut(p: Person, way: XZ[], along: number): void {
    const { rng } = this;
    p.way = way;
    p.back = rng() < 0.5;
    p.wait = 0;
    p.at = Math.min(way.length - 2, along);
    const [a, b] = p.back ? [way[p.at + 1], way[p.at]] : [way[p.at], way[p.at + 1]];
    const t = rng();
    Object.assign(p.w, { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), gait: 1, stride: personStride(p.speed) });
    if (!p.back) p.at++;
  }

  /** Those on the way far out of sight set out again near the visitor, never close before their eyes. */
  private gather(eye: Vector3, ahead: Vector3): void {
    const { rng } = this;
    const jump = Math.hypot(eye.x - this.was.x, eye.z - this.was.z) > 90;
    this.was.copy(eye);
    let moves = jump ? this.people.length : 2;
    for (let i = 0; i < this.people.length && moves > 0; i++) {
      const p = this.people[(i + this.turn) % this.people.length];
      if (p.way.length && Math.hypot(p.w.x - eye.x, p.w.z - eye.z) < FAR) continue;
      moves--;
      for (let t = 0; t < (jump ? 14 : 4); t++) {
        const found = this.ways.near(eye.x, eye.z, FAR * 0.86, rng);
        if (!found) break;
        const { way } = found.stretch;
        const [x, z] = way[Math.min(way.length - 1, found.from)];
        const [dx, dz] = [x - eye.x, z - eye.z];
        const d = Math.hypot(dx, dz);
        // Closer together near the visitor.
        if (d < 10 || rng() > 75 / d || (!jump && d < 110 && dx * ahead.x + dz * ahead.z > 0.3 * d)) continue;
        if (this.crowded(x, z, p)) continue;
        this.setOut(p, way, found.from);
        p.side = (rng() - 0.5) * (found.stretch.half * 1.3);
        p.w.fade = jump ? p.w.fade : 0;
        break;
      }
    }
    this.turn = (this.turn + 7) % this.people.length;
  }

  /** Whether enough people are on their way here already: a handful among the houses, one or two in open country. */
  private crowded(x: number, z: number, but: Person): boolean {
    const home = SETTLEMENTS.some((q) => Math.hypot(q.x - x, q.z - z) < q.r + 20) || MARKETS.some((q) => Math.hypot(q.x - x, q.z - z) < 60);
    const [reach, most] = home ? [24, 5] : [50, 2];
    let n = 0;
    for (const q of this.people) if (q !== but && q.way.length && Math.hypot(q.w.x - x, q.w.z - z) < reach && ++n >= most) return true;
    return false;
  }

  /** Fairly level ground. */
  private roomy(x: number, z: number): boolean {
    const g = this.o.ground;
    return Math.hypot(g(x + 1.5, z) - g(x - 1.5, z), g(x, z + 1.5) - g(x, z - 1.5)) < 1.1;
  }

  private addBeasts(): void {
    const { rng } = this;
    const { busy, things } = this.o;
    const add = (kind: Kind, x: number, z: number, range: number, yaw = rng() * TAU): Beast => {
      const model = KINDS.indexOf(kind);
      const w = createWalker(rng(), 0.9 + rng() * 0.16);
      Object.assign(w, { x, z, yaw, stride: STRIDE[model] });
      const b: Beast = { w, model, tint: new Color().setHex(COATS[model][Math.floor(rng() * rng() * COATS[model].length)]), home: [x, z], range, goal: [x, z], wait: rng() * 14 };
      this.beasts.push(b);
      return b;
    };
    const near = (cx: number, cz: number, spread: number, n: number, kind: Kind, gap: number, range: number): void => {
      const turn = rng() * TAU;
      for (let i = 0, tries = 0; i < n && tries < 60; tries++) {
        const a = rng() * TAU;
        const r = Math.sqrt(rng()) * spread;
        const [x, z] = [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
        if (busy(x, z, gap) || laneEdge(x, z) < 0.5 || !this.roomy(x, z)) continue;
        if (this.beasts.some((b) => Math.abs(b.w.x - x) < gap * 1.7 && Math.abs(b.w.z - z) < gap * 1.7)) continue;
        const b = add(kind, x, z, range, turn + (rng() - 0.5) * 1.6);
        if (kind === 'donkey' && rng() < 0.5) b.model = PACKED.donkey;
        i++;
      }
    };
    for (const w of things.wells) {
      if (!w.drawn) continue;
      const b = add('camel', w.x, w.z, 0, w.yaw);
      b.well = w;
    }
    for (const s of SETTLEMENTS) {
      const a = rng() * TAU;
      const at = (t: number, d: number): [number, number] => [s.x + Math.cos(a + t) * s.r * d, s.z + Math.sin(a + t) * s.r * d];
      near(...at(0, 1.05), 26, 5 + Math.floor(rng() * 5), 'sheep', 0.9, 5);
      near(...at(1.9, 0.95), 22, 3 + Math.floor(rng() * 4), 'goat', 0.9, 5);
      near(...at(3.6, 0.6), s.r * 0.5, 1 + Math.floor(rng() * 2), 'donkey', 1.1, 0);
      if (rng() < 0.6) near(...at(4.6, 1), 24, 2 + Math.floor(rng() * 3), 'camel', 1.6, 0);
      if (rng() < 0.16) near(...at(5.4, 0.8), 22, 2, 'horse', 1.6, 2);
    }
    for (const m of MARKETS) {
      near(m.x, m.z, 34, 4, 'camel', 1.6, 0);
      near(m.x, m.z, 30, 3, 'donkey', 1.1, 0);
    }
  }

  /** Camels in a string on the great road from Syria past the quarters to Makkah. */
  private addCaravans(): void {
    const { rng } = this;
    const { quality, plan } = this.o;
    const home = (id: string): XZ => {
      const s = SETTLEMENTS.find((q) => q.id === id)!;
      return [s.x, s.z];
    };
    /** The road between two places, walked from the first to the second. */
    const road = (from: XZ, to: XZ): XZ[] => {
      const same = (a: XZ, b: XZ): boolean => a[0] === b[0] && a[1] === b[1];
      const i = ROADS.findIndex((r) => (same(r[0], from) && same(r[r.length - 1], to)) || (same(r[0], to) && same(r[r.length - 1], from)));
      if (i < 0) throw new Error(`No road from ${from.join()} to ${to.join()}`);
      const { line } = plan.lanes[i];
      return same(ROADS[i][0], from) ? [...line] : [...line].reverse();
    };
    const stops = [LEAVES.syria, home('yathrib'), home('malik'), home('quba'), home('asaba'), LEAVES.makkah];
    const way = rounded(stops.slice(1).flatMap((to, i) => road(stops[i], to).slice(i ? 1 : 0)), 1);
    const length = quality.level === 'low' ? 4 : 6;
    for (const [k, start] of [0.42, 0.18, 0.63, 0.3].entries()) {
      const track = new Track(k % 2 ? [...way].reverse() : way);
      const walkers: Caravan['walkers'] = [];
      walkers.push({ w: createWalker(rng()), model: PERSON.man, tint: this.cloth(), behind: 0, person: true });
      for (let i = 0; i < length; i++) {
        const w = createWalker(rng(), 0.95 + rng() * 0.12);
        w.stride = STRIDE[0];
        walkers.push({ w, model: i % 4 === 3 ? 0 : PACKED.camel, tint: new Color().setHex(COATS[0][Math.floor(rng() * 4)]), behind: 3.4 + i * 5.4, person: false });
      }
      walkers.push({ w: createWalker(rng()), model: PERSON.bearer, tint: this.cloth(), behind: 3.4 + length * 5.4 - 1.2, person: true });
      for (const m of walkers) m.w.gait = 1;
      this.caravans.push({ track, s: track.length * start, walkers });
    }
  }

  /** Who stands and grazes near the visitor, the nearest first. */
  private around(eye: Vector3): void {
    const { people, animals } = this.o.quality;
    const pick = <T extends { w: Walker }>(from: readonly T[], reach: number, most: number): T[] =>
      from
        .map((q) => ({ q, d: Math.hypot(q.w.x - eye.x, q.w.z - eye.z) }))
        .filter((q) => q.d < reach)
        .sort((a, b) => a.d - b.d)
        .slice(0, most)
        .map(({ q }) => q);
    this.hereStand = pick(this.standers, FAR + 30, Math.floor(people * 0.5));
    this.hereBeasts = pick(this.beasts, 420, animals);
  }

  update(ctx: FrameContext): void {
    const { dt, camera, time, sky } = ctx;
    const eye = camera.position;
    const want = bustle(sky.hour);
    // After a jump in time everyone is where the new hour finds them.
    this.lively = this.lively < 0 || Math.abs(want - this.lively) > 0.4 ? want : damp(this.lively, want, 0.8, dt);
    if ((this.look -= dt) <= 0 || Math.hypot(eye.x - this.was.x, eye.z - this.was.z) > 40) {
      this.look = 0.7;
      this.around(eye);
    }
    this.gather(eye, camera.getWorldDirection(this.ahead));
    this.crowd.begin(camera, time);
    const fade = 1 - Math.exp(-2 * Math.max(dt, 0.001));
    for (const p of this.people) {
      const { w } = p;
      if (!p.way.length) continue;
      w.fade += ((p.rank < this.lively ? 1 : 0) - w.fade) * fade;
      if (w.fade < 0.02 && p.rank >= this.lively) continue;
      stride(w, this.walk(p, dt), dt);
      if (Math.abs(w.x - eye.x) + Math.abs(w.z - eye.z) < 520) this.crowd.add(p.model, w, p.tint);
    }
    for (const p of this.hereStand) {
      const { w } = p;
      w.fade += ((p.rank < this.lively ? 1 : 0) - w.fade) * fade;
      if (w.fade < 0.02 && p.rank >= this.lively) continue;
      stride(w, 0, dt);
      this.crowd.add(p.model, w, p.tint);
    }
    this.herd.begin(camera, time);
    const at = { x: 0, z: 0, yaw: 0 };
    for (const c of this.caravans) {
      c.s += dt * 1.05;
      const tail = c.walkers[c.walkers.length - 1].behind;
      if (c.s > c.track.length + tail) c.s = 0;
      c.track.point(Math.max(0, Math.min(c.track.length, c.s - tail / 2)), at);
      const here = Math.hypot(at.x - eye.x, at.z - eye.z) < 560;
      for (const m of c.walkers) {
        const s = c.s - m.behind;
        const { w } = m;
        if (!here) {
          w.x = 1e6;
          continue;
        }
        c.track.point(Math.max(0, Math.min(c.track.length, s)), at);
        w.fade = smoothstep(0, 9, s) * (1 - smoothstep(c.track.length - 9, c.track.length, s));
        w.yaw += wrapAngle(at.yaw - w.yaw) * (1 - Math.exp(-2.4 * dt)) || 0;
        const moved = Math.hypot(at.x - w.x, at.z - w.z);
        w.x = at.x;
        w.z = at.z;
        if (moved > 5) w.yaw = at.yaw;
        stride(w, moved > 5 ? 0 : moved, dt);
        if (w.fade <= 0.01) continue;
        if (m.person) this.crowd.add(m.model, w, m.tint);
        else this.herd.add(m.model, w, m.tint);
      }
    }
    const { rng } = this;
    const awake = sky.day > 0.3;
    let ropes = 0;
    for (const b of this.hereBeasts) {
      const { w } = b;
      let moved = 0;
      if (b.well) {
        ropes = this.draw(b, b.well, time, awake, dt, ropes);
        this.herd.add(b.model, w, b.tint);
        continue;
      }
      if (b.range > 0 && awake) {
        if (b.wait > 0) {
          b.wait -= dt;
          if (b.wait <= 0) {
            for (let t = 0; t < 4; t++) {
              const a = rng() * TAU;
              b.goal = [b.home[0] + Math.cos(a) * b.range * rng(), b.home[1] + Math.sin(a) * b.range * rng()];
              if (!this.o.busy(b.goal[0], b.goal[1], 0.7)) break;
            }
          }
        } else {
          const [dx, dz] = [b.goal[0] - w.x, b.goal[1] - w.z];
          const d = Math.hypot(dx, dz);
          const turn = wrapAngle(Math.atan2(dx, dz) - w.yaw);
          w.yaw += turn * (1 - Math.exp(-1.8 * dt));
          moved = Math.min(d, 0.5 * dt * Math.max(0, Math.cos(turn)));
          w.x += Math.sin(w.yaw) * moved;
          w.z += Math.cos(w.yaw) * moved;
          if (d < 0.35 || (Math.abs(turn) > 1.2 && d < 0.8)) b.wait = 5 + rng() * 16;
        }
      }
      stride(w, moved, dt);
      this.herd.add(b.model, w, b.tint);
    }
    this.ropes.count = ropes;
    this.ropes.instanceMatrix.needsUpdate = true;
    this.crowd.end();
    this.herd.end();
    this.prints.hazed.value = 1 - sky.day;
    this.prints.update();
  }

  private readonly m4 = new Matrix4();
  private readonly q = new Quaternion();
  private readonly up = new Vector3(0, 1, 0);
  private readonly va = new Vector3();
  private readonly vb = new Vector3();
  private readonly vs = new Vector3();

  /** A pole or rope between two points. */
  private rope(i: number, a: Vector3, b: Vector3, thick: number): void {
    const l = a.distanceTo(b);
    this.q.setFromUnitVectors(this.up, this.vs.copy(b).sub(a).divideScalar(l || 1));
    this.ropes.setMatrixAt(i, this.m4.compose(a.clone().add(b).multiplyScalar(0.5), this.q, this.vs.set(thick, l, thick)));
  }

  /**
   * The camel at a well walks down its slope and the full skin comes up; then it is backed
   * toward the well and the skin goes down again.
   */
  private draw(b: Beast, w: WellSite, time: number, awake: boolean, dt: number, n: number): number {
    const c = b.w;
    const { out, still } = awake ? drawing(time, c.seed) : { out: 0.4, still: true };
    const [sx, sz] = [Math.sin(w.yaw), Math.cos(w.yaw)];
    const d = START + w.r + out * DRAW;
    const [x, z] = [w.x + sx * d, w.z + sz * d];
    const moved = Math.min(0.4, Math.hypot(x - c.x, z - c.z));
    Object.assign(c, { x, z, yaw: w.yaw, gait: still ? 0 : 1 });
    stride(c, still ? 0 : moved, dt);
    if (n + 2 > 40) return n;
    const g = this.o.ground(x, z);
    // From the harness on its back over the wheel, and down into the shaft.
    this.va.set(x - sx * 1.15, g + 1.62, z - sz * 1.15);
    this.vb.set(w.x + sx * 0.2, w.y + FRAME + 0.05, w.z + sz * 0.2);
    this.rope(n++, this.va, this.vb, 0.02);
    const low = w.y + FRAME - 0.1 - 1.6 - (1 - out) * 1.6;
    this.rope(n++, this.va.set(w.x, low, w.z), this.vb.set(w.x, w.y + FRAME, w.z), 0.02);
    return n;
  }

  /** One step along the way; returns the distance covered. */
  private walk(p: Person, dt: number): number {
    const { w } = p;
    if (p.wait > 0) {
      p.wait -= dt;
      return 0;
    }
    const [gx, gz] = p.way[p.at];
    const [px, pz] = p.way[Math.max(0, Math.min(p.way.length - 1, p.at + (p.back ? 1 : -1)))];
    const l = Math.hypot(gx - px, gz - pz) || 1;
    // Keeping to one's own side of the lane.
    const [ox, oz] = [(-(gz - pz) / l) * p.side, ((gx - px) / l) * p.side];
    const [dx, dz] = [gx + ox - w.x, gz + oz - w.z];
    const d = Math.hypot(dx, dz);
    const turn = wrapAngle(Math.atan2(dx, dz) - w.yaw);
    w.yaw += turn * (1 - Math.exp(-4.5 * dt));
    const moved = Math.min(d, p.speed * dt * Math.max(0.15, Math.cos(turn)));
    w.x += (dx / (d || 1)) * moved;
    w.z += (dz / (d || 1)) * moved;
    if (d < 0.8) {
      const next = p.at + (p.back ? -1 : 1);
      if (next < 0 || next >= p.way.length) {
        p.back = !p.back;
        p.wait = 4 + this.rng() * 18;
      } else p.at = next;
    }
    return moved;
  }

  dispose(): void {
    this.crowd.dispose();
    this.herd.dispose();
    this.prints.dispose();
    this.ropes.geometry.dispose();
    (this.ropes.material as MeshStandardMaterial).dispose();
    this.ropes.dispose();
    this.object.clear();
  }
}

/**
 * The people and animals of the oasis on an ordinary day: walkers in the lanes and on the
 * roads, buyers and sellers at the stalls, talk at the corners, women and girls at the
 * wells, hands at work in the palm gardens; camels that draw water up from the wells,
 * flocks, donkeys, and caravans on the road to Makkah and to Syria. Everyone is faceless
 * and in undyed cloth, and nobody stands for anyone known by name. By day they are many,
 * fewer in the heat of noon, and hardly anyone walks at night.
 *
 * The oasis is large: whoever stands somewhere always stands there, but only those near
 * the visitor are drawn, and walkers far behind set out again nearby. Nobody walks through a
 * wall, a tree, one another or the visitor (traffic.ts).
 * ARTISTIC RECONSTRUCTION.
 */
import { Color, CylinderGeometry, DynamicDrawUsage, Group, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { era } from '../core/era';
import { TAU, damp, mulberry32, smoothstep } from '../core/math';
import type { FrameContext, Obstacle, QualityProfile } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { Company, type Walker, animalModel, createWalker, personModels, stride } from '../figures/Company';
import { camelWithPack, donkeyWithPack } from '../figures/loads';
import { Footprints } from '../figures/Footprints';
import { PERSON, UNDYED } from '../figures/people';
import { laneEdge } from '../world/cover';
import { DRYING_FLOOR, LEAVES, NEW_MARKET, ROADS, SETTLEMENTS, markets } from '../world/map/geography';
import { PARTS } from '../world/map/mosque';
import type { Plan } from '../world/map/plan';
import { Solids } from '../world/solids';
import { FRAME, type Things, type WellSite } from '../world/town/things';
import { BEAST_SHAPES, PERSON_SHAPE, type Shape } from './bodies';
import { beside, cleared, type XZ } from './detour';
import { Track, Ways } from './paths';
import { type CaravanMember, type Goer, type Grazer, Traffic, type Train, goer } from './traffic';

interface Person extends Goer {
  model: number;
  tint: Color;
  /** Abroad when the town is at least this lively. */
  rank: number;
}

/** Someone who stays where they are. */
interface Stander {
  w: Walker;
  model: number;
  tint: Color;
  rank: number;
  body: number;
}

interface Beast extends Grazer {
  model: number;
  tint: Color;
  /** A camel that draws water: at which well, how far it walks, and the moment of its round. */
  well?: WellSite;
  draw: number;
  clock: number;
}

interface Caravan extends Train {
  walkers: Array<CaravanMember & { model: number; tint: Color; person: boolean }>;
  /** Those of them who are to be seen now. */
  here: Caravan['walkers'];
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
/** How far caravans keep to the right of the middle of the road, and the room they need. */
const LANE = 0.95;
const CAMEL_ROOM = 1;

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

/** The drying floor, or the mosque and the rooms after it, and `more` metres around. */
function siteOf(more: number): Obstacle[] {
  return (era() === 'before' ? [DRYING_FLOOR] : PARTS).map(({ x, z, half, yaw }) => ({ kind: 'box', x, z, halfX: half[0] + more, halfZ: half[1] + more, yaw }));
}

export interface TownsfolkOptions {
  uniforms: SharedUniforms;
  quality: QualityProfile;
  plan: Plan;
  things: Things;
  ground: (x: number, z: number) => number;
  /** What stands there for good, and the stones and shrubs strewn around the visitor. */
  solids: Solids;
  loose?: Solids;
}

export class Townsfolk {
  readonly object = new Group();
  readonly people: Person[] = [];
  readonly standers: Stander[] = [];
  readonly beasts: Beast[] = [];
  readonly caravans: Caravan[] = [];
  /** The room taken up by those who stay where they are. */
  readonly places: Solids;
  readonly traffic: Traffic;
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
  /** The ways of the caravans. */
  private readonly tracks: Solids;
  private readonly yards: Solids;

  constructor(private readonly o: TownsfolkOptions) {
    this.object.name = 'townsfolk';
    const { quality, uniforms, ground } = o;
    const { rng } = this;
    const { level } = quality;
    this.ways = new Ways(o.plan.lanes);
    const { solids, loose } = o;
    // Courtyards belong to those who live there.
    const yards = (this.yards = new Solids(ground, o.plan.buildings.filter((b) => b.kind === 'compound').map((b) => ({ kind: 'box', x: b.x, z: b.z, halfX: b.w / 2, halfZ: b.d / 2, yaw: b.rot }))));
    // Nobody is shown in the mosque or at the rooms: only the visitor goes in.
    if (era() === 'after') yards.add(siteOf(1));
    const standing = (this.places = new Solids(ground));
    this.tracks = new Solids(ground);
    this.traffic = new Traffic((x, z, r) => solids.keepOff(x, z, r) || standing.hit(x, z, r) || yards.hit(x, z, r), (x, z, r) => loose?.hit(x, z, r) ?? false, rng);
    this.prints = new Footprints(level === 'low' ? 500 : 2600, { uTime: uniforms.uTime, uSunDir: uniforms.uKeyDir }, ground, (x, z) => (solids.hit(x, z, 0) ? 0.35 : 0.8));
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

    this.addCaravans();
    this.addStanders();
    for (let i = 0; i < quality.people * 0.5; i++) {
      const w = createWalker(rng(), 0.93 + rng() * 0.12);
      Object.assign(w, { x: 1e5, z: 1e5 });
      this.people.push({ ...goer(w, 0.95 + rng() * 0.45), model: this.anyone(), tint: this.cloth(), rank: rng() });
    }
    this.addBeasts();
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
    this.standers.push({ w, model, tint: this.cloth(), rank, body: -1 });
    this.places.add([{ kind: 'circle', x, z, r: PERSON_SHAPE[0][1] }]);
  }

  /** Whether something may be set down there: where nobody stands and no caravan passes. */
  readonly leaves = (x: number, z: number, r: number): boolean => !this.places.hit(x, z, r) && !this.tracks.hit(x, z, r + 0.4);

  /** Whether there is room to stand, off the way of the caravans. */
  private room(x: number, z: number, r: number): boolean {
    return !this.o.solids.keepOff(x, z, r) && !this.yards.hit(x, z, r) && !this.places.hit(x, z, r) && !this.tracks.hit(x, z, r + 0.75);
  }

  private addStanders(): void {
    const { rng } = this;
    const { plan, things } = this.o;
    const facing = (ax: number, az: number, bx: number, bz: number): number => Math.atan2(bx - ax, bz - az);
    // A seller behind each stall and buyers in front.
    for (const s of things.stalls) {
      const put = (lx: number, lz: number, yaw: number, model: number, rank: number): void => {
        const [c, q] = [Math.cos(s.yaw), Math.sin(s.yaw)];
        const [x, z] = [s.x + lx * c + lz * q, s.z - lx * q + lz * c];
        if (this.room(x, z, 0.34)) this.stand(x, z, yaw, model, rank);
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
        if (this.room(x, z, 0.32)) this.stand(x, z, facing(x, z, w.x, w.z) + (rng() - 0.5) * 0.5, w.drawn ? PERSON.man : rng() < 0.55 ? PERSON.jar : PERSON.woman, rng() * 0.8);
      }
    }
    // Two or three talking, in every quarter.
    for (const s of SETTLEMENTS) {
      for (let g = 0, tries = 0; g < s.houses / 7 && tries < 90; tries++) {
        const a = rng() * TAU;
        const d = Math.sqrt(rng()) * s.r * 0.85;
        const [cx, cz] = [s.x + Math.cos(a) * d, s.z + Math.sin(a) * d];
        if (laneEdge(cx, cz) > 3.5 || !this.room(cx, cz, 1.15)) continue;
        const size = 2 + Math.floor(rng() * 2.4);
        const turn = rng() * TAU;
        const rank = rng();
        const women = rng() < 0.3;
        for (let k = 0; k < size; k++) {
          const b = turn + (k / size) * TAU + (rng() - 0.5) * 0.3;
          const [x, z] = [cx + Math.cos(b) * 0.74, cz + Math.sin(b) * 0.74];
          this.stand(x, z, facing(x, z, cx, cz) + (rng() - 0.5) * 0.3, women ? PERSON.woman : rng() < 0.7 ? PERSON.man : PERSON.elder, rank);
        }
        // Nobody walks through the middle of a talk.
        this.places.add([{ kind: 'circle', x: cx, z: cz, r: 0.75 }]);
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
        if (this.room(x, z, 0.42)) this.stand(x, z, rng() * TAU, rng() < 0.3 ? PERSON.bearer : rng() < 0.75 ? PERSON.man : PERSON.woman, rng() * 0.9);
      }
    }
  }

  /** People and animals that stand about: where a market is at its liveliest. */
  standing(): Array<{ x: number; z: number }> {
    return [...this.standers, ...this.beasts].map((p) => p.w);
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
        const { way, half } = found.stretch;
        const [x, z] = way[Math.min(way.length - 1, found.from)];
        const [dx, dz] = [x - eye.x, z - eye.z];
        const d = Math.hypot(dx, dz);
        // Closer together near the visitor.
        if (d < 10 || rng() > 75 / d || (!jump && d < 110 && dx * ahead.x + dz * ahead.z > 0.3 * d)) continue;
        if (this.crowded(x, z, p) || this.passing(x, z)) continue;
        if (!this.traffic.setOut(p, way, found.from, 0.34 + rng() * (half - 0.85), rng() < 0.5)) continue;
        p.w.fade = jump ? p.w.fade : 0;
        break;
      }
    }
    this.turn = (this.turn + 7) % this.people.length;
  }

  /** Whether a caravan is going by there, also one that has not been in sight until now. */
  private passing(x: number, z: number): boolean {
    return this.caravans.some((c) => c.walkers.some((m) => {
      const at = this.traffic.place(c, m, c.s);
      return Math.hypot(at.x - x, at.z - z) < 2.6;
    }));
  }

  /** Whether enough people are on their way here already: a handful among the houses, one or two in open country. */
  private crowded(x: number, z: number, but: Person): boolean {
    const home = SETTLEMENTS.some((q) => Math.hypot(q.x - x, q.z - z) < q.r + 20) || markets().some((q) => Math.hypot(q.x - x, q.z - z) < 60);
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
    const { things } = this.o;
    const add = (kind: Kind, x: number, z: number, range: number, yaw = rng() * TAU): Beast => {
      const model = KINDS.indexOf(kind);
      const w = createWalker(rng(), 0.9 + rng() * 0.16);
      Object.assign(w, { x, z, yaw, stride: STRIDE[model] });
      const b: Beast = { w, shape: BEAST_SHAPES[model], body: -1, draw: 0, clock: rng() * 40, model, tint: new Color().setHex(COATS[model][Math.floor(rng() * rng() * COATS[model].length)]), home: [x, z], range, goal: [x, z], wait: rng() * 14 };
      this.beasts.push(b);
      return b;
    };
    const near = (cx: number, cz: number, spread: number, n: number, kind: Kind, gap: number, range: number): void => {
      const turn = rng() * TAU;
      for (let i = 0, tries = 0; i < n && tries < 60; tries++) {
        const a = rng() * TAU;
        const r = Math.sqrt(rng()) * spread;
        const [x, z] = [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
        if (!this.room(x, z, gap) || laneEdge(x, z) < 0.5 || !this.roomy(x, z)) continue;
        if (this.beasts.some((b) => Math.abs(b.w.x - x) < gap * 2 && Math.abs(b.w.z - z) < gap * 2)) continue;
        const b = add(kind, x, z, range, turn + (rng() - 0.5) * 1.6);
        if (kind === 'donkey' && rng() < 0.5) [b.model, b.shape] = [PACKED.donkey, BEAST_SHAPES[PACKED.donkey]];
        i++;
        // Those that stay in their place are walked around.
        if (range === 0) this.places.add(roomOf(b.w, b.shape));
      }
    };
    for (const w of things.wells) {
      if (!w.drawn) continue;
      // As far down its slope as nothing stands in the way.
      const at = (d: number): [number, number] => [w.x + Math.sin(w.yaw) * d, w.z + Math.cos(w.yaw) * d];
      let far = 0;
      while (far < DRAW && this.traffic.fits(w, ...at(START + w.r + far + 0.25), w.yaw, BEAST_SHAPES[0], 1.06)) far += 0.25;
      if (far < 3) continue;
      const b = add('camel', w.x, w.z, 0, w.yaw);
      Object.assign(b, { well: w, draw: far });
      // Nobody stands in its way either.
      const [x, z] = at(START + w.r + far / 2);
      this.places.add([{ kind: 'box', x, z, halfX: 0.6, halfZ: far / 2 + 1.8, yaw: w.yaw }]);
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
    for (const m of markets()) {
      near(m.x, m.z, m.id === NEW_MARKET.id ? 46 : 34, m.id === NEW_MARKET.id ? 8 : 4, 'camel', 1.6, 0);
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
    const way = stops.slice(1).flatMap((to, i) => road(stops[i], to).slice(i ? 1 : 0));
    // Around the floor where the dates dry, not across it; and each on their own side of the road.
    const kept = new Solids(this.o.ground, siteOf(1.2));
    const blocked = (x: number, z: number, r: number): boolean => this.o.solids.hit(x, z, r) || kept.hit(x, z, r) || this.tracks.hit(x, z, r - 0.15);
    const tracks = [way, [...way].reverse()].map((w) => {
      const line = cleared(beside(w, LANE), blocked, CAMEL_ROOM, { cell: 0.7, pad: 12 }) ?? cleared(beside(w, LANE), blocked, 0.8, { cell: 0.55, pad: 24 });
      if (!line) throw new Error('No way through the oasis for a caravan');
      this.tracks.add(line.slice(1).map(([x, z], i) => stretch(line[i], [x, z], 0.65)));
      return new Track(line);
    });
    const length = quality.level === 'low' ? 4 : 6;
    for (const [k, start] of [0.42, 0.18, 0.63, 0.3].entries()) {
      const track = tracks[k % 2];
      const walkers: Caravan['walkers'] = [];
      const person = (behind: number, model: number): void => void walkers.push({ w: createWalker(rng()), model, tint: this.cloth(), behind, person: true, shape: PERSON_SHAPE, body: -1 });
      person(0, PERSON.man);
      for (let i = 0; i < length; i++) {
        const w = createWalker(rng(), 0.95 + rng() * 0.12);
        w.stride = STRIDE[0];
        const model = i % 4 === 3 ? 0 : PACKED.camel;
        walkers.push({ w, model, tint: new Color().setHex(COATS[0][Math.floor(rng() * 4)]), behind: 3.4 + i * 5.4, person: false, shape: BEAST_SHAPES[model], body: -1 });
      }
      person(3.4 + length * 5.4 - 1.2, PERSON.bearer);
      for (const m of walkers) m.w.gait = 1;
      this.caravans.push({ track, s: track.length * start, walkers, here: [], halted: 0 });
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
    const { traffic } = this;
    traffic.begin(eye.x, eye.z, eye.y - 1.7 - this.o.ground(eye.x, eye.z));
    for (const p of this.people) {
      p.body = -1;
      if (p.w.fade > 0.1) traffic.enter(p, PERSON_SHAPE);
    }
    for (const p of this.hereStand) if (p.w.fade > 0.1) traffic.enter(p, PERSON_SHAPE);
    for (const b of this.hereBeasts) traffic.enter(b, b.shape);
    for (const c of this.caravans) {
      for (const m of c.walkers) m.body = -1;
      for (const m of c.here) if (m.w.fade > 0.1) traffic.enter(m, m.shape, c);
    }

    this.crowd.begin(camera, time);
    const fade = 1 - Math.exp(-2 * Math.max(dt, 0.001));
    for (const p of this.people) {
      const { w } = p;
      if (!p.way.length) continue;
      const out = p.rank < this.lively && !p.lost;
      // Nobody appears where somebody else is just passing.
      if (out && w.fade <= 0.1 && traffic.bodies.depth(w.x, w.z, 0.3, p) > 0) continue;
      w.fade += ((out ? 1 : 0) - w.fade) * fade;
      if (w.fade < 0.02 && !out) {
        if (p.lost) Object.assign(p, { way: [], line: [], lost: false });
        continue;
      }
      if (p.body < 0) traffic.enter(p, PERSON_SHAPE);
      stride(w, traffic.step(p, dt), dt);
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
    for (const c of this.caravans) this.wander(c, eye, dt);
    const awake = sky.day > 0.3;
    let ropes = 0;
    for (const b of this.hereBeasts) {
      const { w } = b;
      if (b.well) ropes = this.draw(b, b.well, awake, dt, ropes);
      else stride(w, b.range > 0 && awake ? traffic.graze(b, dt) : 0, dt);
      this.herd.add(b.model, w, b.tint);
    }
    this.ropes.count = ropes;
    this.ropes.instanceMatrix.needsUpdate = true;
    this.crowd.end();
    this.herd.end();
    this.prints.hazed.value = 1 - sky.day;
    this.prints.update();
  }

  /** A caravan goes on, unless someone is in its way: then all of it waits. */
  private wander(c: Caravan, eye: Vector3, dt: number): void {
    const { traffic } = this;
    const tail = c.walkers[c.walkers.length - 1].behind;
    const middle = { x: 0, z: 0, yaw: 0 };
    c.track.point(Math.max(0, Math.min(c.track.length, c.s - tail / 2)), middle);
    const near = Math.hypot(middle.x - eye.x, middle.z - eye.z) < 560;
    if (!near) {
      for (const m of c.here) m.w.x = 1e6;
      c.here = [];
    }
    let s = c.s + dt * 1.05;
    let who: object | null = null;
    if (c.here.length && !traffic.clearFor(c, s, c.here, (other) => (who = other))) {
      s = c.s;
      c.halted += dt;
      // Whoever stands about on the road makes way.
      const other = this.people.find((p) => p === who);
      if (other) {
        other.wait = 0;
        if (c.halted > 7) other.lost = true;
      }
    } else c.halted = 0;
    c.s = s > c.track.length + tail ? 0 : s;
    if (!near) return;
    c.here = c.walkers;
    for (const m of c.walkers) {
      const { w } = m;
      const along = c.s - m.behind;
      const at = traffic.place(c, m, c.s);
      const moved = Math.hypot(at.x - w.x, at.z - w.z);
      Object.assign(w, at);
      w.fade = smoothstep(0, 9, along) * (1 - smoothstep(c.track.length - 9, c.track.length, along));
      stride(w, moved > 5 ? 0 : moved, dt);
      if (w.fade <= 0.01) continue;
      if (m.body >= 0) traffic.bodies.move(m.body, w.x, w.z, w.yaw, m.shape, w.scale);
      if (m.person) this.crowd.add(m.model, w, m.tint);
      else this.herd.add(m.model, w, m.tint);
    }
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
  private draw(b: Beast, w: WellSite, awake: boolean, dt: number, n: number): number {
    const c = b.w;
    const [sx, sz] = [Math.sin(w.yaw), Math.cos(w.yaw)];
    const at = (clock: number): { x: number; z: number; out: number; still: boolean } => {
      const { out, still } = awake ? drawing(clock, 0) : { out: 0.4, still: true };
      const d = START + w.r + out * b.draw;
      return { x: w.x + sx * d, z: w.z + sz * d, out, still };
    };
    let next = at(b.clock + dt);
    const { bodies } = this.traffic;
    const deep = bodies.depthOf(b, next.x, next.z, w.yaw, b.shape, c.scale);
    // It waits while the visitor stands on its slope.
    if (deep > 0 && deep >= bodies.depthOf(b, c.x, c.z, w.yaw, b.shape, c.scale) && Math.hypot(c.x - next.x, c.z - next.z) < 1) next = { ...at(b.clock), still: true };
    else b.clock += dt;
    const { x, z, out, still } = next;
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

/** The room an animal takes up where it stands. */
function roomOf(w: Walker, shape: Shape): Obstacle[] {
  return shape.map(([ahead, r]) => ({ kind: 'circle', x: w.x + Math.sin(w.yaw) * ahead * w.scale, z: w.z + Math.cos(w.yaw) * ahead * w.scale, r: r * w.scale }));
}

/** A piece of a way as something that takes up room, `half` to either side. */
function stretch(a: XZ, b: XZ, half: number): Obstacle {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  return { kind: 'box', x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, halfX: Math.hypot(dx, dz) / 2, halfZ: half, yaw: Math.atan2(-dz, dx) };
}

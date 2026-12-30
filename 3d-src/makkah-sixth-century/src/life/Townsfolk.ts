/**
 * The people and animals of the town on an ordinary day: walkers in the lanes, buyers and
 * sellers in the markets, talk at the corners, caravans of camels passing through, flocks
 * in the pens of the sheep market, donkeys, goats and horses. Everyone is faceless and in
 * undyed cloth, and nobody stands for anyone known by name. The sanctuary is left empty.
 * By day they are many, fewer in the heat of noon, and hardly anyone walks at night.
 * Nobody walks through a wall, one another or the visitor (traffic.ts).
 * ARTISTIC RECONSTRUCTION.
 */
import { Color, Group, Vector3 } from 'three';
import { TAU, damp, mulberry32, smoothstep } from '../core/math';
import type { FrameContext, Obstacle, QualityProfile } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { Company, type Walker, animalModel, createWalker, personModels, stride } from '../figures/Company';
import { camelWithPack, donkeyWithPack } from '../figures/loads';
import { Footprints } from '../figures/Footprints';
import { PERSON, UNDYED } from '../figures/people';
import { SANCTUARY_RADIUS } from '../world/layout';
import { MAKKAH_PLACES, type MakkahPlaceId } from '../world/makkahPlaces';
import { Solids } from '../world/solids';
import { PENS, onMap } from '../world/town/makkahExtras';
import { BEAST_SHAPES, PERSON_SHAPE, type Shape } from './bodies';
import { beside, cleared, type XZ } from './detour';
import { type Paths, Track, rounded } from './paths';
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
const MARKETS = ['hazwara', 'butchers', 'suq-layl', 'suq-kathib', 'zuqaq-nar'] as const;
const GOALS: readonly MakkahPlaceId[] = [...MARKETS, 'sheep-market', 'malah-pass', 'masfala-pass', 'kuda-pass', 'hajun', 'ajyad-small', 'ibn-amir'];

/** Beyond this many metres nobody can be made out. */
const FAR = 290;
/** How far caravans keep to the right of the middle of the way, and the room they need. */
const LANE = 0.95;
const CAMEL_ROOM = 1;

/** How lively the town is, by the hour: 0 asleep .. 1 the busiest of the morning. */
export function bustle(hour: number): number {
  const day = smoothstep(4.6, 7.2, hour) * (1 - smoothstep(18.2, 21.6, hour));
  const heat = smoothstep(11.2, 12.6, hour) * (1 - smoothstep(14.6, 16.2, hour));
  return 0.05 + 0.95 * day * (1 - 0.5 * heat);
}

const spot = (id: MakkahPlaceId): XZ => {
  const p = MAKKAH_PLACES.find((q) => q.id === id)!;
  return [p.x, p.z];
};

export interface TownsfolkOptions {
  uniforms: SharedUniforms;
  quality: QualityProfile;
  paths: Paths;
  ground: (x: number, z: number) => number;
  /** What stands there for good. */
  solids: Solids;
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
  /** The ways of the caravans. */
  private readonly tracks: Solids;
  /** The sanctuary, which is left to the visitor. */
  private readonly apart: Solids;
  private readonly prints: Footprints;
  private readonly crowd: Company;
  private readonly herd: Company;
  private readonly rng = mulberry32(8128);
  private lively = -1;
  private readonly fields: Int32Array[];
  private readonly was = new Vector3(1e6, 0, 0);
  private readonly ahead = new Vector3();
  private turn = 0;

  constructor(private readonly o: TownsfolkOptions) {
    this.object.name = 'townsfolk';
    const { quality, uniforms, ground, paths, solids } = o;
    const { rng } = this;
    const { level } = quality;
    const places = (this.places = new Solids(ground));
    const apart = (this.apart = new Solids(ground, [{ kind: 'circle', x: 0, z: 0, r: SANCTUARY_RADIUS + 3 }]));
    this.tracks = new Solids(ground);
    this.traffic = new Traffic((x, z, r) => solids.keepOff(x, z, r) || places.hit(x, z, r) || apart.hit(x, z, r), () => false, rng);
    this.prints = new Footprints(level === 'low' ? 500 : 2600, { uTime: uniforms.uTime, uSunDir: uniforms.uKeyDir }, ground, (x, z) => (paths.free(x, z) ? 0.8 : 0.35));
    this.crowd = new Company({
      uniforms,
      models: personModels(level === 'high' ? 1 : level === 'medium' ? 1.35 : 1.8),
      prints: this.prints,
      capacity: quality.people + 12,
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
      capacity: Math.max(24, quality.animals),
      distances: level === 'low' ? [10, 34] : [22, 80],
      shadows: quality.shadows,
      ground,
    });
    this.object.add(this.prints.mesh, this.crowd.object, this.herd.object);

    const fields = (this.fields = GOALS.map((id) => paths.field(paths.nearest(...spot(id)))));
    this.addCaravans();
    this.addStanders(Math.round(quality.people * 0.48));
    // Everyone else is on the way to somewhere, or back.
    for (let tries = 0; this.standers.length + this.people.length < quality.people && tries < 9000; tries++) {
      const from = this.anywhere();
      const way = this.wayFrom(from, fields[Math.floor(Math.pow(rng(), 1.3) * fields.length)]);
      if (!way) continue;
      const p: Person = { ...goer(createWalker(rng(), 0.93 + rng() * 0.12), 0.95 + rng() * 0.45), model: this.anyone(), tint: this.cloth(), rank: rng() };
      if (this.traffic.setOut(p, way, Math.floor(rng() * (way.length - 1)), this.side(), rng() < 0.5)) this.people.push(p);
    }
    this.addBeasts();
  }

  /** How far to the right of the middle someone walks. */
  private side(): number {
    return 0.3 + this.rng() * 0.5;
  }

  private cloth(): Color {
    const { rng } = this;
    return new Color().setHex(UNDYED[Math.floor(rng() * UNDYED.length)]).multiplyScalar(0.8 + rng() * 0.25);
  }

  private anyone(): number {
    const r = this.rng();
    return r < 0.42 ? PERSON.man : r < 0.74 ? PERSON.woman : r < 0.87 ? PERSON.elder : r < 0.94 ? PERSON.bearer : PERSON.jar;
  }

  private stand(x: number, z: number, yaw: number, model: number): void {
    const w = createWalker(this.rng(), 0.93 + this.rng() * 0.12);
    Object.assign(w, { x, z, yaw });
    this.standers.push({ w, model, tint: this.cloth(), rank: this.rng(), body: -1 });
    this.places.add([{ kind: 'circle', x, z, r: PERSON_SHAPE[0][1] }]);
  }

  /** Whether there is room to stand, off the way of the caravans and out of the sanctuary. */
  private room(x: number, z: number, r: number): boolean {
    return !this.o.solids.keepOff(x, z, r) && !this.places.hit(x, z, r) && !this.tracks.hit(x, z, r + 0.75) && !this.apart.hit(x, z, r);
  }

  private addStanders(most: number): void {
    const { rng } = this;
    const { paths, solids } = this.o;
    const facing = (ax: number, az: number, bx: number, bz: number): number => Math.atan2(bx - ax, bz - az);
    // Buyers and sellers, close to the stalls.
    for (let i = 0, tries = 0; i < most * 0.62 && tries < 6000; tries++) {
      const [mx, mz] = spot(MARKETS[i % MARKETS.length]);
      const a = rng() * TAU;
      const r = Math.sqrt(rng()) * 32;
      const [x, z] = [mx + Math.cos(a) * r, mz + Math.sin(a) * r];
      if (!this.room(x, z, 0.36) || !solids.keepOff(x, z, 1.5) || !this.roomy(x, z) || Math.hypot(x, z) < 58) continue;
      // Toward whatever stands nearest.
      let yaw = 0;
      for (let k = 0; k < 12; k++) {
        const b = (k / 12) * TAU;
        if (solids.keepOff(x + Math.sin(b) * 1.5, z + Math.cos(b) * 1.5, 0.1)) {
          yaw = b;
          break;
        }
      }
      this.stand(x, z, yaw + (rng() - 0.5) * 0.5, this.anyone());
      i++;
    }
    // Two or three talking, with room to pass beside them.
    for (let g = 0, tries = 0; this.standers.length < most && tries < 1600; tries++) {
      const from = g % 2 ? this.anywhere() : paths.nearest(...jitter(spot(MARKETS[g % MARKETS.length]), 45, rng));
      const [cx, cz] = paths.middle(from);
      if (!this.room(cx, cz, 1.15) || solids.keepOff(cx, cz, 2)) continue;
      const size = 2 + Math.floor(rng() * 2.4);
      const turn = rng() * TAU;
      for (let k = 0; k < size; k++) {
        const a = turn + (k / size) * TAU + (rng() - 0.5) * 0.3;
        const [x, z] = [cx + Math.cos(a) * 0.74, cz + Math.sin(a) * 0.74];
        this.stand(x, z, facing(x, z, cx, cz) + (rng() - 0.5) * 0.3, rng() < 0.7 ? PERSON.man : PERSON.elder);
      }
      // Nobody walks through the middle of a talk.
      this.places.add([{ kind: 'circle', x: cx, z: cz, r: 0.75 }]);
      g++;
    }
  }

  /** A square of open ground, on a lane more often than not. */
  private anywhere(): number {
    const { rng } = this;
    const { lanes, open } = this.o.paths;
    const from = rng() < 0.65 ? lanes : open;
    return from[Math.floor(rng() * from.length)];
  }

  /** People and animals that stand about: where a market is at its liveliest. */
  standing(): Array<{ x: number; z: number }> {
    return [...this.standers, ...this.beasts].map((p) => p.w);
  }

  /** A walk of fair length from there to the goal of the field, or null. */
  private wayFrom(from: number, f: Int32Array): XZ[] | null {
    const far = (f[from] / 5) * 3;
    return f[from] < 0 || far < 45 || far > 640 ? null : rounded(this.o.paths.way(from, f), 1);
  }

  /**
   * The town is large and its people are few: those on the way far out of sight set
   * out again in the lanes around the visitor, never close before their eyes.
   */
  private gather(eye: Vector3, ahead: Vector3): void {
    const { rng } = this;
    const { paths } = this.o;
    const jump = Math.hypot(eye.x - this.was.x, eye.z - this.was.z) > 90;
    this.was.copy(eye);
    if (Math.hypot(eye.x, eye.z) > 1300) return;
    let moves = jump ? this.people.length : 2;
    for (let i = 0; i < this.people.length && moves > 0; i++) {
      const p = this.people[(i + this.turn) % this.people.length];
      if (p.way.length && Math.hypot(p.w.x - eye.x, p.w.z - eye.z) < FAR) continue;
      moves--;
      for (let t = 0; t < (jump ? 400 : 60); t++) {
        const k = this.anywhere();
        const [x, z] = paths.middle(k);
        const [dx, dz] = [x - eye.x, z - eye.z];
        const d = Math.hypot(dx, dz);
        // Closer together near the visitor.
        if (d > FAR * 0.86 || d < 10 || rng() > 60 / d || (!jump && d < 120 && dx * ahead.x + dz * ahead.z > 0.3 * d)) continue;
        if (this.passing(x, z)) continue;
        const way = this.wayFrom(k, this.fields[Math.floor(rng() * this.fields.length)]);
        if (!way) continue;
        if (!this.traffic.setOut(p, way, 0, this.side(), false)) continue;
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

  /** Fairly level ground. */
  private roomy(x: number, z: number): boolean {
    const g = this.o.ground;
    return Math.hypot(g(x + 1.5, z) - g(x - 1.5, z), g(x, z + 1.5) - g(x, z - 1.5)) < 1.1;
  }

  private addBeasts(): void {
    const { rng } = this;
    const { quality, solids, paths } = this.o;
    const much = quality.animals / 90;
    const add = (kind: Kind, x: number, z: number, range: number, yaw = rng() * TAU, packed = false): void => {
      if (this.beasts.length >= quality.animals) return;
      const model = KINDS.indexOf(kind);
      const w = createWalker(rng(), 0.9 + rng() * 0.16);
      Object.assign(w, { x, z, yaw, stride: STRIDE[model] });
      const drawn = packed && kind === 'donkey' ? PACKED.donkey : model;
      this.beasts.push({ w, shape: BEAST_SHAPES[drawn], body: -1, model: drawn, tint: new Color().setHex(COATS[model][Math.floor(rng() * rng() * COATS[model].length)]), home: [x, z], range, goal: [x, z], wait: rng() * 14 });
      // Those that stay in their place are walked around.
      if (range === 0) this.places.add(roomOf(w, BEAST_SHAPES[drawn]));
    };
    // The pens where sheep were sold.
    for (const [px, py, r] of PENS) {
      const [cx, cz] = onMap(px, py);
      const n = Math.round(13 * much);
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + rng();
        const d = Math.sqrt((i + 0.4) / n) * (r * 0.6 - 2.4);
        const [x, z] = [cx + Math.cos(a) * d, cz + Math.sin(a) * d];
        if (this.room(x, z, 0.75)) add(i % 4 === 3 ? 'goat' : 'sheep', x, z, 1.6);
      }
    }
    const near = (id: MakkahPlaceId, spread: number, n: number, kind: Kind, gap: number, range: number): void => {
      const [cx, cz] = spot(id);
      const turn = rng() * TAU;
      for (let i = 0, tries = 0; i < n && tries < 400; tries++) {
        const [x, z] = jitter([cx, cz], spread, rng);
        if (!this.room(x, z, gap) || !this.roomy(x, z) || Math.hypot(x, z) < 60) continue;
        if (this.beasts.some((b) => Math.hypot(b.w.x - x, b.w.z - z) < gap * 2.4)) continue;
        add(kind, x, z, range, turn + (rng() - 0.5) * 1.6);
        i++;
      }
    };
    // Caravans at rest at the edges of the town, and the beasts of every day.
    near('hajun', 55, Math.round(5 * much), 'camel', 1.6, 0);
    near('masfala-pass', 60, Math.round(5 * much), 'camel', 1.6, 0);
    near('hazwara', 45, Math.round(3 * much), 'camel', 1.6, 0);
    near('ajyad-large', 60, Math.round(4 * much), 'horse', 1.6, 2);
    near('ibn-amir', 70, Math.round(8 * much), 'goat', 0.9, 6);
    near('masfala-pass', 90, Math.round(7 * much), 'goat', 0.9, 6);
    for (let i = 0, tries = 0; i < 9 * much && tries < 500; tries++) {
      // Donkeys wait beside a wall.
      const [x, z] = paths.middle(paths.open[Math.floor(rng() * paths.open.length)]);
      if (Math.hypot(x, z) > 420 || !this.room(x, z, 1.1) || !solids.keepOff(x, z, 2.2) || !this.roomy(x, z)) continue;
      add('donkey', x, z, 0, rng() * TAU, i % 2 === 1);
      i++;
    }
  }

  /** Camels in a string along the great road through the town, one north, one south. */
  private addCaravans(): void {
    const { rng } = this;
    const { paths, quality } = this.o;
    const [north, south] = [paths.nearest(...spot('malah-pass'), 2), paths.nearest(...spot('masfala-pass'), 2)];
    let need = 2;
    let field = paths.field(south, 2);
    if (field[north] < 0) {
      need = 1;
      field = paths.field(south);
    }
    if (field[north] < 0) return;
    const way = rounded(paths.way(north, field, need), 2);
    const blocked = (x: number, z: number, r: number): boolean => this.o.solids.hit(x, z, r) || this.apart.hit(x, z, r) || this.tracks.hit(x, z, r - 0.15);
    // Each on their own side of the way.
    const lines = [way, [...way].reverse()].map((w) => {
      const line = cleared(beside(w, LANE), blocked, CAMEL_ROOM, { cell: 0.7, pad: 14 }) ?? cleared(beside(w, LANE), blocked, 0.8, { cell: 0.55, pad: 30 });
      if (line) this.tracks.add(line.slice(1).map(([x, z], i) => stretch(line[i], [x, z], 0.65)));
      return line;
    });
    const length = quality.level === 'low' ? 4 : 6;
    for (const [k, start] of [0.4, 0.22].entries()) {
      const line = lines[k];
      if (!line) continue;
      const track = new Track(line);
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

  update(ctx: FrameContext): void {
    const { dt, camera, time, sky } = ctx;
    const eye = camera.position;
    const want = bustle(sky.hour);
    // After a jump in time everyone is where the new hour finds them.
    this.lively = this.lively < 0 || Math.abs(want - this.lively) > 0.4 ? want : damp(this.lively, want, 0.8, dt);
    this.gather(eye, camera.getWorldDirection(this.ahead));
    const { traffic } = this;
    traffic.begin(eye.x, eye.z, eye.y - 1.7 - this.o.ground(eye.x, eye.z));
    for (const p of this.people) {
      p.body = -1;
      if (p.w.fade > 0.1) traffic.enter(p, PERSON_SHAPE);
    }
    for (const p of this.standers) if (p.w.fade > 0.1) traffic.enter(p, PERSON_SHAPE);
    for (const b of this.beasts) traffic.enter(b, b.shape);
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
      if (Math.abs(w.x - eye.x) + Math.abs(w.z - eye.z) < 560) this.crowd.add(p.model, w, p.tint);
    }
    for (const p of this.standers) {
      const { w } = p;
      w.fade += ((p.rank < this.lively ? 1 : 0) - w.fade) * fade;
      if (w.fade < 0.02 && p.rank >= this.lively) continue;
      stride(w, 0, dt);
      if (Math.abs(w.x - eye.x) + Math.abs(w.z - eye.z) < 560) this.crowd.add(p.model, w, p.tint);
    }
    this.herd.begin(camera, time);
    for (const c of this.caravans) this.wander(c, eye, dt);
    const awake = sky.day > 0.3;
    for (const b of this.beasts) {
      const { w } = b;
      stride(w, b.range > 0 && awake ? traffic.graze(b, dt) : 0, dt);
      if (Math.abs(w.x - eye.x) + Math.abs(w.z - eye.z) < 900) this.herd.add(b.model, w, b.tint);
    }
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

  dispose(): void {
    this.crowd.dispose();
    this.herd.dispose();
    this.prints.dispose();
    this.object.clear();
  }
}

function jitter([x, z]: XZ, spread: number, rng: () => number): [number, number] {
  const a = rng() * TAU;
  const r = Math.sqrt(rng()) * spread;
  return [x + Math.cos(a) * r, z + Math.sin(a) * r];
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

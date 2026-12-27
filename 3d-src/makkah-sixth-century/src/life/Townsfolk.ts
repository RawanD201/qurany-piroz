/**
 * The people and animals of the town on an ordinary day: walkers in the lanes, buyers and
 * sellers in the markets, talk at the corners, caravans of camels passing through, flocks
 * in the pens of the sheep market, donkeys, goats and horses. Everyone is faceless and in
 * undyed cloth, and nobody stands for anyone known by name. The sanctuary is left empty.
 * By day they are many, fewer in the heat of noon, and hardly anyone walks at night.
 * ARTISTIC RECONSTRUCTION.
 */
import { Color, Group, Vector3 } from 'three';
import { TAU, damp, mulberry32, smoothstep, wrapAngle } from '../core/math';
import type { FrameContext, QualityProfile } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { Company, type Walker, animalModel, createWalker, personModels, personStride, stride } from '../figures/Company';
import { camelWithPack, donkeyWithPack } from '../figures/loads';
import { Footprints } from '../figures/Footprints';
import { PERSON, UNDYED } from '../figures/people';
import { MAKKAH_PLACES, type MakkahPlaceId } from '../world/makkahPlaces';
import { PENS, onMap } from '../world/town/makkahExtras';
import { type Paths, Track, type XZ, rounded } from './paths';

interface Person {
  w: Walker;
  model: number;
  tint: Color;
  /** The way walked to and fro; empty for those who stand. */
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

interface Beast {
  w: Walker;
  model: number;
  tint: Color;
  home: XZ;
  range: number;
  goal: [number, number];
  wait: number;
}

interface Caravan {
  track: Track;
  /** How far its head has come. */
  s: number;
  walkers: Array<{ w: Walker; model: number; tint: Color; behind: number; person: boolean }>;
}

const KINDS = ['camel', 'sheep', 'goat', 'donkey', 'horse'] as const;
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
  /** Whether something stands there. */
  busy: (x: number, z: number, r: number) => boolean;
}

export class Townsfolk {
  readonly object = new Group();
  readonly people: Person[] = [];
  readonly beasts: Beast[] = [];
  readonly caravans: Caravan[] = [];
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
    const { quality, uniforms, ground, paths } = o;
    const { rng } = this;
    const { level } = quality;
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
    const tint = (): Color => new Color().setHex(UNDYED[Math.floor(rng() * UNDYED.length)]).multiplyScalar(0.8 + rng() * 0.25);
    const anyone = (): number => {
      const r = rng();
      return r < 0.42 ? PERSON.man : r < 0.74 ? PERSON.woman : r < 0.87 ? PERSON.elder : r < 0.94 ? PERSON.bearer : PERSON.jar;
    };
    const person = (x: number, z: number, yaw: number, model = anyone()): Person => {
      const w = createWalker(rng(), 0.93 + rng() * 0.12);
      Object.assign(w, { x, z, yaw });
      const p: Person = { w, model, tint: tint(), way: [], at: 0, back: false, side: 0, speed: 0, wait: 0, rank: 0 };
      this.people.push(p);
      return p;
    };
    const facing = (ax: number, az: number, bx: number, bz: number): number => Math.atan2(bx - ax, bz - az);
    const N = quality.people;

    // Buyers and sellers, close to the stalls.
    for (let i = 0, tries = 0; i < N * 0.3 && tries < 6000; tries++) {
      const [mx, mz] = spot(MARKETS[i % MARKETS.length]);
      const a = rng() * TAU;
      const r = Math.sqrt(rng()) * 32;
      const [x, z] = [mx + Math.cos(a) * r, mz + Math.sin(a) * r];
      if (o.busy(x, z, 0.35) || !o.busy(x, z, 1.5) || !this.roomy(x, z) || Math.hypot(x, z) < 58) continue;
      // Toward whatever stands nearest.
      let yaw = 0;
      for (let k = 0; k < 12; k++) {
        const b = (k / 12) * TAU;
        if (o.busy(x + Math.sin(b) * 1.5, z + Math.cos(b) * 1.5, 0.1)) {
          yaw = b;
          break;
        }
      }
      person(x, z, yaw + (rng() - 0.5) * 0.5);
      i++;
    }
    // Two or three talking.
    for (let g = 0, tries = 0; this.people.length < N * 0.48 && tries < 800; tries++) {
      const from = g % 2 ? this.anywhere() : paths.nearest(...jitter(spot(MARKETS[g % MARKETS.length]), 45, rng));
      const [cx, cz] = paths.middle(from);
      if (o.busy(cx, cz, 1.4)) continue;
      const size = 2 + Math.floor(rng() * 2.4);
      const turn = rng() * TAU;
      for (let k = 0; k < size; k++) {
        const a = turn + (k / size) * TAU + (rng() - 0.5) * 0.3;
        const [x, z] = [cx + Math.cos(a) * 0.74, cz + Math.sin(a) * 0.74];
        person(x, z, facing(x, z, cx, cz) + (rng() - 0.5) * 0.3, rng() < 0.7 ? PERSON.man : PERSON.elder);
      }
      g++;
    }
    // Everyone else is on the way to somewhere, or back.
    for (let tries = 0; this.people.length < N && tries < 9000; tries++) {
      const from = this.anywhere();
      const way = this.wayFrom(from, fields[Math.floor(Math.pow(rng(), 1.3) * fields.length)]);
      if (!way) continue;
      const p = person(0, 0, 0);
      p.speed = 0.95 + rng() * 0.45;
      p.side = (rng() - 0.5) * 1.1;
      this.setOut(p, way, rng());
    }
    // Who is abroad at quiet hours has nothing to do with who was made first.
    const order = this.people.map((_, i) => i).sort((a, b) => ((a * 7919) % 1009) - ((b * 7919) % 1009));
    order.forEach((i, k) => (this.people[i].rank = (k + 0.5) / order.length));

    this.addBeasts();
    this.addCaravans();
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
    return [...this.people.filter((p) => !p.way.length), ...this.beasts].map((p) => p.w);
  }

  /** A walk of fair length from there to the goal of the field, or null. */
  private wayFrom(from: number, f: Int32Array): XZ[] | null {
    const far = (f[from] / 5) * 3;
    return f[from] < 0 || far < 45 || far > 640 ? null : rounded(this.o.paths.way(from, f), 1);
  }

  /** Puts someone on a way, `along` of it already behind them. */
  private setOut(p: Person, way: XZ[], along: number): void {
    const { rng } = this;
    p.way = way;
    p.back = rng() < 0.5;
    p.wait = 0;
    p.at = Math.min(way.length - 2, Math.floor(along * (way.length - 1)));
    const [a, b] = p.back ? [way[p.at + 1], way[p.at]] : [way[p.at], way[p.at + 1]];
    const t = rng();
    Object.assign(p.w, { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), gait: 1, stride: personStride(p.speed) });
    if (!p.back) p.at++;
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
    let moves = jump ? this.people.length : 1;
    for (let i = 0; i < this.people.length && moves > 0; i++) {
      const p = this.people[(i + this.turn) % this.people.length];
      if (!p.way.length || Math.hypot(p.w.x - eye.x, p.w.z - eye.z) < FAR) continue;
      moves--;
      for (let t = 0; t < (jump ? 400 : 60); t++) {
        const k = this.anywhere();
        const [x, z] = paths.middle(k);
        const [dx, dz] = [x - eye.x, z - eye.z];
        const d = Math.hypot(dx, dz);
        // Closer together near the visitor.
        if (d > FAR * 0.86 || d < 10 || rng() > 60 / d || (!jump && d < 120 && dx * ahead.x + dz * ahead.z > 0.3 * d)) continue;
        const way = this.wayFrom(k, this.fields[Math.floor(rng() * this.fields.length)]);
        if (!way) continue;
        this.setOut(p, way, 0);
        p.w.fade = jump ? p.w.fade : 0;
        break;
      }
    }
    this.turn = (this.turn + 7) % this.people.length;
  }

  /** Fairly level ground. */
  private roomy(x: number, z: number): boolean {
    const g = this.o.ground;
    return Math.hypot(g(x + 1.5, z) - g(x - 1.5, z), g(x, z + 1.5) - g(x, z - 1.5)) < 1.1;
  }

  private addBeasts(): void {
    const { rng } = this;
    const { quality, busy, paths } = this.o;
    const much = quality.animals / 90;
    const add = (kind: (typeof KINDS)[number], x: number, z: number, range: number, yaw = rng() * TAU): void => {
      if (this.beasts.length >= quality.animals) return;
      const model = KINDS.indexOf(kind);
      const w = createWalker(rng(), 0.9 + rng() * 0.16);
      Object.assign(w, { x, z, yaw, stride: STRIDE[model] });
      this.beasts.push({ w, model, tint: new Color().setHex(COATS[model][Math.floor(rng() * rng() * COATS[model].length)]), home: [x, z], range, goal: [x, z], wait: rng() * 14 });
    };
    // The pens where sheep were sold.
    for (const [px, py, r] of PENS) {
      const [cx, cz] = onMap(px, py);
      const n = Math.round(13 * much);
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + rng();
        const d = Math.sqrt((i + 0.4) / n) * (r * 0.6 - 2.4);
        add(i % 4 === 3 ? 'goat' : 'sheep', cx + Math.cos(a) * d, cz + Math.sin(a) * d, 1.6);
      }
    }
    const near = (id: MakkahPlaceId, spread: number, n: number, kind: (typeof KINDS)[number], gap: number, range: number): void => {
      const [cx, cz] = spot(id);
      const turn = rng() * TAU;
      for (let i = 0, tries = 0; i < n && tries < 400; tries++) {
        const [x, z] = jitter([cx, cz], spread, rng);
        if (busy(x, z, gap) || !this.roomy(x, z) || Math.hypot(x, z) < 60) continue;
        if (this.beasts.some((b) => Math.hypot(b.w.x - x, b.w.z - z) < gap * 1.7)) continue;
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
      if (Math.hypot(x, z) > 420 || busy(x, z, 1.1) || !busy(x, z, 2.2) || !this.roomy(x, z)) continue;
      add('donkey', x, z, 0);
      if (i % 2) this.beasts[this.beasts.length - 1].model = PACKED.donkey;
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
    const length = quality.level === 'low' ? 4 : 6;
    for (const [k, start] of [0.4, 0.22].entries()) {
      const track = new Track(k ? [...way].reverse() : way);
      const walkers: Caravan['walkers'] = [];
      const undyed = (): Color => new Color().setHex(UNDYED[Math.floor(rng() * UNDYED.length)]).multiplyScalar(0.85 + rng() * 0.2);
      walkers.push({ w: createWalker(rng()), model: PERSON.man, tint: undyed(), behind: 0, person: true });
      for (let i = 0; i < length; i++) {
        const w = createWalker(rng(), 0.95 + rng() * 0.12);
        w.stride = STRIDE[0];
        walkers.push({ w, model: i % 4 === 3 ? 0 : PACKED.camel, tint: new Color().setHex(COATS[0][Math.floor(rng() * 4)]), behind: 3.4 + i * 5.4, person: false });
      }
      walkers.push({ w: createWalker(rng()), model: PERSON.bearer, tint: undyed(), behind: 3.4 + length * 5.4 - 1.2, person: true });
      for (const m of walkers) m.w.gait = 1;
      this.caravans.push({ track, s: track.length * start, walkers });
    }
  }

  update(ctx: FrameContext): void {
    const { dt, camera, time, sky } = ctx;
    const eye = camera.position;
    const want = bustle(sky.hour);
    // After a jump in time everyone is where the new hour finds them.
    this.lively = this.lively < 0 || Math.abs(want - this.lively) > 0.4 ? want : damp(this.lively, want, 0.8, dt);
    this.gather(eye, camera.getWorldDirection(this.ahead));
    this.crowd.begin(camera, time);
    for (const p of this.people) {
      const { w } = p;
      w.fade += ((p.rank < this.lively ? 1 : 0) - w.fade) * (1 - Math.exp(-2 * Math.max(dt, 0.001)));
      if (w.fade < 0.02 && p.rank >= this.lively) continue;
      const moved = p.way.length ? this.walk(p, dt) : 0;
      stride(w, moved, dt);
      if (Math.abs(w.x - eye.x) + Math.abs(w.z - eye.z) < 560) this.crowd.add(p.model, w, p.tint);
    }
    this.herd.begin(camera, time);
    const at = { x: 0, z: 0, yaw: 0 };
    for (const c of this.caravans) {
      c.s += dt * 1.05;
      const tail = c.walkers[c.walkers.length - 1].behind;
      if (c.s > c.track.length + tail) c.s = 0;
      for (const m of c.walkers) {
        const s = c.s - m.behind;
        const { w } = m;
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
    for (const b of this.beasts) {
      const { w } = b;
      let moved = 0;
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
      if (Math.abs(w.x - eye.x) + Math.abs(w.z - eye.z) < 900) this.herd.add(b.model, w, b.tint);
    }
    this.crowd.end();
    this.herd.end();
    this.prints.hazed.value = 1 - sky.day;
    this.prints.update();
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
    this.object.clear();
  }
}

function jitter([x, z]: XZ, spread: number, rng: () => number): [number, number] {
  const a = rng() * TAU;
  const r = Math.sqrt(rng()) * spread;
  return [x + Math.cos(a) * r, z + Math.sin(a) * r];
}

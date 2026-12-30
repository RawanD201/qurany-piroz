/** Among his people: the sky, his father, the images, the fire, the man with kingship, the leaving. ARTISTIC beyond the words of the verses. */
import { type BufferGeometry, Vector3 } from 'three';
import { box, jar, mud, pole } from '../../build/kit';
import { createRng } from '../../core/noise';
import { clamp01, lerp } from '../../core/math';
import type { Heavens } from '../../core/types';
import type { Flames } from '../../gfx/flames';
import { seenAt } from '../../gfx/stars/stars';
import type { XZ } from '../../world/layout';
import { BEFORE_IDOLS, IDOLS } from '../../world/town/Idols';
import { BENCH_LIFT, FIRE, HOME, KING, RISE } from '../../world/town/plan';
import { type Kit, type ModelName, hex } from '../Kit';
import { flicker } from '../LightPool';
import { Scene, type SceneFrame, type Stage, ramp, swell } from '../Scene';
import { type Role, type Walk, column, ring } from '../Troupe';
import { PYRE_HEART, PYRE_R, Pyre } from '../props/pyre';
import { stone } from '../props/stones';

const DEG = Math.PI / 180;
/** Heading of someone who looks toward a compass direction (degrees from north, clockwise). */
export const facing = (az: number): number => Math.atan2(Math.sin(az * DEG), -Math.cos(az * DEG));
const skyDir = (out: Vector3, elev: number, az: number): Vector3 => out.set(Math.sin(az * DEG) * Math.cos(elev * DEG), Math.sin(elev * DEG), -Math.cos(az * DEG) * Math.cos(elev * DEG));

// ---------------------------------------------------------------------------
// The star, the moon and the sun (6:75-79)
// ---------------------------------------------------------------------------

/** Where the star is among the others: right ascension (hours), declination (degrees). No star of the maps is meant: the Quran does not name it. */
export const THE_STAR = [10.46, 36.7] as const;
/** Star time (hours) through the chapter: the whole sky goes down with the star, comes up with the moon, and goes down with it again. */
export const starTime = (t: number): number => {
  if (t < 14.4) return lerp(16.2, 18.45, clamp01(t / 14.4));
  if (t < 22.5) return lerp(18.45, 20.1, (t - 14.4) / 8.1);
  if (t < 40) return lerp(3.1, 4.6, clamp01((t - 22.5) / 6.8));
  return 17.6;
};

class TheHeavens extends Scene {
  override readonly heavens: Heavens = {
    star: { dir: new Vector3(), power: 1 },
    moon: { dir: new Vector3(0, -1, 0), power: 0 },
    turn: { latitude: 31.5, north: 0, hour: starTime(0) },
  };

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const roles: Role[] = [
      {
        model: 'ibrahim', x: RISE.x, z: RISE.z, face: facing(318),
        turns: [
          { at: 15, model: 'ibrahim', face: facing(96) },
          { at: 22.5, model: 'ibrahim', face: facing(256) },
          { at: 30, model: 'ibrahim', face: facing(68) },
          { at: 44, model: 'ibrahim', face: facing(291) },
          { at: 49, model: 'ibrahim', face: facing(150) },
          { at: 56, model: 'ibrahimPraying', face: facing(150) },
        ],
      },
      // His people, to whom he speaks when the sun has gone down (6:78).
      ...ring({ x: RISE.x + 5, z: RISE.z + 9 }, 0, 3.4, { n: 8, seed: 678, face: RISE, apart: 1.1 }).map((r): Role => ({ ...r, seen: [48.6, 999] })),
    ];
    this.people(roles, 676);
  }

  protected play({ t, night }: SceneFrame): void {
    const { star, moon, turn } = this.heavens;
    turn.hour = starTime(t);
    seenAt(...THE_STAR, turn, star.dir);
    star.power = 1 - ramp(t, 14.3, 15);
    // Low enough to be seen below the verse on a phone.
    if (t < 22.5) skyDir(moon.dir, lerp(-2.4, 13.5, clamp01((t - 15) / 7.5)), lerp(92, 99, clamp01((t - 15) / 7.5)));
    else skyDir(moon.dir, lerp(12.5, -2.2, clamp01((t - 22.5) / 6.8)), lerp(254, 259, clamp01((t - 22.5) / 6.8)));
    moon.power = t > 15 && t < 29.8 ? 1 : 0;
    this.sound.crickets = 0.7 * night;
    this.sound.birds = 0.7 * swell(t, 30, 34, 44, 47);
    this.sound.wind = 0.25;
  }
}

// ---------------------------------------------------------------------------
// His father (19:41-48)
// ---------------------------------------------------------------------------

const YARD = { x: HOME.x - 0.4, z: HOME.z + 0.8 };

class HisFather extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(1942);
    const y = stage.ground(YARD.x, YARD.z);
    // A mat to sit on, and on a low ledge by the wall one of the images of his people.
    this.put('cloth', [mud({ w: 3.6, d: 2.4, radius: 0.06, wobble: 0.03, step: 0.5, rings: [[0, 0], [0.01, 0.018], [0.06, 0.024]] }, 0, 0, 0, 0.06, hex(0xa38d6b))], YARD.x + 0.9, YARD.z);
    this.put('adobe', [box(1.5, 0.62, 0.6, 0, 0, 0, 0, hex(0xb39b74))], YARD.x - 2.6, YARD.z - 2.4, { yaw: Math.PI / 2 });
    this.put('stone', [stone(0, 0, 0, [0.16, 0.42, 0.14], rng, hex(0x8a7d6b), 4)], YARD.x - 2.6, YARD.z - 2.4, { y: y + 0.6 });
    this.put('clay', [jar(1, 0, 0, 0, 0.8, 1, hex(0xa8764e)), jar(0, 0.62, 0, 0.2, 0.66, 2, hex(0x9c6b46)), jar(2, 1.1, 0, -0.1, 0.5, 0.4, hex(0x8c6040))], YARD.x + 3.4, YARD.z - 2.9);
    const father: XZ = { x: YARD.x - 0.3, z: YARD.z };
    const son: XZ = { x: YARD.x + 1.75, z: YARD.z + 0.12 };
    const roles: Role[] = [
      { model: 'elderSeated', ...father, face: son, tint: 0x9d8a6b, turns: [{ at: 35.4, model: 'elder', face: { x: YARD.x + 3.6, z: YARD.z + 0.8 } }, { at: 50, model: 'elder', face: facing(300) }] },
      {
        model: 'ibrahim', x: YARD.x + 13, z: YARD.z + 1.6, face: father,
        walks: [
          { at: -1, points: [{ x: YARD.x + 13, z: YARD.z + 1.6 }, { x: YARD.x + 7.4, z: YARD.z + 1.6 }, { x: son.x + 1.4, z: son.z + 0.6 }, son], speed: 1.2 },
          { at: 35.9, points: [son, { x: son.x + 0.9, z: son.z + 0.3 }], speed: 0.6 },
          { at: 47.2, points: [{ x: son.x + 0.9, z: son.z + 0.3 }, { x: YARD.x + 7.4, z: YARD.z + 1.6 }, { x: YARD.x + 13.5, z: YARD.z + 1.8 }, { x: YARD.x + 15, z: YARD.z + 14 }], speed: 1.05 },
        ],
        turns: [{ at: 11.9, model: 'ibrahimSeated', face: father }, { at: 35.6, model: 'ibrahim', face: father }],
      },
      { model: 'packed donkey', x: YARD.x + 5.2, z: YARD.z + 4.6, face: 2.4 },
      ...ring({ x: YARD.x + 2, z: YARD.z + 5 }, 0, 1.8, { n: 3, seed: 19, models: ['goat', 'sheep'], face: 1.2, apart: 1.2 }),
    ];
    this.people(roles, 1941);
  }

  protected play({ t, night }: SceneFrame): void {
    this.sound.birds = 0.5 * (1 - night);
    this.sound.flock = 0.18;
    this.sound.crickets = 0.4 * ramp(t, 46, 58);
  }
}

// ---------------------------------------------------------------------------
// In the court of the images
// ---------------------------------------------------------------------------

/** Bowls and bread before the images (37:91). */
function offerings(): { bowls: BufferGeometry[]; bread: BufferGeometry[] } {
  const rng = createRng(3791);
  const bowls: BufferGeometry[] = [];
  const bread: BufferGeometry[] = [];
  for (const [i, p] of IDOLS.entries()) {
    bowls.push(jar(2, p.x + (i ? 0.75 : 1.15), 0, -59.05 + rng() * 0.05, 0.3 + rng() * 0.08, rng() * 6, hex(0x9c6b46), 14));
    for (let k = 0; k < 4; k++) bread.push(mud({ w: 0.24, d: 0.22, radius: 0.1, wobble: 0.01, step: 0.2, rings: [[0, 0], [0.01, 0.02], [0.05, 0.035]] }, p.x - (i ? 0.75 : 1.1) + rng() * 0.12, k * 0.034, -59.08 + rng() * 0.05, rng() * 3, hex(0xb98d55)));
  }
  return { bowls, bread };
}

/** Two bowls of fire on tall stands. */
const BOWLS: readonly XZ[] = [{ x: -4.4, z: -56.2 }, { x: 4.4, z: -56.2 }];

abstract class CourtScene extends Scene {
  protected readonly flames: Flames;
  private readonly bowlY: number;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const y = stage.floor(0, -45);
    const { bowls, bread } = offerings();
    for (const pieces of [bowls, bread]) this.put('clay', pieces, 0, 0, { y: y + BENCH_LIFT });
    for (const b of BOWLS) {
      this.put('wood', [0, 1, 2].map((i) => pole([Math.sin(i * 2.09) * 0.34, 0, Math.cos(i * 2.09) * 0.34], [Math.sin(i * 2.09 + 0.5) * 0.12, 1.12, Math.cos(i * 2.09 + 0.5) * 0.12], 0.032, 0.026, hex(0x5e4630))), b.x, b.z);
      this.put('clay', [jar(2, 0, 0, 0, 0.42, 0, hex(0x7d5a40), 20)], b.x, b.z, { y: y + 1.02 });
    }
    this.flames = this.fire(12);
    this.bowlY = y + 1.3;
  }

  /** The fires in the bowls, and their light on the images. */
  protected lamps(time: number, power: number, light: number): void {
    if (power <= 0.02) return;
    BOWLS.forEach((b, k) => {
      for (let i = 0; i < 3; i++) this.flames.add(b.x + Math.sin(i * 2.1 + k) * 0.08, this.bowlY, b.z + Math.cos(i * 2.1) * 0.08, (i ? 0.42 : 0.62) * power, i * 0.3 + k * 0.17);
      this.kit.lights.shine(b.x, this.bowlY + 0.75, b.z + 0.3, 36 * light * flicker(time, k));
    });
  }

  /** Dust where a stone has come down. */
  protected dust(x: number, y: number, z: number, count: number): void {
    this.kit.puffs.emit({ x, y, z, count, spread: 0.55, spreadY: 0.5, vel: [0, 0.35, 0.5], velSpread: 0.7, life: [2.4, 5], size: [0.5, 2.4], color: [0.6, 0.54, 0.46], kind: 0, thick: 0.4, ground: y - 0.8 });
  }
}

class TheIdols extends CourtScene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(2152);
    const he: XZ = { x: 1.3, z: -43.4 };
    const roles: Role[] = [];
    const low: readonly ModelName[] = ['prostrate', 'kneeling', 'womanKneeling', 'seated', 'prostrate', 'womanSeated', 'elderSeated', 'kneeling'];
    let i = 0;
    // Rows before the images, a lane left open in the middle.
    for (let row = 0; row < 4; row++) {
      for (let c = -4; c <= 4; c++) {
        const x = c * 1.95 + (row % 2) * 0.8 + (rng() - 0.5) * 0.5;
        const z = -55.4 + row * 2.3 + (rng() - 0.5) * 0.5;
        if (Math.abs(x - 1.2) < 1.35 || Math.abs(x) > 8.9 || rng() < 0.14) continue;
        const model = low[i++ % low.length];
        const at = 16 + rng() * 5;
        const up: ModelName = model.startsWith('woman') ? 'woman' : model.startsWith('elder') ? 'elder' : 'man';
        roles.push({ model, x, z, face: { x: x * 0.4, z: -60 }, seen: [-10, 45.8], turns: [rng() < 0.55 ? { at, model: up, face: he } : { at, model: model === 'prostrate' ? 'kneeling' : model, face: he }] });
      }
    }
    // Some come and go under the roofed walks.
    roles.push(...ring({ x: -11.6, z: -46 }, 0, 5, { n: 5, seed: 71, face: { x: 0, z: -58 }, accept: (x) => x < -10.8 && x > -13.4 }), ...ring({ x: 11.8, z: -44 }, 0, 6, { n: 5, seed: 72, face: he, accept: (x) => x > 10.9 && x < 13.6 }));
    roles.push({
      model: 'ibrahim', x: 1.9, z: -23, face: { x: 0, z: -59 },
      walks: [
        { at: -1, points: [{ x: 1.9, z: -23 }, { x: 1.6, z: -30 }, he], speed: 1.5 },
        // Afterwards, outside on the square under the open sky.
        { at: 45.9, points: [{ x: 3.4, z: -13 }, { x: 5.4, z: -7.6 }], speed: 0.9 },
      ],
      turns: [{ at: 24, model: 'ibrahimPointing', face: { x: -3, z: -59 } }, { at: 34, model: 'ibrahim', face: { x: -5, z: -52 } }, { at: 54.8, model: 'ibrahimPraying', face: facing(155) }],
    });
    // On the square, those who heard him.
    roles.push(...ring({ x: -5, z: -9 }, 1.5, 6, { n: 10, seed: 74, face: { x: 5.4, z: -7.6 }, apart: 1.3 }).map((r): Role => ({ ...r, seen: [45.9, 999] })));
    this.people(roles, 2653);
  }

  protected play({ t, time }: SceneFrame): void {
    this.lamps(time, 0.8, 0);
    this.sound.crowd = 0.35 + 0.3 * swell(t, 17, 20, 34, 40);
    this.sound.birds = 0.35;
    this.sound.fire = 0.08;
  }
}

/** Second at which each image is struck. */
export const BLOWS: ReadonlyArray<readonly [idol: number, at: number]> = [[1, 37], [2, 40.1], [3, 43.2], [4, 47.6], [5, 50.7], [6, 53.8]];

class TheBreaking extends CourtScene {
  private readonly fallen = new Set<number>();

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(3793);
    const he: XZ = { x: 0.6, z: -11 };
    // His ways are found among the pieces.
    for (const [n] of BLOWS) stage.idols?.set(n, 99);
    const roles: Role[] = [];
    // They leave him, turning their backs (37:90).
    for (const [i, r] of ring({ x: -0.6, z: -9.6 }, 2, 6.4, { n: 15, seed: 788, face: he, accept: (x, z) => !(x > 0.2 && Math.abs(z + 10.4) < 3.4), models: ['man', 'woman', 'torch', 'elder', 'man', 'woman', 'man'], apart: 1.2 }).entries()) {
      const at = 13.4 + rng() * 2.6;
      r.walks = [{ at, points: [{ x: r.x, z: r.z }, { x: r.x * 0.5 + 1, z: r.z * 0.4 + 6 }, { x: (i % 5) - 2, z: 22 }, { x: (i % 5) - 2, z: 70 }], speed: 1.25 + rng() * 0.2 }];
      r.seen = [-10, 40];
      roles.push(r);
    }
    const walks: Walk[] = [
      { at: 23.4, points: [he, { x: 0.8, z: -26 }, { x: 0.7, z: -38 }], speed: 2.1 },
      { at: 32.2, points: [{ x: 0.7, z: -47 }, { x: -2, z: -53.4 }, { x: IDOLS[1].x, z: BEFORE_IDOLS }], speed: 3.6 },
    ];
    const turns: Array<NonNullable<Role['turns']>[number]> = [];
    BLOWS.forEach(([n, at], i) => {
      if (i) {
        const from = IDOLS[BLOWS[i - 1][0]];
        const to = IDOLS[n];
        const far = Math.abs(to.x - from.x) > 4;
        walks.push({ at: BLOWS[i - 1][1] + 0.75, points: far ? [{ x: from.x, z: BEFORE_IDOLS }, { x: from.x + 1, z: -57.2 }, { x: to.x - 1, z: -57.2 }, { x: to.x, z: BEFORE_IDOLS }] : [{ x: from.x, z: BEFORE_IDOLS }, { x: (from.x + to.x) / 2, z: -57.7 }, { x: to.x, z: BEFORE_IDOLS }], speed: far ? 3.4 : 2.9 });
      }
      turns.push({ at: at - 0.75, model: 'ibrahimRaised', face: { x: IDOLS[n].x, z: -60 } }, { at: at - 0.18, model: 'ibrahimStriking', face: { x: IDOLS[n].x, z: -60 } }, { at: at + 0.7, model: 'ibrahim', face: { x: IDOLS[n].x, z: -60 } });
    });
    walks.push({ at: 56.2, points: [{ x: IDOLS[6].x, z: BEFORE_IDOLS }, { x: 7, z: -50 }, { x: 1.6, z: -36 }, { x: 1.2, z: -18 }], speed: 1.5 });
    roles.push({ model: 'ibrahim', ...he, face: facing(72), walks, turns });
    this.people(roles, 3788);
  }

  override restart(): void {
    this.fallen.clear();
  }

  protected play({ t, time, unseen, night }: SceneFrame): void {
    const { idols } = this.stage;
    for (const [n, at] of BLOWS) {
      idols?.set(n, t - at);
      if (t >= at + 0.25 && !this.fallen.has(n)) {
        this.fallen.add(n);
        const p = IDOLS[n];
        if (!unseen && t < at + 2) this.dust(p.x, this.stage.floor(p.x, -57) + 1, p.z + 0.4, 26);
      }
    }
    this.lamps(time, 1, 0.35 + 0.65 * night);
    this.sound.crickets = 0.5 * night;
    this.sound.crowd = 0.35 * (1 - ramp(t, 13, 23));
    this.sound.fire = 0.3 * ramp(t, 23, 30);
  }
}

class TheQuestion extends CourtScene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(2159);
    // The pieces lie there when they come.
    for (const [n] of BLOWS) stage.idols?.set(n, 99);
    const he: XZ = { x: 0.9, z: -51.2 };
    const roles: Role[] = [];
    // They come hurrying (37:94).
    const places = ring({ x: 0, z: -48.5 }, 0, 11, { n: 38, seed: 2160, apart: 1.25, face: { x: 0, z: -59 }, accept: (x, z) => Math.abs(x) < 9.2 && z > -54.8 && z < -37 && !(Math.abs(x - 0.9) < 1.5) });
    for (const [i, r] of places.entries()) {
      const from = { x: (rng() - 0.5) * 6, z: -14 + (i / places.length) * 22 };
      r.walks = [{ at: -11 + (i / places.length) * 8, points: [from, { x: (rng() - 0.5) * 4.6, z: -25 }, { x: (rng() - 0.5) * 5 + r.x * 0.2, z: -33 }, { x: r.x, z: r.z }], speed: 2.5 + rng() * 0.5 }];
      const second = rng() < 0.5;
      r.turns = [
        { at: 20 + rng() * 3, model: r.model, face: he },
        // They turn to themselves, then their heads sink (21:64-65).
        { at: 40.4 + rng() * 2.4, model: r.model, face: { x: r.x + (second ? 2 : -2), z: r.z + (rng() - 0.5) * 2 } },
        { at: 47.4 + rng() * 2.4, model: r.model, face: { x: he.x, z: he.z } },
      ];
      roles.push(r);
    }
    roles.push({
      model: 'ibrahim', x: 1.4, z: -20, face: he, seen: [18, 999],
      walks: [{ at: 18, points: [{ x: 1.2, z: -31 }, { x: 1.1, z: -40 }, he], speed: 1.9 }],
      turns: [{ at: 30, model: 'ibrahim', face: { x: -2, z: -44 } }, { at: 33.4, model: 'ibrahimPointing', face: { x: -0.1, z: -60 } }, { at: 40, model: 'ibrahim', face: { x: 1, z: -40 } }],
    });
    this.people(roles, 2161);
  }

  protected play({ t, time }: SceneFrame): void {
    for (const [n] of BLOWS) this.stage.idols?.set(n, 99);
    this.lamps(time, 0.25, 0);
    this.sound.crowd = 0.9 * ramp(t, 0, 3) * (1 - 0.55 * ramp(t, 28, 32)) * (1 - 0.6 * swell(t, 39, 41, 46, 48));
    this.sound.birds = 0.25;
  }
}

// ---------------------------------------------------------------------------
// The fire (21:68-70, 37:97-98)
// ---------------------------------------------------------------------------

class TheFire extends Scene {
  private readonly pyre: Pyre;
  private readonly blaze: Flames;
  private readonly tongues: Array<XZ & { size: number; r: number; seed: number }> = [];
  private readonly y: number;
  private smoke = 0;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(3798);
    this.y = stage.ground(FIRE.x, FIRE.z);
    this.pyre = new Pyre(kit);
    this.pyre.object.position.set(FIRE.x, this.y, FIRE.z);
    this.add(this.pyre.object);
    const n = kit.quality.level === 'high' ? 92 : kit.quality.level === 'medium' ? 64 : 36;
    for (let i = 0; i < n; i++) {
      const a = i * 2.399963;
      const r = PYRE_HEART + 0.7 + (PYRE_R - PYRE_HEART - 2) * Math.sqrt((i + 0.5) / n);
      this.tongues.push({ x: FIRE.x + Math.cos(a) * r, z: FIRE.z + Math.sin(a) * r, r, size: 2.1 + rng() * 2.4, seed: rng() });
    }
    this.blaze = this.fire(n);
    this.blaze.broad.value = 1;
    const roles: Role[] = [];
    // They bring wood from the town and go back for more.
    const way = [{ x: -128, z: 26 }, { x: -160, z: 44 }, { x: FIRE.x + 19, z: FIRE.z - 1 }, { x: FIRE.x + 11.5, z: FIRE.z }];
    for (const r of column(way, { n: 18, seed: 3799, models: ['bearer', 'man', 'bearer', 'packed donkey', 'bearer', 'jar'], speed: 1.35, width: 3.2, spread: 26, at: -52 })) roles.push({ ...r, seen: [-100, 15.6] });
    roles.push(...ring(FIRE, PYRE_R + 1.6, PYRE_R + 4.5, { n: 12, seed: 3801, models: ['man', 'hauling', 'man', 'bearer', 'elder'], face: FIRE, apart: 1.8, accept: (x) => x < FIRE.x + 9 }).map((r): Role => ({ ...r, seen: [-10, 15.6] })));
    // Later all of them stand about it.
    roles.push(...ring(FIRE, PYRE_R + 9.5, PYRE_R + 17.5, { n: 104, seed: 3802, face: FIRE, apart: 1.25, accept: (x, z) => Math.abs(z - FIRE.z) > 2.6 || x < FIRE.x }).map((r): Role => ({ ...r, seen: [15.2, 999] })));
    for (let i = 0; i < 5; i++) {
      const a = 0.5 + (i / 5) * Math.PI * 2;
      const at = (r: number): XZ => ({ x: FIRE.x + Math.cos(a) * r, z: FIRE.z + Math.sin(a) * r });
      roles.push({ model: 'torch', ...at(19), face: FIRE, seen: [15.2, 999], walks: [{ at: 18.6 + i * 0.3, points: [at(19), at(PYRE_R + 1.1)], speed: 1.5 }, { at: 26.5 + i * 0.2, points: [at(PYRE_R + 1.1), at(PYRE_R + 10)], speed: 1.8 }] });
    }
    roles.push({ model: 'ibrahim', ...FIRE, face: facing(96), seen: [33.2, 999], turns: [{ at: 43, model: 'ibrahimPraying', face: facing(96) }, { at: 52.4, model: 'ibrahim', face: facing(110) }] });
    this.people(roles, 3797);
  }

  protected play({ t, dt, time, night, unseen }: SceneFrame): void {
    const lit = ramp(t, 24.4, 31);
    const cool = ramp(t, 35.6, 40);
    const down = ramp(t, 51.5, 62);
    this.pyre.build(ramp(t, -14, 8), clamp01((t + 6) / 20), 0.15 * lit + 0.85 * down);
    this.blaze.cool.value = cool * (1 - 0.75 * down);
    this.blaze.power.value = 0.2 - 0.05 * swell(t, 33, 33.4, 35.6, 37) + 0.24 * cool * (1 - down);
    const rise = lit * (1 - 0.86 * down);
    this.tongues.forEach((f, i) => {
      // It catches at the edge and runs inward; for him it sinks and stands back.
      const own = clamp01(lit * 2.2 - (PYRE_R - f.r) * 0.16);
      const size = f.size * own * rise * (1 - 0.42 * cool) * (0.92 + 0.16 * Math.sin(time * 1.7 + i));
      if (size > 0.06) this.blaze.add(f.x, this.y + 0.35 + (0.5 + 0.75 * Math.max(0, 1 - Math.abs(f.r - 5.6) / 3)) * (1 - down), f.z, size, f.seed);
    });
    const glow = rise * (1 - 0.95 * cool) + 0.05 * down;
    // High over the heap, and less of it for the eye that stands within.
    const within = t > 33.2 && t < 52.4 ? 0.3 : 1;
    this.kit.lights.shine(FIRE.x, this.y + 11, FIRE.z, 1900 * within * glow * (0.35 + 0.65 * night) * flicker(time, 1), 0xff8a3a, 130);
    if (cool > 0.02) this.kit.lights.shine(FIRE.x + 0.4, this.y + 3.6, FIRE.z + 0.6, 15 * cool * (1 - down * 0.4), 0xbdd6ff, 30);
    this.smoke -= dt;
    if (!unseen && dt > 0 && lit > 0.05 && this.smoke <= 0) {
      this.smoke = 0.09;
      const a = Math.random() * Math.PI * 2;
      const r = 2 + Math.random() * 5;
      const c = 0.13 + 0.12 * cool;
      this.kit.puffs.emit({ x: FIRE.x + Math.cos(a) * r, y: this.y + 3.5 + 3 * rise, z: FIRE.z + Math.sin(a) * r, count: 1, spread: 1.2, spreadY: 0.8, vel: [0.4, 2.6 * rise + 0.5, 0], velSpread: 0.5, life: [6, 11], size: [2.4, 10], color: [c * (1 + 1.3 * glow), c * (1 + 0.45 * glow), c], kind: 1, thick: 0.5 * (0.4 + 0.6 * rise) });
    }
    this.sound.work = 0.8 * (1 - ramp(t, 12, 16));
    this.sound.crowd = 0.6 * (1 - ramp(t, 31, 36));
    this.sound.fire = Math.max(1.6 * rise * (1 - 0.85 * cool), 0.05);
    this.sound.rumble = 0.16 * rise * (1 - cool);
  }
}

// ---------------------------------------------------------------------------
// The one who had been given kingship (2:258)
// ---------------------------------------------------------------------------

const MID = (KING.z0 + KING.z1) / 2;
export const THRONE: XZ = { x: KING.x0 + 3.5, z: MID };

class TheKing extends Scene {
  private readonly flames: Flames;
  private readonly lamps: XZ[] = [{ x: KING.x0 + 3.2, z: MID - 3.6 }, { x: KING.x0 + 3.2, z: MID + 3.6 }];
  private readonly y: number;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    this.y = stage.floor(THRONE.x, THRONE.z);
    const seat = hex(0x6b4f33);
    // A plain high seat of wood on the dais.
    this.put('wood', [
      box(0.72, 0.1, 0.78, 0, 0.36, 0, 0, seat), box(0.1, 1.35, 0.78, -0.34, 0, 0, 0, seat),
      ...[-0.34, 0.34].flatMap((z) => [box(0.72, 0.08, 0.09, 0, 0.62, z, 0, seat), box(0.09, 0.66, 0.09, 0.31, 0, z, 0, seat)]),
      box(0.6, 0.12, 0.7, 0.62, 0, 0, 0, seat),
    ], THRONE.x, THRONE.z, { y: this.y + 0.48 });
    for (const l of this.lamps) {
      this.put('wood', [pole([0, 0, 0], [0, 1.25, 0], 0.045, 0.035, seat, 10)], l.x, l.z, { y: this.y + 0.48 });
      this.put('clay', [jar(2, 0, 0, 0, 0.3, 0, hex(0x7d5a40), 18)], l.x, l.z, { y: this.y + 1.66 });
    }
    this.flames = this.fire(4);
    const he: XZ = { x: KING.x0 + 13.4, z: MID + 0.2 };
    const roles: Role[] = [
      { model: 'enthroned', x: THRONE.x - 0.02, z: THRONE.z, face: Math.PI / 2, lift: 0.48, tint: 0xc4b496, fixed: true },
      { model: 'ibrahim', x: KING.x1 + 1, z: MID + 0.4, face: THRONE, walks: [{ at: -0.5, points: [{ x: KING.x1 + 1, z: MID + 0.4 }, he], speed: 1.35 }], turns: [{ at: 31, model: 'ibrahimPointing', face: facing(66) }, { at: 44.6, model: 'ibrahim', face: THRONE }] },
    ];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 2; i++) roles.push({ model: 'soldier', x: KING.x0 + 5.4 + i * 4.6, z: MID + s * 5.6, face: { x: KING.x0 + 12, z: MID } });
      for (let i = 0; i < 6; i++) roles.push({ model: (['man', 'elder', 'man'] as const)[i % 3], x: KING.x0 + 8 + i * 1.75 + (i % 2) * 0.3, z: MID + s * (7.1 + (i % 2) * 1.1), face: { x: KING.x0 + 10, z: MID }, turns: [{ at: 40 + i * 0.5, model: (['man', 'elder', 'man'] as const)[i % 3], face: THRONE }] });
    }
    this.people(roles, 2258);
  }

  protected play({ t, time, night }: SceneFrame): void {
    this.lamps.forEach((l, k) => {
      const p = 1 - ramp(t, 34, 44);
      for (let i = 0; i < 2; i++) this.flames.add(l.x + (i - 0.5) * 0.06, this.y + 1.88, l.z, 0.34 + 0.12 * i, k * 0.4 + i * 0.2);
      this.kit.lights.shine(l.x + 0.4, this.y + 2.6, l.z, (10 + 26 * night) * p * flicker(time, k));
    });
    this.sound.birds = 0.6 * ramp(t, 26, 38);
    this.sound.fire = 0.12;
    this.sound.crowd = 0.12 * (1 - ramp(t, 38, 42));
  }
}

// ---------------------------------------------------------------------------
// He leaves them (29:26, 37:99, 60:4)
// ---------------------------------------------------------------------------

class TheLeaving extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(6004);
    const he: XZ = { x: 0.8, z: -4 };
    const roles: Role[] = [];
    // His people before the court; behind him those who were with him.
    roles.push(...ring({ x: 0, z: -19 }, 0, 7.6, { n: 26, seed: 604, face: he, apart: 1.2, accept: (_x, z) => z < -14.5 && z > -24.5 }));
    const withHim: readonly ModelName[] = ['man', 'woman', 'elder', 'man', 'woman', 'man'];
    withHim.forEach((model, i) => {
      const x = -2.6 + i * 1.25 + (rng() - 0.5) * 0.4;
      const z = -0.6 + (i % 2) * 1.3;
      roles.push({ model, x, z, face: { x: 0, z: -18 }, seen: [-10, 23.8] });
    });
    roles.push({
      model: 'ibrahim', ...he, face: { x: 0, z: -18 },
      walks: [{ at: 23.9, points: [{ x: 12, z: 196 }, { x: 34, z: 292 }, { x: 60, z: 420 }], speed: 1.35 }],
    });
    // On the way out over the plain.
    const way = [{ x: 10, z: 187 }, { x: 34, z: 292 }, { x: 60, z: 420 }];
    for (const r of column(way, { n: 11, seed: 605, models: ['man', 'packed camel', 'woman', 'elder', 'packed donkey', 'woman', 'man', 'sheep', 'goat', 'sheep', 'packed camel'], speed: 1.33, width: 4.2, spread: 12, at: 23.9 })) {
      // Whoever follows later comes from farther back, rather than waiting among the others.
      const [walk] = r.walks ?? [];
      const [a, b] = walk.points;
      const back = ((walk.at - 23.9) * walk.speed) / Math.hypot(b.x - a.x, b.z - a.z);
      const from = { x: a.x - (b.x - a.x) * back, z: a.z - (b.z - a.z) * back };
      roles.push({ ...r, ...from, walks: [{ ...walk, at: 23.9, points: [from, ...walk.points] }], seen: [23.9, 999] });
    }
    this.people(roles, 6041);
  }

  protected play({ t, dt, unseen }: SceneFrame): void {
    if (!unseen && t > 24 && Math.random() < dt * 5) {
      const d = (t - 24) * 1.33;
      const z = 187 + d - Math.random() * 14;
      const x = 10 + (z - 187) * 0.23;
      this.kit.puffs.emit({ x, y: this.stage.ground(x, z) + 0.15, z, count: 1, spread: 1.6, spreadY: 0.1, vel: [0.2, 0.15, 0], velSpread: 0.25, life: [3, 5.5], size: [0.8, 3.4], color: [0.62, 0.5, 0.36], kind: 0, thick: 0.13, ground: 0 });
    }
    this.sound.crowd = 0.4 * (1 - ramp(t, 20, 25));
    this.sound.flock = 0.35 * ramp(t, 24, 28) * (1 - ramp(t, 44, 56));
    this.sound.birds = 0.4;
  }
}

export const theHeavens = (kit: Kit, stage: Stage): Scene => new TheHeavens(kit, stage);
export const hisFather = (kit: Kit, stage: Stage): Scene => new HisFather(kit, stage);
export const theIdols = (kit: Kit, stage: Stage): Scene => new TheIdols(kit, stage);
export const theBreaking = (kit: Kit, stage: Stage): Scene => new TheBreaking(kit, stage);
export const theQuestion = (kit: Kit, stage: Stage): Scene => new TheQuestion(kit, stage);
export const theFire = (kit: Kit, stage: Stage): Scene => new TheFire(kit, stage);
export const theKing = (kit: Kit, stage: Stage): Scene => new TheKing(kit, stage);
export const theLeaving = (kit: Kit, stage: Stage): Scene => new TheLeaving(kit, stage);

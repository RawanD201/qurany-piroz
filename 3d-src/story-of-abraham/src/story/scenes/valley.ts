/** In the valley without crops: the prayer for it, the clear test, the House, the call, and the peace upon him. ARTISTIC beyond the words of the verses. */
import { jar, paint, sack } from '../../build/kit';
import { createRng } from '../../core/noise';
import type { Flames } from '../../gfx/flames';
import type { XZ } from '../../world/layout';
import { VALLEY } from '../../world/land/lands';
import { type Kit, hex } from '../Kit';
import { flicker } from '../LightPool';
import { Scene, type SceneFrame, type Stage, ramp, swell } from '../Scene';
import { type Role, column } from '../Troupe';
import { hearth, tents } from '../props/camp';
import { HOUSE, HOUSE_YAW, House, ashlar } from '../props/house';
import { stone } from '../props/stones';
import { facing } from './people';

const H = VALLEY.house;

/** A point given as seen from the House: `lx` along its front, `lz` out from it. */
export function byHouse(lx: number, lz: number): XZ {
  const [s, c] = [Math.sin(HOUSE_YAW), Math.cos(HOUSE_YAW)];
  return { x: H.x + lx * c + lz * s, z: H.z - lx * s + lz * c };
}

abstract class WithHouse extends Scene {
  protected readonly house: House;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    this.house = new House(kit);
    // Its lowest course lies a little in the ground.
    const y = Math.min(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
      const p = byHouse((a * HOUSE.w) / 2, (b * HOUSE.d) / 2);
      return stage.ground(p.x, p.z);
    }));
    this.house.object.position.set(H.x, y - 0.12, H.z);
    this.add(this.house.object);
  }

  protected blocked(): void {
    for (const lz of [-3, 0, 3]) this.obstacles.push({ ...byHouse(0, lz), r: 6.2 });
  }
}

// ---------------------------------------------------------------------------
// The valley without crops (14:35-41)
// ---------------------------------------------------------------------------

const S = VALLEY.settling;

class BarrenValley extends Scene {
  private readonly flames: Flames;
  private readonly pot: XZ = { x: S.x + 5.4, z: S.z + 6.4 };

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const camp = tents(kit, [{ x: S.x - 2, z: S.z - 1, yaw: 0.95, scale: 1.05 }], (x, z) => stage.ground(x, z), 1437);
    this.add(camp.object);
    this.obstacles.push(...camp.obstacles);
    this.put('clay', [jar(1, 0, 0, 0, 0.7, 1, hex(0xa8764e)), jar(0, 0.62, 0, 0.25, 0.56, 2, hex(0x9c6b46))], S.x + 2.3, S.z - 1.7);
    this.put('cloth', [sack(0, 0, 0, 1, hex(0xa38c6c)), sack(0.62, 0, 0.2, 0.86, hex(0xb7a68a))], S.x + 1.2, S.z + 2.7);
    const h = hearth(14);
    for (const kind of ['stone', 'wood', 'clay'] as const) this.put(kind, h[kind], this.pot.x, this.pot.z);
    this.flames = this.fire(3);
    const he: XZ = { x: S.x + 9.4, z: S.z - 3.4 };
    this.people([
      { model: 'ibrahim', x: S.x + 4.2, z: S.z + 1.4, face: H, walks: [{ at: 1, points: [{ x: S.x + 4.2, z: S.z + 1.4 }, he], speed: 0.8 }], turns: [{ at: 12.4, model: 'ibrahimPraying', face: H }, { at: 36.4, model: 'ibrahim', face: H }, { at: 46.6, model: 'ibrahimPraying', face: H }] },
      { model: 'packed donkey', x: S.x - 5, z: S.z + 7, face: 1.2 },
      { model: 'packed camel', x: S.x - 9, z: S.z + 4.5, face: 0.6 },
    ], 1437);
  }

  protected play({ t, time, night }: SceneFrame): void {
    const y = this.stage.ground(this.pot.x, this.pot.z);
    const on = ramp(t, 42, 48);
    if (on > 0.02) {
      for (let i = 0; i < 3; i++) this.flames.add(this.pot.x + Math.sin(i * 2.1) * 0.14, y + 0.16, this.pot.z + Math.cos(i * 2.1) * 0.14, (0.44 + 0.14 * i) * on, i * 0.3);
      this.kit.lights.shine(this.pot.x, y + 0.9, this.pot.z, (8 + 34 * night) * on * flicker(time, 0));
    }
    this.sound.wind = 0.55;
    this.sound.fire = 0.12 * on;
  }
}

// ---------------------------------------------------------------------------
// The clear test (37:100-107): his son is not shown, nor the sacrifice
// ---------------------------------------------------------------------------

const O = VALLEY.offering;

class TheSacrifice extends Scene {
  private readonly flames: Flames;
  private readonly pot: XZ = { x: O.x + 15, z: O.z + 12 };

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(37102);
    this.put('stone', [
      stone(0, 0.1, 0, [1.9, 0.62, 1.35], rng, hex(0x6d625a), 4),
      stone(2.1, -0.05, 1.1, [0.7, 0.42, 0.6], rng, hex(0x5d544d), 3),
      stone(-1.9, -0.06, 1.3, [0.5, 0.34, 0.62], rng, hex(0x74695f), 3),
    ], O.x, O.z - 2.6, { yaw: 0.4 });
    this.obstacles.push({ x: O.x, z: O.z - 2.6, r: 2 });
    const h = hearth(37);
    for (const kind of ['stone', 'wood', 'clay'] as const) this.put(kind, h[kind], this.pot.x, this.pot.z);
    this.flames = this.fire(3);
    const by: XZ = { x: this.pot.x - 2.3, z: this.pot.z - 0.7 };
    const he: XZ = { x: O.x + 0.2, z: O.z };
    this.people([
      { model: 'ibrahimPraying', ...by, face: facing(75), seen: [-10, 11.6], turns: [] },
      { model: 'ibrahimSeated', ...by, face: this.pot, seen: [11.2, 23] },
      {
        model: 'ibrahim', ...he, face: facing(70), seen: [22.6, 999],
        turns: [{ at: 33.6, model: 'ibrahimKneeling', face: { x: O.x, z: O.z - 3 } }, { at: 41, model: 'ibrahim', face: facing(74) }, { at: 47.4, model: 'ibrahimPraying', face: facing(74) }],
      },
    ], 37102);
  }

  protected play({ t, time, night }: SceneFrame): void {
    const y = this.stage.ground(this.pot.x, this.pot.z);
    const on = 1 - 0.75 * ramp(t, 18, 26);
    for (let i = 0; i < 3; i++) this.flames.add(this.pot.x + Math.sin(i * 2.1) * 0.13, y + 0.16, this.pot.z + Math.cos(i * 2.1) * 0.13, (0.36 + 0.14 * i) * on, i * 0.3);
    this.kit.lights.shine(this.pot.x, y + 0.9, this.pot.z, (4 + 30 * night) * on * flicker(time, 0));
    this.sound.crickets = 0.3 * night;
    this.sound.wind = 0.35 + 0.35 * swell(t, 33, 36, 40, 42);
    this.sound.fire = 0.1 * on;
    this.sound.birds = 0.45 * ramp(t, 44, 52);
  }
}

// ---------------------------------------------------------------------------
// The House (2:127-129): Ishmael is not shown
// ---------------------------------------------------------------------------

class TheHouse extends WithHouse {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(2128);
    // Stones that have been brought, and clay to bed them in.
    const pile: XZ = byHouse(-10.6, 11.6);
    const blocks = Array.from({ length: 15 }, (_, i) => {
      const g = ashlar(0.86 + rng() * 0.2, 0.42, 0.8, i * 3.7, kit.fine ? 3 : 1);
      g.rotateY((rng() - 0.5) * 0.7);
      const row = i < 8 ? 0 : i < 13 ? 1 : 2;
      const n = i < 8 ? i : i < 13 ? i - 8 : i - 13;
      g.translate((n % 4) * 1.12 - 1.7 + row * 0.5, 0.2 + row * 0.43, Math.floor(n / 4) * 1.02 - 0.5 + rng() * 0.12);
      return paintStone(g, rng());
    });
    this.put('stone', blocks, pile.x, pile.z, { yaw: HOUSE_YAW + 0.3 });
    this.obstacles.push({ ...pile, r: 2.4 });
    const lay = byHouse(-4.3, HOUSE.d / 2 + 0.62);
    const from = byHouse(-9.2, 9.8);
    const wall = byHouse(-4.3, 0);
    const stand = byHouse(1.6, 12.5);
    this.people([
      // He walks over the place that has been shown to him (22:26).
      { model: 'ibrahim', ...byHouse(3, 15), face: H, seen: [-10, 11.7], walks: [{ at: 0.4, points: [byHouse(3, 15), byHouse(1.4, 7.6)], speed: 0.95 }] },
      {
        model: 'ibrahimCarrying', ...from, face: wall, seen: [11.6, 24.8],
        walks: [{ at: 11.9, points: [from, byHouse(-6, 8.6), lay], speed: 1.05 }, { at: 21.4, points: [lay, byHouse(-6, 8.6), from], speed: 1.15 }],
        turns: [{ at: 18.4, model: 'ibrahimLaying', face: wall }, { at: 20.8, model: 'ibrahim', face: wall }],
      },
      { model: 'ibrahimPraying', ...stand, face: H, seen: [24.4, 37] },
      { model: 'ibrahimPraying', ...byHouse(-7.4, 9), face: H, seen: [36.6, 48.8] },
      { model: 'ibrahim', ...byHouse(4.4, 17), face: H, seen: [48.4, 999], walks: [{ at: 52, points: [byHouse(4.4, 17), byHouse(2.4, 13)], speed: 0.8 }] },
    ], 2127);
    this.blocked();
  }

  protected play({ t, night }: SceneFrame): void {
    // In each picture it stands higher; the stone he lays is the next one of its course.
    this.house.raise(t < 11.8 ? 0 : t < 24.6 ? (t < 19.6 ? 1 : 1.026) : t < 36.8 ? 5 : t < 48.6 ? 9 : HOUSE.courses);
    this.sound.work = 0.28 * swell(t, 12, 13, 22, 24.5);
    this.sound.wind = 0.4;
    this.sound.crickets = 0.2 * night;
  }
}

/** Colours a stone like those in the walls. */
function paintStone(g: ReturnType<typeof ashlar>, r: number): ReturnType<typeof ashlar> {
  return paint(g, hex([0x7b7369, 0x6c655d, 0x8a8175][Math.floor(r * 3)]));
}

// ---------------------------------------------------------------------------
// The call (22:27-29)
// ---------------------------------------------------------------------------

/** The natural ways into the valley, found on its real relief: from the south, the north, the west and the north-east. */
const WAYS: ReadonlyArray<ReadonlyArray<XZ>> = [
  [[-240, 800], [-200, 680], [-140, 560], [-120, 440], [-100, 340], [-80, 220], [-34, 120], [-8, 44]],
  [[200, -680], [240, -560], [180, -440], [180, -320], [160, -200], [80, -80], [26, -34]],
  [[-680, -180], [-560, -180], [-480, -100], [-360, -40], [-240, 0], [-120, -20], [-32, -8]],
  [[500, -780], [420, -700], [320, -600], [200, -500], [184, -380], [178, -260], [120, -140], [40, -30]],
].map((w) => w.map(([x, z]) => ({ x, z })));

class TheCall extends WithHouse {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    this.house.raise(HOUSE.courses);
    this.blocked();
    const low = kit.quality.level === 'low';
    const roles: Role[] = [
      { model: 'ibrahim', ...byHouse(4, 13), face: facing(190), seen: [-10, 24], turns: [{ at: 3.4, model: 'ibrahimPraying', face: facing(190) }] },
    ];
    const folk = ['man', 'woman', 'ridden camel', 'man', 'elder', 'ridden camel', 'woman', 'man', 'ridden camel', 'packed camel'] as const;
    // On every way they are already coming, all along it.
    WAYS.forEach((w, k) => {
      const [n, at, spread] = ([[150, -470, 300], [26, -560, 540], [120, -450, 320], [20, -640, 620]] as const)[k];
      roles.push(...column(w, { n: Math.round(n * (low ? 0.4 : kit.quality.level === 'high' ? 1 : 0.7)), seed: 2227 + k, models: folk, speed: 1.35, width: 9, spread, at }).map((r): Role => ({ ...r, seen: [10.6, 999] })));
    });
    // Around the ancient House, with it on their left.
    const rng = createRng(2229);
    const n = low ? 40 : 96;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rng() * 0.1;
      const r = 10.6 + rng() ** 0.8 * 9.5;
      const pts = Array.from({ length: 27 }, (_, j) => ({ x: H.x + Math.cos(a + j * 0.24) * r, z: H.z - Math.sin(a + j * 0.24) * r }));
      roles.push({ model: (['man', 'woman', 'man', 'elder', 'man', 'woman'] as const)[i % 6], ...pts[0], seen: [34.4, 999], tint: [0xe4dccb, 0xd8ccb4, 0xcfc4ae, 0xe9e2d3][i % 4], walks: [{ at: 26 - rng() * 2, points: pts, speed: 0.95 + (r - 10.6) * 0.012 }] });
    }
    this.people(roles, 2227);
  }

  protected play({ t, dt, unseen }: SceneFrame): void {
    if (!unseen && t > 11 && t < 36 && Math.random() < dt * 9) {
      const w = t < 23 ? WAYS[0] : WAYS[2];
      const i = t < 23 ? 3 + Math.floor(Math.random() * 3) : 3 + Math.floor(Math.random() * 3);
      const f = Math.random();
      const x = w[i].x + (w[i + 1].x - w[i].x) * f + (Math.random() - 0.5) * 6;
      const z = w[i].z + (w[i + 1].z - w[i].z) * f;
      this.kit.puffs.emit({ x, y: this.stage.ground(x, z) + 0.2, z, count: 1, spread: 1.6, spreadY: 0.1, vel: [0.25, 0.2, 0], velSpread: 0.3, life: [4, 7], size: [1, 4.6], color: [0.6, 0.49, 0.36], kind: 0, thick: 0.15, ground: 0 });
    }
    this.sound.wind = 0.35;
    this.sound.crowd = 0.32 * ramp(t, 12, 20) + 0.2 * ramp(t, 34, 40);
    this.sound.flock = 0.12 * swell(t, 12, 16, 32, 36);
  }
}

// ---------------------------------------------------------------------------
// Peace be upon Abraham (37:109)
// ---------------------------------------------------------------------------

class Peace extends WithHouse {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    this.house.raise(HOUSE.courses);
    this.blocked();
    const far: XZ = { x: -58, z: 84 };
    const roles: Role[] = [
      { model: 'ibrahimKneeling', ...byHouse(0.6, 13.5), face: H, seen: [-10, 12.2] },
      { model: 'ibrahim', ...far, face: H, seen: [11.8, 23.6], walks: [{ at: 11, points: [{ x: far.x - 12, z: far.z + 9 }, far], speed: 1 }] },
      { model: 'ibrahimPraying', ...byHouse(5.6, 15), face: facing(78), seen: [23.2, 47.4], turns: [{ at: 35.4, model: 'ibrahim', face: facing(72) }] },
    ];
    // Those who come after him, in the place he had been shown (2:125, 26:84).
    const rng = createRng(26084);
    for (let row = 0; row < 6; row++) {
      const r = 14 + row * 2.1;
      const n = Math.round((kit.quality.level === 'low' ? 16 : 34) + row * 5);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + row * 0.07 + (rng() - 0.5) * 0.03;
        roles.push({ model: 'prostrate', x: H.x + Math.cos(a) * r, z: H.z + Math.sin(a) * r, face: H, seen: [46.8, 999], tint: [0xe4dccb, 0xd8ccb4, 0xcfc4ae, 0xe9e2d3][i % 4] });
      }
    }
    this.people(roles, 37109);
  }

  protected play({ t, night }: SceneFrame): void {
    this.sound.crickets = 0.3 * night;
    this.sound.wind = 0.4;
    this.sound.birds = 0.5 * ramp(t, 34, 42);
  }
}


export const barrenValley = (kit: Kit, stage: Stage): Scene => new BarrenValley(kit, stage);
export const theSacrifice = (kit: Kit, stage: Stage): Scene => new TheSacrifice(kit, stage);
export const theHouse = (kit: Kit, stage: Stage): Scene => new TheHouse(kit, stage);
export const theCall = (kit: Kit, stage: Stage): Scene => new TheCall(kit, stage);
export const peace = (kit: Kit, stage: Stage): Scene => new Peace(kit, stage);

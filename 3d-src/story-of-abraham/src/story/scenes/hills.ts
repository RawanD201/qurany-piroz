/** In the blessed land: the four birds, the honoured guests, and the evening above the town of Lot's people. ARTISTIC beyond the words of the verses. */
import { present, type Room } from '../../controls/solid/bodies';
import type { BufferGeometry, Mesh } from 'three';
import { box, jar, mud, paint } from '../../build/kit';
import { clamp01, lerp, smoothstep, wrapAngle } from '../../core/math';
import { roast } from '../../figures/roast';
import type { Flames } from '../../gfx/flames';
import type { XZ } from '../../world/layout';
import { HILLS } from '../../world/land/lands';
import { type Kit, hex } from '../Kit';
import { flicker } from '../LightPool';
import { Scene, type SceneFrame, type Stage, ramp, swell } from '../Scene';
import { type Role, ring } from '../Troupe';
import { Birds } from '../props/birds';
import { hearth, tents } from '../props/camp';
import { facing } from './people';

// ---------------------------------------------------------------------------
// The four birds (2:260)
// ---------------------------------------------------------------------------

const B = HILLS.birds;

interface Flight {
  from: [number, number, number];
  to: [number, number, number];
  at: number;
  seconds: number;
}

/** Room of a bird, on the ground and on the wing. */
const BIRD: Room = { shape: [[0, 0.14]], tall: 0.4 };

class FourBirds extends Scene {
  private readonly birds: Birds;
  /** Where each stands on the ground beside him. */
  private readonly spots: XZ[];
  private readonly flights: Flight[] = [];

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    this.birds = this.own(new Birds(kit, 1.45));
    this.add(this.birds.mesh);
    this.spots = [0.55, -0.35, 1.35, -1.15].map((a, i) => {
      const r = [1.75, 1.35, 1.5, 1.9][i];
      return { x: B.x + Math.sin(Math.PI + a) * r, z: B.z + Math.cos(Math.PI + a) * r };
    });
    // From each of the four hills one comes, in haste.
    [3, 0, 2, 1].forEach((h, i) => {
      const hill = HILLS.four[h];
      const l = Math.hypot(hill.x - B.x, hill.z - B.z);
      const d = Math.min(l, 150);
      const x = B.x + ((hill.x - B.x) / l) * d;
      const z = B.z + ((hill.z - B.z) / l) * d;
      const s = this.spots[i];
      this.flights.push({ from: [x, stage.ground(x, z) + 26 + i * 4, z], to: [s.x, stage.floor(s.x, s.z), s.z], at: 36.6 + [1.2, 0, 2.2, 3][i], seconds: 7.4 + i * 0.25 });
    });
    this.people([
      {
        model: 'ibrahimPraying', ...B, face: Math.PI,
        turns: [
          { at: 12.4, model: 'ibrahim', face: facing(20) },
          { at: 22.4, model: 'ibrahimKneeling', face: facing(8) },
          { at: 29, model: 'ibrahim', face: Math.PI },
          { at: 38.4, model: 'ibrahimPointing', face: facing(338) },
          { at: 47.6, model: 'ibrahim', face: Math.PI },
        ],
      },
    ], 2260);
  }

  private at(f: Flight, t: number, out: number[]): number[] {
    const u = clamp01((t - f.at) / f.seconds);
    // Fast on the way, slowing over the last of it.
    const k = 1 - (1 - u) ** 2.7;
    const fall = u ** 1.25;
    out[0] = lerp(f.from[0], f.to[0], k) + Math.sin(u * 5.2 + f.at) * 3 * (1 - k);
    out[2] = lerp(f.from[2], f.to[2], k) + Math.cos(u * 4.4 + f.at) * 3 * (1 - k);
    // Over the slopes that rise in between, not through them.
    const low = this.stage.ground(out[0], out[2]) + 1.4 * Math.sqrt(1 - u);
    const up = lerp(f.from[1], f.to[1], fall) + Math.sin(u * Math.PI) * 3.2 - low;
    out[1] = low + (up + Math.hypot(up, 1.6 * (1 - u))) / 2;
    return out;
  }

  protected play({ t, time }: SceneFrame): void {
    const p = [0, 0, 0];
    const q = [0, 0, 0];
    this.spots.forEach((s, i) => {
      const f = this.flights[i];
      const landed = f.at + f.seconds;
      if (t < 29 || t >= landed) {
        present.add(f, s.x, s.z, 0, BIRD, 1, this.stage.floor(s.x, s.z));
        // On the ground: small steps, and now and then a look down.
        const n = Math.floor(time * 0.55 + i * 0.37);
        const hop = smoothstep(0.7, 0.95, (time * 0.55 + i * 0.37) % 1);
        const turn = (k: number): number => Math.PI + [0.9, -0.5, 0.3, 0.2][i] + Math.sin(k * 2.3 + i * 2) * 0.8;
        const [a, b] = [turn(n), turn(n + 1)];
        const settle = 1 - smoothstep(landed, landed + 0.6, t);
        const open = t > 29 ? settle : 0;
        const peck = Math.max(0, Math.sin(time * 1.3 + i * 1.9)) ** 14 * 0.7 * (1 - open);
        this.birds.set(i, s.x, this.stage.floor(s.x, s.z) + Math.sin(hop * Math.PI) * 0.03, s.z, a + wrapAngle(b - a) * hop, peck, 0, open, time * 34);
        return;
      }
      if (t < f.at) {
        this.birds.set(i, 0, -50, 0, 0, 0, 0, 0, 0, 0);
        return;
      }
      this.at(f, t, p);
      present.add(f, p[0], p[2], 0, BIRD, 1, p[1]);
      this.at(f, t + 0.05, q);
      const [dx, dy, dz] = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      const flat = Math.hypot(dx, dz) || 1e-3;
      const end = smoothstep(landed - 1.3, landed, t);
      this.birds.set(i, p[0], p[1], p[2], Math.atan2(dx, dz), -Math.atan2(dy, flat) * (1 - end) - 0.65 * end * (1 - smoothstep(landed - 0.25, landed, t)), Math.sin(time * 1.7 + i) * 0.16 * (1 - end), 1, time * (30 + 10 * end) + i * 2);
    });
    this.birds.flush();
    this.sound.birds = 0.5 + 0.5 * swell(t, 39, 44, 50, 54);
    this.sound.wind = 0.3;
  }
}

// ---------------------------------------------------------------------------
// The honoured guests (51:24-30, 11:69-73)
// ---------------------------------------------------------------------------

/** The mat in the shade, and the mouth of the tent. */
const MAT: XZ = { x: 10.6, z: 40.4 };
const TENT = { x: 20.4, z: 48.6 };

class TheGuests extends Scene {
  private readonly dish: Mesh[] = [];
  private readonly flames: Flames;
  private readonly pot: XZ = { x: 25.5, z: 38.8 };
  private steam = 0;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const camp = tents(kit, [
      { ...TENT, yaw: Math.atan2(MAT.x - TENT.x, MAT.z - TENT.z), scale: 1.25 },
      { x: 33.5, z: 47.5, yaw: -1.9 },
      { x: 26.5, z: 62, yaw: -2.6, scale: 1.05 },
      { x: 40, z: 60, yaw: -2.3 },
    ], (x, z) => stage.ground(x, z), 5124);
    this.add(camp.object);
    this.obstacles.push(...camp.obstacles);
    const y = stage.ground(MAT.x, MAT.z);
    this.put('cloth', [this.drape(mud({ w: 5.4, d: 3.3, radius: 0.08, wobble: 0.05, step: 0.5, rings: [[0, 0], [0.012, 0.02], [0.08, 0.028]] }, 0, 0, 0, 0.35, hex(0xb7a27e)))], MAT.x, MAT.z);
    // Folded cloths to sit on, where the guests are: they themselves are not shown.
    this.put('cloth', [-1.45, 0, 1.45].map((d) => mud({ w: 0.9, d: 0.72, radius: 0.18, wobble: 0.02, step: 0.18, rings: [[0, 0.02], [0.05, 0], [0.11, 0.03], [0.13, 0.1]] }, -1.5 + d * 0.32, 0.02, d, 0.35 + d * 0.1, hex(0x8f7a5f))).map((g) => this.drape(g)), MAT.x, MAT.z);
    this.put('clay', [jar(1, 1.7, 0, -1.9, 0.62, 1, hex(0xa8764e)), jar(0, 2.3, 0, -1.6, 0.5, 2, hex(0x9c6b46)), jar(2, 1.2, 0, 0.95, 0.24, 0.4, hex(0x8c6040), 14)], MAT.x, MAT.z);
    for (const { g, color } of roast(kit.fine ? 0.9 : 1.6)) {
      const wooden = g.getAttribute('uv') !== undefined;
      this.dish.push(this.put(wooden ? 'wood' : 'clay', [wooden ? paint(g, color) : g], MAT.x + 0.15, MAT.z, { y: y + 0.075, yaw: 0.9 }));
    }
    const h = hearth(51);
    for (const kind of ['stone', 'wood', 'clay'] as const) this.put(kind, h[kind], this.pot.x, this.pot.z);
    this.put('wood', [box(1.1, 0.42, 0.5, 0, 0, 0, 0, hex(0x6b5238))], 23.4, 41.6, { yaw: 0.6 });
    this.flames = this.fire(4);
    const door: XZ = { x: 17.7, z: 46.2 };
    const host: XZ = { x: MAT.x + 1.75, z: MAT.z + 0.35 };
    const roles: Role[] = [
      {
        model: 'ibrahimSeated', x: 15.6, z: 44.6, face: MAT,
        walks: [
          { at: 6.4, points: [{ x: 15.6, z: 44.6 }, { x: 13.4, z: 42.3 }], speed: 1.2 },
          // Quietly to his household, and back with a roasted calf (51:26).
          { at: 11.6, points: [{ x: 13.4, z: 42.3 }, { x: 18.6, z: 41.4 }, { x: 23.6, z: 40.2 }], speed: 2.3 },
          { at: 17.4, points: [{ x: 23.6, z: 40.2 }, { x: 18, z: 41 }, { x: host.x + 0.2, z: host.z }], speed: 2.1 },
        ],
        turns: [{ at: 5.2, model: 'ibrahim', face: MAT }, { at: 16.8, model: 'ibrahimServing', face: MAT }, { at: 23.4, model: 'ibrahimLaying', face: MAT }, { at: 24.6, model: 'ibrahimSeated', face: { x: MAT.x - 2, z: MAT.z } }, { at: 47, model: 'ibrahim', face: { x: MAT.x - 2, z: MAT.z } }],
      },
      // His wife was standing there (11:71).
      { model: 'woman', ...door, face: MAT, tint: 0xb9a88c, walks: [{ at: 47.4, points: [door, { x: 15.4, z: 43.9 }], speed: 0.9 }] },
      ...ring({ x: 6, z: 62 }, 0, 9, { n: 9, seed: 5126, models: ['goat', 'sheep', 'goat'], face: 0.6, apart: 1.6 }),
      ...ring(HILLS.fold, 0, 13, { n: 34, seed: 5127, models: ['sheep', 'sheep', 'goat', 'sheep'], face: 2.1, apart: 1.3 }),
      { model: 'camel', x: 45, z: 40, face: 2.4 },
      { model: 'camel', x: 49, z: 44, face: 3.4 },
      { model: 'donkey', x: 37, z: 38, face: -1.2 },
    ];
    this.people(roles, 5124);
  }

  /** Lays cloth along the lie of the ground around the mat. */
  private drape(g: BufferGeometry): BufferGeometry {
    const p = g.getAttribute('position');
    const y = this.stage.floor(MAT.x, MAT.z);
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + this.stage.floor(MAT.x + p.getX(i), MAT.z + p.getZ(i)) - y + 0.015);
    return g;
  }

  protected play({ t, dt, time, night, unseen }: SceneFrame): void {
    const there = t >= 23.9;
    for (const m of this.dish) m.visible = there;
    const y = this.stage.ground(this.pot.x, this.pot.z);
    for (let i = 0; i < 4; i++) this.flames.add(this.pot.x + Math.sin(i * 1.9) * 0.16, y + 0.16, this.pot.z + Math.cos(i * 1.9) * 0.16, 0.5 + 0.16 * (i % 2), i * 0.21);
    this.kit.lights.shine(this.pot.x, y + 1, this.pot.z, (6 + 30 * night) * flicker(time, 2));
    this.steam -= dt;
    if (!unseen && dt > 0 && this.steam <= 0) {
      this.steam = 0.24;
      this.kit.puffs.emit({ x: this.pot.x, y: y + 1, z: this.pot.z, count: 1, spread: 0.15, spreadY: 0.1, vel: [0.1, 0.5, 0], velSpread: 0.15, life: [4, 7], size: [0.3, 2.2], color: [0.5, 0.48, 0.46], kind: 1, thick: 0.13 });
      if (there && t < 44) this.kit.puffs.emit({ x: MAT.x + 0.15, y: this.stage.ground(MAT.x, MAT.z) + 0.34, z: MAT.z, count: 1, spread: 0.14, spreadY: 0.03, vel: [0.02, 0.08, 0], velSpread: 0.05, life: [1.3, 2.4], size: [0.1, 0.55], color: [0.85, 0.83, 0.8], kind: 1, thick: 0.12 * (1 - ramp(t, 34, 44)) });
    }
    this.sound.flock = 0.3;
    this.sound.birds = 0.5 * (1 - night);
    this.sound.fire = 0.12;
    this.sound.crickets = 0.35 * ramp(t, 46, 58);
  }
}

// ---------------------------------------------------------------------------
// Above the town of Lot's people (11:74-76)
// ---------------------------------------------------------------------------

const E = HILLS.edge;

class ThePleading extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    this.people([
      {
        model: 'ibrahim', x: 3, z: 217, face: Math.PI,
        walks: [
          { at: -4, points: [{ x: 3, z: 217 }, { x: 0, z: 227 }, E], speed: 1.15 },
          { at: 48, points: [E, { x: 0.5, z: 228 }, { x: 4, z: 214 }, { x: 5, z: 190 }], speed: 1 },
        ],
        turns: [{ at: 25, model: 'ibrahimPraying', face: facing(187) }, { at: 45, model: 'ibrahim', face: facing(187) }],
      },
    ], 1174);
  }

  protected play({ t, night }: SceneFrame): void {
    this.sound.wind = 0.5;
    this.sound.crickets = 0.55 * night;
    this.sound.birds = 0.25 * (1 - ramp(t, 4, 14));
  }
}

export const fourBirds = (kit: Kit, stage: Stage): Scene => new FourBirds(kit, stage);
export const theGuests = (kit: Kit, stage: Stage): Scene => new TheGuests(kit, stage);
export const thePleading = (kit: Kit, stage: Stage): Scene => new ThePleading(kit, stage);

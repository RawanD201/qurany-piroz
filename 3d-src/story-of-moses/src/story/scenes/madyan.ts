/** Chapters at the water of Madyan and in the years there (28:22-28). ARTISTIC beyond the words of the verses. */
import { Vector3 } from 'three';
import type { Flames } from '../../gfx/flames';
import { createRng } from '../../core/noise';
import { flicker } from '../LightPool';
import type { Kit, ModelName } from '../Kit';
import { MADYAN } from '../../world/land/lands';
import type { XZ } from '../../world/layout';
import { Scene, type SceneFrame, type Stage, ramp, swell } from '../Scene';
import { type Role, ring } from '../Troupe';
import { hearth, tents } from '../props/camp';
import { Well } from '../props/well';

/** Beasts drinking side by side at the trough, heads over it. On the side of the well there is no room behind them: those stand there already. */
function atTrough(n: number, side: 1 | -1, from: number, to: number, kinds: readonly ModelName[], rng: () => number, away: XZ): Role[] {
  const out: Role[] = [];
  for (let i = 0; i < n; i++) {
    const x = -2.1 + (4.2 * (i + 0.5)) / n + (rng() - 0.5) * 0.12;
    const z = 3.6 + side * (1.32 + rng() * 0.12);
    const start = { x: x * 3.4 + (rng() - 0.5) * 5, z: 3.6 + side * (9 + rng() * 6) };
    // The outer ones leave first, each past its own end of the trough.
    const leave = to + Math.min(i, n - 1 - i) * 1.1 + rng() * 0.4;
    const end = i * 2 < n ? -1 : 1;
    out.push({
      model: kinds[i % kinds.length],
      ...start,
      face: side > 0 ? Math.PI : 0,
      walks: [
        { at: from + rng() * 3, points: side > 0 ? [start, { x, z: z + 1.4 }, { x, z }] : [{ x, z: z - 0.05 }, { x, z }], speed: 0.8 },
        { at: leave, points: [{ x, z }, side > 0 ? { x: x + end * 0.8, z: z + 2.2 } : { x: end * 3.7, z: z - 0.95 }, { x: away.x + (rng() - 0.5) * 9, z: away.z + (rng() - 0.5) * 9 }], speed: 0.95 },
      ],
    });
  }
  return out;
}

/** The crowd of shepherds waters its flocks; two women hold theirs back; later theirs drinks too (28:22-24). */
class WaterOfMadyan extends Scene {
  private readonly well: Well;
  private readonly hand = new Vector3();

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const rng = createRng(2824);
    this.well = new Well(kit);
    this.well.object.position.set(0, stage.floor(0, 0), 0);
    this.add(this.well.object);
    const roles: Role[] = [];
    // The shepherds of the tribe, some drawing, some with their staffs among the beasts.
    const west: XZ = { x: -74, z: 58 };
    const men: Array<[ModelName, number, number, number | XZ]> = [
      ['hauling', 2.35, 0.35, { x: 0, z: 0 }], ['man', 2.6, 2.25, { x: 0, z: 0.5 }], ['elder', -2.7, 0.6, { x: 0, z: 0 }], ['man', -2.6, 2.5, { x: 0, z: 3.6 }],
      ['man', -4.4, 4.4, { x: -1, z: 4 }], ['elder', 4.7, 4.6, { x: 0, z: 4 }], ['man', 6.6, 1.2, { x: 0, z: 2 }], ['bearer', -6.2, 0.4, { x: 0, z: 1 }], ['man', -8.4, 7.2, { x: 0, z: 6 }],
      ['elder', 7.6, 9.6, { x: 0, z: 7 }], ['man', 3.2, 12.2, { x: 0, z: 7 }], ['man', -11, 3, { x: -6, z: 6 }],
    ];
    men.forEach(([model, x, z, face], i) => {
      const go = 25 + i * 0.7;
      const r: Role = { model, x, z, face, seen: [-10, 47] };
      if (model === 'hauling') r.turns = [{ at: 24, model: 'man', face: west }];
      r.walks = [{ at: go, points: [{ x, z }, { x: x - 6 - rng() * 3, z: z + 7 + rng() * 4 }, { x: -34 + rng() * 6, z: 30 + rng() * 8 }, { x: west.x + rng() * 8, z: west.z + rng() * 10 }, { x: -130, z: 104 }], speed: 1.35 + rng() * 0.15 }];
      roles.push(r);
    });
    roles.push(...atTrough(7, 1, -24, 22, ['sheep', 'goat', 'sheep'], rng, west), ...atTrough(6, -1, -14, 22, ['goat', 'sheep', 'sheep'], rng, { x: -60, z: 40 }));
    // Beasts waiting for their turn, lying about the place of watering.
    for (const [x, z, n, r] of [[-15, 12, 26, 7], [12, 17, 20, 6], [-24, 2, 16, 5.5]] as const) {
      for (const b of ring({ x, z }, 0, r, { n, seed: Math.round(x * 7 + z), models: ['sheep', 'sheep', 'goat', 'sheep'], face: { x: 0, z: 5 }, apart: 1.15 })) {
        b.seen = [-10, 50];
        const at = 27 + rng() * 9;
        b.walks = [{ at, points: [{ x: b.x, z: b.z }, { x: b.x * 0.6 - 26, z: b.z + 22 }, { x: west.x + rng() * 12, z: west.z + rng() * 12 }, { x: -128, z: 100 }], speed: 1.05 + rng() * 0.2 }];
        roles.push(b);
      }
    }
    // Musa: he comes to the water, sees the two women and asks them, waters for them, turns to the shade.
    // Where the picture cuts to another place, so does he.
    roles.push({
      model: 'musaYoung', x: -88, z: 67, face: { x: 0, z: 0 },
      walks: [
        { at: -2, points: [{ x: -88, z: 67 }, { x: -58, z: 45 }], speed: 1.35 },
        { at: 12.9, points: [{ x: -9.4, z: 12.4 }, { x: -6.6, z: 9.4 }], speed: 1.2 },
        { at: 24.9, points: [{ x: 9.5, z: -0.6 }, { x: 21.4, z: -6.6 }], speed: 1.35 },
        { at: 35.9, points: [{ x: 2.9, z: 0.55 }, { x: 2.5, z: 0.45 }], speed: 1 },
        { at: 47.9, points: [{ x: 34.5, z: 24.5 }, { x: 42.4, z: 28.2 }], speed: 1.25 },
      ],
      turns: [
        { at: 14, model: 'musaYoung', face: { x: 2, z: 2 } }, { at: 21, model: 'musaYoung', face: { x: 27, z: -10 } },
        { at: 36.2, model: 'musaHauling', face: { x: 0, z: 0 } }, { at: 47.9, model: 'musaYoung' }, { at: 54.6, model: 'musaPraying', face: { x: 33, z: 34 } },
      ],
    });
    for (const [x, z] of [[17, -7], [20.5, -4.6]] as const) roles.push({ model: 'packed camel', x, z, face: 2.4 });
    // The two women, apart, and the flock they hold back.
    const fold = { x: 31, z: -13 };
    const theirs: Role[] = [
      { model: 'woman', x: 26.6, z: -8.9, face: { x: 4, z: 2 }, walks: [{ at: 35.9, points: [{ x: 9, z: 1.2 }, { x: 6.4, z: 3.4 }], speed: 1 }, { at: 50, points: [{ x: 6.4, z: 3.4 }, { x: 24, z: -8 }], speed: 1.05 }] },
      { model: 'woman', x: 27.9, z: -10.6, face: { x: 10, z: 0 }, walks: [{ at: 35.9, points: [{ x: 10.6, z: -0.4 }, { x: 7.6, z: 1.6 }], speed: 1 }, { at: 51, points: [{ x: 7.6, z: 1.6 }, { x: 25, z: -10 }], speed: 1.05 }] },
    ];
    roles.push(...theirs);
    for (const [i, b] of ring(fold, 1.2, 6.4, { n: 22, seed: 77, models: ['sheep', 'goat', 'sheep'], face: 1.9, apart: 1.15 }).entries()) {
      // At the trough after the others have gone.
      const drinks = i < 12;
      if (drinks) {
        const side = i % 2 ? 1 : -1;
        const x = -2 + (Math.floor(i / 2) + 0.5) * 0.68;
        const z = 3.6 + side * 1.36;
        const from = { x: x + 0.3 + rng() * 0.3, z: z + side * (2.4 + rng() * 1.6) };
        // On the side of the well there is no room behind them: those stand there already.
        b.walks = [{ at: 35.9, points: side > 0 ? [from, { x, z: z + 1.1 }, { x, z }] : [{ x: x + 0.2, z: z - 0.08 }, { x, z }], speed: 0.95 }];
        b.turns = [{ at: 35.9, model: b.model, face: side > 0 ? Math.PI : 0 }];
      } else {
        const to = { x: 8 + rng() * 7, z: 7 + rng() * 7 };
        b.walks = [{ at: 35.9, points: [{ x: to.x + 5, z: to.z - 3 }, to], speed: 0.8 }];
      }
      roles.push(b);
    }
    this.people(roles, 2823);
  }

  protected play({ t, dt, night }: SceneFrame): void {
    // The bucket goes down and comes up as long as somebody draws; afterwards the full trough tells it.
    const cycle = 5.2;
    const k = (t % cycle) / cycle;
    const busy = t < 24 || (t > 36 && t < 47.9);
    const depth = busy ? (k < 0.42 ? 2.6 * ramp(k, 0, 0.42) : 2.6 * (1 - ramp(k, 0.5, 0.95))) - 0.15 : 0.35;
    const pull = busy ? (k > 0.5 ? Math.sin((k - 0.5) * 26) * 0.06 : 0) : 0;
    this.well.draw(depth, busy ? this.hand.set((t > 36 ? 2.12 : 2.0) + pull, (t > 36 ? 1.14 : 1.02) + pull, t > 36 ? 0.42 : 0.33) : this.hand.set(1.52, 0.9, 0.35), Math.sin(t * 2.1) * (busy ? 1 : 0.15));
    this.well.fill(1 - 0.7 * ramp(t, 12, 24) + 0.7 * ramp(t, 35, 45), 0.3 + 0.6 * swell(t, 35, 37, 46, 50));
    if (dt > 0 && t < 40 && Math.random() < dt * 5) {
      const a = Math.random() * 6.28;
      this.kit.puffs.emit({ x: -14 + Math.cos(a) * 9, y: this.stage.ground(-14, 12) + 0.15, z: 12 + Math.sin(a) * 8, count: 1, spread: 1.4, spreadY: 0.1, vel: [-0.15, 0.12, 0.1], velSpread: 0.2, life: [2.6, 4.2], size: [0.7, 2.6], color: [0.62, 0.5, 0.36], kind: 0, thick: 0.1, ground: 0 });
    }
    this.sound.crowd = 0.7 * (1 - ramp(t, 26, 40)) + 0.05;
    this.sound.flock = 0.8 - 0.45 * ramp(t, 28, 42);
    this.sound.water = 0.12 + 0.2 * swell(t, 35, 37, 46, 50);
    this.sound.birds = 0.4 * (1 - night);
  }
}

/** Tents of their father, the flock at morning, and night over them for years (28:25-28). */
class YearsInMadyan extends Scene {
  private readonly flames: Flames;
  private readonly fires: XZ[] = [{ x: MADYAN.home.x - 4, z: MADYAN.home.z + 8 }];

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const { home, shade } = MADYAN;
    const rng = createRng(2827);
    const camp = tents(kit, [
      { x: home.x, z: home.z - 4, yaw: 0.25, scale: 1.25 },
      { x: home.x + 13, z: home.z + 1, yaw: -0.7, scale: 1.05 },
      { x: home.x - 14, z: home.z - 2, yaw: 0.9, scale: 1 },
    ], (x, z) => stage.ground(x, z), 27);
    this.add(camp.object);
    this.obstacles.push(...camp.obstacles);
    for (const [i, f] of this.fires.entries()) {
      const h = hearth(270 + i);
      for (const kind of ['stone', 'wood', 'clay'] as const) this.put(kind, h[kind], f.x, f.z);
    }
    this.flames = this.fire(8);
    const roles: Role[] = [
      // Musa rests in the shade; later he stands before their father's tent, herds the flock, and sits by the fire.
      {
        model: 'musaSeated', x: 42.4, z: 28.2, face: { x: 50, z: 4 },
        walks: [
          { at: 12.9, points: [{ x: home.x - 8, z: home.z + 13 }, { x: home.x - 1.2, z: home.z + 4.6 }], speed: 1.15 },
          { at: 23.9, points: [{ x: home.x + 15, z: home.z + 21 }, { x: home.x + 25, z: home.z + 35 }, { x: home.x + 36, z: home.z + 48 }], speed: 0.72 },
          { at: 37.4, points: [{ x: home.x - 5.9, z: home.z + 9.4 }, { x: home.x - 5.8, z: home.z + 9.3 }], speed: 1 },
        ],
        turns: [{ at: 9.6, model: 'musaYoung' }, { at: 23.4, model: 'musa' }, { at: 37, model: 'musaSeated', face: { x: home.x - 4, z: home.z + 8 } }],
      },
      // One of the two comes walking, shyly, from the tents to the shade by the water.
      { model: 'woman', x: 54, z: -8, face: shade, walks: [{ at: -1, points: [{ x: 54, z: -8 }, { x: 51, z: -2 }, { x: 48, z: 9 }, { x: 46, z: 18.5 }], speed: 0.92 }], seen: [-10, 12.6] },
      { model: 'woman', x: home.x + 4.6, z: home.z + 6.4, face: { x: home.x - 1, z: home.z + 3 }, seen: [13.4, 23.4] },
      { model: 'woman', x: home.x + 6.2, z: home.z + 5.6, face: { x: home.x - 1, z: home.z + 3 }, seen: [13.4, 23.4] },
      { model: 'womanSeated', x: home.x - 5.6, z: home.z + 6.8, face: { x: home.x - 4, z: home.z + 8 }, seen: [23, 999] },
      { model: 'woman', x: home.x + 7, z: home.z + 6, face: 2.6, seen: [23, 999] },
      { model: 'packed camel', x: home.x + 21, z: home.z + 9, face: 1.1 },
      { model: 'packed donkey', x: home.x - 19, z: home.z + 8, face: 2.2 },
    ];
    for (const b of ring({ x: home.x + 4, z: home.z + 24 }, 1, 11, { n: 34, seed: 9, models: ['sheep', 'sheep', 'goat', 'sheep'], face: 0.4, apart: 1.3 })) {
      const to = { x: b.x + 26 + rng() * 10, z: b.z + 30 + rng() * 14 };
      b.walks = [{ at: 24 + rng() * 6, points: [{ x: b.x, z: b.z }, { x: b.x + 10, z: b.z + 14 }, to], speed: 0.62 + rng() * 0.2 }];
      roles.push(b);
    }
    this.people(roles, 2826);
  }

  protected play({ time, night }: SceneFrame): void {
    this.fires.forEach((f, k) => {
      const y = this.stage.ground(f.x, f.z) + 0.12;
      const s = 0.35 + 0.65 * Math.min(1, night * 1.6);
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + k;
        this.flames.add(f.x + Math.cos(a) * (i ? 0.22 : 0), y, f.z + Math.sin(a) * (i ? 0.22 : 0), (i ? 0.7 : 1.15) * s, (k * 0.31 + i * 0.17) % 1);
      }
      this.kit.lights.shine(f.x, y + 1.3, f.z, night * 80 * flicker(time, k));
    });
    this.sound.flock = 0.5 * (1 - night * 0.7);
    this.sound.birds = 0.5 * (1 - night);
    this.sound.fire = 0.25 + 0.5 * night;
  }
}

export const waterOfMadyan = (kit: Kit, stage: Stage): Scene => new WaterOfMadyan(kit, stage);
export const yearsInMadyan = (kit: Kit, stage: Stage): Scene => new YearsInMadyan(kit, stage);

/** Before Pharaoh, the magicians, the signs, and the departure by night. ARTISTIC beyond the words of the verses. */
import { type Group, Mesh, PlaneGeometry, Vector3 } from 'three';
import { awning, blockRings, box, jar, mud, pole, sack } from '../../build/kit';
import { createRng } from '../../core/noise';
import type { Flames } from '../../gfx/flames';
import { AVENUE_HALF, AXIS_X, COURT, FLOOR_Y, PRECINCT, QUAY, SQUARE, TOWER } from '../../world/city/plan';
import { PLAIN_Y, type XZ } from '../../world/layout';
import { type Kit, type ModelName, hex } from '../Kit';
import { flicker } from '../LightPool';
import { Scene, type SceneFrame, type Stage, ramp, swell } from '../Scene';
import { type Role, column, ring } from '../Troupe';
import { Critters, strewn } from '../props/critters';
import { Lice, Locusts, tower, withered } from '../props/plagues';
import { Serpent, wayThrough } from '../props/serpent';
import { poolMaterial } from '../props/water';
import { YOUTH, throne } from './youth';

const LINEN = 0xd6caae;
const X = AXIS_X;

/** A raised floor with a seat beneath a linen canopy; the middle of it is at (0, 0), looking along +z. */
function dais(kit: Kit, high: number): Group {
  const g = kit.solid('masonry', [mud({ w: 6, d: 5, rings: blockRings(-0.6, high, 0.04, 0.05), step: 1.5 }, 0, 0, 0, 0, hex(0xd8c8a6)), mud({ w: 3.2, d: 0.9, rings: blockRings(-0.4, high / 2, 0.02, 0.04), step: 1.5 }, 0, 0, 2.9, 0, hex(0xd8c8a6))]);
  const out = kit.solid('wood', [
    ...throne().map((p) => p.translate(0, high, -0.6)),
    ...[-1, 1].flatMap((a) => [-1, 1].map((b) => pole([a * 2.7, high - 0.05, b * 2.1], [a * 2.7, high + 3.5 + (b < 0 ? 0.25 : 0), b * 2.1], 0.09, 0.07, hex(0x7c5636), 10))),
    box(5.6, 0.12, 0.12, 0, high + 3.44, 2.1, 0, hex(0x7c5636)),
    box(5.6, 0.12, 0.12, 0, high + 3.69, -2.1, 0, hex(0x7c5636)),
  ]);
  const cloth = kit.solid('cloth', [awning([[-2.8, high + 3.52, 2.3], [2.8, high + 3.52, 2.3], [2.8, high + 3.78, -2.3], [-2.8, high + 3.78, -2.3]], 0.22, 0.42, hex(0xddd0b4), 5.5)]);
  out.add(g, cloth);
  return out as unknown as Group;
}

export const PHARAOH = {
  /** The middle of the dais in the court, and of the stand on the square. */
  seat: { x: X, z: COURT.z0 - 0.4 } as XZ,
  square: { x: -951, z: 2851 } as XZ,
  high: 0.5,
  stand: 1.5,
} as const;

class BeforePharaoh extends Scene {
  private readonly staff: Serpent;
  private readonly way: (d: number) => XZ;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    stage.city?.folk(false);
    const rng = createRng(2616);
    const { seat, high } = PHARAOH;
    const d = this.add(dais(kit, high));
    d.position.set(seat.x, FLOOR_Y, seat.z);
    const roles: Role[] = [{ model: 'enthroned', x: seat.x, z: seat.z - 0.6, face: 0, tint: 0xf4eedd, lift: high }];
    const musa = { x: X, z: 2766.4 };
    roles.push({
      model: 'musa', x: X - 0.4, z: 2830, face: Math.PI,
      walks: [{ at: -4, points: [{ x: X - 0.4, z: 2829 }, { x: X, z: 2803 }], speed: 1.45 }, { at: 11.9, points: [{ x: X, z: 2771.5 }, musa], speed: 1.15 }, { at: 51.6, points: [musa, { x: X, z: 2767.4 }], speed: 0.7 }],
      turns: [{ at: 37.2, model: 'musaYoung', face: Math.PI }, { at: 44.2, model: 'musaHand', face: Math.PI }, { at: 51.4, model: 'musa', face: Math.PI }],
    });
    for (const s of [-1, 1]) {
      roles.push({ model: 'soldier', x: seat.x + s * 2.2, z: seat.z + 1.7, face: 0, lift: high }, { model: 'soldier', x: seat.x + s * 4.2, z: seat.z + 2.6, face: 0 });
      // The chiefs on both sides; they draw back when the staff becomes a serpent.
      for (let i = 0; i < 18; i++) {
        const row = Math.floor(i / 9);
        const x = seat.x + s * (4.9 + row * 1.35 + rng() * 0.35);
        const z = seat.z + 4.8 + (i % 9) * 1.45 + rng() * 0.4 + row * 0.6;
        const near = Math.abs(z - 2761) < 5.5;
        const r: Role = { model: i % 4 === 1 ? 'elder' : 'man', x, z, face: { x: X, z: z + (near ? 0 : 4) }, tint: [LINEN, 0xc4b496, 0xe0d5bb][i % 3] };
        if (near) r.walks = [{ at: 38.2 + rng() * 0.8, points: [{ x, z }, { x: x + s * (1.6 + rng()), z: z + (rng() - 0.5) }], speed: 1.9 }];
        if (near) r.turns = [{ at: 38, model: r.model, face: { x: X, z: 2760.5 } }];
        roles.push(r);
      }
      for (let i = 0; i < 7; i++) roles.push({ model: 'soldier', x: X + s * 8.4, z: 2790 + i * 3.2, face: -s * (Math.PI / 2) });
    }
    // Two of them lean toward him with their counsel; summoners ride out (26:36).
    for (const [x, z, at] of [[-2.1, 3.9, 50.6], [1.9, 4.1, 51.2]] as const) roles.push({ model: 'elder', x: seat.x + x * 2.4, z: seat.z + z + 1, face: { x: seat.x, z: seat.z }, tint: 0xe0d5bb, walks: [{ at, points: [{ x: seat.x + x * 2.4, z: seat.z + z + 1 }, { x: seat.x + x * 0.6, z: seat.z + z }], speed: 0.9 }] });
    for (let i = 0; i < 6; i++) {
      const x = X - 4 + (i % 2) * 3.4 + rng();
      const z = 2786 - i * 2.4;
      roles.push({ model: 'rider', x, z, face: 0, seen: [56.4, 999], walks: [{ at: 56.2 + i * 0.35, points: [{ x, z }, { x: X - 1.6 + (i % 2) * 3.2, z: 2812 }, { x: X - 1.6 + (i % 2) * 3.2, z: 2872 }], speed: 5.6 }] });
    }
    this.people(roles, 2616);
    this.staff = this.own(new Serpent(kit));
    this.add(this.staff.mesh);
    this.way = wayThrough([{ x: X + 0.4, z: 2769 }, { x: X + 0.3, z: 2765.6 }, { x: X - 0.7, z: 2762 }, { x: X + 0.9, z: 2758.8 }, { x: X - 0.2, z: 2756.2 }, { x: X - 1.6, z: 2757.2 }, { x: X - 3, z: 2759.4 }]);
  }

  protected play({ t }: SceneFrame): void {
    const back = ramp(t, 49.6, 51.2);
    if (t > 37 && t < 51.4) {
      const k = ramp(t, 37.9, 39.6) * (1 - back);
      const fall = Math.max(0, 1 - ((t - 37) / 0.55) ** 2);
      this.staff.update({ way: this.way, at: 3.6 + 7 * ramp(t, 38.2, 43.6) - 6.4 * back, length: 1.7 + 2.5 * k, k, girth: 1.55, rise: 0.62, ground: () => FLOOR_Y + fall * 1.1 });
    } else this.staff.hide();
    this.sound.crowd = 0.22 + 0.5 * swell(t, 37.8, 38.6, 42, 46);
    this.sound.wind = 0.1;
    this.sound.birds = 0.15;
  }
}

/** The staff swallows what the magicians have made; they fall down in prostration (7:115-126, 20:65-73). */
class TheMagicians extends Scene {
  private readonly ropes: Array<{ s: Serpent; way: (d: number) => XZ; from: XZ; at: number; end: number; len: number }> = [];
  private readonly staff: Serpent;
  private readonly way: (d: number) => XZ;
  private readonly total: number;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    stage.city?.folk(false);
    const rng = createRng(2065);
    const { square: Q, stand } = PHARAOH;
    const seat = { x: Q.x, z: SQUARE.z0 + 4 };
    const d = this.add(dais(kit, stand));
    d.position.set(seat.x, PLAIN_Y + 0.1, seat.z);
    const floor = stage.floor(seat.x, seat.z);
    const roles: Role[] = [{ model: 'enthroned', x: seat.x, z: seat.z - 0.6, face: 0, tint: 0xf4eedd, lift: PLAIN_Y + 0.1 + stand - floor }];
    for (const s of [-1, 1]) {
      roles.push({ model: 'soldier', x: seat.x + s * 2.2, z: seat.z + 1.7, face: 0, lift: PLAIN_Y + 0.1 + stand - floor });
      for (let i = 0; i < 6; i++) roles.push({ model: i % 3 ? 'soldier' : 'elder', x: seat.x + s * (4.4 + i * 1.3), z: seat.z + 1.4 + rng() * 0.8, face: 0, tint: LINEN });
    }
    const mx = Q.x - 9.5;
    const musa = { x: Q.x + 9.6, z: Q.z };
    const row: XZ[] = [];
    for (let i = 0; i < 11; i++) row.push({ x: mx + (rng() - 0.5) * 0.3, z: Q.z - 9.5 + i * 1.9 });
    const heads: XZ[] = [];
    row.forEach((p, i) => {
      roles.push({
        model: 'man', ...p, face: Math.PI / 2, tint: [0xe0d5bb, LINEN, 0xc4b496][i % 3],
        turns: [{ at: 45.2 + rng() * 1.8, model: 'prostrate', face: Math.PI / 2 }, { at: 57 + rng() * 1.2, model: 'kneeling', face: { x: seat.x, z: seat.z } }],
      });
      // A rope and a staff from each.
      for (let k = 0; k < (kit.fine ? 2 : 1); k++) {
        const z0 = p.z + (k ? 0.45 : -0.4);
        const reach = 5.6 + rng() * 3.2;
        const pts: XZ[] = [{ x: p.x + 0.4, z: z0 }];
        for (let j = 1; j <= 5; j++) pts.push({ x: p.x + 0.4 + (reach * j) / 5, z: z0 + (rng() - 0.5) * 1.5 });
        const s = this.own(new Serpent(kit, k ? 'staff' : 'rope'));
        this.add(s.mesh);
        const len = k ? 1.55 : 2.1 + rng() * 0.7;
        const r = { s, way: wayThrough(pts), from: p, at: 14.2 + i * 0.22 + k * 0.5, end: 0, len };
        this.ropes.push(r);
        heads.push(pts[4]);
      }
    });
    roles.push({
      model: 'musa', ...musa, face: -Math.PI / 2,
      turns: [{ at: 29.4, model: 'musaYoung', face: -Math.PI / 2 }, { at: 46, model: 'musa', face: -Math.PI / 2 }],
    });
    // The people, gathered on three sides in the forenoon of the festival (20:59).
    const crowd = (n: number, seed: number, x0: number, x1: number, z0: number, z1: number): void => {
      const r = createRng(seed);
      const here: Role[] = [];
      for (let tries = 0; here.length < n && tries < n * 20; tries++) {
        const p = { x: x0 + (x1 - x0) * r(), z: z0 + (z1 - z0) * r() };
        if (here.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.78)) continue;
        const child = r() < 0.12;
        here.push({ model: (['man', 'woman', 'man', 'elder', 'woman', 'man'] as const)[here.length % 6], ...p, face: Math.atan2(Q.x - p.x, Q.z - p.z) + (r() - 0.5) * 0.5, ...(child && { scale: 0.6 + r() * 0.15 }) });
      }
      roles.push(...here);
    };
    const k = kit.fine ? 1 : 0.5;
    crowd(Math.round(210 * k), 11, SQUARE.x0 + 1, SQUARE.x1 + 1, Q.z + 13.5, Q.z + 21);
    crowd(Math.round(115 * k), 12, SQUARE.x0 + 1, Q.x - 19, Q.z - 15, Q.z + 13);
    crowd(Math.round(70 * k), 13, Q.x + 21, SQUARE.x1 + 2, Q.z - 15, Q.z + 13);
    // Soldiers close in on the magicians.
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1;
      const from = { x: seat.x - 9 - (i >> 1) * 1.1, z: seat.z + 2 };
      const to = { x: mx - 2.6 - (i % 3) * 0.3, z: Q.z - 9 + i * 1.9 };
      roles.push({ model: 'soldier', ...from, face: Math.PI / 2, walks: [{ at: 53 + i * 0.25, points: [from, { x: mx - 4 - s, z: Q.z - 11 }, to], speed: 1.7 }], turns: [{ at: 53, model: 'soldier', face: Math.PI / 2 }] });
    }
    this.people(roles, 2059);
    // The staff goes from one to the next and swallows them.
    this.staff = this.own(new Serpent(kit));
    this.add(this.staff.mesh);
    const stops: XZ[] = [];
    const order = heads.map((h, i) => ({ h, i })).sort((a, b) => a.h.z - b.h.z);
    for (const { h } of order) {
      const last = stops[stops.length - 1];
      if (!last || Math.hypot(last.x - h.x, last.z - h.z) > 1.1) stops.push(h);
    }
    const pts = [{ x: musa.x - 0.5, z: musa.z }, { x: musa.x - 4.4, z: musa.z - 2.5 }, { x: Q.x + 1.6, z: Q.z - 9.4 }, ...stops, { x: Q.x + 2.4, z: Q.z + 10.6 }, { x: Q.x + 5.4, z: Q.z + 6 }, { x: musa.x - 1.2, z: musa.z + 0.3 }];
    this.way = wayThrough(pts);
    const upTo = (n: number): number => pts.slice(1, n + 1).reduce((a, p, i) => a + Math.hypot(p.x - pts[i].x, p.z - pts[i].z), 0);
    this.total = upTo(pts.length - 1);
    // Each is gone when the head passes it.
    this.ropes.forEach((r, i) => {
      let best = 0;
      let near = 1e9;
      for (let u = 0; u < this.total; u += 0.25) {
        const p = this.way(u);
        const q = Math.hypot(p.x - heads[i].x, p.z - heads[i].z);
        if (q < near) [near, best] = [q, u];
      }
      r.end = best;
    });
  }

  /** Metres the staff has gone. */
  private gone(t: number): number {
    return 1.4 + (this.total - 1.4) * ramp(t, 30.4, 45.6);
  }

  protected play({ t }: SceneFrame): void {
    const ground = (x: number, z: number): number => this.stage.floor(x, z);
    const d = this.gone(t);
    for (const r of this.ropes) {
      const s = t - r.at;
      const eaten = t > 31 ? Math.min(1, Math.max(0, (d - r.end + 0.5) / 1.3)) : 0;
      if (s < 0 || eaten >= 1) {
        r.s.hide();
        continue;
      }
      const fly = Math.min(1, s / 0.75);
      const move = ramp(s, 0.7, 2.4);
      const at = r.len + 0.5 + fly * 0.9 + Math.min(3.4, Math.max(0, s - 0.8) * 0.3);
      r.s.update({ way: r.way, at: at * (1 - eaten) + eaten * (at + 0.6), length: r.len * (1 - eaten * 0.96), k: 0.25 * fly + 0.75 * move, rise: 0.1 * move, ground: (x, z) => ground(x, z) + (1 - fly * fly) * 1.05, girth: 1 });
    }
    if (t > 29.2 && t < 46) {
      const k = ramp(t, 30, 31.4) * (1 - ramp(t, 45, 45.8));
      const fall = Math.max(0, 1 - ((t - 29.2) / 0.55) ** 2);
      const full = ramp(t, 33, 44);
      this.staff.update({ way: this.way, at: d, length: 1.7 + 5 * k, k, girth: 2.3 + 0.8 * full, rise: 0.75, ground: (x, z) => ground(x, z) + fall * 1.1 });
    } else this.staff.hide();
    this.sound.crowd = 0.55 + 0.35 * swell(t, 14, 17, 22, 27) + 0.4 * swell(t, 31, 33, 40, 47);
  }
}

/** The tower; years of hardship; flood, locusts, lice, frogs and blood; and the broken word (28:38, 7:130-135). */
class TheSigns extends Scene {
  private readonly flames: Flames;
  private readonly kilns: XZ[];
  private readonly flood: Mesh;
  private readonly locusts: Locusts;
  private readonly lice: Lice;
  private readonly frogs: Critters;
  private readonly dry: Mesh;

  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    const ground = (x: number, z: number): number => stage.floor(x, z);
    const rng = createRng(7133);
    const S = YOUTH.street;
    const roles: Role[] = [];
    // The tower.
    const T = tower(kit);
    const ty = ground(TOWER.x, TOWER.z);
    T.object.position.set(TOWER.x, ty, TOWER.z);
    this.add(T.object);
    this.kilns = T.kilns.map((k) => ({ x: TOWER.x + k.x, z: TOWER.z + k.z }));
    this.flames = this.fire(24);
    const up = [{ x: TOWER.x + 12, z: TOWER.z + 24 }, { x: TOWER.x - 26, z: TOWER.z + 19 }, { x: TOWER.x - 30, z: TOWER.z + 12 }, { x: TOWER.x + 8, z: TOWER.z + 11.7 }];
    for (const r of column(up, { n: 34, seed: 38, models: ['bearer', 'bearer', 'man'], speed: 0.85, width: 1.4, spread: 100, at: -96 })) roles.push({ ...r, seen: [-10, 13.4] });
    for (const [i, k] of this.kilns.entries()) for (let j = 0; j < 3; j++) roles.push({ model: j === 1 ? 'kneeling' : j ? 'bearer' : 'man', x: k.x - 3 + j * 1.1 - 0.6, z: k.z + 3.2 + (j % 2) * 0.6, face: k, seen: [-10, 13.4], ...(j === 2 && i ? { model: 'man' as const } : {}) });
    roles.push(...ring({ x: TOWER.x + 18, z: TOWER.z + 27 }, 0, 9, { n: 16, seed: 39, models: ['man', 'bearer', 'man', 'kneeling'], apart: 1.5 }).map((r): Role => ({ ...r, seen: [-10, 13.4] })));
    // Years of hardship: dry corn, and people looking for ears in it.
    this.dry = this.add(withered(kit, SIGNS.dry, 46, 26, ground, 3));
    for (const r of ring(SIGNS.dry, 1, 12, { n: 9, seed: 130, models: ['kneeling', 'woman', 'womanKneeling', 'elder', 'man'], apart: 3 })) roles.push({ ...r, face: rng() * 6.28, seen: [12.8, 23] });
    for (let i = 0; i < 3; i++) roles.push({ model: 'cow', x: SIGNS.dry.x - 12 + i * 5, z: SIGNS.dry.z - 8 - i * 2, face: 1 + i, tint: 0xb8a898, seen: [12.8, 23] });
    // The flood in the streets.
    const water = this.own(poolMaterial(kit.shared, { value: 0.4 }, false, [0.19, 0.145, 0.09]));
    this.flood = new Mesh(new PlaneGeometry(260, 300).rotateX(-Math.PI / 2), water);
    this.flood.renderOrder = 8;
    this.flood.position.set(S, 0, 2770);
    this.add(this.flood);
    for (let i = 0; i < 15; i++) {
      const x = S - 1.6 + rng() * 3.2;
      const z = 2826 - i * 3.3;
      roles.push({ model: (['bearer', 'womanCarrying', 'man', 'woman', 'jar'] as const)[i % 5], x, z, seen: [22.4, 34], walks: [{ at: 18, points: [{ x, z }, { x: S + (rng() - 0.5) * 2, z: 2880 }], speed: 0.7 }] });
    }
    // Locusts over the fields.
    const L = SIGNS.field;
    this.locusts = this.own(new Locusts(kit, new Vector3(L.x, ground(L.x, L.z) + 5.5, L.z), [24, 6.2, 17], kit.fine ? 15000 : 5000));
    this.add(this.locusts.mesh);
    for (const r of ring({ x: L.x + 2, z: L.z - 6 }, 0, 9, { n: 11, seed: 133, models: ['raising', 'man', 'woman', 'elder'], apart: 2 })) roles.push({ ...r, face: rng() * 6.28, seen: [33.4, 44] });
    // Lice in the stores, frogs in the streets.
    const G = SIGNS.store;
    const gy = ground(G.x, G.z);
    this.put('cloth', [sack(-1.05, 0, -0.2, 1, hex(0xb7a68a)), sack(1.0, 0, -0.35, 1.1, hex(0xa8946f)), sack(0.1, 0, -1.05, 1.05, hex(0xc0ae8d))], G.x, G.z);
    this.put('clay', [jar(1, 1.7, 0, 0.5, 1, 0, hex(0xa8764e)), jar(0, -1.75, 0, 0.6, 1.1, 1, hex(0x9f7048)), jar(2, -1.4, 0, -1.2, 1, 2, hex(0xb48a63))], G.x, G.z);
    this.lice = this.own(new Lice(kit, new Vector3(G.x, gy, G.z), kit.fine ? 1300 : 600));
    this.add(this.lice.object);
    this.frogs = this.own(new Critters(kit, 'frog', [...strewn({ x: G.x, z: G.z + 2.4 }, 5.5, kit.fine ? 230 : 110, 9, 0.4)], ground, 11));
    this.add(this.frogs.mesh);
    roles.push({ model: 'womanKneeling', x: G.x + 0.2, z: G.z - 1.9, face: 0, seen: [43.4, 55] }, { model: 'man', x: G.x - 3, z: G.z + 0.4, face: 1.3, seen: [43.4, 55] }, { model: 'woman', x: G.x + 3.2, z: G.z + 1.6, face: -1.4, seen: [43.4, 55] });
    // Blood in the river: jars at its edge.
    const B = SIGNS.stairs;
    for (const [m, x, z, f] of [['womanKneeling', 0.4, 2.6, 0], ['jar', -2.2, 0.4, 0.4], ['woman', 2.6, 1.2, -0.3], ['man', 4.4, 0, -0.5], ['woman', -4.6, -0.2, 0.6]] as const) roles.push({ model: m, x: B.x + x, z: B.z + z, face: f, seen: [54.4, 65] });
    // "Moses, pray to your Lord for us" (7:134); then they turn away (7:135).
    const M = SIGNS.plea;
    const plead = [64.4, 999] as const;
    roles.push({ model: 'musa', x: M.x, z: M.z, face: Math.PI, seen: plead, turns: [{ at: 69.6, model: 'musaPraying', face: 0.4 }] });
    ring({ x: M.x, z: M.z - 4.6 }, 0, 3.4, { n: 17, seed: 134, models: ['elder', 'man', 'man'], face: M, apart: 1 }).forEach((r, i) => {
      roles.push({ ...r, tint: [LINEN, 0xc4b496, 0xe0d5bb][i % 3], seen: plead, walks: [{ at: 73.4 + rng() * 1.6, points: [{ x: r.x, z: r.z }, { x: X + (r.x - X) * 0.7, z: 2836 }, { x: X, z: 2806 }], speed: 1.25 }] });
    });
    const onRamp = (x: number, z: number): number => {
      const up = T.ramp(x - TOWER.x, z - TOWER.z);
      return up > 0 ? Math.max(ground(x, z), ty + up) : ground(x, z);
    };
    const stair = (x: number, z: number): number => (z > QUAY.z1 - 0.06 && z < QUAY.z1 + 7 && Math.abs(x - X) < 9 ? 9.35 - 0.36 * (Math.min(11, Math.max(0, Math.round((z - QUAY.z1 - 0.25) / 0.55))) + 1) : onRamp(x, z));
    this.people(roles, 7135, stair);
  }

  protected play({ t, time, dt, night }: SceneFrame): void {
    this.stage.city?.folk(t < 22);
    this.dry.visible = t < 23;
    if (t < 13.4) {
      this.kilns.forEach((k, i) => {
        const y = this.stage.floor(k.x, k.z);
        for (let j = 0; j < 4; j++) this.flames.add(k.x - 1.75 + j * 0.1 - 0.1, y + 0.15, k.z + 1.75 + j * 0.1 - 0.15, 0.95, (i * 0.31 + j * 0.23) % 1);
        this.kit.lights.shine(k.x - 2.6, y + 1.1, k.z + 2.6, (24 + 60 * night) * flicker(time, i), 0xff8a3a, 22);
        if (dt > 0 && Math.random() < dt * 5) this.kit.puffs.emit({ x: k.x, y: y + 3, z: k.z, count: 1, spread: 0.4, vel: [0.5, 1.5, 0.2], velSpread: 0.3, life: [6, 10], size: [1.2, 7.5], color: [0.24, 0.21, 0.19], kind: 0, thick: 0.55, ground: -99 });
      });
    }
    this.flood.visible = t > 21.5 && t < 34;
    this.flood.position.y = PLAIN_Y - 0.5 + 1.12 * ramp(t, 18, 32);
    this.locusts.amount.value = swell(t, 32.6, 36, 43, 44.4);
    this.locusts.mesh.visible = t > 32 && t < 44.4;
    const pest = t > 43.4 && t < 55;
    this.lice.object.visible = pest;
    this.frogs.mesh.visible = pest;
    if (pest) {
      this.lice.update(time);
      this.frogs.update(time, 1);
    }
    this.sound.work = t < 13 ? 0.6 : 0;
    this.sound.fire = t < 13 ? 0.35 : 0;
    this.sound.water = swell(t, 21, 24, 32, 34) * 0.9 + swell(t, 54, 55, 63, 65) * 0.3;
    this.sound.frogs = swell(t, 47, 49, 53, 55);
    this.sound.wind = 0.15 + 0.4 * swell(t, 33, 35, 42, 45);
    this.sound.crowd = 0.3 * swell(t, 64, 66, 76, 80) + (t < 13 ? 0.3 : 0.1);
  }
}

export const SIGNS = {
  dry: { x: -1236, z: 2852 } as XZ,
  field: { x: -1240, z: 2790 } as XZ,
  store: { x: YOUTH.street + 0.2, z: 2850 } as XZ,
  stairs: { x: X, z: QUAY.z1 + 2.2 } as XZ,
  plea: { x: X, z: 2862 } as XZ,
};

/** "Set out by night with My servants" (26:52-58, 44:23-26). */
class TheDeparture extends Scene {
  constructor(kit: Kit, stage: Stage) {
    super(kit, stage);
    stage.city?.folk(false);
    const S = YOUTH.street;
    const road: XZ[] = [{ x: S, z: 2790 }, { x: S, z: 2628 }, { x: S + 8, z: 2590 }, { x: S + 40, z: 2520 }, { x: S + 110, z: 2430 }, { x: S + 220, z: 2300 }];
    const models: ModelName[] = ['man', 'woman', 'torch', 'bearer', 'woman', 'packed donkey', 'elder', 'man', 'womanCarrying', 'jar', 'sheep', 'goat', 'packed camel', 'woman', 'man', 'sheep'];
    const roles: Role[] = [];
    // He goes before them.
    roles.push({ model: 'musa', x: S, z: 2640, walks: [{ at: -8, points: [{ x: S + 0.2, z: 2626 }, { x: S + 8, z: 2590 }, { x: S + 40, z: 2520 }, { x: S + 110, z: 2430 }, { x: S + 220, z: 2300 }], speed: 1.12 }, { at: 26.4, points: [{ x: S + 66, z: 2487 }, { x: S + 110, z: 2430 }, { x: S + 220, z: 2300 }], speed: 1.12 }] });
    for (const r of column(road, { n: kit.fine ? 110 : 60, seed: 2652, models, speed: 1.12, width: 4.4, spread: 74, at: -150.5, children: 0.16 })) roles.push({ ...r, seen: [-10, 15] });
    // Later, far out in the open, with the city behind them.
    const out = road.slice(2);
    for (const r of column(out, { n: kit.fine ? 200 : 100, seed: 2654, models, speed: 1.12, width: 7, spread: 108, at: -79, children: 0.16 })) roles.push({ ...r, seen: [26, 41] });
    // Summoners ride from the gate (26:53).
    for (let i = 0; i < 12; i++) {
      const x = X - 2.4 + (i % 3) * 2.4;
      const z = 2800 - Math.floor(i / 3) * 5 - (i % 3) * 1.4;
      // Those on the left turn left, those on the right turn right.
      const to = i % 3 === 1 ? (Math.floor(i / 3) % 2 ? 60 : -60) : i % 3 ? 60 : -60;
      roles.push({ model: 'rider', x, z, face: 0, seen: [13.6, 27], walks: [{ at: 12.6 + i * 0.12, points: [{ x, z }, { x, z: 2872 }, { x: x + to, z: 2878 }], speed: 6.2 }] });
    }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) roles.push({ model: i % 2 ? 'soldier' : 'torch', x: X + s * (AVENUE_HALF - 2.4), z: PRECINCT.z1 + 5 + i * 5.5, face: -s * (Math.PI / 2), seen: [13.6, 27] });
    this.folk = this.people(roles, 2653);
    this.lamps = roles.flatMap((r, i) => (r.model === 'torch' ? [i] : []));
  }

  private readonly folk;
  private readonly lamps: number[];

  protected play({ t, time, dt, night, camera }: SceneFrame): void {
    if (night > 0.2) {
      const eye = camera.position;
      const near = this.lamps.map((i) => ({ i, p: this.folk.at(i, t) })).filter(({ p }) => Math.hypot(p.x - eye.x, p.z - eye.z) < 70).sort((a, b) => Math.hypot(a.p.x - eye.x, a.p.z - eye.z) - Math.hypot(b.p.x - eye.x, b.p.z - eye.z)).slice(0, 3);
      for (const { i, p } of near) this.kit.lights.shine(p.x, this.stage.floor(p.x, p.z) + 2.4, p.z, 26 * night * flicker(time, i), 0xff9a4a, 24);
    }
    if (dt > 0 && t > 14 && t < 27 && Math.random() < dt * 14) this.kit.puffs.emit({ x: X + (Math.random() - 0.5) * 6, y: 9.8, z: 2812 + Math.random() * 50, count: 1, spread: 1.6, vel: [0, 0.7, 0.8], velSpread: 0.6, life: [2, 4], size: [1, 4.5], color: [0.66, 0.55, 0.42], kind: 0, thick: 0.35, ground: 9.4 });
    this.sound.flock = 0.35 * (1 - ramp(t, 38, 42));
    this.sound.crowd = 0.22 * (1 - ramp(t, 38, 42));
    this.sound.frogs = 0.12;
    this.sound.birds = 0.5 * ramp(t, 40, 44);
    this.sound.wind = 0.2;
  }
}

export const beforePharaoh = (kit: Kit, stage: Stage): Scene => new BeforePharaoh(kit, stage);
export const theMagicians = (kit: Kit, stage: Stage): Scene => new TheMagicians(kit, stage);
export const theSigns = (kit: Kit, stage: Stage): Scene => new TheSigns(kit, stage);
export const theDeparture = (kit: Kit, stage: Stage): Scene => new TheDeparture(kit, stage);


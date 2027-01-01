/** What the years after the Prophet's arrival changed in the oasis, and what they left as it was. */
import './after';
import { describe, expect, it } from 'vitest';
import { slide } from '../src/controls/slide';
import { bedAt, ditchAt, dugAt, laneEdge } from '../src/world/cover';
import { BAQI, HILLS, NEW_MARKET, NEW_MARKET_HALF, SETTLEMENTS, TRENCH } from '../src/world/map/geography';
import { COLUMNS, DOOR, DOORS, FLOOR, HALF, LINE, PULPIT, ROOMS, ROWS, SITE, SPAN, VIEWS, WALL, inSite, onSite, toMosque, walledOff, within } from '../src/world/map/mosque';
import { oasis } from '../src/world/map/plan';
import { Yathrib } from '../src/world/Yathrib';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { terrainHeight } from '../src/world/terrainHeight';
import { gravesOf } from '../src/world/town/things';
import { createWalkWorld, floorHeight } from '../src/world/walkWorld';
import { namedPlaces, reachable } from '../src/world/places';
import { startPoint, viewpoint } from '../src/world/viewpoints';
import { Solids } from '../src/world/solids';

const plan = oasis();
const yathrib = new Yathrib({ quality: QUALITY_PRESETS.low, uniforms: createSharedUniforms() });
const solids = new Solids(floorHeight, yathrib.obstacles);
const walk = createWalkWorld(solids);
/** Whether one can go straight from one place of the mosque to another, given on its own axes. */
const goes = ([ax, az]: readonly [number, number], [bx, bz]: readonly [number, number]): string | null => {
  const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.1);
  for (let i = 0; i <= n; i++) {
    const at: [number, number] = [ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n];
    if (walk.blocked(...onSite(...at), 0.35)) return at.map((v) => v.toFixed(1)).join();
  }
  return null;
};

describe('the mosque', () => {
  it('has the measures handed down, one cubit taken as half a metre', () => {
    for (const h of HALF) expect(Math.abs((2 * h) / 0.5 - 98)).toBeLessThan(4);
    expect(WALL.thick / 0.5).toBeCloseTo(1.5);
    expect(WALL.high / 0.5).toBeCloseTo(7);
    expect(SPAN / 0.5).toBeCloseTo(9.6);
    expect(COLUMNS.length * ROWS.length).toBe(36);
    // The pulpit: two cubits high, 43 cubits from the western wall, a column on its east side.
    expect(PULPIT.h / 0.5).toBeCloseTo(2);
    expect(Math.abs((PULPIT.x + HALF[0] - WALL.thick) / 0.5 - 43)).toBeLessThan(2);
    // Between it and the wall of the qibla a sheep could hardly pass.
    expect(LINE[1] - WALL.foot / 2 - PULPIT.back).toBeGreaterThan(0.1);
    expect(LINE[1] - WALL.foot / 2 - PULPIT.back).toBeLessThan(0.45);
  });
  it('faces Makkah', () => {
    const [x, z] = onSite(0, 1);
    const [cx, cz] = onSite(0, 0);
    // The Kaaba (21.4225° N, 39.8262° E) from there, on the great circle.
    const rad = Math.PI / 180;
    const [a, b, d] = [24.4672 * rad, 21.4225 * rad, (39.8262 - 39.6111) * rad];
    const bearing = Math.atan2(Math.sin(d) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d));
    expect(Math.abs(Math.atan2(x - cx, -(z - cz)) - bearing)).toBeLessThan(0.01);
  });
  it('is walked into through each of its three doors, and nowhere else', () => {
    expect(DOORS.map((d) => d.id).sort()).toEqual(['east', 'north', 'west']);
    for (const d of DOORS) {
      const [ox, oz] = d.id === 'north' ? [0, -1] : [d.id === 'west' ? -1 : 1, 0];
      expect(goes([d.x + ox * 2.2, d.z + oz * 2.2], [d.x - ox * 2.2, d.z - oz * 2.2]), d.id).toBeNull();
      expect(goes([d.x - ox * 2.2, d.z - oz * 2.2], [0, 0]), `${d.id} to the court`).toBeNull();
    }
    for (const [flat, line] of [[true, -LINE[1]], [true, LINE[1]], [false, -LINE[0]], [false, LINE[0]]] as const) {
      const h = flat ? HALF[0] : HALF[1];
      for (let k = -h; k <= h; k += 0.2) {
        const [lx, lz] = flat ? [k, line] : [line, k];
        if (DOORS.some((d) => Math.hypot(d.x - lx, d.z - lz) < DOOR.w / 2 + 0.4)) continue;
        expect(walk.blocked(...onSite(lx, lz), 0.05), `${lx.toFixed(1)},${lz.toFixed(1)}`).toBe(true);
      }
    }
  });
  it('is open inside, from the court to the pulpit and along the aisles', () => {
    expect(goes([0, -18], [PULPIT.x, 21.9])).toBeNull();
    for (const z of [(ROWS[0] + ROWS[1]) / 2, (ROWS[1] + ROWS[2]) / 2, (ROWS[2] + ROWS[3]) / 2]) expect(goes([-21, z], [z > 21 ? -3 : 21, z]), `${z}`).toBeNull();
    for (const x of COLUMNS) for (const z of ROWS) expect(walk.blocked(...onSite(x, z), 0.1), `column ${x.toFixed(1)},${z}`).toBe(true);
  });
  it('has a level floor', () => {
    for (let x = -22; x <= 22; x += 2) for (let z = -23; z <= 23; z += 2) expect(terrainHeight(...onSite(x, z)), `${x},${z}`).toBeCloseTo(FLOOR, 2);
  });
  it('keeps the rooms of the Prophet\'s family closed', () => {
    for (const r of ROOMS) {
      for (let x = r.x0 + 0.4; x < r.x1; x += 0.4) for (let z = r.z0 + 0.4; z < r.z1; z += 0.4) expect(walk.blocked(...onSite(x, z), 0.05), `${x.toFixed(1)},${z.toFixed(1)}`).toBe(true);
    }
  });
  it('has no way across it, and nothing on its ground but itself', () => {
    for (const l of plan.lanes) for (const [px, pz] of l.line) expect(toMosque(px, pz), `${px.toFixed(1)},${pz.toFixed(1)}`).toBeGreaterThan(0.5);
    for (const b of plan.buildings) expect(toMosque(b.x, b.z), `${b.x.toFixed(1)},${b.z.toFixed(1)}`).toBeGreaterThan(Math.min(b.w, b.d) / 2 + 2);
    expect(yathrib.things.things.filter((t) => toMosque(t.x, t.z) === 0).length).toBe(4);
  });
  it('hides behind its walls what lies beyond them, but not what is seen through a door or over them', () => {
    const p = (lx: number, h: number, lz: number): { x: number; y: number; z: number } => {
      const [x, z] = onSite(lx, lz);
      return { x, y: FLOOR + h, z };
    };
    const eye = p(3, 1.7, 0);
    expect(within(eye)).toBe(true);
    expect(within(p(3, 4, 0))).toBe(false);
    expect(within(p(30, 1.7, 0))).toBe(false);
    for (const [x, z] of [[-300, 0], [300, 40], [0, 500], [40, -500]] as const) expect(walledOff(eye, p(x, 6, z)), `${x},${z}`).toBe(true);
    expect(walledOff(eye, p(0, 200, -900))).toBe(false);
    expect(walledOff(p(0, 1.7, 4.4), p(-60, 1.9, 4.4)), 'through the western door').toBe(false);
    expect(walledOff(eye, p(PULPIT.x, 2.2, 23.4))).toBe(false);
    expect(walledOff(p(0, 60, 80), p(0, 1, 0)), 'from the air').toBe(false);
  });
  it('lets one slide along its walls and the pulpit, whichever way one looks', () => {
    const { rot } = SITE;
    for (const [name, lx, lz, way] of [['the wall of the qibla', 3.7, 23.2, 0], ['the northern wall', 3, -23.2, Math.PI], ['the pulpit', PULPIT.x, 22.1, 0]] as const) {
      for (const lean of [-0.9, -0.5, -0.12, 0.12, 0.5, 0.9]) {
        // Along the wall toward `aim`, leaning into it by a little or a lot.
        for (const aim of [-1, 1]) {
          const a = way + aim * (Math.PI / 2 - Math.abs(lean)) - rot;
          let [px, pz] = onSite(lx, lz);
          const from = px;
          let least = Infinity;
          for (let i = 0; i < 30; i++) {
            const was = px;
            slide(Math.sin(a) * 0.04, Math.cos(a) * 0.04, (dx, dz) => {
              if (walk.blocked(px + dx, pz + dz, 0.35)) return false;
              px += dx;
              pz += dz;
              return true;
            });
            least = Math.min(least, Math.abs(px - was));
          }
          expect(Math.abs(px - from), `${name}, ${lean}, ${aim}`).toBeGreaterThan(0.35);
          expect(least, `${name}, ${lean}, ${aim}: never stuck`).toBeGreaterThan(0);
        }
      }
    }
  });
  it('has no corner beside its walls and rooms where someone who changes the time is shut in', () => {
    // The walk goes on where one stood before, moved to the nearest free ground if something was built there.
    const [half, step] = [34, 0.25];
    const n = Math.round((2 * half) / step);
    const free = new Uint8Array((n + 1) ** 2);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) free[j * (n + 1) + i] = walk.blocked(...onSite(-half + i * step, -half + j * step), 0.35) ? 0 : 1;
    const start = Math.round(half / step) * (n + 2);
    expect(free[start]).toBe(1);
    const queue = [start];
    free[start] = 2;
    while (queue.length) {
      const k = queue.pop()!;
      const i = k % (n + 1);
      for (const [q, ok] of [[k - 1, i > 0], [k + 1, i < n], [k - n - 1, true], [k + n + 1, true]] as const) {
        if (ok && free[q] === 1) {
          free[q] = 2;
          queue.push(q);
        }
      }
    }
    const shut: string[] = [];
    free.forEach((v, k) => {
      const [x, z] = [-half + (k % (n + 1)) * step, -half + Math.floor(k / (n + 1)) * step];
      if (v === 1) shut.push(`${x},${z}`);
    });
    expect(shut).toEqual([]);
  });
  it('is looked at from free ground, and a walk begins in its court', () => {
    for (const [id, v] of Object.entries(VIEWS)) expect(walk.blocked(...onSite(v.from[0], v.from[1]), 0.4), id).toBe(false);
    const s = startPoint();
    const [lx, lz] = inSite(s.x, s.z);
    expect(Math.abs(lx) < HALF[0] - 3 && lz > -HALF[1] + 3 && lz < ROWS[3] - 3).toBe(true);
    // Whoever goes to another place is not set down in the mosque.
    for (const p of namedPlaces(plan, yathrib.things).filter(reachable)) {
      const v = viewpoint(p, walk);
      if (v) expect(toMosque(v.x, v.z) === 0, p.id).toBe(['mirbad', 'minbar', 'suffa'].includes(p.id));
    }
    // Looking south, toward the qibla.
    expect(Math.cos(s.yaw)).toBeLessThan(-0.7);
  });
});

describe('the houses', () => {
  it('have grown around the mosque, but none stands between it and Sal\'', () => {
    const near = plan.buildings.filter((b) => Math.hypot(b.x, b.z) < 190);
    expect(near.length).toBeGreaterThan(70);
    const sal = HILLS.find((h) => h.id === 'sal')!;
    const l = Math.hypot(sal.x, sal.z);
    for (const b of plan.buildings) {
      const along = (b.x * sal.x + b.z * sal.z) / l;
      const off = Math.abs(b.x * sal.z - b.z * sal.x) / l;
      if (along > l * 0.15 && along < l * 0.8) expect(off, `${b.x.toFixed()},${b.z.toFixed()}`).toBeGreaterThan(4);
    }
  });
  it('of Banu al-Nadir lie partly in ruins', () => {
    const s = SETTLEMENTS.find((q) => q.id === 'nadir')!;
    expect(plan.ruins.length).toBeGreaterThan(10);
    for (const b of plan.ruins) expect(Math.hypot(b.x - s.x, b.z - s.z)).toBeLessThan(s.r + 30);
  });
});

describe('the market', () => {
  it('is open ground west of the mosque, without buildings and gardens', () => {
    expect(NEW_MARKET.x).toBeLessThan(-200);
    for (const b of [...plan.buildings, ...plan.gardens, ...plan.fields]) expect(Math.abs(b.x - NEW_MARKET.x) < NEW_MARKET_HALF[0] && Math.abs(b.z - NEW_MARKET.z) < NEW_MARKET_HALF[1], `${b.x},${b.z}`).toBe(false);
    expect(yathrib.things.stalls.filter((s) => Math.hypot(s.x - NEW_MARKET.x, s.z - NEW_MARKET.z) < 60).length).toBe(NEW_MARKET.stalls);
  });
});

describe('al-Baqi\'', () => {
  it('holds graves that lie from west to east, apart from one another and off the ways', () => {
    const graves = gravesOf();
    expect(graves.length).toBeGreaterThan(80);
    graves.forEach((g, i) => {
      expect(Math.abs(g.yaw)).toBeLessThan(0.1);
      expect(Math.hypot((g.x - BAQI.x) / BAQI.rx, (g.z - BAQI.z) / BAQI.rz)).toBeLessThan(1);
      expect(laneEdge(g.x, g.z)).toBeGreaterThan(1.5);
      for (const o of graves.slice(i + 1)) expect(Math.abs(g.x - o.x) > 2.5 || Math.abs(g.z - o.z) > 1.5, `${g.x},${g.z}`).toBe(true);
    });
  });
});

describe('the trench', () => {
  const across = (px: number, pz: number, nx: number, nz: number): number[] => Array.from({ length: 41 }, (_, i) => terrainHeight(px + nx * (i / 2 - 10), pz + nz * (i / 2 - 10)));
  it('is cut into the ground, with its bank on the side of the town', () => {
    let deep = 0;
    let all = 0;
    for (const line of TRENCH) {
      for (let i = 0; i < line.length - 1; i++) {
        const [[ax, az], [bx, bz]] = [line[i], line[i + 1]];
        const l = Math.hypot(bx - ax, bz - az);
        for (let t = 20; t < l - 20; t += 12) {
          const [px, pz] = [ax + ((bx - ax) * t) / l, az + ((bz - az) * t) / l];
          if (laneEdge(px, pz) < 12 || dugAt(px, pz) < 0.9) continue;
          // To the left of the line, which runs west: the south.
          const h = across(px, pz, (bz - az) / l, -(bx - ax) / l);
          const low = Math.min(...h);
          const at = h.indexOf(low);
          const rim = Math.min(Math.max(...h.slice(Math.max(0, at - 9), at)), Math.max(...h.slice(at, at + 9)));
          all++;
          if (rim - low > 1.4 && Math.max(...h.slice(at + 8, at + 20)) > h[Math.max(0, at - 12)]) deep++;
        }
      }
    }
    expect(all).toBeGreaterThan(80);
    expect(deep / all).toBeGreaterThan(0.85);
  });
  it('runs past Dhubab and around Sal\' in the north, never through a house or a garden', () => {
    const [sal, dhubab] = ['sal', 'dhubab'].map((id) => HILLS.find((h) => h.id === id)!);
    const north = TRENCH.flat().filter(([px]) => Math.abs(px - sal.x) < 300);
    for (const [, pz] of north) expect(pz).toBeLessThan(sal.z - 300);
    expect(Math.min(...TRENCH.flat().map(([px, pz]) => Math.hypot(px - dhubab.x, pz - dhubab.z)))).toBeLessThan(130);
    for (const b of [...plan.buildings, ...plan.gardens, ...plan.fields]) expect(Math.abs(ditchAt(b.x, b.z)) < Math.min(b.w, b.d) / 2 + 9.5, `${b.x.toFixed()},${b.z.toFixed()}`).toBe(false);
  });
  it('lets every road through on level ground', () => {
    let crossings = 0;
    for (const l of plan.lanes) {
      let on = false;
      for (let i = 1; i < l.line.length; i++) {
        const [[ax, az], [bx, bz]] = [l.line[i - 1], l.line[i]];
        for (let t = 0; t < 1; t += 0.05) {
          const [px, pz] = [ax + (bx - ax) * t, az + (bz - az) * t];
          if (Math.abs(ditchAt(px, pz)) > 9) {
            on = false;
            continue;
          }
          if (!on) crossings++;
          on = true;
          expect(dugAt(px, pz), `${px.toFixed()},${pz.toFixed()}`).toBeLessThan(0.06);
        }
      }
    }
    expect(crossings).toBeGreaterThanOrEqual(2);
  });
  it('can be climbed out of wherever one walks into it', () => {
    for (const [ax, az] of [[60, -1362], [-540, -1532], [-1120, -1532]] as const) {
      expect(bedAt(ax, az)).toBeGreaterThan(20);
      for (const side of [-1, 1]) {
        let feet = walk.groundHeight(ax, az);
        for (let s = 0.05; s < 14; s += 0.05) {
          const h = walk.groundHeight(ax, az + side * s);
          expect(h - feet, `${ax} ${side} ${s.toFixed(2)}`).toBeLessThan(0.12);
          feet = h;
        }
      }
    }
  });
});

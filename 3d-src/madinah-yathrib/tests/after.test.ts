/** What the years after the Prophet's arrival changed in the oasis, and what they left as it was. */
import './after';
import { describe, expect, it } from 'vitest';
import { bedAt, ditchAt, dugAt, laneEdge } from '../src/world/cover';
import { BAQI, HILLS, MOSQUE_GROUND, NEW_MARKET, NEW_MARKET_HALF, SETTLEMENTS, TRENCH } from '../src/world/map/geography';
import { oasis } from '../src/world/map/plan';
import { Yathrib } from '../src/world/Yathrib';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { terrainHeight } from '../src/world/terrainHeight';
import { gravesOf } from '../src/world/town/things';
import { createWalkWorld, floorHeight } from '../src/world/walkWorld';
import { Solids } from '../src/world/solids';

const plan = oasis();
const yathrib = new Yathrib({ quality: QUALITY_PRESETS.low, uniforms: createSharedUniforms() });
const solids = new Solids(floorHeight, yathrib.obstacles);
const walk = createWalkWorld(solids);
const { x, z, half, yaw } = MOSQUE_GROUND;
const onSite = (px: number, pz: number, more = 0): boolean => {
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
  return Math.abs((px - x) * c - (pz - z) * s) < half[0] + more && Math.abs((px - x) * s + (pz - z) * c) < half[1] + more;
};

describe('the ground of the mosque', () => {
  it('is left open: nothing at all stands on it', () => {
    for (let i = -1; i <= 1; i += 0.05) {
      for (let j = -1; j <= 1; j += 0.05) {
        const [px, pz] = [x + i * half[0] * Math.cos(yaw) + j * half[1] * Math.sin(yaw), z - i * half[0] * Math.sin(yaw) + j * half[1] * Math.cos(yaw)];
        expect(solids.hit(px, pz, 0.1), `${px.toFixed(1)},${pz.toFixed(1)}`).toBe(false);
      }
    }
    for (const t of yathrib.things.things) expect(onSite(t.x, t.z), `${t.x},${t.z}`).toBe(false);
  });
  it('is walked around, not crossed', () => {
    for (const l of plan.lanes) for (const [px, pz] of l.line) expect(onSite(px, pz, 1), `${px.toFixed(1)},${pz.toFixed(1)}`).toBe(false);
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

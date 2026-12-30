/**
 * World integrity: the trench profile and its dig animation, walking (the trench
 * walls are barriers, the ramps lead down, the floor connects to a ramp),
 * spawn and visit points, camera keys and the layout of the reconstruction.
 */
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content/chapters';
import { OBJECTS } from '../src/content/objects';
import { EnvTimeline, createEnv } from '../src/core/env';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import type { EnvState, WalkWorld } from '../src/core/types';
import {
  BELIEVERS_CAMP,
  FORTS,
  GHATAFAN_CAMP,
  HOUSES,
  ORIGIN,
  QURAYSH_CAMP,
  RAMPS,
  SAL,
  STRONGHOLDS,
  TRENCH,
  TRENCH_PARTS,
  beyondPlay,
  isDug,
  trenchReach,
  trenchSlope,
  trenchZ,
} from '../src/world/layout';
import { baseHeight, bedEdge, digFraction, groundHeight, harraMask, hillAt, trenchDistance, trenchOffset } from '../src/world/terrainHeight';
import { TRENCH as MAP_TRENCH } from '../src/world/yathrib/geography';
import { Settlement } from '../src/world/Settlement';
import { Vegetation } from '../src/world/Vegetation';
import { Camps } from '../src/world/Camps';
import { canStep, createWalkWorld, tooSteep } from '../src/world/walkWorld';

/** Point at signed distance d from the trench centre line, at row x. */
function across(x: number, d: number): [number, number] {
  const s = trenchSlope(x);
  const k = 1 / Math.sqrt(1 + s * s);
  return [x - s * k * d, trenchZ(x) + k * d];
}

/**
 * Can a walker go in a straight line from a to b, using the player's own rule
 * (walkWorld.canStep), at a given step length (a frame's movement)?
 */
function walkable(w: WalkWorld, a: [number, number], b: [number, number], step = 0.07): boolean {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.ceil(len / step);
  let x = a[0];
  let z = a[1];
  let h = w.groundHeight(x, z);
  for (let i = 1; i <= n; i++) {
    const nx = a[0] + ((b[0] - a[0]) * i) / n;
    const nz = a[1] + ((b[1] - a[1]) * i) / n;
    if (!canStep(w, x, z, h, nx, nz)) return false;
    x = nx;
    z = nz;
    h = w.groundHeight(x, z);
  }
  return true;
}

const steep = (w: WalkWorld, x: number, z: number): boolean => tooSteep(w, x, z);

const full = (): EnvState => ({ ...createEnv(), dig: 1, camp: 1, guards: 1, approach: 1, camps: 1 });

describe('The trench', () => {
  it('is not there before digging and is fully dug at the end', () => {
    for (let x = TRENCH.x0 + 40; x < TRENCH.x1 - 40; x += 37) {
      if (!isDug(x, 40)) continue;
      const [cx, cz] = across(x, 0);
      expect(groundHeight(cx, cz, 0)).toBeCloseTo(baseHeight(cx, cz), 9);
      expect(groundHeight(cx, cz, 1) - baseHeight(cx, cz)).toBeCloseTo(-TRENCH.depth, 6);
    }
  });

  it('deepens monotonically as the work goes on, section by section', () => {
    const [cx, cz] = across(-100, 0);
    let prev = 0;
    for (let d = 0; d <= 1.0001; d += 0.05) {
      const off = trenchOffset(cx, cz, d);
      expect(off).toBeLessThanOrEqual(prev + 1e-9);
      prev = off;
    }
    // Sections finish at different times but all finish.
    const fr = [-500, -200, 0, 300, 600].map((x) => digFraction(x, 0.6));
    expect(Math.max(...fr) - Math.min(...fr)).toBeGreaterThan(0.05);
    for (const x of [-500, -200, 0, 300, 600]) expect(digFraction(x, 1)).toBe(1);
  });

  it('piles its earth as a bank on the Madinah (south) side only', () => {
    const x = -150;
    const [sx, sz] = across(x, (TRENCH.bankIn + TRENCH.bankOut) / 2);
    const [nx, nz] = across(x, -(TRENCH.bankIn + TRENCH.bankOut) / 2);
    expect(groundHeight(sx, sz, 1) - baseHeight(sx, sz)).toBeGreaterThan(1);
    expect(groundHeight(nx, nz, 1) - baseHeight(nx, nz)).toBeCloseTo(0, 6);
  });

  it('shallows out at its ends, beside the houses of Ratij and Banu Haram and on both banks of Buthan', () => {
    for (const x of TRENCH_PARTS.flatMap(([a, b]) => [a + 1, b - 1])) {
      const [cx, cz] = across(x, 0);
      expect(trenchOffset(cx, cz, 1), `x=${x}`).toBeGreaterThan(-0.2);
    }
    for (const x of [TRENCH.x0, TRENCH.x1]) expect(Math.min(...HOUSES.map((h) => Math.hypot(h.x - x, h.z - trenchZ(x)))), `x=${x}`).toBeLessThan(170);
    expect(bedEdge((TRENCH_PARTS[0][1] + TRENCH_PARTS[1][0]) / 2, trenchZ(-655))).toBeLessThan(0);
  });

  it('is the line of the map of Madinah', () => {
    for (const [mx, mz] of MAP_TRENCH.flat()) expect(trenchZ(mx - ORIGIN[0])).toBeCloseTo(mz - ORIGIN[1], 6);
  });
});

describe('Walking at the trench', () => {
  const env = full();
  const w = createWalkWorld([], [], () => env);

  it('cannot cross the trench or climb its walls away from the ramps, at any frame rate', () => {
    for (const step of [0.02, 0.07, 0.25]) {
      for (const x of [-450, -120, 40, 200, 560]) {
        if (Math.abs(x - 40) < 1) continue; // 40 is a ramp (tested below)
        expect(walkable(w, across(x, 16), across(x, -16), step), `x=${x} north, step ${step}`).toBe(false);
        expect(walkable(w, across(x, 0), across(x, 16), step), `x=${x} out south, step ${step}`).toBe(false);
        expect(walkable(w, across(x, 0), across(x, -12), step), `x=${x} out north, step ${step}`).toBe(false);
      }
    }
  });

  it('cannot climb the north wall even from the foot of a ramp', () => {
    for (const r of RAMPS) for (const step of [0.02, 0.07, 0.25]) expect(walkable(w, across(r.x, 0), across(r.x, -12), step), `${r.id} step ${step}`).toBe(false);
  });

  it('can walk down every ramp to the floor and back up', () => {
    for (const r of RAMPS) {
      for (const step of [0.02, 0.07, 0.25]) {
        expect(walkable(w, across(r.x, 22), across(r.x, 0), step), `${r.id} step ${step}`).toBe(true);
        expect(walkable(w, across(r.x, 0), across(r.x, 22), step), `${r.id} step ${step}`).toBe(true);
      }
    }
  });

  it('can walk along the floor from anywhere in the trench to a ramp', () => {
    const exits = RAMPS.map((r) => r.x);
    for (let x = TRENCH_PARTS[1][0] + 30; x < TRENCH.x1 - 30; x += 53) {
      const target = exits.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
      // Walk along the centre line in short segments (it curves gently).
      let ok = true;
      const dir = Math.sign(target - x) || 1;
      for (let px = x; Math.abs(px - target) > 2; px += dir * 2) ok &&= walkable(w, across(px, 0), across(px + dir * 2, 0));
      expect(ok, `x=${x}`).toBe(true);
    }
  });

  it('is open at both ends', () => {
    for (const x of [TRENCH.x0 - 30, TRENCH.x1 + 30]) expect(walkable(w, across(x, 30), across(x, -30))).toBe(true);
  });
});

describe('Spawns, places and cameras (low and high quality)', () => {
  for (const level of ['low', 'high'] as const) {
    const q = QUALITY_PRESETS[level];
    const u = createSharedUniforms();
    const settlement = new Settlement({ quality: q, uniforms: u });
    const vegetation = new Vegetation({ quality: q, uniforms: u });
    const camps = new Camps({ quality: q, uniforms: u });
    let env: EnvState = createEnv();
    const w = createWalkWorld([...settlement.obstacles, ...vegetation.obstacles], [(x, z, r, e) => camps.blocked(x, z, r, e), (x, z, r, e) => settlement.gateBlocked(x, z, r, e)], () => env);

    /** Like PlayerController.spawn: search outward for a free, level spot. */
    const findFree = (x: number, z: number): [number, number] | null => {
      if (!w.blocked(x, z, 0.35) && !steep(w, x, z)) return [x, z];
      for (let r = 1; r <= 30; r++) {
        for (let a = 0; a < 16; a++) {
          const px = x + Math.cos((a / 16) * Math.PI * 2) * r;
          const pz = z + Math.sin((a / 16) * Math.PI * 2) * r;
          if (!w.blocked(px, pz, 0.35) && !steep(w, px, pz)) return [px, pz];
        }
      }
      return null;
    };

    it(`${level}: every stage's spawn is reachable on open, level ground`, () => {
      CHAPTERS.forEach((ch) => {
        env = new EnvTimeline(ch.env).evaluate(0.5, createEnv());
        const p = findFree(ch.spawn.x, ch.spawn.z);
        expect(p, ch.id).not.toBeNull();
        expect(Math.hypot(p![0] - ch.spawn.x, p![1] - ch.spawn.z), ch.id).toBeLessThan(12);
        expect(beyondPlay(p![0], p![1]), ch.id).toBeLessThan(0);
      });
    });

    it(`${level}: every place in the Places list can be visited`, () => {
      env = full();
      for (const [id, def] of Object.entries(OBJECTS)) {
        if (!def.visit) continue;
        const p = findFree(def.visit.x, def.visit.z);
        expect(p, id).not.toBeNull();
        expect(Math.hypot(p![0] - def.visit.x, p![1] - def.visit.z), id).toBeLessThan(12);
        expect(beyondPlay(p![0], p![1]), id).toBeLessThan(0);
      }
    });

    it(`${level}: the strongholds' gate blocks the way until it opens`, () => {
      const S = STRONGHOLDS;
      const c = Math.cos(S.yaw);
      const s = Math.sin(S.yaw);
      const gx = S.center[0] + -S.halfX * c + S.gateLocalZ * s;
      const gz = S.center[1] - -S.halfX * s + S.gateLocalZ * c;
      env = { ...createEnv(), strongholdsOpen: 0 };
      expect(w.blocked(gx, gz, 0.35)).toBe(true);
      env = { ...createEnv(), strongholdsOpen: 1 };
      expect(settlement.gateBlocked(gx, gz, 0.35, env)).toBe(false);
    });

    settlement.dispose();
    vegetation.dispose();
    camps.dispose();
  }

  it('guided cameras stay above the ground (as dug at that moment) and inside the scenery', () => {
    CHAPTERS.forEach((ch) => {
      const tl = new EnvTimeline(ch.env);
      for (const k of ch.camera) {
        const e = tl.evaluate(k.t, createEnv());
        const [x, y, z] = k.pos;
        expect(y - groundHeight(x, z, e.dig), `${ch.id} @${k.t}`).toBeGreaterThan(1.2);
        expect(beyondPlay(x, z), `${ch.id} @${k.t}`).toBeLessThan(300);
      }
    });
  });
});

describe('Layout of the reconstruction', () => {
  it('keeps houses, towers and the strongholds clear of the trench', () => {
    for (const h of HOUSES) expect(trenchReach(h.x, h.z), `${h.quarter} ${h.x.toFixed(0)}, ${h.z.toFixed(0)}`).toBeGreaterThan(TRENCH.corridor);
    for (const f of FORTS) expect(trenchReach(f.x, f.z)).toBeGreaterThan(TRENCH.corridor);
    expect(trenchDistance(STRONGHOLDS.center[0], STRONGHOLDS.center[1])).toBeGreaterThan(200);
  });

  it('puts the believers between Mount Salʿ and the trench, the trench between them and the enemy', () => {
    const [cx, cz] = BELIEVERS_CAMP.center;
    expect(trenchDistance(cx, cz)).toBeGreaterThan(TRENCH.bankOut);
    expect(cz).toBeLessThan(SAL.center[1] - SAL.rz * 0.8);
    expect(hillAt(cx, cz)).toBeLessThan(0.1);
    expect(hillAt(...SAL.center)).toBe(1);
    for (const camp of [QURAYSH_CAMP, GHATAFAN_CAMP]) expect(trenchDistance(camp.center[0], camp.center[1])).toBeLessThan(-300);
  });

  it('places Quraysh on the lower (western) side and Ghatafan on the upper (eastern) side', () => {
    expect(QURAYSH_CAMP.center[0]).toBeLessThan(0);
    expect(GHATAFAN_CAMP.center[0]).toBeGreaterThan(0);
  });

  it('keeps the camps off the lava fields', () => {
    for (const camp of [QURAYSH_CAMP, GHATAFAN_CAMP]) expect(harraMask(camp.center[0], camp.center[1])).toBeLessThan(0.05);
  });

  it('has a finite ground everywhere in the play area', () => {
    for (let x = -1300; x <= 4500; x += 97) {
      for (let z = -1000; z <= 4000; z += 89) {
        if (beyondPlay(x, z) > 0) continue;
        const h = groundHeight(x, z, 1);
        expect(Number.isFinite(h)).toBe(true);
        expect(Math.abs(h)).toBeLessThan(120);
      }
    }
  });
});

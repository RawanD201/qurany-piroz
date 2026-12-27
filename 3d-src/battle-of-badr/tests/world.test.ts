/**
 * World integrity: terrain, routes, walkability, camera paths and the staging
 * of the two forces (built at low and high quality, updated without a renderer).
 */
import { describe, expect, it } from 'vitest';
import { PerspectiveCamera } from 'three';
import { CHAPTERS } from '../src/content/chapters';
import { EnvTimeline, createEnv } from '../src/core/env';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import type { EnvState, FrameContext, QualityLevel } from '../src/core/types';
import { CARAVAN_ROUTE, FAR_CAMP, FIELD, LINES, MECCA_ROAD, MEDINA_ROAD, NEAR_CAMP, SHELTER, WELLS, WORLD } from '../src/world/layout';
import { hillFactor, terrainHeight } from '../src/world/terrainHeight';
import { Camps } from '../src/world/Camps';
import { Vegetation } from '../src/world/Vegetation';
import { Armies, FULL_COUNTS } from '../src/world/Armies';
import { createWalkWorld } from '../src/world/walkWorld';

function envAt(chapter: string, u: number): EnvState {
  const ch = CHAPTERS.find((c) => c.id === chapter)!;
  return new EnvTimeline(ch.env).evaluate(u, createEnv());
}

function ctx(env: EnvState, level: QualityLevel, time = 10, dt = 0): FrameContext {
  return { dt, time, env, camera: new PerspectiveCamera(), quality: QUALITY_PRESETS[level], reducedMotion: false, viewer: { sheltered: false } };
}

/** Runs a few frames so smoothed values (fades, poses) settle. */
function settle(a: Armies, env: EnvState, level: QualityLevel): void {
  a.snap();
  a.update(ctx(env, level, 10, 0));
  for (let i = 0; i < 40; i++) a.update(ctx(env, level, 10 + i * 0.1, 0.1));
}

interface FigView {
  side: 0 | 1;
  x: number;
  z: number;
  fade: number;
  lie: number;
}

function figures(a: Armies): FigView[] {
  return (a as unknown as { figs: FigView[] }).figs;
}

describe('Terrain', () => {
  it('is finite everywhere and gentle on the valley floor', () => {
    for (let x = -WORLD.farRadius; x <= WORLD.farRadius; x += 250) {
      for (let z = -WORLD.farRadius; z <= WORLD.farRadius; z += 250) expect(Number.isFinite(terrainHeight(x, z))).toBe(true);
    }
    for (let x = -300; x <= 300; x += 10) {
      for (let z = -300; z <= 140; z += 10) {
        const h = terrainHeight(x, z);
        expect(Math.abs(h), `(${x}, ${z})`).toBeLessThan(10);
        const slope = Math.abs(terrainHeight(x + 1, z) - h) + Math.abs(terrainHeight(x, z + 1) - h);
        expect(slope, `slope at (${x}, ${z})`).toBeLessThan(0.45);
      }
    }
  }, 60_000);

  it('is enclosed by hills except at the passes, with the coastal plain lower to the west', () => {
    // High ground in directions without a pass.
    for (const deg of [10, 40, 120, 145, 200, 220, 330]) {
      const a = (deg * Math.PI) / 180;
      expect(terrainHeight(Math.cos(a) * 900, Math.sin(a) * 900), `${deg}°`).toBeGreaterThan(30);
    }
    // The roads cross the hills at low passes.
    const xz: [number, number] = [0, 0];
    for (const road of [MEDINA_ROAD, MECCA_ROAD]) {
      for (let d = 0; d <= road.length; d += 20) {
        road.at(d, xz);
        expect(terrainHeight(xz[0], xz[1]), `road at ${d}`).toBeLessThan(35);
      }
    }
    // The caravan's route lies on the plain below the valley.
    for (let d = 0; d <= CARAVAN_ROUTE.length; d += 100) {
      CARAVAN_ROUTE.at(d, xz);
      const h = terrainHeight(xz[0], xz[1]);
      expect(h, `caravan at ${d}`).toBeLessThan(0);
      expect(hillFactor(xz[0], xz[1]) * (1 - Math.min(1, (-xz[0] - 880) / 340)), `caravan at ${d}`).toBeLessThan(0.05);
    }
  });

  it('keeps every guided camera key above the ground', () => {
    for (const ch of CHAPTERS) {
      for (const keys of [ch.camera, ch.cameraGentle ?? []]) {
        for (const k of keys) expect(k.pos[1], `${ch.id} t=${k.t}`).toBeGreaterThan(terrainHeight(k.pos[0], k.pos[2]) + 1.2);
      }
    }
  });
});

describe.each(['low', 'high'] as const)('Walking and staging at %s quality', (level) => {
  const q = QUALITY_PRESETS[level];
  const u = createSharedUniforms();
  const camps = new Camps({ quality: q, uniforms: u });
  const veg = new Vegetation({ quality: q, uniforms: u });
  const walk = createWalkWorld([...camps.obstacles, ...veg.obstacles]);

  it('spawns every chapter on open, walkable ground inside the area', () => {
    for (const ch of CHAPTERS) {
      const { x, z } = ch.spawn;
      expect(Math.hypot(x, z), ch.id).toBeLessThan(walk.boundsRadius);
      expect(walk.blocked(x, z, 0.35), ch.id).toBe(false);
    }
  });

  it('keeps the roads, the field, the lines and the wells approachable', () => {
    const xz: [number, number] = [0, 0];
    for (const road of [MEDINA_ROAD, MECCA_ROAD]) {
      for (let d = 0; d <= road.length; d += 4) {
        road.at(d, xz);
        if (Math.hypot(xz[0], xz[1]) > walk.boundsRadius) continue;
        expect(walk.blocked(xz[0], xz[1], 0.35), `road (${xz[0].toFixed(0)}, ${xz[1].toFixed(0)})`).toBe(false);
      }
    }
    for (let x = FIELD.center[0] - FIELD.halfX; x <= FIELD.center[0] + FIELD.halfX; x += 3) {
      for (const z of [LINES.near.center[1], FIELD.center[1], LINES.far.center[1]]) expect(walk.blocked(x, z, 0.35), `(${x}, ${z})`).toBe(false);
    }
    for (const w of WELLS) {
      expect(walk.blocked(w.x, w.z, 0.35)).toBe(true);
      expect(walk.blocked(w.x, w.z + 3, 0.35) && walk.blocked(w.x + 3, w.z, 0.35) && walk.blocked(w.x - 3, w.z, 0.35), `well ${w.x}`).toBe(false);
    }
    // The shelter can be entered and gives cover.
    expect(walk.blocked(SHELTER.center[0], SHELTER.center[1], 0.35)).toBe(false);
    expect(walk.sheltered(SHELTER.center[0], SHELTER.center[1])).toBe(true);
  });

  it('keeps the proportion of the two forces at about one to three', () => {
    const a = new Armies({ quality: q, uniforms: u });
    expect(a.counts.quraysh / a.counts.believers).toBeCloseTo(3, 5);
    expect(a.counts.believers).toBeLessThanOrEqual(FULL_COUNTS.believers);
    a.dispose();
  });

  it('stages the account: columns arriving, rest at night, lines formed, withdrawal and gathering', () => {
    const a = new Armies({ quality: q, uniforms: u });
    // Before the believers set out, nobody is in the valley.
    settle(a, envAt('circumstances', 0.5), level);
    expect(figures(a).every((f) => f.fade < 0.01)).toBe(true);

    // At nightfall both forces are at their camps.
    settle(a, envAt('night', 0.05), level);
    const nearCamp = figures(a).filter((f) => f.side === 0 && f.fade > 0.5);
    expect(nearCamp.length).toBe(a.counts.believers);
    for (const f of nearCamp) expect(Math.hypot(f.x - NEAR_CAMP.center[0], f.z - NEAR_CAMP.center[1])).toBeLessThan(NEAR_CAMP.radius + 10);
    const farCamp = figures(a).filter((f) => f.side === 1 && f.fade > 0.5);
    expect(farCamp.length).toBe(a.counts.quraysh);
    for (const f of farCamp) expect(Math.hypot((f.x - FAR_CAMP.center[0]) / 1.2, (f.z - FAR_CAMP.center[1]) / 0.65)).toBeLessThan(FAR_CAMP.radius + 20);

    // In the rain the believers rest (8:11), apart from a few on watch.
    settle(a, envAt('night', 0.45), level);
    const lying = figures(a).filter((f) => f.side === 0 && f.lie > 0.5).length;
    expect(lying / a.counts.believers).toBeGreaterThan(0.85);

    // In the morning both stand in lines facing each other, the field between them empty.
    settle(a, envAt('supplication', 1), level);
    for (const f of figures(a)) {
      expect(f.fade).toBeGreaterThan(0.9);
      expect(f.lie).toBeLessThan(0.05);
      if (f.side === 0) expect(f.z).toBeLessThan(LINES.near.center[1] + 2);
      else expect(f.z).toBeGreaterThan(LINES.far.center[1] - 2);
    }

    // After the withdrawal no one of the Meccan force remains in view (3:127), and no one lies on the field.
    settle(a, envAt('outcome', 1), level);
    for (const f of figures(a)) {
      if (f.side === 1) expect(f.fade).toBeLessThan(0.01);
      else {
        expect(f.fade).toBeGreaterThan(0.9);
        expect(f.lie).toBeLessThan(0.05);
      }
    }
    a.dispose();
  }, 120_000);
});

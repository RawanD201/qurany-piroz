import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content/chapters';
import { LAYOUTS, STAGE_IDS } from '../src/world/stages/layouts';
import { createFigureState, evaluateBlocking, evaluateMember, resolveAt } from '../src/narrative/blocking';
import { createCameraSample, sampleCamera } from '../src/narrative/cameraPath';
import { createWalkWorld } from '../src/world/walk';
import { Timeline } from '../src/narrative/Timeline';
import { hitsObstacle } from '../src/world/kit/ground';
import { SYMBOLS } from '../src/world/stages/dream/layout';
import type { FigureState } from '../src/core/types';

const SAMPLES = 48;

describe('Stages', () => {
  it('every stage has a finite ground over its walkable disc', () => {
    for (const id of STAGE_IDS) {
      const L = LAYOUTS[id];
      const [cx, cz] = L.bounds.center;
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const r = (i % 8) / 8 * L.bounds.radius;
        const h = L.ground(cx + Math.cos(a) * r, cz + Math.sin(a) * r);
        expect(Number.isFinite(h), `${id} ground`).toBe(true);
        expect(Math.abs(h)).toBeLessThan(200);
      }
    }
  });

  it('free-exploration spawns stand on open ground inside the stage', () => {
    for (const ch of CHAPTERS) {
      const stage = ch.shots[ch.explore.shot].stage;
      const L = LAYOUTS[stage];
      const w = createWalkWorld(L);
      const { x, z } = ch.explore.spawn;
      expect(w.blocked(x, z, 0.35), `${ch.id} spawn blocked on ${stage}`).toBe(false);
      expect(Math.hypot(x - L.bounds.center[0], z - L.bounds.center[1]), `${ch.id} spawn outside`).toBeLessThan(L.bounds.radius - 1);
    }
  });

  it('marks and paths resolve; walls block and doorways let one through', () => {
    for (const id of STAGE_IDS) {
      const L = LAYOUTS[id];
      const out = { x: 0, z: 0, y: 0, yaw: 0, path: null as string | null, frac: 0 };
      for (const name of Object.keys(L.marks)) expect(() => resolveAt(L, name, out)).not.toThrow();
      for (const name of Object.keys(L.paths)) expect(() => resolveAt(L, `${name}:0.5`, out)).not.toThrow();
    }
    const house = createWalkWorld(LAYOUTS.household);
    expect(house.blocked(10, 18, 0.35)).toBe(true); // outer wall
    expect(house.blocked(0, 18, 0.35)).toBe(false); // the gate
    expect(house.blocked(15, -11.8, 0.35)).toBe(false); // inner doorway
    const prison = createWalkWorld(LAYOUTS.prison);
    expect(prison.blocked(3, 5, 0.35)).toBe(true);
    expect(prison.blocked(0, 5, 0.35)).toBe(false); // the prison door
    const market = createWalkWorld(LAYOUTS.market);
    for (const gx of [-26, 0, 26]) expect(market.blocked(gx, 24, 0.35), `gate ${gx}`).toBe(false);
    expect(market.blocked(-13, 24, 0.35)).toBe(true);
  });

  it('the king’s dream shows seven of each symbol, apart from one another', () => {
    for (const s of Object.values(SYMBOLS)) {
      expect(s.items).toHaveLength(7);
      for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) expect(Math.hypot(s.items[i][0] - s.items[j][0], s.items[i][1] - s.items[j][1])).toBeGreaterThan(0.6);
    }
  });
});

describe('Blocking and cameras', () => {
  it('every actor and camera reference exists on its stage and evaluates', () => {
    const states: FigureState[] = [];
    const cam = createCameraSample();
    for (const ch of CHAPTERS) {
      ch.shots.forEach((sh, si) => {
        const L = LAYOUTS[sh.stage];
        for (const id of Object.keys(sh.actors)) expect(L.cast[id], `${ch.id}/${si}: actor ${id} not in ${sh.stage}`).toBeTruthy();
        for (let k = 0; k <= SAMPLES; k++) {
          const u = k / SAMPLES;
          const n = evaluateBlocking({ layout: L, duration: sh.duration }, sh.actors, u, states);
          for (let i = 0; i < n; i++) {
            const f = states[i];
            expect(Number.isFinite(f.x + f.y + f.z + f.yaw), `${ch.id}/${si}`).toBe(true);
          }
          sampleCamera(L, sh, u, cam);
          expect(Number.isFinite(cam.pos[0] + cam.pos[1] + cam.pos[2])).toBe(true);
        }
      });
    }
  });

  it('never frames Prophet Yusuf or Prophet Ya’qub face-on from close by', () => {
    const fig = createFigureState();
    const cam = createCameraSample();
    const COS_LIMIT = Math.cos((62 * Math.PI) / 180);
    const failures: string[] = [];
    for (const ch of CHAPTERS) {
      ch.shots.forEach((sh, si) => {
        const L = LAYOUTS[sh.stage];
        for (const id of Object.keys(sh.actors)) {
          const def = L.cast[id];
          if (def.kind !== 'joseph' && def.kind !== 'jacob') continue;
          for (let k = 0; k <= 80; k++) {
            const u = k / 80;
            evaluateMember({ layout: L, duration: sh.duration }, id, def, sh.actors[id], 0, u, fig);
            if (fig.vis < 0.3) continue;
            sampleCamera(L, sh, u, cam);
            const dx = cam.pos[0] - fig.x;
            const dz = cam.pos[2] - fig.z;
            const dy = cam.pos[1] - (fig.y + 1.5 * fig.scale);
            const d = Math.hypot(dx, dy, dz);
            if (d > 14) continue;
            // Is the figure in front of the camera (roughly within the view)?
            const lx = cam.look[0] - cam.pos[0];
            const ly = cam.look[1] - cam.pos[1];
            const lz = cam.look[2] - cam.pos[2];
            const ll = Math.hypot(lx, ly, lz);
            const inView = (-dx * lx - dy * ly - dz * lz) / (d * ll) > Math.cos((40 * Math.PI) / 180);
            if (!inView) continue;
            const fx = Math.sin(fig.yaw);
            const fz = Math.cos(fig.yaw);
            const facing = (fx * dx + fz * dz) / Math.max(1e-6, Math.hypot(dx, dz));
            if (facing > COS_LIMIT) failures.push(`${ch.id} shot ${si} u=${u.toFixed(2)} ${id}: ${d.toFixed(1)} m, facing ${(Math.acos(Math.min(1, facing)) * 180 / Math.PI).toFixed(0)}°`);
          }
        }
      });
    }
    expect(failures).toEqual([]);
  });

  it('keeps guided cameras out of walls and pillars', () => {
    const cam = createCameraSample();
    for (const ch of CHAPTERS) {
      ch.shots.forEach((sh, si) => {
        const L = LAYOUTS[sh.stage];
        for (const k of sh.camera) {
          if (k.rel) continue;
          for (const o of L.solids ?? []) expect(hitsObstacle(o, k.pos[0], k.pos[2], 0.1), `${ch.id}/${si} camera key in a solid`).toBe(false);
          expect(k.pos[1], `${ch.id}/${si} camera below ground`).toBeGreaterThan(L.ground(k.pos[0], k.pos[2]) + 0.3);
        }
        sampleCamera(L, sh, 0.5, cam);
      });
    }
  });
});

describe('Timeline', () => {
  it('dips to black at every cut between shots and plays every shot in order', () => {
    const tl = new Timeline(CHAPTERS);
    for (let c = 0; c < CHAPTERS.length; c++) {
      tl.goTo(c, 0);
      expect(tl.shotIndex).toBe(0);
      for (let s = 1; s < CHAPTERS[c].shots.length; s++) {
        tl.goTo(c, tl.shotStart(s));
        expect(tl.shotIndex).toBe(s);
        expect(tl.cut).toBeGreaterThan(0.95);
      }
      tl.goTo(c, tl.duration - 0.01);
      expect(tl.shotIndex).toBe(CHAPTERS[c].shots.length - 1);
    }
  });

  it('shows captions only during guided playback', () => {
    const tl = new Timeline(CHAPTERS);
    tl.goTo(0, CHAPTERS[0].shots[0].cues[0].at + 0.5);
    expect(tl.activeCue).not.toBeNull();
    tl.mode = 'free';
    tl.update(0);
    expect(tl.activeCue).toBeNull();
  });
});

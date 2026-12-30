/**
 * The list of what stands in the way against what is really drawn: wherever the visitor may be,
 * and wherever the story's camera goes, the drawn shapes keep their distance.
 *
 * Left out: the land itself, water, light, dust, mist, grass, reeds and corn, which one may
 * touch; and figures, animals, birds and what swings or floats, which are placed by shaders or
 * anew in every frame (solid.test.ts asks the functions that place them).
 */
import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../src/content/chapters';
import { mulberry32 } from '../src/core/math';
import type { StageId } from '../src/core/types';
import { Shapes } from './shapes';
import { Play, SHOTS, footing } from './stages';

const SKIP = /terrain|horizon|herd|figure|light-|birds|tuft|grain|dream-bodies|reeds|moving/;
const IDS = [...new Set(SHOTS.map((s) => s.shot.stage))];

const at = (...v: number[]): string => v.map((n) => n.toFixed(2)).join(', ');

describe.each(IDS)('%s', (id: StageId) => {
  it('keeps the story’s camera off everything that is drawn', () => {
    const play = new Play();
    const wrong: string[] = [];
    for (const { name, shot } of SHOTS) {
      if (shot.stage !== id) continue;
      const n = Math.round(shot.duration * 5);
      const path: Vector3[] = [];
      play.director.cancelBlend();
      for (let k = 0; k <= n; k++) {
        play.at(shot, k / n, 7 + k / 5, 0.2);
        path.push(play.camera.position.clone());
      }
      const stage = play.world(shot, 0.5, 5, 0);
      const shapes = new Shapes(stage.object, { box: new Box3().setFromPoints(path).expandByScalar(1), skip: (_m, p) => SKIP.test(p) });
      path.forEach((p, k) => {
        const near = shapes.near(p.x, p.y, p.z, 0.24) ?? (k ? shapes.between(path[k - 1], p) : null);
        if (near && wrong.length < 12) wrong.push(`${name} ${(k / 5).toFixed(1)} s at ${at(...p.toArray())}: ${near.name}`);
      });
    }
    expect(wrong).toEqual([]);
  }, 60_000);

  it('keeps the visitor off everything that is drawn', () => {
    const play = new Play();
    const wrong: string[] = [];
    let open = 0;
    for (const ch of CHAPTERS) {
      const shot = ch.shots[ch.explore.shot];
      if (shot.stage !== id) continue;
      const stage = play.world(shot, ch.explore.u, 50, 0);
      const { walk, layout } = stage;
      const { spawn } = ch.explore;
      const h = layout.ground(spawn.x, spawn.z);
      const far = 26;
      const shapes = new Shapes(stage.object, { box: new Box3(new Vector3(spawn.x - far, h - 8, spawn.z - far), new Vector3(spawn.x + far, h + 9, spawn.z + far)), skip: (_m, p) => SKIP.test(p) });
      const rng = mulberry32(11);
      for (let i = 0; i < 5000; i++) {
        const [x, z] = [spawn.x + (rng() * 2 - 1) * (far - 1), spawn.z + (rng() * 2 - 1) * (far - 1)];
        if (Math.hypot(x - layout.bounds.center[0], z - layout.bounds.center[1]) > layout.bounds.radius || walk.blocked(x, z, 0.35)) continue;
        open++;
        const feet = footing(stage, x, z);
        for (const y of [0.55, 1.1, 1.7]) {
          const near = shapes.near(x, feet + y, z, 0.18);
          if (near && wrong.length < 12) wrong.push(`${ch.id} at ${at(x, z)}, ${y} m up: ${near.name}, ${near.d.toFixed(2)} m`);
        }
      }
    }
    expect(wrong).toEqual([]);
    // There is room to walk about (the dream has no place of its own to walk in).
    if (id !== 'dream') expect(open).toBeGreaterThan(400);
  }, 60_000);
});

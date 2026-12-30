/** What nobody may walk or fly into, against what is really drawn: around the places of every chapter nothing is touched. */
import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { VISITOR } from '../src/controls/solid/walk';
import { createRng } from '../src/core/noise';
import { CHAPTERS } from '../src/narrative/chapters';
import { Shapes } from './shapes';
import { theatre } from './theatre';

const HALF = 26;
/** Ground, water, light, smoke and footprints; grass; small creatures; and figures, whose shape is made on the graphics card (solid.test.ts knows where they are). */
const SOFT = /figures|terrain|ground|land|sea|ocean|water|river|pool|flood|sky|flame|puff|print|glow|light|tuft|reed|grass|corn|haze|dust|frog|louse|locust|serpent|cloth|awning/i;
const T = theatre('low');

describe('one touches nothing', () => {
  CHAPTERS.forEach((chapter, i) => {
    it(`in ${chapter.id}`, () => {
      T.director.goTo(i);
      T.step(0.05);
      const { camera } = T;
      const touched = new Set<string>();
      const rng = createRng(17 + i);
      const at: Array<[number, number]> = [[chapter.exploreSpawn.x, chapter.exploreSpawn.z], [camera.position.x, camera.position.z]];
      for (const [x, z] of at) {
        const g = T.floor(x, z);
        const box = new Box3(new Vector3(x - HALF, g - 8, z - HALF), new Vector3(x + HALF, g + 14, z + HALF));
        const shapes = new Shapes(T.scene, { box, skip: (m, path) => SOFT.test(path) || SOFT.test((m.material as { name?: string }).name ?? '') });
        for (let k = 0; k < 1400; k++) {
          const [px, pz] = [x + (rng() - 0.5) * 2 * (HALF - 2), z + (rng() - 0.5) * 2 * (HALF - 2)];
          const h = T.floor(px, pz);
          const where = `${px.toFixed(1)},${pz.toFixed(1)}`;
          if (!T.hit(px, pz, VISITOR)) {
            for (const y of [0.55, 1.1, 1.7]) {
              const n = shapes.near(px, h + y, pz, 0.18);
              if (n) touched.add(`on foot ${where} at ${y}: ${n.name}`);
            }
          }
          const y = h + 0.6 + rng() * 9;
          if (!T.hitAt(px, y, pz, 0.28)) {
            const n = shapes.near(px, y, pz, 0.24);
            if (n) touched.add(`in the air ${where} at ${(y - h).toFixed(1)}: ${n.name}`);
          }
        }
      }
      expect([...touched]).toEqual([]);
    }, 120000);
  });
});

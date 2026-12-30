/** Wherever the visitor or a camera may be, what is drawn is farther away than the near plane reaches. */
import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import { CHAPTERS } from '../src/narrative/chapters';
import { BRIDGE, LOCATIONS, SPRING, WEST } from '../src/world/layout';
import { drawnAt } from './drawn';
import type { Shapes } from './shapes';
import { stage } from './stage';

const s = stage('low');
const { collision, ground, guard } = s;
const roots = [s.vines.object, s.palms.object, s.crops.object, s.structures.object, s.characters.object];

/** Where there is most to run into: centre and half size. */
const PLACES: ReadonlyArray<readonly [string, number, number, number]> = [
  ['the bridge', BRIDGE.x, BRIDGE.z, 14],
  ['the west gate', WEST.gateX - 4, 0, 14],
  ['the arbor', LOCATIONS.talk.x, 0, 12],
  ['the rows', WEST.crossX - 20, -26, 14],
  ['the corner of a garden', WEST.rect.x0 + 6, WEST.rect.z1 - 8, 18],
  ['the spring', SPRING.x, SPRING.z, 18],
  ['the overlook', LOCATIONS.overlookTop.x, LOCATIONS.overlookTop.z, 30],
];

function drawn(x: number, z: number, half: number): Shapes {
  s.step(0.001);
  return drawnAt(roots, s.shared.uRuin.value, new Box3(new Vector3(x - half, -60, z - half), new Vector3(x + half, 200, z + half)));
}

describe('what is drawn', () => {
  for (const ruin of [0, 0.62, 0.8, 1]) {
    it(`is never closer than it should be: ruined by ${ruin}`, () => {
      s.setRuin(ruin);
      const rng = createRng(5);
      const bad: string[] = [];
      let stood = 0;
      let flew = 0;
      for (const [name, cx, cz, half] of PLACES) {
        const shapes = drawn(cx, cz, half + 3);
        for (let i = 0; i < 2000; i++) {
          const x = cx + (rng() * 2 - 1) * half;
          const z = cz + (rng() * 2 - 1) * half;
          const y = ground(x, z);
          if (collision.isWalkable(x, z)) {
            stood++;
            for (const up of [0.55, 1.1, 1.7]) {
              const n = shapes.near(x, y + up, z, 0.18);
              // One steps over a trellis that lies on the ground, and over what fell from it.
              if (n && !(ruin > 0.5 && up < 1 && /VineRows|RowTrellis/.test(n.name))) bad.push(`${name}: ${n.name} at ${x.toFixed(2)},${z.toFixed(2)}, ${up} m up`);
            }
          }
          const h = y + 0.8 + rng() * rng() * 14;
          if (!guard.open(x, h, z)) continue;
          flew++;
          const n = shapes.near(x, h, z, 0.24);
          if (n) bad.push(`${name}, in the air: ${n.name} at ${x.toFixed(2)},${(h - y).toFixed(2)},${z.toFixed(2)}`);
        }
      }
      expect(stood, 'one can walk there').toBeGreaterThan(5000);
      expect(flew).toBeGreaterThan(6000);
      expect(bad.slice(0, 12), `${bad.length}`).toEqual([]);
    });
  }

  it('is never close to the story\'s camera, nor crossed by it', () => {
    const bad: string[] = [];
    CHAPTERS.forEach((ch, c) => {
      s.director.goTo(c);
      for (let t = 0; t < ch.duration; t += 2) {
        for (let k = 0; k < 3; k++) s.step(0.5);
        const from = s.camera.position.clone();
        for (let k = 0; k < 4; k++) s.step(0.125);
        const to = s.camera.position;
        const shapes = drawn(to.x, to.z, 5);
        const n = shapes.near(to.x, to.y, to.z, 0.24);
        if (n) bad.push(`${ch.id} ${t + 2} s: ${n.name}`);
        const b = from.distanceTo(to) < 3 ? shapes.between(from, to) : null;
        if (b) bad.push(`${ch.id} ${t + 2} s: through ${b.name}`);
      }
    });
    expect(bad).toEqual([]);
  });
});

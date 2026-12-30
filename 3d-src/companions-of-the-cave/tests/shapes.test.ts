/** Wherever the visitor or a camera may be, what is drawn is farther away than the near plane reaches. */
import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import { CHAPTERS } from '../src/narrative/chapters';
import { CITY, LOCATIONS as L } from '../src/world/layout';
import { drawnAt, hill } from './drawn';
import { stage } from './stage';

const s = stage('low');
const { collision, guard } = s;
const ALL = { vegetation: s.vegetation.object, city: s.city.object };

/** Where there is most to run into: middle, half size, and how high above the ground a camera may be. */
const PLACES: ReadonlyArray<readonly [string, number, number, number, number]> = [
  ['the cave', 2.5, 10, 16, 4],
  ['the terrace', 0, -11, 24, 9],
  ['the path', L.pathMid.x, L.pathMid.z, 26, 14],
  ['the ridge', L.ridge.x, L.ridge.z, 24, 14],
  ['the olive groves', CITY.x - 120, -700, 40, 9],
  ['the middle of the city', CITY.x + 30, CITY.z - 20, 34, 16],
  ['the walls of the city', CITY.x, CITY.z + 128, 30, 12],
];

const boxAt = (x: number, y: number, z: number, half: number): Box3 => new Box3(new Vector3(x - half, y - 60, z - half), new Vector3(x + half, y + 60, z + half));

describe('what is drawn', () => {
  const land = PLACES.map(([, x, z, half]) => hill(s.grid, boxAt(x, s.terrain(x, z), z, half + 3)));

  // The old tree falls in the year 142.
  for (const year of [0, 142.7, 309]) {
    it(`is never closer than it should be in the year ${Math.floor(year)}`, () => {
      s.setYear(year);
      const rng = createRng(5);
      const bad: string[] = [];
      let stood = 0;
      let flew = 0;
      PLACES.forEach(([place, cx, cz, half, high], k) => {
        const shapes = drawnAt(ALL, land[k], year, boxAt(cx, s.terrain(cx, cz), cz, half + 3));
        for (let i = 0; i < 1500; i++) {
          const x = cx + (rng() * 2 - 1) * half;
          const z = cz + (rng() * 2 - 1) * half;
          // In the cave, or on the hill above it.
          const feet = k === 0 && i % 4 ? undefined : 1e6;
          const y = collision.groundHeight(x, z, feet);
          if (collision.isWalkable(x, z, feet)) {
            stood++;
            // At the level of the knees the ground of a slope may be near.
            for (const up of [0.55, 1.1, 1.62]) {
              const n = shapes.near(x, y + up, z, 0.18);
              if (n) bad.push(`${place}: ${n.name} at ${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}, ${up} m up, ${n.d.toFixed(2)}`);
            }
          }
          const h = y + 0.65 + rng() * rng() * high;
          if (!guard.open(x, h, z)) continue;
          flew++;
          const n = shapes.near(x, h, z, 0.24);
          if (n) bad.push(`${place}, in the air: ${n.name} at ${x.toFixed(2)},${h.toFixed(2)},${z.toFixed(2)}, ${n.d.toFixed(2)}`);
        }
      });
      expect(stood, 'one can walk there').toBeGreaterThan(3500);
      expect(flew).toBeGreaterThan(5000);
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
        const box = boxAt(to.x, to.y, to.z, 4);
        const shapes = drawnAt({ ...ALL, others: [s.companions.object, s.crowd.object, s.dog.object] }, hill(s.grid, box), s.shared.uYear.value, box);
        const n = shapes.near(to.x, to.y, to.z, 0.24);
        if (n) bad.push(`${ch.id} ${t + 2} s: ${n.name}`);
        const b = from.distanceTo(to) < 3 ? shapes.between(from, to) : null;
        if (b) bad.push(`${ch.id} ${t + 2} s: through ${b.name}`);
      }
    });
    expect(bad).toEqual([]);
  });
});

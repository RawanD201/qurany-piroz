/** Wherever the visitor or a camera may be, what is drawn is farther away than the near plane reaches. */
import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import { CHAPTERS } from '../src/narrative/chapters';
import { CISTERN, HALL, HIGH_PLACES, LOCATIONS, PLAZA } from '../src/world/layout';
import { ARRIVE_WALL, STORM } from '../src/world/storm';
import { drawnAt } from './drawn';
import type { Shapes } from './shapes';
import { stage } from './stage';

const s = stage('low');
const { collision, ground, guard, storm } = s;
const roots = [s.settlement.object, s.plants.object, s.loose.object];

/** Where there is most to run into: centre and half size. */
const PLACES: ReadonlyArray<readonly [string, number, number, number]> = [
  ['the hall', HALL.x, HALL.z, 40],
  ['the plaza', PLAZA.x, PLAZA.z, 34],
  ['the west gate', -232, 0, 34],
  ['the streets', -118, 60, 40],
  ['the oasis', LOCATIONS.oasis.x, LOCATIONS.oasis.z, 40],
  ['the cistern', CISTERN.x, CISTERN.z, 24],
  ['the high place', HIGH_PLACES[1].x, HIGH_PLACES[1].z, 34],
  ['the stronghold', LOCATIONS.stronghold.x, LOCATIONS.stronghold.z, 60],
];
const MOMENTS: ReadonlyArray<readonly [string, () => void]> = [
  ['before', () => storm.setCalm()],
  ['while things fall', () => storm.setTime((ARRIVE_WALL + STORM.abateEnd) / 2)],
  ['after', () => storm.setDone()],
];

function drawn(x: number, z: number, half: number): Shapes {
  const st = storm.state;
  s.shared.uStormT.value = st.time;
  s.shared.uDamage.value = st.damage;
  s.shared.uStrip.value = st.strip;
  return drawnAt(roots, st, new Box3(new Vector3(x - half, -60, z - half), new Vector3(x + half, 400, z + half)));
}

describe('what is drawn', () => {
  for (const [when, set] of MOMENTS) {
    it(`is never closer than it should be: ${when}`, () => {
      set();
      const rng = createRng(5);
      const bad: string[] = [];
      let stood = 0;
      let flew = 0;
      for (const [name, cx, cz, half] of PLACES) {
        const shapes = drawn(cx, cz, half + 3);
        for (let i = 0; i < 2500; i++) {
          const x = cx + (rng() * 2 - 1) * half;
          const z = cz + (rng() * 2 - 1) * half;
          const y = ground(x, z);
          if (collision.isWalkable(x, z)) {
            stood++;
            // Before a stair the next step but one is as high as the knee.
            const stairs = Math.abs(x - HALL.x) < HALL.hw * 0.7 + 0.5 && Math.abs(z - HALL.z - HALL.hd - 1.2) < 2;
            for (const up of [stairs ? 0.95 : 0.55, 1.1, 1.7]) {
              const n = shapes.near(x, y + up, z, 0.18);
              if (n) bad.push(`${name}: ${n.name} at ${x.toFixed(2)},${z.toFixed(2)}, ${up} m up`);
            }
          }
          const h = y + 0.8 + rng() * rng() * 24;
          if (!guard.open(x, h, z)) continue;
          flew++;
          const n = shapes.near(x, h, z, 0.24);
          if (n) bad.push(`${name}, in the air: ${n.name} at ${x.toFixed(2)},${(h - y).toFixed(2)},${z.toFixed(2)}`);
        }
      }
      expect(stood, 'one can walk there').toBeGreaterThan(6000);
      expect(flew).toBeGreaterThan(8000);
      expect(bad.slice(0, 12), `${bad.length}`).toEqual([]);
    });
  }

  it('is never close to the story\'s camera, nor crossed by it', () => {
    const bad: string[] = [];
    CHAPTERS.forEach((ch, c) => {
      s.director.goTo(c);
      for (let t = 0; t < ch.duration; t += 5) {
        for (let k = 0; k < 9; k++) s.step(0.5);
        const from = s.camera.position.clone();
        for (let k = 0; k < 4; k++) s.step(0.125);
        const to = s.camera.position;
        const shapes = drawn(to.x, to.z, 8);
        const n = shapes.near(to.x, to.y, to.z, 0.24);
        if (n) bad.push(`${ch.id} ${t + 5} s: ${n.name}`);
        const b = from.distanceTo(to) < 5 ? shapes.between(from, to) : null;
        if (b) bad.push(`${ch.id} ${t + 5} s: through ${b.name}`);
      }
    });
    expect(bad).toEqual([]);
  });
});

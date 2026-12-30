/** Wherever the visitor or a camera may be, what is drawn is farther away than the near plane reaches. */
import { Box3, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import { CHAPTERS } from '../src/narrative/chapters';
import { LOCATIONS as L, buildings } from '../src/world/layout';
import { drawnAt } from './drawn';
import type { Shapes } from './shapes';
import { stage } from './stage';

const s = stage('medium');
const { collision, guard } = s;
const roots = [s.town.object, s.vegetation.object, s.traveller.object, s.donkey.object, s.provisions.object];
const HALL = buildings()[0];

/** Where there is most to run into: centre and half size. */
const PLACES: ReadonlyArray<readonly [string, number, number, number]> = [
  ['the hall', HALL.x, HALL.z, 11],
  ['the square and the well', L.well.x, L.well.z, 11],
  ['the south-west gate', L.swGate.x, L.swGate.z, 14],
  ['houses in the north-east', 34, -24, 14],
  ['houses in the south', 8, 40, 14],
  ['the resting place', L.rest.x - 3, L.rest.z + 3, 14],
  ['the olive grove', L.fields.x + 10, L.fields.z + 30, 22],
  ['the slope', -40, 112, 20],
];

function drawn(x: number, y: number, z: number, half: number): Shapes {
  return drawnAt(roots, s.shared.uLife.value, new Box3(new Vector3(x - half, y - 40, z - half), new Vector3(x + half, y + 60, z + half)));
}

describe('what is drawn', () => {
  for (const [name, snapshot] of [['in ruins', CHAPTERS[0].initial], ['when life has returned', { ...CHAPTERS[7].initial, life: 1 }]] as const) {
    it(`is never closer than it should be: ${name}`, () => {
      s.world.applySnapshot(snapshot);
      s.traveller.update({ dt: 0.01, time: 0, realDt: 0.01, camera: s.camera, reducedMotion: false });
      s.donkey.update({ dt: 0.01, time: 0, realDt: 0.01, camera: s.camera, reducedMotion: false });
      const rng = createRng(5);
      const bad: string[] = [];
      let stood = 0;
      let flew = 0;
      for (const [place, cx, cz, half] of PLACES) {
        const shapes = drawn(cx, s.groundAt(cx, cz), cz, half + 3);
        for (let i = 0; i < 2400; i++) {
          const x = cx + (rng() * 2 - 1) * half;
          const z = cz + (rng() * 2 - 1) * half;
          const y = collision.groundHeight(x, z);
          if (collision.isWalkable(x, z) && s.bodies.depth(x, z, 0.35, null) <= 0) {
            stood++;
            for (const up of [0.55, 1.1, 1.7]) {
              const n = shapes.near(x, y + up, z, 0.18);
              if (n) bad.push(`${place}: ${n.name} at ${x.toFixed(2)},${z.toFixed(2)}, ${up} m up, ${n.d.toFixed(2)}`);
            }
          }
          const h = y + 0.65 + rng() * rng() * 9;
          if (!guard.open(x, h, z)) continue;
          flew++;
          const n = shapes.near(x, h, z, 0.24);
          if (n) bad.push(`${place}, in the air: ${n.name} at ${x.toFixed(2)},${(h - y).toFixed(2)},${z.toFixed(2)}, ${n.d.toFixed(2)}`);
        }
      }
      expect(stood, 'one can walk there').toBeGreaterThan(6000);
      expect(flew).toBeGreaterThan(9000);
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
        const shapes = drawn(to.x, to.y, to.z, 4);
        const n = shapes.near(to.x, to.y, to.z, 0.24);
        if (n) bad.push(`${ch.id} ${t + 2} s: ${n.name}`);
        const b = from.distanceTo(to) < 3 ? shapes.between(from, to) : null;
        if (b) bad.push(`${ch.id} ${t + 2} s: through ${b.name}`);
      }
    });
    expect(bad).toEqual([]);
  });
});

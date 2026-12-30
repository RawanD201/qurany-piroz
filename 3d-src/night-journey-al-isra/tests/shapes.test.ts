/**
 * What is drawn against what is known to be solid: wherever a visitor may stand, and wherever the
 * story's camera flies low, the drawn shapes themselves are far enough away.
 */
import { describe, expect, it } from 'vitest';
import { Box3, Vector3 } from 'three';
import { CHAPTERS } from '../src/content/chapters';
import { mulberry32 } from '../src/core/math';
import { terrainHeight } from '../src/world/terrainHeight';
import { wayPlaces } from '../src/world/places';
import { TOWN_SITE } from '../src/world/townSites';
import { viewpoint } from '../src/world/viewpoints';
import { Play, walk, world } from './scene';
import { Shapes } from './shapes';

/** Grass gives way, lamplight is only light, and what is picked with the mouse is not drawn. */
const skip = (_mesh: unknown, path: string): boolean => /tuft|lamps|pick/.test(path);

const aqsa = CHAPTERS.find((c) => c.id === 'aqsa')!.camera;
const PLACES: Array<[string, number, number]> = [
  ['the sanctuary', 0, 0],
  ['the north of Makkah', 70, -90],
  ['the south of Makkah', -60, 90],
  ['the overlook', CHAPTERS[2].spawn.x, CHAPTERS[2].spawn.z],
  ['the platform', CHAPTERS[3].spawn.x, CHAPTERS[3].spawn.z],
  ['the ruins', aqsa[aqsa.length - 1].pos[0] + 60, aqsa[aqsa.length - 1].pos[2] + 30],
  ['the city', aqsa[2].pos[0], aqsa[2].pos[2]],
  ['Yathrib', TOWN_SITE.yathrib.x, TOWN_SITE.yathrib.z],
];

describe('a visitor on foot', () => {
  for (const [name, cx, cz] of PLACES) {
    it(`stands in nothing in ${name}`, () => {
      const far = 38;
      const g = terrainHeight(cx, cz);
      const shapes = new Shapes(world, { box: new Box3(new Vector3(cx - far - 1, g - 30, cz - far - 1), new Vector3(cx + far + 1, g + 30, cz + far + 1)), skip });
      const rng = mulberry32(11);
      const bad: string[] = [];
      let open = 0;
      for (let i = 0; i < 4000; i++) {
        const [x, z] = [cx + (rng() * 2 - 1) * far, cz + (rng() * 2 - 1) * far];
        if (!walk.inBounds(x, z) || walk.blocked(x, z, 0.35)) continue;
        open++;
        const y = terrainHeight(x, z);
        for (const h of [0.55, 1.1, 1.7]) {
          const t = shapes.near(x, y + h, z, 0.18);
          if (t) bad.push(`${t.name} ${t.d.toFixed(2)} m from ${x.toFixed(1)}, ${z.toFixed(1)} at ${h} m`);
        }
      }
      expect(bad).toEqual([]);
      // There is still room to walk.
      expect(open).toBeGreaterThan(1200);
    });
  }

  it('is set down clear of everything where each town is looked at from', () => {
    for (const s of wayPlaces().filter((w) => w.kind === 'town')) {
      const p = viewpoint(s, walk)!;
      const y = terrainHeight(p.x, p.z);
      const shapes = new Shapes(world, { box: new Box3(new Vector3(p.x - 1, y - 1, p.z - 1), new Vector3(p.x + 1, y + 3, p.z + 1)), skip });
      for (const h of [0.55, 1.1, 1.7]) expect(shapes.near(p.x, y + h, p.z, 0.18), `${s.ref.id} at ${h} m`).toBeNull();
    }
  });
});

describe('the camera of the story', () => {
  it('passes the drawn shapes with room to spare', () => {
    const play = new Play();
    const bad: string[] = [];
    let triangles = 0;
    CHAPTERS.forEach((ch, c) => {
      play.begin(c);
      let run: Vector3[] = [];
      const look = (): void => {
        if (run.length > 0) {
          const shapes = new Shapes(world, { box: new Box3().setFromPoints(run).expandByScalar(1), skip });
          triangles += shapes.count;
          run.forEach((p, i) => {
            const t = shapes.near(p.x, p.y, p.z, 0.3) ?? (i > 0 ? shapes.between(run[i - 1], p) : null);
            if (t) bad.push(`${ch.id}: ${t.name} at ${p.toArray().map((v) => v.toFixed(1)).join(', ')}`);
          });
        }
        run = [];
      };
      const n = Math.round(ch.duration * 8);
      for (let k = 0; k <= n; k++) {
        play.at(c, k / n, 20 + k / 8, 1 / 8);
        if (ch.camera.some((q) => q.cut && q.t > (k - 1) / n && q.t <= k / n)) look();
        const p = play.camera.position;
        // Nothing here is taller.
        if (p.y - terrainHeight(p.x, p.z) < 45) run.push(p.clone());
        else look();
      }
      look();
    });
    expect(bad).toEqual([]);
    expect(triangles).toBeGreaterThan(1000);
  });
});

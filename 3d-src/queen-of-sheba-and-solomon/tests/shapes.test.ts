/**
 * What is really drawn, triangle by triangle: wherever a visitor may stand and wherever a
 * camera may be, it is not close to them. This finds what is missing from the lists that the
 * collision and the story's camera go by.
 */
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import { CHAPTERS } from '../src/narrative/chapters';
import { VIEWPOINTS } from '../src/narrative/hotspots';
import { cx, locationAt, sx } from '../src/world/layout';
import { Shapes, type Touch } from './shapes';
import { createStage, type Stage } from './stage';

let s: Stage;
/** What stands still: buildings, furniture, trees. */
let still: Shapes[];
const rng = createRng(4127);

/** Hangings are cloth; people and birds move, and are looked at below. */
const skip = (_m: THREE.Mesh, path: string): boolean => /cloth|Figures|Crowds|Birds/i.test(path);
const box = (x0: number, z0: number, x1: number, z1: number, y0 = -3, y1 = 46): THREE.Box3 => new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
const at = (p: { x: number; y: number; z: number }): string => `${(p.x - (p.x < 0 ? -5000 : 5000)).toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`;

function near(x: number, y: number, z: number, r: number): Touch | null {
  for (const h of still) {
    const n = h.near(x, y, z, r);
    if (n) return n;
  }
  return null;
}
function between(a: THREE.Vector3, b: THREE.Vector3): Touch | null {
  for (const h of still) {
    const n = h.between(a, b);
    if (n) return n;
  }
  return null;
}

beforeAll(() => {
  s = createStage('medium');
  s.world.applySnapshot({ ...s.FREE_WORLD, sheba: 'hidden', advisers: 'hidden', courtiers: 'hidden', queen: 'hidden', solomon: 'hidden', hoopoe: 'hidden', birds: 'scattered' });
  const parts = [box(sx(-60), -60, sx(75), 330), box(cx(-140), -104, cx(92), 130)];
  still = [];
  for (const b of parts) for (const o of [s.palace.object, s.court.object, s.vegetation.object, s.shebaThrone.object, s.courtThrone.object, s.letter.object]) still.push(new Shapes(o, { box: b, skip, cell: 2 }));
});

describe('what is drawn', { timeout: 60_000 }, () => {
  /** Places where something happens, and where a visitor starts. */
  const around = [...VIEWPOINTS, ...CHAPTERS.map((c) => c.exploreSpawn), { x: sx(-8), z: 38 }, { x: sx(12), z: 80 }, { x: sx(30), z: 40 }, { x: cx(-48), z: 40 }, { x: cx(-62), z: 38 }, { x: cx(-100), z: 38 }, { x: cx(48), z: 60 }, { x: cx(0), z: 92 }, { x: cx(0), z: -4 }, { x: cx(0), z: -76 }];

  it('is never close to a visitor on foot', () => {
    const bad = new Map<string, string>();
    let stood = 0;
    for (const p of around) {
      for (let k = 0; k < 420; k++) {
        const r = 14 * Math.sqrt(rng());
        const a = rng() * 6.283;
        const [x, z] = [p.x + Math.cos(a) * r, p.z + Math.sin(a) * r];
        if (!s.collision.isWalkable(x, z)) continue;
        stood++;
        const feet = s.ground(x, z);
        for (const h of [0.55, 1.1, 1.7]) {
          const n = near(x, feet + h, z, 0.18);
          // Through grass and flowers one may wade.
          if (n && !n.name.endsWith('Court:plain') && !bad.has(n.name)) bad.set(n.name, `${n.d.toFixed(2)} at ${at({ x, y: feet + h, z })}`);
        }
      }
    }
    expect([...bad]).toEqual([]);
    expect(stood).toBeGreaterThan(4000);
  });

  it('is never close to a camera in the air', () => {
    const bad = new Map<string, string>();
    let hung = 0;
    for (const p of around) {
      for (let k = 0; k < 420; k++) {
        const [x, z] = [p.x + (rng() - 0.5) * 34, p.z + (rng() - 0.5) * 34];
        const y = s.ground(x, z) + 0.6 + 22 * rng() ** 1.6;
        if (s.collision.blockedAt(x, y, z, 0.4)) continue;
        hung++;
        const n = near(x, y, z, 0.24);
        if (n && !bad.has(n.name)) bad.set(n.name, `${n.d.toFixed(2)} at ${at({ x, y, z })}`);
      }
    }
    expect([...bad]).toEqual([]);
    expect(hung).toBeGreaterThan(4000);
  });

  it('is never touched or crossed by the camera of the story', () => {
    const bad = new Map<string, string>();
    const last = s.camera.position.clone();
    let shot: unknown = null;
    let cuts = 0;
    s.director.start(0);
    for (let i = 0; !s.director.state.finished && i < 9000; i++) {
      s.story(0.1);
      const { position } = s.camera;
      const name = `chapter ${s.director.state.chapterIndex + 1}`;
      const n = near(position.x, position.y, position.z, 0.24);
      if (n && !bad.has(name + n.name)) bad.set(name + n.name, `${n.d.toFixed(2)} at ${at(position)}, ${s.director.state.time.toFixed(1)} s`);
      const now = (s.rig as unknown as { current: unknown }).current;
      if (now === shot && cuts === s.cuts.n && last.distanceTo(position) < 100) {
        const b = between(last, position);
        if (b && !bad.has(`${name} through ${b.name}`)) bad.set(`${name} through ${b.name}`, `${at(position)}, ${s.director.state.time.toFixed(1)} s`);
      }
      shot = now;
      cuts = s.cuts.n;
      last.copy(position);
    }
    expect([...bad]).toEqual([]);
  });
});

describe('people as they are drawn', { timeout: 60_000 }, () => {
  it('take up the room that the lists give them', () => {
    const bad = new Map<string, string>();
    const scenes: Array<{ chapter: number; seconds: number; x: number; z: number; r: number }> = [
      { chapter: 0, seconds: 1, x: cx(0), z: 14, r: 14 },
      { chapter: 1, seconds: 30, x: sx(0), z: 120, r: 40 },
      { chapter: 2, seconds: 5, x: sx(0), z: -26, r: 20 },
      { chapter: 3, seconds: 6, x: cx(0), z: 82, r: 16 },
      { chapter: 3, seconds: 30, x: cx(0), z: 18, r: 14 },
      { chapter: 5, seconds: 12, x: cx(0), z: 90, r: 14 },
      { chapter: 6, seconds: 2, x: cx(-74), z: 38, r: 8 },
    ];
    s.director.autoAdvance = false;
    for (const { chapter, seconds, x, z, r } of scenes) {
      s.director.start(chapter);
      for (let t = 0; t < seconds; t += 0.1) s.story(0.1);
      expect(locationAt(s.camera.position.x)).toBe(locationAt(x));
      const drawn = [s.crowds.object, s.queen.object, s.solomon.object, s.birds.object].map((o) => new Shapes(o, { box: box(x - r, z - r, x + r, z + r, -3, 12), skip: (m) => m.material instanceof THREE.ShaderMaterial, cell: 0.5 }));
      expect(drawn.some((d) => d.count > 0)).toBe(true);
      for (let k = 0; k < 2600; k++) {
        const [px, pz] = [x + (rng() - 0.5) * 2 * r, z + (rng() - 0.5) * 2 * r];
        const feet = s.ground(px, pz);
        const air = feet + 0.5 + rng() * 2.4;
        for (const [y, room, least, free] of [
          [feet + 0.55, 0.35, 0.18, s.collision.isFree(px, pz)],
          [feet + 1.1, 0.35, 0.18, s.collision.isFree(px, pz)],
          [feet + 1.62, 0.35, 0.18, s.collision.isFree(px, pz)],
          [air, 0.4, 0.24, !s.collision.blockedAt(px, air, pz, 0.4)],
        ] as Array<[number, number, number, boolean]>) {
          if (!free || room < least) continue;
          for (const d of drawn) {
            const n = d.near(px, y, pz, least);
            const key = `chapter ${chapter + 1}: ${n?.name}`;
            if (n && !bad.has(key)) bad.set(key, `${n.d.toFixed(2)} at ${at({ x: px, y, z: pz })} (${(y - feet).toFixed(2)} up)`);
          }
        }
      }
    }
    expect([...bad]).toEqual([]);
  });
});

/** Nothing is flown through: the camera of the story, the blends between its chapters, and the start screen. */
import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { attractPlace, nearPlane } from '../src/app/CameraDirector';
import { Scout } from '../src/app/scout';
import { CHAPTERS } from '../src/content/chapters';
import { terrainHeight } from '../src/world/terrainHeight';
import { Play, walk } from './scene';

const { air } = walk;
/** Frames a second at which the story is looked at. */
const RATE = 8;

/** What is wrong with the camera at `p`, having come from `last`. */
function fault(p: Vector3, last: Vector3 | null): string | null {
  const above = p.y - terrainHeight(p.x, p.z);
  if (above < 1.3) return `only ${above.toFixed(2)} m above the ground`;
  // The corners of the near plane are farther off than its middle.
  if (air.blockedAt(p.x, p.y, p.z, Math.max(0.42, nearPlane(above) * 1.6))) return 'too close to something';
  if (!last) return null;
  const n = Math.ceil(p.distanceTo(last) / 0.2);
  for (let i = 1; i < n; i++) {
    const [x, y, z] = [last.x + ((p.x - last.x) * i) / n, last.y + ((p.y - last.y) * i) / n, last.z + ((p.z - last.z) * i) / n];
    if (y < terrainHeight(x, z) + 1 || air.blockedAt(x, y, z, 0.2)) return 'through something';
  }
  return null;
}

/** Whether there is a cut between two moments of a chapter. */
const cutBetween = (c: number, a: number, b: number): boolean => CHAPTERS[c].camera.some((k) => k.cut && k.t > a && k.t <= b);

describe('the camera of the story', () => {
  for (const reduced of [false, true]) {
    it(`touches nothing in any chapter${reduced ? ' with reduced motion' : ''}`, () => {
      const play = new Play();
      const bad: string[] = [];
      CHAPTERS.forEach((ch, c) => {
        play.begin(c);
        let last: Vector3 | null = null;
        const n = Math.round(ch.duration * RATE);
        for (let k = 0; k <= n; k++) {
          const u = k / n;
          play.at(c, u, 20 + u * ch.duration, 1 / RATE, reduced);
          if (last && cutBetween(c, (k - 1) / n, u)) last = null;
          const p = play.camera.position.clone();
          const why = fault(p, last);
          if (why) bad.push(`${ch.id} ${(u * ch.duration).toFixed(1)} s ${why} at ${p.toArray().map((v) => v.toFixed(1)).join(', ')}`);
          last = p;
        }
      });
      expect(bad).toEqual([]);
    });
  }

  it('touches nothing where a chapter is entered in the middle', () => {
    const play = new Play();
    const bad: string[] = [];
    CHAPTERS.forEach((ch, c) => {
      for (let from = 0; from < ch.duration; from += 3.1) {
        play.begin(c, from / ch.duration);
        play.at(c, from / ch.duration, from, 0);
        const why = fault(play.camera.position, null);
        if (why) bad.push(`${ch.id} ${from.toFixed(1)} s ${why}`);
      }
    });
    expect(bad).toEqual([]);
  });
});

describe('going from one moment to another', () => {
  const play = new Play();
  const scout = new Scout(air);

  /** Goes from a moment of a chapter to another as the app does. 'cut': it fades over instead of gliding. */
  function go(c: number, t0: number, to: number, t1: number, seconds: number, bad: string[]): 'cut' | 'glide' {
    const [A, B] = [CHAPTERS[c], CHAPTERS[to]];
    play.begin(c, t0 / A.duration);
    play.at(c, t0 / A.duration, t0, 0);
    if (!play.director.open(play.camera.position, scout.at(to, t1 / B.duration))) return 'cut';
    play.director.setKeys(B.camera, B.duration);
    play.director.blendFromCurrent(seconds);
    let last = play.camera.position.clone();
    for (let k = 1; k <= (seconds + 0.5) * 20; k++) {
      const [before, u] = [(t1 + (k - 1) / 20) / B.duration, (t1 + k / 20) / B.duration];
      if (u > 1) break;
      play.at(to, u, t0 + k / 20, 1 / 20);
      const p = play.camera.position.clone();
      const why = fault(p, cutBetween(to, before, u) ? null : last);
      if (why) bad.push(`${A.id} ${t0.toFixed(1)} s → ${B.id} ${t1.toFixed(1)} s, ${(k / 20).toFixed(2)} s on: ${why} at ${p.toArray().map((v) => v.toFixed(1)).join(', ')}`);
      last = p;
    }
    return 'glide';
  }

  it('skips to the next chapter without flying through a house, or fades over', () => {
    const bad: string[] = [];
    const ways = { cut: 0, glide: 0 };
    for (let c = 0; c + 1 < CHAPTERS.length; c++) {
      if (CHAPTERS[c + 1].cut) continue;
      for (let t = 0; t <= CHAPTERS[c].duration; t += 2.7) ways[go(c, t, c + 1, 0, 2, bad)]++;
      ways[go(c, CHAPTERS[c].duration, c + 1, 0, 2, bad)]++;
    }
    expect(bad).toEqual([]);
    expect(ways.cut).toBeGreaterThan(0);
  });

  it('steps back and forward in a chapter the same way', () => {
    const bad: string[] = [];
    let glides = 0;
    CHAPTERS.forEach((ch, c) => {
      for (let t = 0; t <= ch.duration; t += 4.3) {
        for (const step of [-10, -5, 5, 10]) {
          const to = Math.min(ch.duration, Math.max(0, t + step));
          if (cutBetween(c, Math.min(t, to) / ch.duration, Math.max(t, to) / ch.duration)) continue;
          if (go(c, t, c, to, 0.8, bad) === 'glide') glides++;
        }
      }
    });
    expect(bad).toEqual([]);
    expect(glides).toBeGreaterThan(20);
  });
});

it('circles the start screen above every roof', () => {
  const p = new Vector3();
  for (let t = 0; t < 640; t += 0.4) expect(fault(attractPlace(t, false, p), null), `${t} s`).toBeNull();
});

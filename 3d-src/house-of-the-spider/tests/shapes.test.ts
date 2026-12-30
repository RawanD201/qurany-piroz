/**
 * The bodies that keep a camera out are compared with what is really drawn, triangle by
 * triangle and thread by thread: wherever a camera may be, everything is far enough away.
 */
import * as THREE from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import { CHAPTERS } from '../src/narrative/chapters';
import { ANCHORS, HOME, HUB, RETREAT, TEARS } from '../src/world/layout';
import { createStage, type Stage } from './stage';

let s: Stage;
beforeAll(() => {
  s = createStage('medium');
});

type P3 = [number, number, number];
const at = (p: { x: number; y: number; z: number }): string => `${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`;

/** Random points in a box at which a camera may be. */
function* places(lo: P3, hi: P3, n: number, seed: number): Generator<THREE.Vector3> {
  const rng = createRng(seed);
  for (let i = 0; i < n; i++) {
    const p = new THREE.Vector3(...lo.map((v, k) => v + rng() * (hi[k] - v)));
    if (p.y > s.collision.groundHeight(p.x, p.z) && !s.collision.blockedAt(p.x, p.y, p.z, s.collision.roomAt(p.x, p.y, p.z))) yield p;
  }
}

describe('what a camera keeps clear of', { timeout: 180_000 }, () => {
  it('is all that is drawn in the garden and round the house', () => {
    const found = new Map<string, string>();
    let n = 0;
    // The bush, the fence, the stalk, the leaf she lives in, the flowers; and the house with its trees.
    const boxes: Array<[P3, P3, number]> = [
      [[50, 0, -20], [122, 140, 52], 9000],
      [[-62, 0, -40], [-36, 128, 12], 3000],
      [[4, 0, -4], [14, 40, 4], 1500],
      [[RETREAT.x - 6, RETREAT.y - 6, RETREAT.z - 6], [RETREAT.x + 6, RETREAT.y + 6, RETREAT.z + 6], 3000],
      [[-60, 0, -110], [130, 24, 110], 6000],
      [[HOME.x - 460, 0, HOME.z - 380], [HOME.x + 460, 860, HOME.z + 380], 6000],
      [[-3300, 0, -4300], [3300, 1300, 3300], 9000],
    ];
    for (const [k, [lo, hi, count]] of boxes.entries()) {
      for (const p of places(lo, hi, count, 70 + k)) {
        n++;
        const d = s.drawn.things(p, s.collision.roomAt(p.x, p.y, p.z) * 0.6);
        if (d && !found.has(d.name)) found.set(d.name, `${d.d.toFixed(2)} at ${at(p)}`);
      }
    }
    expect(n).toBeGreaterThan(15000);
    expect([...found]).toEqual([]);
  });

  it('is the web as it hangs in the wind, whole and torn, and those who live on it', () => {
    const found = new Map<string, string>();
    let near = 0;
    for (const [chapter, times] of [[0, [5]], [2, [10, 22, 30]], [3, [10, 23, 40]], [4, [12, 30, 50]], [5, [3, 12]], [6, [4, 20, 40]], [7, [5]]] as Array<[number, number[]]>) {
      s.director.start(chapter);
      s.director.autoAdvance = false;
      let t = 0;
      for (const [k, until] of times.entries()) {
        for (; t < until; t += 0.1) s.play(0.1);
        const threads = s.drawn.threadsNow();
        const q = new THREE.Vector3();
        // About the hub, the tears, the fly's place and her leaf, and over the whole web.
        const boxes: Array<[P3, P3, number]> = [
          [[HUB.x - 6, HUB.y - 6, -4], [HUB.x + 6, HUB.y + 10, 14], 500],
          [[TEARS[0].x - 9, TEARS[0].y - 9, -3], [TEARS[0].x + 9, TEARS[0].y + 9, 10], 250],
          [[10, 55, -2], [17, 62, 8], 200],
          [[RETREAT.x - 7, RETREAT.y - 8, -2], [RETREAT.x + 5, RETREAT.y + 4, 9], 300],
          [[-42, 24, -4], [ANCHORS.twigMid.x, 104, 12], 500],
        ];
        for (const [b, [lo, hi, count]] of boxes.entries()) {
          for (const p of places(lo, hi, count, 900 + chapter * 50 + k * 10 + b)) {
            near++;
            for (const l of threads) {
              const d = l.closestPointToPoint(p, true, q).distanceTo(p);
              if (d < 0.35 && !found.has('thread')) found.set('thread', `chapter ${chapter + 1} at ${until}: ${d.toFixed(2)} at ${at(p)}`);
            }
            const a = s.drawn.animals(p, 0.3);
            if (a && !found.has(a.name)) found.set(a.name, `chapter ${chapter + 1} at ${until}: ${a.d.toFixed(2)} at ${at(p)}`);
          }
        }
      }
    }
    expect(CHAPTERS.length).toBe(8);
    expect(near).toBeGreaterThan(8000);
    expect([...found]).toEqual([]);
  });

  it('leaves the ways open that are open', () => {
    // In front of the web, under it, over the bridge, between the rails of the fence and through a tear.
    s.world.applySnapshot({ ...CHAPTERS[7].initial });
    s.move(0.1);
    for (const [x, y, z] of [[0, 70, 4], [-20, 30, 0], [-5, 108, 0], [-52, 64, -60], [TEARS[0].x, TEARS[0].y, 0.4], [36, 80, 0], [HOME.x, 300, HOME.z + 400]]) {
      expect(s.collision.blockedAt(x, y, z, s.collision.roomAt(x, y, z)), `${x},${y},${z}`).toBe(false);
    }
  });
});

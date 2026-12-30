/**
 * The bodies that keep the visitor and the cameras out (Collision.ts) are where things are drawn:
 * random places near the ship, the fish, the coast and the town are held against every triangle.
 */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { createRng } from '../src/core/noise';
import type { FreeWorld } from '../src/core/types';
import { HARBOR_X, HARBOR_Z, JETTY, REST, SHORE_X, SHORE_Z, TOWN } from '../src/world/layout';
import { CAVITY } from '../src/world/story';
import { Shapes } from './shapes';
import { createStage } from './stage';

/** Room the visitor keeps, and what must really be free of drawn shapes: round the eyes, and on foot round the body. */
const ROOM = 0.35;
const EYES = 0.24;
const BODY = 0.18;
const STILL = { moveX: 0, moveY: 0, moveZ: 0, fast: false, lookYaw: 0, lookPitch: 0 };

const s = createStage('low');
const at = (p: THREE.Vector3): string => `${p.x.toFixed(1)},${p.y.toFixed(1)},${p.z.toFixed(1)}`;

/** Looks at random places in a box of some frame. Returns what is wrong, and how much of the open air is closed without need. */
function compare(name: string, box: THREE.Box3, n: number, toWorld: (p: THREE.Vector3) => THREE.Vector3, seed: number, moment?: (i: number) => void): { bad: string[]; closed: number } {
  const rng = createRng(seed);
  const p = new THREE.Vector3();
  const bad: string[] = [];
  let open = 0;
  let closed = 0;
  for (let i = 0; i < n; i++) {
    if (i % 150 === 0) moment?.(i / 150);
    p.set(rng(), rng(), rng()).multiply(box.getSize(new THREE.Vector3())).add(box.min);
    const local = at(p);
    toWorld(p);
    const blocked = s.collision.blockedAt(p.x, p.y, p.z, ROOM);
    if (blocked && i % 4) continue;
    const t = s.drawn.near(p, blocked ? 1.3 : EYES);
    if (!blocked && t && bad.length < 8) bad.push(`${name}: ${t.name} ${t.d.toFixed(2)} from ${local}`);
    if (!t || t.d > 1.2) {
      open++;
      if (blocked) closed++;
    }
  }
  return { bad, closed: closed / Math.max(1, open) };
}

const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): THREE.Box3 => new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
const world = (w: FreeWorld): void => {
  s.setFreeWorld(w);
  s.explore(0.05, STILL);
};

describe('what the visitor and the cameras keep clear of', { timeout: 180_000 }, () => {
  it('is the ship on the swell, its sail, its ropes and its oars', () => {
    world('night');
    const { bad, closed } = compare('ship', box(-8, -4, -15, 8, 16, 14), 9000, (p) => s.ship.object.localToWorld(p), 1, () => s.explore(0.4, STILL));
    expect(bad).toEqual([]);
    // Only the space among the people and the cargo on the deck is closed as a whole.
    expect(closed).toBeLessThan(0.12);
  });

  it('is the fish with its fins and flukes as they beat, and its walls from within', () => {
    world('night');
    s.swim.teleport(0, 20, 0, 0);
    const beat = (): void => s.explore(0.7, STILL);
    const { bad, closed } = compare('fish', box(-7, -5, -19, 7, 5, 17), 7000, (p) => s.whale.object.localToWorld(p), 2, beat);
    const { x, y, z, rx, ry, rz } = CAVITY;
    const inside = compare('within', box(x - rx, y - ry, z - rz, x + rx, y + ry, z + rz), 2500, (p) => s.whale.object.localToWorld(p), 3, beat);
    expect([...bad, ...inside.bad]).toEqual([]);
    // Its closed body lies between its skin and the walls of the space within.
    expect(closed).toBeLessThan(0.05);
  });

  it('is what stands on the coast: rocks, houses, the jetty and the plant', () => {
    world('dawn');
    const same = (p: THREE.Vector3): THREE.Vector3 => p;
    const onGround = (up: number) => (p: THREE.Vector3): THREE.Vector3 => p.setY(s.terrain.heightAt(p.x, p.z) + up + p.y);
    const found = [
      compare('town', box(TOWN.x - 120, 0, TOWN.z - 120, TOWN.x + 120, 9, TOWN.z + 120), 6000, onGround(0.5), 4),
      compare('rocks', box(SHORE_X - 40, 0, SHORE_Z - 250, SHORE_X + 200, 2, SHORE_Z + 350), 14_000, onGround(0.4), 5),
      compare('jetty', box(JETTY.x1 - 2, -4, JETTY.z - 4, JETTY.x0 + 2, 4, JETTY.z + 4), 6000, same, 6),
      // No camera comes lower than this over the ground.
      compare('plant', box(REST.x - 4, 0.6, REST.z - 4, REST.x + 4, 3, REST.z + 4), 3000, onGround(0), 7),
    ];
    expect(found.flatMap((f) => f.bad)).toEqual([]);
    for (const f of found) expect(f.closed).toBeLessThan(0.02);
  });

  it('is what someone on foot meets with head, chest and knees', () => {
    world('dawn');
    const rng = createRng(8);
    const bad: string[] = [];
    const places: Array<[string, number, number, number, number]> = [
      ['town', TOWN.x, TOWN.z, 130, 1200],
      ['rocks', SHORE_X + 80, SHORE_Z + 60, 150, 2500],
      ['plant', REST.x, REST.z, 5, 500],
      ['jetty', JETTY.x0 - 10, JETTY.z, 9, 500],
      ['harbour', HARBOR_X + 60, HARBOR_Z, 60, 500],
    ];
    const p = new THREE.Vector3();
    for (const [name, x, z, r, n] of places) {
      for (let i = 0; i < n; i++) {
        p.set(x + (rng() - 0.5) * 2 * r, 0, z + (rng() - 0.5) * 2 * r);
        p.y = Math.max(s.terrain.heightAt(p.x, p.z), 0) + 1.65;
        if (!s.collision.settle(p, ROOM, true)) continue;
        p.y = Math.max(s.collision.floorAt(p.x, p.y, p.z), 0) + 1.65;
        if (!s.collision.settle(p, ROOM, true)) continue;
        // The leaves of the plant's runners along the sand may brush the knees.
        for (const [up, room] of [[0, EYES], [-0.55, BODY], [-1.1, name === 'plant' ? 0.1 : BODY]]) {
          const t = s.drawn.near(p.setY(p.y + up), room);
          p.y -= up;
          if (t && bad.length < 8) bad.push(`${name}: ${t.name} ${t.d.toFixed(2)} from ${at(p)} at ${(1.65 + up).toFixed(2)}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('is the ground as it is drawn, also where its mesh is coarse', () => {
    const rng = createRng(9);
    const p = new THREE.Vector3();
    const mesh = s.terrain.object.getObjectByName('TerrainMesh')!;
    for (const [x, z] of [[SHORE_X, SHORE_Z], [TOWN.x, TOWN.z], [1700, -900], [-600, 400]]) {
      const ground = new Shapes(mesh, { box: box(x - 40, -400, z - 40, x + 40, 400, z + 40), cell: 8 });
      for (let i = 0; i < 300; i++) {
        p.set(x + (rng() - 0.5) * 60, 0, z + (rng() - 0.5) * 60);
        p.y = s.terrain.heightAt(p.x, p.z);
        expect(ground.near(p.x, p.y, p.z, 0.05)).not.toBeNull();
      }
    }
  });
});

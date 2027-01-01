/** The way that is shown: a walker who only follows it arrives, as one who goes straight for the place does not. */
import { describe, expect, it } from 'vitest';
import { QUALITY_PRESETS } from '../src/core/quality';
import { createSharedUniforms } from '../src/core/uniforms';
import { Makkah } from '../src/world/Makkah';
import { Vegetation } from '../src/world/Vegetation';
import { Guide, arrived, turnToward } from '../src/world/guide';
import { namedPlaces, reachable, type NamedPlace, type PlaceId } from '../src/world/places';
import { Solids } from '../src/world/solids';
import { viewpoint } from '../src/world/viewpoints';
import { createWalkWorld, floorHeight } from '../src/world/walkWorld';
import { WayFinder, type Point } from '../src/world/wayfinding';

const q = QUALITY_PRESETS.low;
const u = createSharedUniforms();
const makkah = new Makkah({ quality: q, uniforms: u });
const plants = new Vegetation({ quality: q, uniforms: u, taken: makkah.obstacles });
const walk = createWalkWorld(new Solids(floorHeight, [...makkah.obstacles, ...plants.obstacles]));
const places = namedPlaces(makkah.buildings).filter(reachable);
const at = (id: PlaceId): NamedPlace => places.find((p) => p.id === id)!;
const START = { x: 24, z: 31 };

/** Walks with the W key held, always toward `aim`; slides along walls as the visitor does (PlayerController.move). */
function follow(from: Point, p: NamedPlace, led = true): { arrived: boolean; walked: number; said: number } {
  const guide = new Guide(p, viewpoint(p, walk)!, walk);
  let { x, z } = from;
  let feet = walk.groundHeight(x, z);
  const step = (nx: number, nz: number): boolean => {
    const g = walk.groundHeight(nx, nz);
    if (!walk.inBounds(nx, nz) || walk.blocked(nx, nz, 0.35) || g - feet > 0.6) return false;
    [x, z, feet] = [nx, nz, g];
    return true;
  };
  let lead = guide.update(x, z, null, 1e6);
  const said = lead.left;
  let walked = 0;
  for (let i = 0; i < said * 9; i++) {
    if (i % 3 === 0) lead = guide.update(x, z, null, 1e6);
    if (lead.there) return { arrived: true, walked, said };
    const to = led ? lead : p;
    const d = Math.hypot(to.x - x, to.z - z) || 1;
    const [dx, dz] = [((to.x - x) / d) * 0.2, ((to.z - z) / d) * 0.2];
    const [ox, oz] = [x, z];
    if (!step(x + dx, z + dz) && !step(x + dx, z)) step(x, z + dz);
    walked += Math.hypot(x - ox, z - oz);
  }
  return { arrived: false, walked, said };
}

describe('the way to a place', () => {
  it('exists to every place one can walk to', () => {
    for (const p of places) {
      const finder = new WayFinder(walk, START, viewpoint(p, walk)!);
      finder.work(1e6);
      expect(finder.way?.length ?? 0, p.id).toBeGreaterThan(0);
    }
  });
  it.each(['marwa', 'khadija', 'abu-bakr', 'sheep-market', 'cemetery', 'khandama', 'ansab-asad', 'kaaba'] as const)('leads to %s, and hardly longer than it said', (id) => {
    const from = id === 'kaaba' ? viewpoint(at('cemetery'), walk)! : START;
    const { arrived, walked, said } = follow(from, at(id));
    expect(arrived).toBe(true);
    expect(walked).toBeLessThan(said * 1.1 + 5);
  });
  it('is needed: straight ahead one ends before a wall', () => {
    expect(follow(START, at('khadija'), false).arrived).toBe(false);
  });
  it('goes round the steps of the Kaaba', () => {
    expect(follow({ x: 12, z: -14 }, at('hazwara')).arrived).toBe(true);
  });
  it('is found anew by one who strays from it', () => {
    const guide = new Guide(at('khadija'), viewpoint(at('khadija'), walk)!, walk);
    guide.update(START.x, START.z, null, 1e6);
    const elsewhere = viewpoint(at('abu-jahl'), walk)!;
    for (let i = 0; i < 4; i++) guide.update(elsewhere.x, elsewhere.z, null, 1e6);
    const { left } = guide.update(elsewhere.x, elsewhere.z, null, 1e6);
    expect(left).toBeGreaterThan(Math.hypot(elsewhere.x - at('khadija').x, elsewhere.z - at('khadija').z) * 0.7);
  });
  it('never holds up the picture', () => {
    const guide = new Guide(at('shayba'), viewpoint(at('shayba'), walk)!, walk);
    let longest = 0;
    for (let i = 0; i < 4000 && (i < 2 || guide.looking); i++) {
      const t = performance.now();
      guide.update(START.x, START.z, null, 4);
      longest = Math.max(longest, performance.now() - t);
    }
    expect(guide.looking).toBe(false);
    expect(longest).toBeLessThan(120);
  });
  it('ends only when one looks at the place', () => {
    const p = at('khadija');
    const spot = viewpoint(p, walk)!;
    const lead = new Guide(p, spot, walk).update(spot.x, spot.z, null, 1e6);
    expect(lead).toMatchObject({ x: p.x, z: p.z, there: true });
    expect(arrived(lead, turnToward(spot.x, spot.z, spot.yaw + 2, lead))).toBe(false);
    expect(arrived(lead, turnToward(spot.x, spot.z, spot.yaw, lead))).toBe(true);
  });
  it('points straight at the place from the air', () => {
    const p = at('khadija');
    const guide = new Guide(p, viewpoint(p, walk)!, walk);
    expect(guide.update(p.x + 200, p.z, 30)).toMatchObject({ x: p.x, z: p.z, left: 200, there: false });
    expect(guide.update(p.x + 60, p.z, 30).there).toBe(true);
  });
});

describe('the arrow', () => {
  const ahead = { x: 0, z: -10 };
  it('turns clockwise for what lies to the right', () => {
    expect(turnToward(0, 0, 0, ahead)).toBeCloseTo(0);
    expect(turnToward(0, 0, 0, { x: 10, z: 0 })).toBeCloseTo(Math.PI / 2);
    expect(turnToward(0, 0, 0, { x: -10, z: 0 })).toBeCloseTo(-Math.PI / 2);
    // Looking west, north is to the right.
    expect(turnToward(0, 0, Math.PI / 2, ahead)).toBeCloseTo(Math.PI / 2);
  });
  it('always takes the shorter way round', () => {
    for (let yaw = -7; yaw < 7; yaw += 0.37) expect(Math.abs(turnToward(3, 4, yaw, ahead))).toBeLessThanOrEqual(Math.PI + 1e-9);
  });
});

import { describe, expect, it } from 'vitest';
import { Collision, WALL_MARGIN } from '../src/controls/Collision';
import { PASSAGE_HALF_WIDTH, PASSAGE_LENGTH, corridorCenterX, toZ } from '../src/world/layout';
import { calmSeaState, openSeaState, type SeaState } from '../src/world/seaMath';

function withSea(st: SeaState) {
  return new Collision(() => st);
}

describe('collision', () => {
  it('beach is walkable; deep water is not while the sea is calm', () => {
    const c = withSea(calmSeaState());
    expect(c.isWalkable(5, 30)).toBe(true);
    expect(c.isWalkable(0, toZ(300))).toBe(false);
  });

  it('the opened passage is walkable, but not the walls', () => {
    const c = withSea(openSeaState());
    const s = 1400;
    const cx = corridorCenterX(s);
    expect(c.isWalkable(cx, toZ(s))).toBe(true);
    expect(c.isWalkable(cx + PASSAGE_HALF_WIDTH - WALL_MARGIN * 0.5, toZ(s))).toBe(false);
    expect(c.isWalkable(cx + PASSAGE_HALF_WIDTH + 10, toZ(s))).toBe(false);
  });

  it('a partly opened passage is not yet walkable ahead of the front', () => {
    const c = withSea({ openFront: 1400, closeFront: 0, turbulence: 0 });
    expect(c.isWalkable(corridorCenterX(1500), toZ(1500))).toBe(false);
    expect(c.isWalkable(corridorCenterX(100), toZ(100))).toBe(true);
  });

  it('sliding movement stops at the wall', () => {
    const c = withSea(openSeaState());
    const s = 900;
    const cx = corridorCenterX(s);
    const out = { x: 0, z: 0 };
    c.move(cx, toZ(s), 200, 0, out);
    expect(out.x - cx).toBeLessThan(PASSAGE_HALF_WIDTH - WALL_MARGIN + 0.01);
    expect(out.x - cx).toBeGreaterThan(PASSAGE_HALF_WIDTH - WALL_MARGIN - 1);
  });

  it('nearest walkable point from inside the sea is on land or shallows', () => {
    const c = withSea(calmSeaState());
    const out = { x: 0, z: 0 };
    c.nearestWalkable(0, toZ(PASSAGE_LENGTH / 2), out);
    expect(c.isWalkable(out.x, out.z)).toBe(true);
  });
});

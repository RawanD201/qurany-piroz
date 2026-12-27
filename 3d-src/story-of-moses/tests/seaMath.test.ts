import { describe, expect, it } from 'vitest';
import { PASSAGE_HALF_WIDTH, PASSAGE_LENGTH, WALL_HEIGHT, corridorCenterX, toZ } from '../src/world/layout';
import {
  calmSeaState,
  corridorHalfWidth,
  isFullyOpen,
  isInsideOpenPassage,
  openSeaState,
  overallOpenness,
  ridgeHeight,
  SEA_FULLY_CLOSED_FRONT,
  seaClose,
  seaOpen,
  wallTopY,
} from '../src/world/seaMath';

describe('sea state math', () => {
  it('a calm sea has no passage', () => {
    const st = calmSeaState();
    for (const s of [1, 100, 1500, PASSAGE_LENGTH - 1]) {
      expect(corridorHalfWidth(s, st)).toBe(0);
      expect(wallTopY(s, st)).toBe(0);
      expect(ridgeHeight(s, 0, st)).toBe(0);
    }
    expect(overallOpenness(st)).toBe(0);
    expect(isFullyOpen(st)).toBe(false);
  });

  it('a fully open sea has full width everywhere and full height away from the shores', () => {
    const st = openSeaState();
    expect(isFullyOpen(st)).toBe(true);
    expect(overallOpenness(st)).toBeCloseTo(1);
    for (const s of [1, 500, 1500, PASSAGE_LENGTH - 1]) expect(corridorHalfWidth(s, st)).toBeCloseTo(PASSAGE_HALF_WIDTH);
    expect(wallTopY(PASSAGE_LENGTH / 2, st)).toBeCloseTo(WALL_HEIGHT);
    expect(wallTopY(0.5, st)).toBeLessThan(1);
  });

  it('the opening front travels from the departure shore', () => {
    const st = { openFront: 900, closeFront: 0, turbulence: 0 };
    expect(seaOpen(10, { ...st, openFront: 1400 })).toBe(1);
    expect(seaOpen(2000, st)).toBe(0);
    expect(seaOpen(500, st)).toBeGreaterThan(0);
    expect(seaOpen(500, st)).toBeLessThan(1);
  });

  it('the closing front starts at the far shore and a fully closed passage equals a calm sea', () => {
    const st = { openFront: openSeaState().openFront, closeFront: 700, turbulence: 0 };
    expect(seaClose(PASSAGE_LENGTH - 10, st)).toBeGreaterThan(0.5);
    expect(seaClose(100, st)).toBe(0);
    const closed = { openFront: openSeaState().openFront, closeFront: SEA_FULLY_CLOSED_FRONT, turbulence: 0 };
    for (const s of [1, 700, 1500, 2999]) {
      expect(corridorHalfWidth(s, closed)).toBeCloseTo(0);
      expect(wallTopY(s, closed)).toBeCloseTo(0);
    }
  });

  it('inside-passage test respects the margin', () => {
    const st = openSeaState();
    const s = 1200;
    const cx = corridorCenterX(s);
    expect(isInsideOpenPassage(cx, toZ(s), st, 1.4)).toBe(true);
    expect(isInsideOpenPassage(cx + PASSAGE_HALF_WIDTH - 0.5, toZ(s), st, 1.4)).toBe(false);
    expect(isInsideOpenPassage(cx, toZ(s), calmSeaState(), 0)).toBe(false);
  });

  it('the heaped water falls back to sea level away from the passage', () => {
    const st = openSeaState();
    expect(ridgeHeight(1500, PASSAGE_HALF_WIDTH + 5, st)).toBeCloseTo(WALL_HEIGHT, 0);
    expect(ridgeHeight(1500, PASSAGE_HALF_WIDTH + 420, st)).toBe(0);
  });
});

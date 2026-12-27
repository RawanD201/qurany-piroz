/**
 * The walk: feet stay where they are set down, legs always reach the ground,
 * and no animal has to crouch or stretch to do it.
 */
import { describe, expect, it } from 'vitest';
import { ANIMAL_KINDS } from '../src/world/figures/animals';
import { ANIMAL_LIFT, ANIMAL_ROLL, ANIMAL_SLIDE, DUTY, PERSON_LIFT, PERSON_ROLL, SINK, footAlong, footLift, footPitch, reachOf, stepLeg, type LegPose } from '../src/world/figures/gait';
import type { Stance } from '../src/world/figures/parts';

const PERSON: LegPose = { hip: [0.92, 0], knee: [0.49, 0.015], ankle: [0.09, -0.03], toe: 0.155, heel: -0.07 };

function walk(name: string, L: LegPose, stride: number, roll: readonly [number, number, number], liftBy: number, sinkBy: number, slide: number, mostDrop: number): void {
  const reach = reachOf(stride);
  let drop = 0;
  const planted: number[] = [];
  for (let i = 0; i < 400; i++) {
    const p = i / 400;
    const pitch = footPitch(p, roll);
    const lift = footLift(p) * liftBy;
    const along = footAlong(p) * reach;
    for (const ground of [0, 0.06, -0.06]) {
      const s = stepLeg(L, along, lift, pitch, ground, sinkBy * reach, slide);
      const [end, at] = pitch > 0 ? [s.heel, L.heel] : [s.toe, L.toe];
      // The end of the sole that bears the weight is exactly where it should be;
      // in the air a short leg may not fold quite as far as asked.
      expect(Math.hypot(end[0] - (ground + lift), end[1] - (at + along)), `${name} at ${p}`).toBeLessThan(p < DUTY ? 0.003 : 0.015);
      if (p < DUTY) expect(Math.min(s.toe[0], s.heel[0]) - ground, `${name} sinks in at ${p}`).toBeGreaterThan(-0.004);
      if (ground === 0) drop = Math.max(drop, s.drop);
    }
    // In the world: the body has moved p strides since the foot came down.
    if (p < DUTY) planted.push(along + p * stride);
  }
  expect(Math.max(...planted) - Math.min(...planted), `${name} slides`).toBeLessThan(1e-9);
  expect(drop / L.hip[0], `${name}: the hip drops by ${(drop * 100).toFixed(1)} cm`).toBeLessThan(mostDrop);
}

describe('The walk', () => {
  it('sets every animal’s feet down and leaves them there', () => {
    for (const kind of ANIMAL_KINDS) {
      const g = kind.build(2.2);
      const st = g.userData.stance as Stance;
      st.legs.forEach((L, i) => {
        expect(L.toe - L.heel, kind.name).toBeGreaterThan(0.005);
        walk(`${kind.name} ${i ? 'hind' : 'fore'}`, L, kind.stride, ANIMAL_ROLL, ANIMAL_LIFT * L.hip[0], SINK, ANIMAL_SLIDE, 0.085);
      });
      g.dispose();
    }
  });

  it('sets people’s feet down and leaves them there', () => {
    walk('person', PERSON, 1.26, PERSON_ROLL, PERSON_LIFT, 0, 0, 0.13);
  });

  it('lifts a foot and sets it down without a jerk', () => {
    const e = 1e-4;
    const speed = (p: number): number => (footAlong(p + e) - footAlong(p)) / e;
    expect(footAlong(DUTY - 1e-9)).toBeCloseTo(-1, 6);
    expect(footAlong(DUTY)).toBeCloseTo(-1, 6);
    expect(footAlong(1 - 1e-9)).toBeCloseTo(1, 6);
    expect(speed(DUTY + e)).toBeCloseTo(speed(0.3), 1);
    expect(speed(1 - 3 * e)).toBeCloseTo(speed(0.3), 1);
    for (const roll of [ANIMAL_ROLL, PERSON_ROLL]) {
      expect(footPitch(DUTY - 1e-9, roll)).toBeCloseTo(footPitch(DUTY, roll), 5);
      expect(footPitch(1 - 1e-9, roll)).toBeCloseTo(footPitch(0, roll), 5);
    }
  });
});

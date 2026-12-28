// The people walking between Safa and Marwah: up one side of the Mas'a and back down the other, each
// keeping to the right, turning before each hill. As in the tawaf (tawaf-crowd.ts) everyone in a
// lane walks at that lane's pace, so nobody walks through anybody. How many there are, and their neat
// lanes, are illustrative; the middle is left free for the visitor's own pilgrim.

import { SAFA_CENTER } from './plan-data';
import { masaAxis, type Vec2 } from './layout';
import type { WalkerDress } from './tawaf-crowd';

export interface SaiWalker {
  /** Distance of the lane from the Mas'a's middle, metres. */
  lane: number;
  /** Where on the loop they start, and their pace, metres and metres a second. */
  start: number;
  pace: number;
  stride: number;
  dress: WalkerDress;
  shade: number;
  skin: number;
  stature: number;
}

const { length, dir } = masaAxis();
/** The straight part of the lanes: from `from` to `to` metres from Safa; beyond it they turn, `turn` metres deep. */
export const SAI_LANES = { from: 17, to: length - 17, turn: 4.5, inner: 3.4, outer: 13, spacing: 1.2 } as const;

/** Length of the turn at either end (half an ellipse), nearly enough. */
export const turnLength = (lane: number) => Math.PI * Math.sqrt((SAI_LANES.turn ** 2 + lane ** 2) / 2);

/** Where a walker is at a time, and the way they face (a unit vector). */
export function saiPlace(walker: Pick<SaiWalker, 'lane' | 'start' | 'pace'>, seconds: number): Vec2 & { heading: Vec2 } {
  const { from, to, turn } = SAI_LANES;
  const straight = to - from;
  const bend = turnLength(walker.lane);
  const loop = 2 * (straight + bend);
  const s = (((walker.start + walker.pace * seconds) % loop) + loop) % loop;
  const back = s >= straight + bend;
  const part = back ? s - straight - bend : s;
  // Along the axis (from Safa), to the right of it, and the direction of travel in those terms.
  let u: number;
  let v: number;
  let du = 1;
  let dv = 0;
  if (part < straight) {
    u = from + part;
    v = walker.lane;
  } else {
    const a = (Math.PI * (part - straight)) / bend;
    u = to + turn * Math.sin(a);
    v = walker.lane * Math.cos(a);
    const size = Math.hypot(turn * Math.cos(a), walker.lane * Math.sin(a));
    du = (turn * Math.cos(a)) / size;
    dv = (-walker.lane * Math.sin(a)) / size;
  }
  if (back) {
    // The way back is the same half turned about the middle.
    u = from + to - u;
    v = -v;
    du = -du;
    dv = -dv;
  }
  return {
    x: SAFA_CENTER.x + dir.x * u - dir.z * v,
    z: SAFA_CENTER.z + dir.z * u + dir.x * v,
    heading: { x: dir.x * du - dir.z * dv, z: dir.z * du + dir.x * dv },
  };
}

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** The walkers; `share` (0–1) keeps that fraction of them (fewer on slower devices). */
export function saiCrowd(share = 1): SaiWalker[] {
  const rand = seeded(158);
  const walkers: SaiWalker[] = [];
  const { inner, outer, spacing, from, to } = SAI_LANES;
  for (let lane = inner; lane <= outer; lane += spacing) {
    const loop = 2 * (to - from + turnLength(lane));
    const pace = 0.95 + rand() * 0.35;
    const gap = 9;
    let along = rand() * gap;
    while (along < loop - 1.5) {
      const keep = rand() < share;
      const pick = rand();
      const dress: WalkerDress = pick < 0.6 ? 'ihram' : pick < 0.92 ? 'abaya' : 'kufi';
      const walker: SaiWalker = {
        lane: lane + (rand() - 0.5) * 0.2,
        start: along,
        pace,
        stride: rand() * Math.PI * 2,
        dress,
        shade: rand(),
        skin: rand(),
        stature: (0.94 + rand() * 0.1) * (dress === 'abaya' ? 0.93 : 1),
      };
      if (keep) walkers.push(walker);
      along += gap * (0.45 + rand() * 1.1);
    }
  }
  return walkers;
}

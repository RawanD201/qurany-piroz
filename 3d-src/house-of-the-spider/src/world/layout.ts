/**
 * The layout of the scene: a corner of a garden at the scale of a spider.
 * Units are centimetres, +y up; the web hangs in the plane z = 0 and is seen
 * from the front at +z. Everything here is deterministic and shared by
 * rendering, picking, the camera shots and the tests.
 *
 * The web is modelled on the orb of the European garden spider (Araneus
 * diadematus): a bridge thread at the top, a frame of five threads tied to a
 * fence post, a bush and a dry grass stalk, about thirty spokes, and a sticky
 * spiral with a free zone around the hub. Its size and the places of every
 * anchor are an artistic reconstruction.
 */
import { createRng, valueNoise2 } from '../core/noise';

export type Vec2 = { x: number; y: number };

/** The centre of the web (in the plane z = 0). Orb webs have their hub above the middle. */
export const HUB: Vec2 = { x: 0, y: 70 };

/** The fence post the web is tied to on the left. */
export const POST = { x: -46, z: 0, half: 4.5, height: 118 } as const;
/** The face of the post that holds the threads. */
export const POST_FACE_X = POST.x + POST.half;

/** Where the threads are tied: the post, two twigs of the bush and a dry grass stalk. */
export const ANCHORS = {
  postTop: { x: POST_FACE_X, y: 99 },
  postLow: { x: POST_FACE_X, y: 41 },
  twigTop: { x: 37, y: 102 },
  twigMid: { x: 44, y: 62 },
  stalk: { x: 9, y: 24 },
} as const;

/** The first thread, carried across on the breeze: the bridge from the post to the twig. */
export const BRIDGE: [Vec2, Vec2] = [ANCHORS.postTop, ANCHORS.twigTop];

function onBridge(t: number): Vec2 {
  const [a, b] = BRIDGE;
  // A slight sag in the middle.
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - Math.sin(Math.PI * t) * 1.2 };
}

/** The frame: a polygon around the hub; the top side runs along the bridge. */
export const FRAME: readonly Vec2[] = [onBridge(0.2), onBridge(0.82), { x: 31, y: 67 }, { x: 8, y: 39 }, { x: -27, y: 45 }];

/** Threads from the frame's corners out to the anchors (the bridge itself is the top side). */
export const ANCHOR_LINES: ReadonlyArray<[Vec2, Vec2]> = [
  [ANCHORS.postTop, FRAME[0]],
  [FRAME[1], ANCHORS.twigTop],
  [FRAME[2], ANCHORS.twigMid],
  [FRAME[3], ANCHORS.stalk],
  [FRAME[4], ANCHORS.postLow],
  // A second mooring for the lower left corner.
  [FRAME[4], { x: POST_FACE_X, y: 58 }],
];

/** Number of spokes (radii). */
export const SPOKES = 30;
/** Radius of the hub and of the free zone (no sticky spiral) around it. */
export const HUB_RADIUS = 1.6;
export const FREE_ZONE = 5.2;
/** Spacing of the turns of the capture spiral. */
export const SPIRAL_GAP = 0.72;

/** Distance from the hub to the frame along direction `theta` (radians, 0 = +x, counter-clockwise). */
export function frameRadius(theta: number): number {
  const dx = Math.cos(theta);
  const dy = Math.sin(theta);
  let best = Infinity;
  for (let i = 0; i < FRAME.length; i++) {
    const a = FRAME[i];
    const b = FRAME[(i + 1) % FRAME.length];
    // Ray (HUB + t·d) against the segment a–b.
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const ax = a.x - HUB.x;
    const ay = a.y - HUB.y;
    const t = (ax * ey - ay * ex) / den;
    const u = (ax * dy - ay * dx) / den;
    if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.min(best, t);
  }
  return best;
}

/** The angle of each spoke (slightly irregular, as in a real web; deterministic). */
export function spokeAngles(): number[] {
  const rng = createRng(4141);
  const out: number[] = [];
  for (let i = 0; i < SPOKES; i++) out.push(((i + (rng() - 0.5) * 0.36) / SPOKES) * Math.PI * 2);
  return out;
}

/** True if the point (in the web plane) lies inside the frame polygon. */
export function insideFrame(x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = FRAME.length - 1; i < FRAME.length; j = i++) {
    const a = FRAME[i];
    const b = FRAME[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Distance from (x, y) to the segment a–b. */
export function distToSegment(x: number, y: number, a: Vec2, b: Vec2): number {
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const l2 = ex * ex + ey * ey;
  const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - a.x) * ex + (y - a.y) * ey) / l2)) : 0;
  return Math.hypot(x - (a.x + ex * t), y - (a.y + ey * t));
}

/**
 * The two holes the weather tears (the falling leaf makes the first, the wind
 * the second). `damage` 0..0.55 opens the first, 0.55..1 the second.
 */
export const TEARS: ReadonlyArray<{ x: number; y: number; r: number }> = [
  { x: -5, y: 77, r: 8.5 },
  { x: 13, y: 55, r: 6.5 },
];

/** Opening (0..1) of tear `i` at the given damage. */
export function tearOpening(i: number, damage: number): number {
  const lo = i === 0 ? 0 : 0.55;
  const hi = i === 0 ? 0.55 : 1;
  return Math.max(0, Math.min(1, (damage - lo) / (hi - lo)));
}

/** The leaf that falls through the web in the storm: from the bush, through the first tear, to the ground. */
export const LEAF_PATH: readonly [number, number, number][] = [
  [40, 150, 30],
  [22, 118, 16],
  [TEARS[0].x, TEARS[0].y, 0],
  [-14, 40, -18],
  [-26, 1.2, -38],
];

/** The bush on the right: its woody stems as polylines [x, y, z] with a base radius (cm). */
export interface Stem {
  pts: [number, number, number][];
  radius: number;
}

/** The two twigs that hold the web end exactly at their anchors. */
export const STEMS: readonly Stem[] = [
  { pts: [[80, 0, 6], [77, 38, 5], [70, 74, 3], [58, 100, 1.5], [ANCHORS.twigTop.x, ANCHORS.twigTop.y, 0]], radius: 1.5 },
  { pts: [[82, 0, 8], [80, 30, 6], [68, 52, 3], [ANCHORS.twigMid.x, ANCHORS.twigMid.y, 0]], radius: 1.3 },
  { pts: [[84, 0, 11], [91, 48, 15], [97, 94, 19], [92, 132, 17]], radius: 1.6 },
  { pts: [[78, 0, 13], [72, 58, 22], [64, 104, 27], [70, 136, 25]], radius: 1.4 },
  { pts: [[86, 0, 2], [101, 38, -6], [113, 80, -12], [118, 110, -14]], radius: 1.3 },
  { pts: [[81, 0, 9], [86, 70, 34], [83, 118, 44]], radius: 1.1 },
  { pts: [[83, 0, 4], [96, 62, 2], [112, 128, -2]], radius: 1.1 },
  { pts: [[70, 74, 3], [60, 92, 14], [54, 120, 18]], radius: 0.6 },
  { pts: [[91, 48, 15], [104, 70, 30], [112, 92, 40]], radius: 0.7 },
  { pts: [[77, 38, 5], [66, 44, 16], [58, 58, 24]], radius: 0.55 },
];

/** The dry grass stalk that holds the lowest corner. */
export const STALK: readonly [number, number, number][] = [
  [ANCHORS.stalk.x + 1.5, 0, 0.6],
  [ANCHORS.stalk.x + 0.6, 12, 0.3],
  [ANCHORS.stalk.x, ANCHORS.stalk.y, 0],
  [ANCHORS.stalk.x - 0.8, 33, -0.3],
];

/** Her retreat: a curled leaf at the end of the top twig, joined to the hub by a signal thread. */
export const RETREAT = { x: 46.5, y: 106, z: 3.2 } as const;
/** The mouth of the curled leaf (where the signal thread arrives and the egg sac hangs). */
export const RETREAT_MOUTH = { x: 43.6, y: 103.4, z: 2.6 } as const;

/** The family home in the distance, behind the web (its front faces the garden). */
export const HOME = { x: -900, z: -2500, width: 760, depth: 560, wall: 430 } as const;
/** The lit window the last chapter ends on. */
export const HOME_WINDOW = { x: HOME.x + 120, y: 250, z: HOME.z + HOME.depth / 2 + 2 } as const;

/** Places used by the story. */
export const LOCATIONS = {
  /** Where she waits, head-down, at the hub. */
  hubRest: { x: HUB.x, y: HUB.y + 0.6 },
  /** Where the fly is caught. */
  preyCatch: { x: 13.5, y: 58.5 },
  /** Where the male waits on the frame, where he plucks, and where they meet. */
  maleWait: { x: -19.5, y: 99.6 },
  malePluck: { x: -6.6, y: 81.2 },
  maleMate: { x: -2.2, y: 74.6 },
  /** The egg sac at the mouth of the retreat. */
  eggSac: { x: RETREAT_MOUTH.x - 0.6, y: RETREAT_MOUTH.y - 1.6, z: RETREAT_MOUTH.z + 0.2 },
} as const;

/** The ground: almost flat garden soil, with a gentle rise towards the bush. */
export function groundHeight(x: number, z: number): number {
  const n = valueNoise2(x * 0.012, z * 0.012, 7) - 0.5;
  const fine = valueNoise2(x * 0.06, z * 0.06, 11) - 0.5;
  const rise = Math.max(0, 1 - Math.hypot(x - 82, z - 6) / 70) * 3;
  // Flat where the post and the stalk stand.
  const flat = Math.min(1, Math.hypot(x - POST.x, z) / 25) * Math.min(1, Math.hypot(x - ANCHORS.stalk.x, z) / 8);
  return (n * 5 + fine * 0.8) * flat + rise;
}

/** Yaw (radians) that looks from (x1, z1) towards (x2, z2); 0 looks along -z, positive turns left. */
export function yawTo(x1: number, z1: number, x2: number, z2: number): number {
  return Math.atan2(-(x2 - x1), -(z2 - z1));
}

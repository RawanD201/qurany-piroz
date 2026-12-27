/**
 * SEA STATE MATH — CPU mirror of GLSL_SEA in src/world/shaders/chunks.ts.
 *
 * The parting of the sea is modelled with two travelling "fronts":
 *  - openFront  (metres along s): the passage is open behind it (s < openFront).
 *    Animating it from 0 to PASSAGE_LENGTH + OPEN_BAND opens the whole passage.
 *  - closeFront (metres measured from the FAR shore back towards the departure
 *    shore): the passage is closed behind it. Animating it from 0 to
 *    PASSAGE_LENGTH + CLOSE_BAND closes the whole passage, starting at the far end.
 *  - turbulence (0..1): extra swell after the waters close; decays to 0.
 *
 * A calm sea is { openFront: 0, closeFront: 0 }. A fully open sea is
 * { openFront: PASSAGE_LENGTH + OPEN_BAND, closeFront: 0 }.
 *
 * Any change here MUST be mirrored in GLSL_SEA (and vice versa). The unit tests
 * in tests/seaMath.test.ts pin the behaviour.
 *
 * The geometry and speed of the parting are artistic choices. The Quran states
 * that the sea parted and each part was like a vast mountain (26:63) and that a
 * dry path was struck through it (20:77); it does not describe the mechanism.
 */
import { clamp01, smooth01, smoothstep } from '../core/math';
import {
  CLOSE_BAND,
  OPEN_BAND,
  PASSAGE_HALF_WIDTH,
  PASSAGE_LENGTH,
  RIDGE_END,
  RIDGE_FALLOFF,
  RIDGE_PLATEAU,
  SHORE_RISE,
  WALL_HEIGHT,
  corridorCenterX,
  toS,
} from './layout';

export interface SeaState {
  openFront: number;
  closeFront: number;
  turbulence: number;
}

export const SEA_FULLY_OPEN_FRONT = PASSAGE_LENGTH + OPEN_BAND;
export const SEA_FULLY_CLOSED_FRONT = PASSAGE_LENGTH + CLOSE_BAND;

export const calmSeaState = (): SeaState => ({ openFront: 0, closeFront: 0, turbulence: 0 });
export const openSeaState = (): SeaState => ({ openFront: SEA_FULLY_OPEN_FRONT, closeFront: 0, turbulence: 0 });

/** How far the parting has come at s: 0 the sea is whole .. 1 the bed lies dry. Everything below follows from it. */
export function openU(s: number, st: SeaState): number {
  return clamp01((st.openFront - s) / OPEN_BAND);
}

/** How far the falling together has come at s: 0 the walls stand .. 1 the sea is whole again. */
export function closeU(s: number, st: SeaState): number {
  return clamp01((st.closeFront - (PASSAGE_LENGTH - s)) / CLOSE_BAND);
}

/** Local opening amount (0 closed .. 1 fully parted) at along-coordinate s. */
export function seaOpen(s: number, st: SeaState): number {
  return smooth01(openU(s, st));
}

/** Local closing amount (0 not closing .. 1 fully closed again) at along-coordinate s. */
export function seaClose(s: number, st: SeaState): number {
  return smooth01(closeU(s, st));
}

/** Height of the parted water along s: nothing on the beach, rising like a mountainside out to sea. */
export function shoreRamp(s: number): number {
  const d = Math.min(s, PASSAGE_LENGTH - s);
  return d <= 0 ? 0 : 1 - Math.exp(-Math.pow(d / SHORE_RISE, 1.25));
}

/** Half-width between the feet of the two walls at s (0 where the sea is not parted). */
export function corridorHalfWidth(s: number, st: SeaState): number {
  if (s < 0 || s > PASSAGE_LENGTH) return 0;
  return PASSAGE_HALF_WIDTH * smoothstep(0.02, 0.55, openU(s, st)) * (1 - smoothstep(0.1, 0.66, closeU(s, st)));
}

/** Height (y) of the top of the parted water at s. 0 where the sea is not parted. */
export function wallTopY(s: number, st: SeaState): number {
  if (s < 0 || s > PASSAGE_LENGTH) return 0;
  return WALL_HEIGHT * shoreRamp(s) * smoothstep(0, 0.8, openU(s, st)) * (1 - smoothstep(0.24, 0.95, closeU(s, st)));
}

/**
 * Extra height of the sea surface caused by the parted water piling up beside
 * the passage, at lateral distance `lateral` = |x - corridorCenterX(s)|.
 */
export function ridgeHeight(s: number, lateral: number, st: SeaState): number {
  const top = wallTopY(s, st);
  if (top <= 0) return 0;
  const d = Math.max(lateral - corridorHalfWidth(s, st) - RIDGE_PLATEAU, 0);
  return (top / (1 + Math.pow(d / RIDGE_FALLOFF, 1.5))) * (1 - smoothstep(RIDGE_END * 0.45, RIDGE_END, d));
}

/** True when the passage floor at world (x, z) is exposed and at least `margin` metres from the water. */
export function isInsideOpenPassage(x: number, z: number, st: SeaState, margin = 0): boolean {
  const s = toS(z);
  if (s < 0 || s > PASSAGE_LENGTH) return false;
  const hw = corridorHalfWidth(s, st);
  if (hw <= margin) return false;
  return Math.abs(x - corridorCenterX(s)) < hw - margin;
}

/** 0..1 how far the whole passage has opened (for UI/audio). */
export function overallOpenness(st: SeaState): number {
  const open = clamp01(st.openFront / SEA_FULLY_OPEN_FRONT);
  const closed = clamp01(st.closeFront / SEA_FULLY_CLOSED_FRONT);
  return open * (1 - closed);
}

/** True when every point of the passage is fully open (walkable end to end). */
export function isFullyOpen(st: SeaState): boolean {
  return st.openFront >= SEA_FULLY_OPEN_FRONT - 1e-3 && st.closeFront <= 1e-3;
}

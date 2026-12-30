/**
 * Flight of the flocks (105:3, "swarms of flying creatures" — tayran ababil,
 * birds in flocks, group after group). The Quran does not say where the birds
 * came from, how they flew, how many there were or what kind they were; some
 * later reports say they came from the direction of the sea. Everything here —
 * the number of flocks, their paths from the west, the circling over the army
 * and the departure — is ARTISTIC RECONSTRUCTION. Pure and deterministic.
 */
import { clamp01, easeInOutSine, lerp, smoothstep } from '../../core/math';
import { createRng } from '../../core/noise';
import { formation, placeOnRoute } from '../army/formation';
import { TIMING } from '../event';
import { HALT_U, terrainHeight } from '../layout';

export const FLOCKS = 14;

type V3 = [number, number, number];

export interface FlockParams {
  /** Seconds after the start at which this flock comes into view. */
  delay: number;
  /** Seconds at which it reaches the army and starts circling. */
  arrive: number;
  /** Seconds at which it leaves. */
  leave: number;
  /** Arrival path control points (start far to the west, then over the valleys). */
  path: V3[];
  /** Circling: angle, radius, height, angular speed, side offset across the army. */
  theta0: number;
  radius: number;
  alt: number;
  omega: number;
  side: number;
  /** Where along the army (0 head .. 1 rear) the flock circles, relative to the sweep. */
  lag: number;
  exit: V3;
  spread: number;
}

export interface FlockState {
  visible: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** Radius of the flock (m). */
  spread: number;
  /** 0..1 fraction of the birds that have let their stones fall. */
  released: number;
}

let paramsCache: FlockParams[] | null = null;

export function flockParams(): readonly FlockParams[] {
  if (paramsCache) return paramsCache;
  const rng = createRng(3105);
  const out: FlockParams[] = [];
  for (let f = 0; f < FLOCKS; f++) {
    const delay = f * 0.75 + rng() * 0.6;
    const arrive = TIMING.arriveEnd - 6 + f * 0.35 + rng() * 1.5;
    out.push({
      delay,
      arrive,
      leave: TIMING.departStart + rng() * 5 + (f % 4) * 0.8,
      path: [
        [-820 - rng() * 260, 230 + rng() * 70, -120 + (rng() - 0.5) * 520],
        [-160 + (rng() - 0.5) * 220, 205 + rng() * 45, -290 + (rng() - 0.5) * 160],
        [640 + (rng() - 0.5) * 220, 150 + rng() * 40, -330 + (rng() - 0.5) * 140],
      ],
      theta0: rng() * Math.PI * 2,
      radius: 55 + rng() * 95,
      alt: 34 + rng() * 40,
      omega: (0.16 + rng() * 0.12) * (rng() < 0.5 ? 1 : -1),
      side: (rng() - 0.5) * 70,
      lag: rng() * 0.35,
      exit: [-500 + rng() * 1400, 520 + rng() * 160, -1500 - rng() * 700],
      spread: 16 + rng() * 14,
    });
  }
  paramsCache = out;
  return out;
}

const FORMATION_DEPTH = formation(16).depth;

/** Centre of the circling of flock `p` at time t (above the part of the army being reached). */
function orbitPoint(p: FlockParams, t: number, out: V3): V3 {
  const sweep = smoothstep(TIMING.peltStart, TIMING.peltEnd - 8, t);
  const back = 15 + clamp01(sweep * 1.05 - p.lag * 0.3 + p.lag * 0.15) * FORMATION_DEPTH * 0.9;
  const c = placeOnRoute(HALT_U, back, p.side);
  const a = p.theta0 + p.omega * (t - p.arrive);
  out[0] = c.x + Math.cos(a) * p.radius;
  out[1] = 12 + p.alt + Math.sin(a * 2.3 + p.theta0) * 6;
  out[2] = c.z + Math.sin(a) * p.radius;
  return out;
}

/** Uniform Catmull-Rom through points (clamped ends), s in [0, 1]. */
function spline(pts: V3[], s: number, out: V3): V3 {
  const n = pts.length - 1;
  const fs = clamp01(s) * n;
  const i = Math.min(n - 1, Math.floor(fs));
  const t = fs - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(n, i + 2)];
  const t2 = t * t;
  const t3 = t2 * t;
  for (let k = 0; k < 3; k++) {
    out[k] = 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
  }
  return out;
}

const tmpA: V3 = [0, 0, 0];
const tmpB: V3 = [0, 0, 0];
const tmpC: V3 = [0, 0, 0];

function positionAt(p: FlockParams, t: number, out: V3): V3 {
  if (t < p.arrive) {
    // Mostly even speed, slowing a little as the flock reaches the army.
    const u = clamp01((t - p.delay) / (p.arrive - p.delay));
    const sv = lerp(u, 1 - (1 - u) ** 3, 0.25);
    orbitPoint(p, p.arrive, tmpA);
    return spline([...p.path, [tmpA[0], tmpA[1], tmpA[2]]], sv, out);
  }
  if (t < p.leave) return orbitPoint(p, t, out);
  const d = clamp01((t - p.leave) / 16);
  orbitPoint(p, p.leave, tmpB);
  tmpC[0] = tmpB[0] - 120;
  tmpC[1] = tmpB[1] + 160;
  tmpC[2] = tmpB[2] - 260;
  return spline([[tmpB[0], tmpB[1], tmpB[2]], [tmpC[0], tmpC[1], tmpC[2]], p.exit], easeInOutSine(d) * 0.85 + d * 0.15, out);
}

const pos0: V3 = [0, 0, 0];
const pos1: V3 = [0, 0, 0];

/** Seconds between two looks at the ground below. */
const LIFT_STEP = 0.5;
let liftCache: number[][] | null = null;

/** How much higher every flock flies, second by second, so that it passes over the mountains and not through them. */
function lifts(): number[][] {
  if (liftCache) return liftCache;
  const at: V3 = [0, 0, 0];
  liftCache = flockParams().map((p) => {
    const n = Math.ceil((p.leave + 17) / LIFT_STEP) + 1;
    const need: number[] = [];
    for (let i = 0; i < n; i++) {
      const t = i * LIFT_STEP;
      need.push(0);
      if (t < p.delay - LIFT_STEP) continue;
      positionAt(p, t, at);
      const r = p.spread * (1 + 0.5 * smoothstep(p.arrive - 3, p.arrive + 4, t)) * (1 + 1.6 * smoothstep(p.leave, p.leave + 14, t));
      let top = terrainHeight(at[0], at[2]);
      for (let k = 0; k < 8; k++) top = Math.max(top, terrainHeight(at[0] + Math.cos(k * 0.785) * r, at[2] + Math.sin(k * 0.785) * r));
      need[i] = Math.max(0, top + r * 0.225 + 18 - at[1]);
    }
    // They climb in good time, and evenly.
    const early = need.map((_, i) => Math.max(...need.slice(Math.max(0, i - 6), i + 7)));
    return early.map((_, i) => {
      const near = early.slice(Math.max(0, i - 6), i + 7);
      return near.reduce((a, b) => a + b, 0) / near.length;
    });
  });
  return liftCache;
}

function liftAt(f: number, t: number): number {
  const l = lifts()[f];
  const i = Math.min(l.length - 2, Math.max(0, Math.floor(t / LIFT_STEP)));
  return lerp(l[i], l[i + 1], smoothstep(0, 1, t / LIFT_STEP - i));
}

/** State of flock `f` at `t` seconds into the event (t < 0: not present). */
export function flockState(f: number, t: number, out: FlockState): FlockState {
  const p = flockParams()[f];
  if (t < p.delay || t > p.leave + 16) {
    out.visible = false;
    out.released = 0;
    return out;
  }
  positionAt(p, t, pos0);
  positionAt(p, t + 0.1, pos1);
  pos0[1] += liftAt(f, t);
  pos1[1] += liftAt(f, t + 0.1);
  out.visible = true;
  out.x = pos0[0];
  out.y = pos0[1];
  out.z = pos0[2];
  out.vx = (pos1[0] - pos0[0]) / 0.1;
  out.vy = (pos1[1] - pos0[1]) / 0.1;
  out.vz = (pos1[2] - pos0[2]) / 0.1;
  const circling = smoothstep(p.arrive - 3, p.arrive + 4, t);
  const leaving = smoothstep(p.leave, p.leave + 14, t);
  out.spread = p.spread * (1 + 0.5 * circling) * (1 + 1.6 * leaving);
  out.released = smoothstep(p.arrive + 1, TIMING.peltEnd - 6, t);
  return out;
}

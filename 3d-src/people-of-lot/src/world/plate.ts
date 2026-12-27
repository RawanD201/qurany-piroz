/**
 * The piece of land the township stands on, and how it is turned over.
 *
 * The Quran says that God made the township's "highest part its lowest"
 * (11:82, 15:74) and calls it "the overturned", which He "cast down" (53:53).
 * That the land was first raised is not in the Quran: it is reported from early
 * commentators (Mujahid, Qatadah, as-Suddi; see docs/CONTENT-SOURCES.md). The
 * raising, the height, the timing and the way it moves are an ARTISTIC
 * VISUALISATION. Nobody is shown doing it.
 */
import * as THREE from 'three';
import { createRng, fbm2 } from '../core/noise';
import { terrainHeight, townDistanceOnLand } from './layout';

/** Square region covered by the map of the plate's edge. */
export const PLATE_MAP = { min: -300, size: 600, res: 301 } as const;
/** How high it is raised at most (metres). */
export const PLATE_RISE = 205;
/** Depth of the pit it leaves behind (metres). */
export const PIT_DEPTH = 27;
/** Thickness of the land that is lifted, at its edge and in its middle (metres). */
export const PLATE_EDGE = 21;
export const PLATE_KEEL = 34;

/** The middle of the plate, about which it turns; it lies well within the ground. */
export const PLATE_PIVOT = new THREE.Vector3(-8, terrainHeight(-8, 8) - 9, 8);
/** It turns about its long side. */
const AXIS = new THREE.Vector3(1, 0, 0.1).normalize();
const ACROSS = new THREE.Vector3(-AXIS.z, 0, AXIS.x);

/** Distance from the ragged edge along which the land breaks; negative on the piece that is lifted. */
export function plateDistance(x: number, z: number): number {
  return townDistanceOnLand(x, z) - 15 + (fbm2(x / 34 + 3, z / 34, 3, 611) - 0.5) * 22 + (fbm2(x / 8, z / 8 + 5, 2, 612) - 0.5) * 4;
}

let mapCache: Float32Array | null = null;
export function plateMap(): Float32Array {
  if (mapCache) return mapCache;
  const { min, size, res } = PLATE_MAP;
  const step = size / (res - 1);
  mapCache = new Float32Array(res * res);
  for (let j = 0; j < res; j++) for (let i = 0; i < res; i++) mapCache[j * res + i] = plateDistance(min + i * step, min + j * step);
  return mapCache;
}

const turnQ = new THREE.Quaternion();
const leanQ = new THREE.Quaternion();
const shift = new THREE.Vector3();
/** Where the plate is: raised by `lift` metres and turned by `turn` radians. */
export function plateMatrix(lift: number, turn: number, out: THREE.Matrix4): THREE.Matrix4 {
  turnQ.setFromAxisAngle(AXIS, turn);
  // One end rises first, and it does not turn quite evenly.
  leanQ.setFromAxisAngle(ACROSS, Math.sin(Math.min(1, lift / PLATE_RISE) * Math.PI) * 0.1 * Math.cos(turn) + Math.sin(turn) * 0.07);
  turnQ.premultiply(leanQ);
  out.makeRotationFromQuaternion(turnQ);
  shift.copy(PLATE_PIVOT).negate().applyMatrix4(out).add(PLATE_PIVOT);
  shift.y += lift;
  return out.setPosition(shift);
}

/** Points along the broken edge, in order around the plate. */
export function plateEdge(count: number): Array<[x: number, z: number]> {
  const out: Array<[number, number]> = [];
  // Even steps along the edge rather than even angles: the plate is much longer than it is wide.
  const fine: Array<[number, number]> = [];
  const { x: cx, z: cz } = PLATE_PIVOT;
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * Math.PI * 2;
    const dx = Math.cos(a);
    const dz = Math.sin(a);
    let r = 290;
    while (r > 20 && plateDistance(cx + dx * r, cz + dz * r) > 0) r -= 1.5;
    let lo = r;
    let hi = r + 1.5;
    for (let k = 0; k < 6; k++) {
      const m = (lo + hi) / 2;
      if (plateDistance(cx + dx * m, cz + dz * m) > 0) hi = m;
      else lo = m;
    }
    fine.push([cx + dx * lo, cz + dz * lo]);
  }
  const len = [0];
  for (let i = 0; i < fine.length; i++) {
    const b = fine[(i + 1) % fine.length];
    len.push(len[i] + Math.hypot(b[0] - fine[i][0], b[1] - fine[i][1]));
  }
  let k = 0;
  for (let i = 0; i < count; i++) {
    const at = (i / count) * len[fine.length];
    while (len[k + 1] < at) k++;
    const f = (at - len[k]) / Math.max(1e-6, len[k + 1] - len[k]);
    const a = fine[k];
    const b = fine[(k + 1) % fine.length];
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  return out;
}

/** Shared by the ground that stays and the ground that is lifted. */
export const GLSL_PLATE = /* glsl */ `
uniform sampler2D uPlateMap;
uniform float uPit;
float plateAt(vec2 xz) {
  vec2 g = (xz - vec2(${PLATE_MAP.min.toFixed(1)})) / ${PLATE_MAP.size.toFixed(1)};
  if (g.x < 0.0 || g.y < 0.0 || g.x > 1.0 || g.y > 1.0) return 99.0;
  // Texel centres stand on the ends of the region.
  return texture2D(uPlateMap, (g * ${(PLATE_MAP.res - 1).toFixed(1)} + 0.5) / ${PLATE_MAP.res.toFixed(1)}).r;
}
`;

// ---------------------------------------------------------------- what is thrown out when it strikes

/** A piece of rock or brickwork thrown out from under the land as it comes down, and where it comes to rest. */
export interface Ejecta {
  size: number;
  /** Seconds after the edge strikes that it leaves the ground. */
  t0: number;
  start: THREE.Vector3;
  vel: THREE.Vector3;
  /** Seconds until it first hits the ground, and until it lies still. */
  flight: number;
  rest: number;
  end: THREE.Vector3;
}

const G = 9.81;
let ejectaCache: Ejecta[] | null = null;
/** Largest first, so that fewer can be shown on slower machines. */
export function ejecta(): readonly Ejecta[] {
  if (ejectaCache) return ejectaCache;
  const rng = createRng(3374);
  const edge = plateEdge(120);
  const out: Ejecta[] = [];
  for (let i = 0; i < 260; i++) {
    const [ex, ez] = edge[Math.floor(rng() * edge.length)];
    const len = Math.hypot(ex, ez);
    const size = 0.35 + 3.4 * (1 - i / 260) ** 5 + rng() * 0.35;
    // The heavier the piece, the shorter it flies.
    const speed = (13 + rng() * 34) * (1 - 0.13 * Math.min(4, size));
    const up = 0.35 + rng() * 0.75;
    const side = (rng() - 0.5) * 0.9;
    const dx = (ex / len) * Math.cos(side) - (ez / len) * Math.sin(side);
    const dz = (ex / len) * Math.sin(side) + (ez / len) * Math.cos(side);
    const start = new THREE.Vector3(ex, terrainHeight(ex, ez) + 1, ez);
    const vel = new THREE.Vector3(dx * Math.cos(up) * speed, Math.sin(up) * speed, dz * Math.cos(up) * speed);
    let flight = (2 * vel.y) / G;
    for (let k = 0; k < 3; k++) {
      const floor = terrainHeight(start.x + vel.x * flight, start.z + vel.z * flight) + size * 0.25;
      flight = (vel.y + Math.sqrt(Math.max(0.01, vel.y * vel.y + 2 * G * (start.y - floor)))) / G;
    }
    // Then it rolls and skids to a stop.
    const roll = 0.5 + speed * 0.022;
    const x = start.x + vel.x * (flight + roll * 0.24);
    const z = start.z + vel.z * (flight + roll * 0.24);
    out.push({ size, t0: 0.05 + rng() * 0.55, start, vel, flight, rest: flight + roll, end: new THREE.Vector3(x, terrainHeight(x, z) + size * 0.22, z) });
  }
  ejectaCache = out;
  return out;
}

/** Where a thrown piece is `t` seconds after the edge struck. */
export function ejectaAt(e: Ejecta, t: number, out: THREE.Vector3): THREE.Vector3 {
  const f = t - e.t0;
  if (f <= 0) return out.copy(e.start);
  if (f >= e.rest) return out.copy(e.end);
  if (f < e.flight) return out.set(e.start.x + e.vel.x * f, e.start.y + e.vel.y * f - 0.5 * G * f * f, e.start.z + e.vel.z * f);
  const k = (f - e.flight) / (e.rest - e.flight);
  const hx = e.start.x + e.vel.x * e.flight;
  const hz = e.start.z + e.vel.z * e.flight;
  const slow = 1 - (1 - k) ** 2;
  out.set(hx + (e.end.x - hx) * slow, 0, hz + (e.end.z - hz) * slow);
  // Two low bounces.
  out.y = terrainHeight(out.x, out.z) + e.size * 0.22 + Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * Math.min(3, e.vel.y * 0.09);
  return out;
}

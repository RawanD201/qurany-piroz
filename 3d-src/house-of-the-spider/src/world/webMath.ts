/**
 * How the web moves: the wind bellies it out of its plane, and plucks (the
 * male's signal, a struggling fly) send small vibrations through it. The same
 * function runs on the GPU (threads and dew drops) and on the CPU (the spiders,
 * the fly and the parcels that sit on the threads), so everything on the web
 * moves with it.
 */
import { HUB } from './layout';
import type { SharedUniforms } from './sharedUniforms';

/** Beyond this distance from the hub the web is held still by its anchors. */
const REACH = 44;

export interface WebMotionInput {
  time: number;
  billow: number;
  pluck0: { x: number; y: number; z: number; w: number };
  pluck1: { x: number; y: number; z: number; w: number };
}

function pluckAt(px: number, py: number, amp: number, t0: number, x: number, y: number, time: number): number {
  const dt = time - t0;
  if (dt < 0 || amp <= 0) return 0;
  const d2 = (x - px) * (x - px) + (y - py) * (y - py);
  return amp * Math.exp(-dt * 3.2) * Math.sin(dt * 46) * Math.exp(-d2 / 110);
}

/** Displacement of the point (x, y) of the web plane. Writes and returns `out`. */
export function webOffset(m: WebMotionInput, x: number, y: number, out: { x: number; y: number; z: number }): { x: number; y: number; z: number } {
  const d = Math.hypot(x - HUB.x, y - HUB.y);
  const e = Math.pow(Math.max(0, 1 - d / REACH), 1.3);
  const t = m.time;
  let dz = m.billow * e * (6.5 * (0.72 + 0.28 * Math.sin(t * 1.3 + x * 0.05)) + 0.8 * Math.sin(t * 5.7 + (x + y) * 0.4));
  dz += pluckAt(m.pluck0.x, m.pluck0.y, m.pluck0.z, m.pluck0.w, x, y, t);
  dz += pluckAt(m.pluck1.x, m.pluck1.y, m.pluck1.z, m.pluck1.w, x, y, t);
  out.x = dz * 0.12;
  out.y = -Math.abs(dz) * 0.05;
  out.z = dz;
  return out;
}

/** Between which depths the point (x, y) of the web swings in the wind as it blows now, plucks included. Writes and returns `out`. */
export function webReach(m: WebMotionInput, x: number, y: number, out: { lo: number; hi: number }): { lo: number; hi: number } {
  const w = m.billow * Math.pow(Math.max(0, 1 - Math.hypot(x - HUB.x, y - HUB.y) / REACH), 1.3);
  let shake = 0;
  for (const p of [m.pluck0, m.pluck1]) {
    const dt = m.time - p.w;
    if (dt >= 0 && dt < 3 && p.z > 0) shake += p.z * Math.exp(-dt * 3.2) * Math.exp(-((x - p.x) ** 2 + (y - p.y) ** 2) / 110);
  }
  out.lo = w * (6.5 * 0.44 - 0.8) - shake;
  out.hi = w * (6.5 + 0.8) + shake;
  return out;
}

/** The input of webOffset() read from the shared uniforms. */
export function motionFrom(sh: SharedUniforms): WebMotionInput {
  return { time: sh.uTime.value, billow: sh.uBillow.value, pluck0: sh.uPluck0.value, pluck1: sh.uPluck1.value };
}

/** GLSL twin of webOffset(); needs uniforms uTime, uBillow, uPluck0 and uPluck1. */
export const GLSL_WEB_MOTION = /* glsl */ `
  uniform float uTime;
  uniform float uBillow;
  uniform vec4 uPluck0;
  uniform vec4 uPluck1;
  float webPluck(vec4 pk, vec2 p) {
    float dt = uTime - pk.w;
    if (dt < 0.0 || pk.z <= 0.0) return 0.0;
    vec2 q = p - pk.xy;
    return pk.z * exp(-dt * 3.2) * sin(dt * 46.0) * exp(-dot(q, q) / 110.0);
  }
  vec3 webOffset(vec2 p) {
    float d = length(p - vec2(${HUB.x.toFixed(1)}, ${HUB.y.toFixed(1)}));
    float e = pow(max(0.0, 1.0 - d / ${REACH.toFixed(1)}), 1.3);
    float dz = uBillow * e * (6.5 * (0.72 + 0.28 * sin(uTime * 1.3 + p.x * 0.05)) + 0.8 * sin(uTime * 5.7 + (p.x + p.y) * 0.4));
    dz += webPluck(uPluck0, p) + webPluck(uPluck1, p);
    return vec3(dz * 0.12, -abs(dz) * 0.05, dz);
  }
`;

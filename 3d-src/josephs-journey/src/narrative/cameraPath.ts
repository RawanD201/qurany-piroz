/**
 * The guided camera's path for a shot, as a pure function (used by
 * app/CameraDirector.ts and by the tests): Catmull-Rom through the keys'
 * positions, with view directions interpolated as unit vectors. Keys may be
 * relative to an actor (`rel`) and may look at an actor's head (`look` = name).
 */
import type { CameraKey, ShotDef } from '../core/types';
import { clamp01, easeInOutSine, lerp } from '../core/math';
import { createFigureState, evaluateMember, type StageLayout } from './blocking';
import type { Ways } from './ways';

export const DEFAULT_FOV = 50;
/** Head height above a standing figure's feet (scaled by the figure's scale). */
const HEAD = 1.62;

export interface CameraSample {
  pos: [number, number, number];
  /** A point 20 m along the view direction. */
  look: [number, number, number];
  fov: number;
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

const fig = createFigureState();

/** Head position of actor `id` (member 0) at shot time u. */
export function actorHead(layout: StageLayout, shot: ShotDef, id: string, u: number, out: [number, number, number], ways?: Ways): [number, number, number] {
  const keys = shot.actors[id];
  const def = layout.cast[id];
  if (!keys || !def) throw new Error(`Camera refers to actor "${id}" not in the shot on stage ${layout.id}`);
  evaluateMember({ layout, duration: shot.duration }, id, def, keys, 0, u, fig);
  ways?.lead(ways.first(id), u * shot.duration, fig);
  out[0] = fig.x;
  out[1] = fig.y + HEAD * fig.scale;
  out[2] = fig.z;
  return out;
}

const tmpA: [number, number, number] = [0, 0, 0];

function keyPos(layout: StageLayout, shot: ShotDef, k: CameraKey, u: number, out: [number, number, number], ways?: Ways): [number, number, number] {
  if (k.rel) {
    actorHead(layout, shot, k.rel, u, tmpA, ways);
    out[0] = tmpA[0] + k.pos[0];
    out[1] = tmpA[1] - HEAD + k.pos[1];
    out[2] = tmpA[2] + k.pos[2];
  } else {
    out[0] = k.pos[0];
    out[1] = k.pos[1];
    out[2] = k.pos[2];
  }
  return out;
}

function keyLook(layout: StageLayout, shot: ShotDef, k: CameraKey, u: number, out: [number, number, number], ways?: Ways): [number, number, number] {
  if (typeof k.look === 'string') return actorHead(layout, shot, k.look, u, out, ways);
  out[0] = k.look[0];
  out[1] = k.look[1];
  out[2] = k.look[2];
  return out;
}

const P: Array<[number, number, number]> = [];
const L: Array<[number, number, number]> = [];

/** Samples the shot's camera at normalised time u into `out`. */
export function sampleCamera(layout: StageLayout, shot: ShotDef, u: number, out: CameraSample, ways?: Ways): CameraSample {
  const keys = shot.camera;
  const n = keys.length;
  while (P.length < n) {
    P.push([0, 0, 0]);
    L.push([0, 0, 0]);
  }
  // Relative keys follow the actor at the current time (not at the key's time),
  // so a tracking shot stays locked on its subject.
  for (let i = 0; i < n; i++) {
    const k = keys[i];
    keyPos(layout, shot, k, u, P[i], ways);
    keyLook(layout, shot, k, u, L[i], ways);
    const dx = L[i][0] - P[i][0];
    const dy = L[i][1] - P[i][1];
    const dz = L[i][2] - P[i][2];
    const len = Math.hypot(dx, dy, dz) || 1;
    L[i][0] = dx / len;
    L[i][1] = dy / len;
    L[i][2] = dz / len;
  }
  const x = lerp(clamp01(u), easeInOutSine(u), 0.5);
  let i = 0;
  while (i < n - 2 && x > keys[i + 1].t) i++;
  let fov = keys[0].fov ?? DEFAULT_FOV;
  let px: number, py: number, pz: number, lx: number, ly: number, lz: number;
  if (n === 1 || x <= keys[0].t) {
    [px, py, pz] = P[0];
    [lx, ly, lz] = L[0];
  } else if (x >= keys[n - 1].t) {
    [px, py, pz] = P[n - 1];
    [lx, ly, lz] = L[n - 1];
    fov = keys[n - 1].fov ?? DEFAULT_FOV;
  } else {
    const span = keys[i + 1].t - keys[i].t;
    const s = span > 0 ? (x - keys[i].t) / span : 1;
    const a = Math.max(0, i - 1);
    const b = i;
    const c = i + 1;
    const d = Math.min(n - 1, i + 2);
    px = catmullRom(P[a][0], P[b][0], P[c][0], P[d][0], s);
    py = catmullRom(P[a][1], P[b][1], P[c][1], P[d][1], s);
    pz = catmullRom(P[a][2], P[b][2], P[c][2], P[d][2], s);
    lx = catmullRom(L[a][0], L[b][0], L[c][0], L[d][0], s);
    ly = catmullRom(L[a][1], L[b][1], L[c][1], L[d][1], s);
    lz = catmullRom(L[a][2], L[b][2], L[c][2], L[d][2], s);
    fov = lerp(keys[b].fov ?? DEFAULT_FOV, keys[c].fov ?? DEFAULT_FOV, easeInOutSine(s));
  }
  const ll = Math.hypot(lx, ly, lz) || 1;
  out.pos[0] = px;
  out.pos[1] = py;
  out.pos[2] = pz;
  out.look[0] = px + (lx / ll) * 20;
  out.look[1] = py + (ly / ll) * 20;
  out.look[2] = pz + (lz / ll) * 20;
  out.fov = fov;
  return out;
}

export function createCameraSample(): CameraSample {
  return { pos: [0, 0, 0], look: [0, 0, -1], fov: DEFAULT_FOV };
}

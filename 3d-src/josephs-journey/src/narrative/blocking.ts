/**
 * Blocking: where each figure stands, which way it faces and how it is posed,
 * as a pure function of the shot and its time. Used by the renderer every frame
 * and by the tests (e.g. that Prophet Yusuf is never framed face-on up close).
 *
 * An ActorKey's `at` is either a mark name ("tentDoor") or a point along a
 * named path ("road:0.35"). Between two keys a figure walks (along the path if
 * both keys are on the same path, otherwise in a straight line), easing in and
 * out, facing where it goes; when standing it faces its mark's direction or the
 * `face` mark. Poses blend over the last ~1.2 s before the key that sets them.
 * Groups (count > 1) keep a loose formation around the track, each member a
 * little out of step with the others.
 *
 * What stands in the way is not looked at here: the ways found for a shot
 * (narrative/ways.ts) lead everyone around it and around each other.
 */
import type { ActorDef, ActorKey, FigureState, Mark, Obstacle, PoseId, StageId } from '../core/types';
import { clamp01, hash2, smoothstep, wrapAngle } from '../core/math';
import type { Ways } from './ways';

export interface StageLayout {
  id: StageId;
  marks: Readonly<Record<string, Mark>>;
  /** Polylines (x, z) actors can walk along. */
  paths: Readonly<Record<string, ReadonlyArray<readonly [number, number]>>>;
  cast: Readonly<Record<string, ActorDef>>;
  ground(x: number, z: number): number;
  obstacles: readonly Obstacle[];
  /** Water: the visitor is kept out of it, the story's figures wade through. */
  water?: readonly Obstacle[];
  /** Edges of daises, which nobody steps up or down. */
  ledges?: readonly Obstacle[];
  /** Walkable disc for free exploration (stage-local). */
  bounds: { center: readonly [number, number]; radius: number };
  /** The walls and columns of the plan, for the camera's keys (the built stage knows of everything else, see stages/standing). */
  solids?: readonly Obstacle[];
}

/** Metres covered by one full walking cycle. */
export const STRIDE = 1.45;
/** Seconds over which a pose change completes (ending at its key). */
const POSE_SECONDS = 1.2;
/** Seconds over which a walker turns into / out of its heading. */
const TURN_SECONDS = 0.7;

interface Resolved {
  x: number;
  z: number;
  y: number;
  yaw: number;
  path: string | null;
  frac: number;
}

const tmpA: Resolved = { x: 0, z: 0, y: 0, yaw: 0, path: null, frac: 0 };
const tmpB: Resolved = { x: 0, z: 0, y: 0, yaw: 0, path: null, frac: 0 };
const tmpP: [number, number, number] = [0, 0, 0];

function pathLength(p: ReadonlyArray<readonly [number, number]>): number {
  let len = 0;
  for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return len;
}

const lengthCache = new WeakMap<object, number>();
function cachedLength(p: ReadonlyArray<readonly [number, number]>): number {
  let l = lengthCache.get(p);
  if (l === undefined) {
    l = pathLength(p);
    lengthCache.set(p, l);
  }
  return l;
}

/** Point and heading at fraction f (0..1) of a polyline. Writes [x, z, yaw]. */
export function pointOnPath(p: ReadonlyArray<readonly [number, number]>, f: number, out: [number, number, number] = tmpP): [number, number, number] {
  const total = cachedLength(p);
  let d = clamp01(f) * total;
  for (let i = 1; i < p.length; i++) {
    const ax = p[i - 1][0];
    const az = p[i - 1][1];
    const bx = p[i][0];
    const bz = p[i][1];
    const seg = Math.hypot(bx - ax, bz - az);
    if (d <= seg || i === p.length - 1) {
      const s = seg > 0 ? Math.min(1, d / seg) : 0;
      out[0] = ax + (bx - ax) * s;
      out[1] = az + (bz - az) * s;
      out[2] = Math.atan2(bx - ax, bz - az);
      return out;
    }
    d -= seg;
  }
  out[0] = p[0][0];
  out[1] = p[0][1];
  out[2] = 0;
  return out;
}

export function pathLengthOf(layout: StageLayout, name: string): number {
  const p = layout.paths[name];
  return p ? cachedLength(p) : 0;
}

/** Resolve an `at` reference (mark or path point) on a stage. Throws on unknown names. */
export function resolveAt(layout: StageLayout, at: string, out: Resolved): Resolved {
  const colon = at.indexOf(':');
  if (colon > 0) {
    const name = at.slice(0, colon);
    const f = Number(at.slice(colon + 1));
    const p = layout.paths[name];
    if (!p || !isFinite(f)) throw new Error(`Unknown path reference "${at}" on stage ${layout.id}`);
    pointOnPath(p, f, tmpP);
    out.x = tmpP[0];
    out.z = tmpP[1];
    out.yaw = tmpP[2];
    out.y = 0;
    out.path = name;
    out.frac = f;
    return out;
  }
  const m = layout.marks[at];
  if (!m) throw new Error(`Unknown mark "${at}" on stage ${layout.id}`);
  out.x = m.x;
  out.z = m.z;
  out.y = m.y ?? 0;
  out.yaw = m.yaw;
  out.path = null;
  out.frac = 0;
  return out;
}

function lerpAngle(a: number, b: number, t: number): number {
  return a + wrapAngle(b - a) * t;
}

function facing(layout: StageLayout, key: ActorKey, r: Resolved, x: number, z: number): number {
  if (key.face) {
    const f = layout.marks[key.face];
    if (!f) throw new Error(`Unknown face mark "${key.face}" on stage ${layout.id}`);
    if (Math.hypot(f.x - x, f.z - z) > 0.05) return Math.atan2(f.x - x, f.z - z);
  }
  return r.yaw;
}

/** Half the length over which a path's heading is averaged, so that a group does not swing round at its corners (m). */
const BEND = 4;
const bendA: [number, number, number] = [0, 0, 0];
const bendB: [number, number, number] = [0, 0, 0];

/** The way a group is turned at a point of a path. */
function pathFrame(layout: StageLayout, name: string, frac: number): number {
  const p = layout.paths[name];
  const w = BEND / Math.max(1e-6, cachedLength(p));
  pointOnPath(p, frac - w, bendA);
  pointOnPath(p, frac + w, bendB);
  return Math.atan2(bendB[0] - bendA[0], bendB[1] - bendA[1]);
}

/** The way a group is turned at a key. */
function frameAt(layout: StageLayout, key: ActorKey, r: Resolved): number {
  return r.path && !key.face ? pathFrame(layout, r.path, r.frac) : facing(layout, key, r, r.x, r.z);
}

/** Formation offset (local: +x right, +z forward) for member j of n. */
function formation(j: number, n: number, spread: number, out: [number, number]): [number, number] {
  if (n <= 1) {
    out[0] = 0;
    out[1] = 0;
    return out;
  }
  const perRow = n <= 5 ? n : Math.ceil(n / 2);
  const row = Math.floor(j / perRow);
  const inRow = row === 0 ? Math.min(perRow, n) : n - perRow;
  const col = j - row * perRow;
  const sx = (col - (inRow - 1) / 2) * spread + (row % 2) * spread * 0.5;
  // A gentle arc: the ends of a row come slightly forward.
  const arc = -Math.abs(col - (inRow - 1) / 2) * spread * 0.12;
  out[0] = sx + (hash2(j * 7.1, n * 3.3) - 0.5) * spread * 0.25;
  out[1] = -row * spread * 0.95 - arc + (hash2(j * 1.7, n * 9.1) - 0.5) * spread * 0.25;
  return out;
}

const fOff: [number, number] = [0, 0];

export interface BlockingContext {
  layout: StageLayout;
  /** Shot duration in seconds (for walking speed and pose timing). */
  duration: number;
  /** The shot's ways around what stands in the way. */
  ways?: Ways;
}

/**
 * Evaluates one member of an actor track at normalised shot time u into `out`.
 * `lag` (seconds) delays the member slightly relative to the track.
 */
export function evaluateMember(
  ctx: BlockingContext,
  actorId: string,
  def: ActorDef,
  keys: readonly ActorKey[],
  member: number,
  u: number,
  out: FigureState,
): FigureState {
  const { layout, duration } = ctx;
  const n = def.count ?? 1;
  const spread = def.spread ?? 1.4;
  const seed = hash2(actorId.length * 13.7 + actorId.charCodeAt(0), member * 3.1 + 0.5);
  const lag = n > 1 ? (seed - 0.5) * 0.5 : 0;
  const time = Math.max(0, Math.min(duration, u * duration - Math.max(0, lag)));
  const x = duration > 0 ? time / duration : 0;

  let i = 0;
  while (i < keys.length - 2 && x > keys[i + 1].t) i++;
  const kA = keys[i];
  const kB = keys[Math.min(i + 1, keys.length - 1)];
  const single = keys.length === 1 || x <= kA.t || kA === kB;
  const beyond = !single && x >= kB.t;

  const A = resolveAt(layout, kA.at, tmpA);
  const B = single ? A : resolveAt(layout, kB.at, tmpB);
  formation(member, n, spread, fOff);

  const tA = kA.t * duration;
  const tB = kB.t * duration;
  const span = Math.max(1e-3, tB - tA);
  const s = single ? 0 : beyond ? 1 : (time - tA) / span;
  const moveDist = single ? 0 : A.path && A.path === B.path ? Math.abs(B.frac - A.frac) * pathLengthOf(layout, A.path) : Math.hypot(B.x - A.x, B.z - A.z);
  const moving = moveDist > 0.15;
  // A vertical move without walking (e.g. drawn up the well shaft, stepping onto a dais).
  const lift = !moving && Math.abs(B.y - A.y) > 0.05;
  const timelapse = !!kA.timelapse && moving;

  // Movement eases in and out over the segment (linear for time-lapse travel).
  const e = moving || lift ? (timelapse ? s : smoothstep(0, 1, s)) : s >= 1 ? 1 : 0;
  let px: number;
  let pz: number;
  let heading: number;
  if (moving && A.path && A.path === B.path) {
    pointOnPath(layout.paths[A.path], A.frac + (B.frac - A.frac) * e, tmpP);
    px = tmpP[0];
    pz = tmpP[1];
    heading = tmpP[2] + (B.frac < A.frac ? Math.PI : 0);
  } else {
    px = A.x + (B.x - A.x) * e;
    pz = A.z + (B.z - A.z) * e;
    heading = Math.atan2(B.x - A.x, B.z - A.z);
  }

  // Facing: the static facings at both ends, the travel heading in between.
  const yawA = facing(layout, kA, A, A.x, A.z);
  const yawB = single ? yawA : facing(layout, kB, B, B.x, B.z);
  let yaw: number;
  if (!moving) {
    // Turning in place happens with the pose change, before the key.
    const turn = single ? 0 : beyond ? 1 : smoothstep(tB - POSE_SECONDS, tB, time);
    yaw = lerpAngle(yawA, yawB, turn);
  } else {
    const turnIn = smoothstep(tA, tA + TURN_SECONDS, time);
    const turnOut = smoothstep(tB - TURN_SECONDS, tB, time);
    yaw = lerpAngle(lerpAngle(yawA, heading, turnIn), yawB, turnOut);
  }

  // Formation offset in the group's frame: turned from the one end of the walk to the other, or along its path.
  const onPath = moving && !!A.path && A.path === B.path;
  let fy = 0;
  if (n > 1) {
    const from = frameAt(layout, kA, A);
    const to = single ? from : frameAt(layout, kB, B);
    if (onPath) {
      const along = pathFrame(layout, A.path!, A.frac + (B.frac - A.frac) * e);
      fy = lerpAngle(lerpAngle(from, along, smoothstep(0, 0.2, s)), to, smoothstep(0.8, 1, s));
    } else fy = lerpAngle(from, to, smoothstep(0, 1, s));
  }
  const c = Math.cos(fy);
  const sn = Math.sin(fy);
  const ox = fOff[0] * c + fOff[1] * sn;
  const oz = -fOff[0] * sn + fOff[1] * c;
  px += ox;
  pz += oz;
  // Group members standing still each turn toward the face mark individually.
  if (!moving && n > 1 && (kA.face || kB.face)) {
    const ownA = facing(layout, kA, A, A.x + ox, A.z + oz);
    const ownB = single ? ownA : facing(layout, kB, B, B.x + ox, B.z + oz);
    const turn = single ? 0 : beyond ? 1 : smoothstep(tB - POSE_SECONDS, tB, time);
    yaw = lerpAngle(ownA, ownB, turn);
  }

  // Walking speed → gait. During a time-lapse the gait keeps a natural cadence.
  if (timelapse) {
    out.walk = s > 0 && s < 1 ? 1 : 0;
    out.walkPhase = time * Math.PI * 2 * 0.85 + seed * 6.28;
  } else {
    const speed = moving ? (moveDist * (6 * s * (1 - s))) / span : 0;
    out.walk = clamp01(speed / 0.9);
    out.walkPhase = moving ? ((moveDist * e) / STRIDE) * Math.PI * 2 + seed * 6.28 : 0;
  }

  // Pose.
  const poseA: PoseId = kA.pose ?? 'stand';
  const poseB: PoseId = (single ? kA.pose : kB.pose) ?? 'stand';
  out.poseA = poseA;
  out.poseB = poseB;
  out.blend = poseA === poseB ? 0 : single ? 0 : beyond ? 1 : smoothstep(tB - POSE_SECONDS, tB, time);
  if (moving) {
    // While walking the figure stands; the target pose is taken on arrival.
    out.poseA = 'stand';
    out.poseB = poseB;
    out.blend = smoothstep(0.9, 1, s);
  }

  const visA = kA.vis ?? 1;
  const visB = (single ? kA.vis : kB.vis) ?? 1;
  out.vis = single ? visA : visA + (visB - visA) * smoothstep(0, 1, s);

  const scA = kA.scale ?? def.scale ?? 1;
  const scB = (single ? kA.scale : kB.scale) ?? def.scale ?? 1;
  out.scale = single ? scA : scA + (scB - scA) * s;

  out.kind = def.kind;
  out.x = px;
  out.z = pz;
  out.y = layout.ground(px, pz) + A.y + (B.y - A.y) * e;
  out.yaw = wrapAngle(yaw);
  out.seed = seed;
  return out;
}

export function createFigureState(): FigureState {
  return { kind: 'egyptian', x: 0, y: 0, z: 0, yaw: 0, poseA: 'stand', poseB: 'stand', blend: 0, walkPhase: 0, walk: 0, vis: 0, scale: 1, seed: 0 };
}

/**
 * Evaluates every actor of a shot. Reuses the objects in `out` (grown as needed)
 * and returns the number of figures written.
 */
export function evaluateBlocking(ctx: BlockingContext, actors: Readonly<Record<string, readonly ActorKey[]>>, u: number, out: FigureState[]): number {
  let count = 0;
  let who = 0;
  for (const id in actors) {
    const keys = actors[id];
    if (!keys.length) continue;
    const def = ctx.layout.cast[id];
    if (!def) throw new Error(`Actor "${id}" is not in the cast of stage ${ctx.layout.id}`);
    const n = def.count ?? 1;
    for (let j = 0; j < n; j++) {
      if (count >= out.length) out.push(createFigureState());
      evaluateMember(ctx, id, def, keys, j, u, out[count]);
      ctx.ways?.lead(who++, u * ctx.duration, out[count]);
      if (out[count].vis > 0.002) count++;
    }
  }
  return count;
}

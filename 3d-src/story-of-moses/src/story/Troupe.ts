/**
 * The people and animals of a scene. Where each one is depends only on the moment of the chapter, so
 * the timeline can jump anywhere and everybody is in place, in mid-step. Of the prophets only Musa is
 * given a role, with light in place of his face (figures/musa.ts); angels never are.
 */
import { type Camera, Color, Group } from 'three';
import { smoothstep, wrapAngle } from '../core/math';
import { createRng } from '../core/noise';
import type { Mingler } from '../controls/solid/crowding';
import { Company, type Walker, createWalker, personStride } from '../figures/Company';
import { MUSA_LIGHT, isMusa } from '../figures/musa';
import { TORCH_TIP, UNDYED } from '../figures/people';
import { FaceLight } from '../gfx/faceLight';
import { Flames } from '../gfx/flames';
import type { XZ } from '../world/layout';
import { type Choreo, type Player, shown } from './Choreo';
import type { Kit, ModelName } from './Kit';

export interface Walk {
  /** Second at which it begins. */
  at: number;
  points: readonly XZ[];
  /** Metres a second. */
  speed: number;
}

export interface Role {
  model: ModelName;
  x: number;
  z: number;
  /** Heading while standing (0 looks along +z), or a point to look at. */
  face?: number | XZ;
  walks?: readonly Walk[];
  /** Another figure from this second on, with or without another heading. */
  turns?: ReadonlyArray<{ at: number; model: ModelName; face?: number | XZ }>;
  /** Seconds between which he is seen. */
  seen?: readonly [number, number];
  tint?: number;
  scale?: number;
  /** Height above the ground (on a ship, a roof). */
  lift?: number;
  /** He stays exactly there: on a seat, or with his hands on something. */
  fixed?: true;
  /** Those with the same word belong close together, and may touch. */
  close?: string;
}

export interface Path {
  at: number;
  end: number;
  length: number;
  speed: number;
  pts: readonly XZ[];
  sums: number[];
}

export interface Actor {
  role: Role;
  w: Walker;
  tint: Color;
  paths: Path[];
  smooth: number;
  /** Where he stands until his first walk. */
  home: XZ;
  /** Metres an animal covers with one stride. */
  stride: number;
  /** Height he stands at. */
  floor: (x: number, z: number) => number;
  /** The places where he stands, and how he goes from one to the other among the others (Choreo.ts). */
  rests: Mingler[];
  player: Player | null;
}

const TAU = Math.PI * 2;
/** Seconds of getting up to speed, and of coming to a stop. */
const EASE = 0.9;
const COATS = [0xffffff, 0xe6d8c6, 0xcdb79c, 0xf2e8da];
const BEASTS: ReadonlySet<ModelName> = new Set<ModelName>(['packed camel', 'packed donkey', 'rider', 'sheep', 'goat', 'cattle', 'cow', 'yellow cow', 'donkey', 'camel', 'horse']);
export const isBeast = (m: ModelName): boolean => BEASTS.has(m);

export function makePath(w: Walk): Path {
  const sums = [0];
  for (let i = 1; i < w.points.length; i++) sums.push(sums[i - 1] + Math.hypot(w.points[i].x - w.points[i - 1].x, w.points[i].z - w.points[i - 1].z));
  const length = sums[sums.length - 1];
  return { at: w.at, length, speed: w.speed, pts: w.points, sums, end: w.at + length / w.speed + EASE };
}

/** Metres covered after `t` seconds, easing in and out. */
function covered(p: Path, t: number): number {
  const T = p.length / p.speed + EASE;
  if (t <= 0) return 0;
  if (t >= T) return p.length;
  const ramp = Math.min(EASE, T / 2);
  if (t < ramp) return (p.speed * t * t) / (2 * ramp);
  if (t > T - ramp) return p.length - (p.speed * (T - t) ** 2) / (2 * ramp);
  return p.speed * (t - ramp / 2);
}

function along(p: Path, d: number, out: XZ): XZ {
  const s = Math.min(p.length, Math.max(0, d));
  let i = 1;
  while (i < p.sums.length - 1 && p.sums[i] < s) i++;
  const len = p.sums[i] - p.sums[i - 1] || 1;
  const f = (s - p.sums[i - 1]) / len;
  out.x = p.pts[i - 1].x + (p.pts[i].x - p.pts[i - 1].x) * f;
  out.z = p.pts[i - 1].z + (p.pts[i].z - p.pts[i - 1].z) * f;
  return out;
}

const a: XZ = { x: 0, z: 0 };
const b: XZ = { x: 0, z: 0 };
const ahead: XZ = { x: 0, z: 0 };

/** Where the scene has someone at a moment, if nobody is in his way. */
export function scripted(c: Actor, t: number, out: { x: number; z: number; yaw: number; step: number; gait: number }): void {
  const { role, w } = c;
  let { x, z } = c.home;
  let facing: number | XZ | undefined = role.face;
  let gone = 0;
  let walking = 0;
  let heading: number | null = null;
  let since = 1e9;
  for (const p of c.paths) {
    if (t < p.at) break;
    const s = t - p.at;
    const d = covered(p, s);
    gone += d;
    along(p, d, a);
    x = a.x;
    z = a.z;
    // Bends are cut a little: he looks where he will be in a moment.
    along(p, d - 0.35, b);
    along(p, d + 0.7, ahead);
    heading = Math.atan2(ahead.x - b.x, ahead.z - b.z);
    const going = Math.min(1, s / EASE, (p.end - t) / EASE);
    walking = Math.max(0, going);
    w.stride = isBeast(role.model) ? c.stride * Math.min(1.7, 0.6 + 0.4 * p.speed) : personStride(p.speed);
    since = t - p.end;
  }
  for (const turn of role.turns ?? []) if (t >= turn.at && turn.face !== undefined) facing = turn.face;
  let yaw = heading ?? 0;
  if (facing !== undefined && (heading === null || since > 0)) {
    const to = typeof facing === 'number' ? facing : Math.atan2(facing.x - x, facing.z - z);
    yaw = heading === null ? to : heading + wrapAngle(to - heading) * smoothstep(0, 1.4, since);
  }
  out.x = x;
  out.z = z;
  out.yaw = yaw;
  out.gait = smoothstep(0, 1, walking);
  out.step = w.seed * TAU + (gone / (w.stride * w.scale)) * TAU;
}

export class Troupe {
  readonly object = new Group();
  private readonly company: Company;
  private readonly flames: Flames;
  private readonly faces: FaceLight | null;
  readonly actors: Actor[] = [];
  private readonly index = new Map<ModelName, number>();

  constructor(private readonly kit: Kit, roles: readonly Role[], private readonly ground: (x: number, z: number) => number, seed = 1) {
    const names: ModelName[] = [];
    const use = (m: ModelName): void => {
      if (!names.includes(m)) names.push(m);
    };
    for (const r of roles) {
      use(r.model);
      for (const t of r.turns ?? []) use(t.model);
    }
    names.forEach((m, i) => this.index.set(m, i));
    const { quality } = kit;
    this.company = new Company({
      uniforms: kit.uniforms,
      models: names.map((m) => kit.model(m)),
      capacity: Math.max(4, ...names.map((m) => roles.reduce((n, r) => n + (r.model === m || r.turns?.some((t) => t.model === m) ? 1 : 0), 0) + 2)),
      distances: quality.level === 'high' ? [18, 50, 140] : quality.level === 'medium' ? [12, 36, 100] : [8, 26, 70],
      shadows: quality.shadows,
      ground: (x, z) => this.floor(x, z),
      prints: kit.prints,
      materials: kit.materials,
    });
    this.flames = new Flames(kit.uniforms, Math.max(1, roles.filter((r) => r.model === 'torch').length));
    this.object.add(this.company.object, this.flames.mesh);
    this.faces = names.some(isMusa) ? new FaceLight(kit.uniforms, 6) : null;
    if (this.faces) this.object.add(this.faces.mesh);
    const rng = createRng(seed * 977 + 13);
    for (const role of roles) {
      const beast = isBeast(role.model);
      const woman = role.model.startsWith('woman') || role.model === 'jar';
      const size = role.scale ?? (isMusa(role.model) ? 1.05 : beast ? 0.94 + rng() * 0.12 : woman ? 0.92 + rng() * 0.06 : 0.96 + rng() * 0.08);
      const tints = beast ? COATS : UNDYED;
      const shade = role.tint ?? (isMusa(role.model) ? 0xbcab8c : tints[Math.floor(rng() * tints.length)]);
      this.actors.push({
        role,
        w: createWalker(rng(), size),
        tint: new Color().setHex(shade).multiplyScalar(role.tint === undefined && !isMusa(role.model) ? 0.84 + rng() * 0.3 : 1),
        paths: (role.walks ?? []).map(makePath).sort((p, q) => p.at - q.at),
        smooth: 0.5 + rng() * 0.3,
        home: { x: role.x, z: role.z },
        stride: this.company.strideOf(this.index.get(role.model)!),
        floor: (x, z) => this.ground(x, z) + (role.lift ?? 0),
        rests: [],
        player: null,
      });
    }
  }

  private lift = 0;
  private floor(x: number, z: number): number {
    return this.ground(x, z) + this.lift;
  }

  /** Where someone is at a moment: written into his walker. */
  private place(c: Actor, t: number): void {
    scripted(c, t, c.w);
    if (c.player && this.choreo) shown(c.player, t, this.choreo.last, c.w);
  }

  /** How everybody goes round everybody else; there once the scene is complete. */
  choreo: Choreo | null = null;

  /** `night` 0..1: how much the light of the face shows on the ground around. */
  update(t: number, time: number, camera: Camera, night = 0): void {
    this.company.begin(camera, time);
    this.flames.begin();
    this.faces?.begin();
    for (const c of this.actors) {
      const { role, w } = c;
      const [from, to] = role.seen ?? [-1e9, 1e9];
      const seen = Math.min(smoothstep(from, from + 0.6, t), 1 - smoothstep(to - 0.6, to, t));
      if (seen <= 0 && (t < from || t > to)) continue;
      this.place(c, t);
      this.lift = role.lift ?? 0;
      let model = role.model;
      let before: ModelName | null = null;
      let k = 1;
      for (const turn of role.turns ?? []) {
        if (t < turn.at) break;
        before = model;
        model = turn.model;
        k = smoothstep(turn.at, turn.at + c.smooth, t);
      }
      if (before && k < 1) {
        w.fade = seen * (1 - k);
        w.out = true;
        if (w.fade > 0.02) this.shine(before, w, this.company.add(this.index.get(before)!, w, c.tint), night);
      }
      w.out = false;
      w.fade = seen * k;
      if (w.fade <= 0.02) continue;
      const y = this.company.add(this.index.get(model)!, w, c.tint);
      this.shine(model, w, y, night);
      if (model === 'torch' && w.fade > 0.5) {
        const [tx, ty, tz] = TORCH_TIP;
        const [sin, cos, s] = [Math.sin(w.yaw), Math.cos(w.yaw), w.scale];
        this.flames.add(w.x + (cos * tx + sin * tz) * s, y + ty * s, w.z + (cos * tz - sin * tx) * s, 0.34, w.seed);
      }
    }
    this.company.end();
    this.flames.end();
    this.faces?.end();
  }

  /** The light of Musa's face, and of his hand where it is told of. */
  private shine(model: ModelName, w: Walker, y: number, night: number): void {
    if (!this.faces || !isMusa(model)) return;
    const { at, dir, hand } = MUSA_LIGHT[model];
    const [sin, cos, s] = [Math.sin(w.yaw), Math.cos(w.yaw), w.scale];
    const put = (p: readonly [number, number, number], size: number, power: number): void =>
      this.faces!.add(w.x + (cos * p[0] + sin * p[2]) * s, y + p[1] * s, w.z + (cos * p[2] - sin * p[0]) * s, [cos * dir[0] + sin * dir[2], dir[1], cos * dir[2] - sin * dir[0]], size * s, power);
    put(at, 0.62, w.fade);
    if (hand) put(hand, 0.42, w.fade);
    if (night > 0.05 && this.kit.quality.level !== 'low') this.kit.lights.shine(w.x + sin * 0.7, y + at[1] * s + 0.2, w.z + cos * 0.7, 3 * night * w.fade, 0xfff0d2, 16);
  }

  /** Where somebody is now (by his place in the list of roles). */
  at(i: number, t: number): XZ {
    this.place(this.actors[i], t);
    return { x: this.actors[i].w.x, z: this.actors[i].w.z };
  }

  dispose(): void {
    this.company.dispose();
    this.flames.dispose();
    this.faces?.dispose();
    this.object.removeFromParent();
  }
}

// ---------------------------------------------------------------------------
// Groups
// ---------------------------------------------------------------------------

const FOLK: readonly ModelName[] = ['man', 'woman', 'man', 'woman', 'man', 'woman', 'elder'];

export interface GroupOptions {
  n: number;
  seed: number;
  /** Which figures, picked evenly. */
  models?: readonly ModelName[];
  face?: number | XZ;
  /** Share of children. */
  children?: number;
  accept?: (x: number, z: number) => boolean;
  /** Least distance between two (m). */
  apart?: number;
}

/** People standing between two distances of a point, within an angle (radians, 0 = +z, toward +x). */
export function ring(c: XZ, r0: number, r1: number, o: GroupOptions & { from?: number; to?: number }): Role[] {
  const rng = createRng(o.seed);
  const out: Role[] = [];
  const models = o.models ?? FOLK;
  const from = o.from ?? 0;
  const to = o.to ?? TAU;
  for (let tries = 0; out.length < o.n && tries < o.n * 30; tries++) {
    const a = from + (to - from) * rng();
    const r = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * rng());
    const x = c.x + Math.sin(a) * r;
    const z = c.z + Math.cos(a) * r;
    const gap = o.apart ?? 0.85;
    if (o.accept && !o.accept(x, z)) continue;
    if (out.some((p) => Math.hypot(p.x - x, p.z - z) < gap)) continue;
    const child = rng() < (o.children ?? 0);
    const model = models[out.length % models.length];
    const role: Role = { model, x, z, face: o.face ?? c };
    if (child && !isBeast(model)) role.scale = 0.58 + rng() * 0.18;
    if (typeof role.face === 'object') {
      const f = role.face;
      role.face = Math.atan2(f.x - x, f.z - z) + (rng() - 0.5) * 0.5;
    }
    out.push(role);
  }
  return out;
}

export interface ColumnOptions {
  n: number;
  seed: number;
  models: readonly ModelName[];
  speed: number;
  width: number;
  /** Seconds between the first and the last setting out. */
  spread: number;
  at?: number;
  children?: number;
}

/** People moving along a way, one after another. */
export function column(points: readonly XZ[], o: ColumnOptions): Role[] {
  const rng = createRng(o.seed);
  const out: Role[] = [];
  for (let i = 0; i < o.n; i++) {
    const side = (((i * 0.569840291 + rng() * 0.1) % 1) * 2 - 1) * o.width * 0.5;
    const pts = points.map((p, k) => {
      const q = points[Math.min(points.length - 1, k + 1)];
      const b = points[Math.max(0, k - 1)];
      const l = Math.hypot(q.x - b.x, q.z - b.z) || 1;
      return { x: p.x - ((q.z - b.z) / l) * side, z: p.z + ((q.x - b.x) / l) * side };
    });
    const model = o.models[i % o.models.length];
    const role: Role = { model, x: pts[0].x, z: pts[0].z, walks: [{ at: (o.at ?? 0) + ((i + rng() * 0.6) / o.n) * o.spread, points: pts, speed: o.speed * (0.95 + rng() * 0.1) }] };
    if (!isBeast(model) && rng() < (o.children ?? 0)) role.scale = 0.6 + rng() * 0.16;
    out.push(role);
  }
  return out;
}

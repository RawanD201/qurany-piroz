/**
 * Parts of an animal that the sculpting grid is too coarse for (horns, ears,
 * eyes, tails, strands of mane), and the rig that turns a sculpted body plus its
 * parts into one mesh for the walking shader (figures/material.ts).
 *
 * Every vertex carries, besides position, normal and colour:
 *   aLeg  — leg number (0 none, 1 front-left, 2 front-right, 3 back-left,
 *           4 back-right), height and z of the ankle, z of the knee
 *   aSole — z of the toe and of the heel
 *   aHip  — height and z of the hip, height of the knee, share of the leg's swing
 *   aMove — share of the head's movement, share of the tail's movement, coat
 *           (0 hair … 1 wool, 2 horn and hoof, 3 eye, −1 bare hide), special
 *           (lion: thickness of the mane; elephant: how far out on the ear)
 */
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clamp01 } from '../core/math';
import { createRng } from '../core/noise';
import type { V3 } from '../gfx/sculpt';
import type { LegPose } from './gait';

export const COAT = { hide: -1, hair: 0, wool: 1, horn: 2, eye: 3 } as const;

export interface RigSpec {
  /** Neck base and poll (y, z): the head's movement grows from one to the other. */
  neck: readonly [number, number];
  poll: readonly [number, number];
  front: LegRig;
  back: LegRig;
  /** How far the head goes up, down and round (1 = freely). */
  nod?: number;
  /** Everything in front of this z is carried by the head (trunks). */
  carried?: number;
}

export interface LegRig {
  hip: readonly [number, number];
  /** The joint that folds when the leg is lifted: knee, wrist or hock. */
  knee: readonly [number, number];
  ankle: number;
  /** Which way it folds: 1 forward like a knee, −1 backward like a hock. */
  fold?: 1 | -1;
}

/** What the walk needs to know of a finished animal: [front, back]. */
export interface Stance {
  /** Middle of the sole: sideways (absolute) and forward. */
  x: readonly [number, number];
  z: readonly [number, number];
  /** Half the length of the sole. */
  half: readonly [number, number];
  legs: readonly [LegPose, LegPose];
}

export interface PartOptions {
  color: Color;
  coat?: number;
  /** Also on the other side of x = 0. */
  both?: boolean;
}

/** Sculpt tag channels: share of the front legs, share of the back legs, coat, special. */
type Tag = readonly [number, number, number, number];

export class Parts {
  private readonly geometries: BufferGeometry[] = [];

  private push(pos: number[], nor: number[], col: number[], index: number[], tag: Tag, tail: number[] | number): void {
    const n = pos.length / 3;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
    const tags = new Float32Array(n * 4);
    const tails = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      tags.set(tag, i * 4);
      tails[i] = typeof tail === 'number' ? tail : tail[i];
    }
    g.setAttribute('aTag', new BufferAttribute(tags, 4));
    g.setAttribute('aTail', new BufferAttribute(tails, 1));
    g.setIndex(index);
    this.geometries.push(g);
  }

  /** A smooth tube along a curve; `radii` are spread evenly over its length. */
  tube(points: readonly V3[], radii: readonly number[], o: PartOptions & { tip?: Color; rings?: number; ringDepth?: number; tail?: boolean; flat?: number; steps?: number }): this {
    const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
    const steps = o.steps ?? points.length * 5;
    const sides = 9;
    const frames = curve.computeFrenetFrames(steps);
    const p = new Vector3();
    const c = new Color();
    for (const s of o.both ? [1, -1] : [1]) {
      const pos: number[] = [];
      const nor: number[] = [];
      const col: number[] = [];
      const idx: number[] = [];
      const tail: number[] = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        curve.getPointAt(t, p);
        const f = t * (radii.length - 1);
        const j = Math.min(radii.length - 2, Math.floor(f));
        let r = radii[j] + (radii[j + 1] - radii[j]) * (f - j);
        if (o.rings) r *= 1 + (o.ringDepth ?? 0.1) * Math.abs(Math.sin(t * Math.PI * o.rings)) * (1 - t);
        const N = frames.normals[i];
        const B = frames.binormals[i];
        c.copy(o.color);
        if (o.tip) c.lerp(o.tip, clamp01((t - 0.55) / 0.4));
        for (let k = 0; k <= sides; k++) {
          const a = (k / sides) * Math.PI * 2;
          const [ca, sa] = [Math.cos(a), Math.sin(a) * (o.flat ?? 1)];
          pos.push((p.x + (N.x * ca + B.x * sa) * r) * s, p.y + (N.y * ca + B.y * sa) * r, p.z + (N.z * ca + B.z * sa) * r);
          nor.push((N.x * ca + B.x * sa) * s, N.y * ca + B.y * sa, N.z * ca + B.z * sa);
          col.push(c.r, c.g, c.b);
          tail.push(o.tail ? t : 0);
          if (i < steps && k < sides) {
            const q = i * (sides + 1) + k;
            const w = q + sides + 1;
            if (s > 0) idx.push(q, q + 1, w, q + 1, w + 1, w);
            else idx.push(q, w, q + 1, q + 1, w, w + 1);
          }
        }
      }
      this.push(pos, nor, col, idx, [0, 0, o.coat ?? COAT.hair, 0], tail);
    }
    return this;
  }

  /**
   * An ear like a rolled leaf: from its root to its tip, open toward `facing`.
   * `shape` moves the widest point (0 root … 1 tip); `curl` is how far it closes.
   */
  ear(root: V3, tip: V3, width: number, facing: V3, o: { outer: Color; inner: Color; shape?: number; curl?: number; bend?: number; round?: number }): this {
    const A = new Vector3(tip[0] - root[0], tip[1] - root[1], tip[2] - root[2]);
    const len = A.length();
    A.normalize();
    const F = new Vector3(...facing);
    F.addScaledVector(A, -F.dot(A)).normalize();
    const S = new Vector3().crossVectors(A, F);
    const U = 9;
    const V = 8;
    const curl = o.curl ?? 1.15;
    const peak = o.shape ?? 0.4;
    const n = new Vector3();
    for (const side of [1, -1]) {
      for (const layer of [1, -1]) {
        const pos: number[] = [];
        const nor: number[] = [];
        const col: number[] = [];
        const idx: number[] = [];
        for (let i = 0; i <= U; i++) {
          const t = i / U;
          const w = (t < peak ? 0.55 + 0.45 * Math.sin(((t / peak) * Math.PI) / 2) : Math.cos((((t - peak) / (1 - peak)) * Math.PI) / 2) ** (o.round ?? 0.8)) * width + 0.0015;
          const roll = curl * (1.35 - t * 0.7);
          const droop = (o.bend ?? 0) * t * t * len;
          for (let k = 0; k <= V; k++) {
            const v = (k / V) * 2 - 1;
            const phi = v * roll;
            const r = w / Math.max(0.6, Math.sin(Math.min(roll, Math.PI / 2)));
            // The rolled leaf: its middle lies back, its edges come forward.
            const sx = Math.sin(phi) * r;
            const fz = (1 - Math.cos(phi)) * r - 0.0035 * layer;
            const x = root[0] + A.x * t * len + S.x * sx + F.x * fz;
            const y = root[1] + A.y * t * len + S.y * sx + F.y * fz - droop;
            const z = root[2] + A.z * t * len + S.z * sx + F.z * fz;
            n.set(0, 0, 0).addScaledVector(S, Math.sin(phi)).addScaledVector(F, -Math.cos(phi)).multiplyScalar(layer);
            pos.push(x * side, y, z);
            nor.push(n.x * side, n.y, n.z);
            const c = layer > 0 ? o.outer : o.inner;
            const shade = layer > 0 ? 1 : 0.55 + 0.45 * Math.abs(v);
            col.push(c.r * shade, c.g * shade, c.b * shade);
            if (i < U && k < V) {
              const q = i * (V + 1) + k;
              const d = q + V + 1;
              if (side * layer > 0) idx.push(q, d, q + 1, q + 1, d, d + 1);
              else idx.push(q, q + 1, d, q + 1, d + 1, d);
            }
          }
        }
        this.push(pos, nor, col, idx, [0, 0, COAT.hair, 0], 0);
      }
    }
    return this;
  }

  /** A pair of eyes: dark and glossy, with an iris where a colour is given. */
  eyes(c: V3, r: number, look: V3, color: Color, iris?: Color): this {
    const L = new Vector3(...look).normalize();
    const n = new Vector3();
    const [U, V] = [12, 18];
    for (const side of [1, -1]) {
      const pos: number[] = [];
      const nor: number[] = [];
      const col: number[] = [];
      const idx: number[] = [];
      // Built around the direction of sight, so the pupil is round.
      const a = new Vector3(0, 1, 0).cross(L).normalize();
      const b = new Vector3().crossVectors(L, a);
      for (let i = 0; i <= U; i++) {
        const th = (i / U) * Math.PI;
        for (let k = 0; k <= V; k++) {
          const ph = (k / V) * Math.PI * 2;
          n.copy(L).multiplyScalar(Math.cos(th)).addScaledVector(a, Math.sin(th) * Math.cos(ph)).addScaledVector(b, Math.sin(th) * Math.sin(ph));
          pos.push((c[0] + n.x * r) * side, c[1] + n.y * r, c[2] + n.z * r);
          nor.push(n.x * side, n.y, n.z);
          const p = iris && i > 2 && i < 6 ? iris : color;
          col.push(p.r, p.g, p.b);
          if (i < U && k < V) {
            const q = i * (V + 1) + k;
            const d = q + V + 1;
            if (side > 0) idx.push(q, d, q + 1, q + 1, d, d + 1);
            else idx.push(q, q + 1, d, q + 1, d + 1, d);
          }
        }
      }
      this.push(pos, nor, col, idx, [0, 0, COAT.eye, 0], 0);
    }
    return this;
  }

  /**
   * Locks of long hair: tapering ribbons rooted along a line, falling toward
   * `fall`, spread to both sides by `spread`. They sway a little like the tail.
   */
  locks(line: readonly V3[], count: number, length: readonly [number, number], width: number, fall: V3, o: { color: Color; tip?: Color; spread?: number; seed?: number; tail?: number; tag?: Tag; lie?: number }): this {
    const curve = new CatmullRomCurve3(line.map((p) => new Vector3(...p)));
    const rand = createRng(o.seed ?? 7);
    const pos: number[] = [];
    const nor: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const tail: number[] = [];
    const p = new Vector3();
    const t = new Vector3();
    const c = new Color();
    const steps = 4;
    for (let i = 0; i < count; i++) {
      const u = (i + rand() * 0.9) / count;
      const side = i % 2 ? 1 : -1;
      curve.getPointAt(clamp01(u), p);
      curve.getTangentAt(clamp01(u), t);
      const len = length[0] + (length[1] - length[0]) * rand();
      const out = (o.spread ?? 0.05) * (0.5 + rand() * 0.7) * side;
      const w = width * (0.7 + rand() * 0.6);
      const wave = rand() * 6;
      const tone = 0.75 + rand() * 0.4;
      const base = pos.length / 3;
      for (let j = 0; j <= steps; j++) {
        const s = j / steps;
        // Out over the crest first, then down.
        const bow = Math.sin(Math.min(1, s * 1.7) * (Math.PI / 2));
        const x = p.x + out * bow + Math.sin(wave + s * 3) * 0.004;
        const y = p.y + fall[1] * len * s + (o.lie ?? 0.02) * Math.sin(s * Math.PI) * 0.8;
        const z = p.z + fall[2] * len * s + Math.sin(wave * 2 + s * 4) * 0.012;
        const h = w * (1 - s * s * 0.92) * 0.5;
        pos.push(x, y - t.y * h, z - t.z * h, x, y + t.y * h, z + t.z * h);
        nor.push(side * 0.95, 0.3 - s * 0.2, -t.z * 0.25, side * 0.95, 0.3 - s * 0.2, t.z * 0.25);
        c.copy(o.color).lerp(o.tip ?? o.color, s).multiplyScalar(tone * (0.72 + 0.4 * s));
        col.push(c.r, c.g, c.b, c.r, c.g, c.b);
        const sway = o.tail ?? 0;
        tail.push(sway, sway);
        if (j < steps) {
          const q = base + j * 2;
          if (side > 0) idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
          else idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
        }
      }
    }
    this.push(pos, nor, col, idx, o.tag ?? [0, 0, COAT.hair, 0], tail);
    return this;
  }

  /** The brush at the end of a tail: ribbons around a point, falling. */
  brush(root: V3, tip: V3, radius: number, count: number, color: Color, from: number, seed = 3): this {
    const rand = createRng(seed);
    const pos: number[] = [];
    const nor: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const tail: number[] = [];
    const steps = 6;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand() * 0.6;
      const start = rand() * 0.45;
      const len = 0.75 + rand() * 0.35;
      const w = radius * (0.5 + rand() * 0.4);
      const tone = 0.7 + rand() * 0.5;
      const base = pos.length / 3;
      const [ca, sa] = [Math.cos(a), Math.sin(a)];
      for (let j = 0; j <= steps; j++) {
        const s = j / steps;
        const g = start + (len - start) * s;
        const r = radius * Math.sin(Math.min(1, 0.12 + s * 0.95) * Math.PI) ** 0.7 * (0.65 + rand() * 0.1);
        const x = root[0] + (tip[0] - root[0]) * g + ca * r;
        const y = root[1] + (tip[1] - root[1]) * g;
        const z = root[2] + (tip[2] - root[2]) * g + sa * r;
        const h = w * (1 - s * 0.85) * 0.5;
        pos.push(x - sa * h, y, z + ca * h, x + sa * h, y, z - ca * h);
        nor.push(ca, 0.15, sa, ca, 0.15, sa);
        const c = tone * (0.8 + s * 0.35);
        col.push(color.r * c, color.g * c, color.b * c, color.r * c, color.g * c, color.b * c);
        const sway = from + (1.25 - from) * g;
        tail.push(sway, sway);
        if (j < steps) {
          const q = base + j * 2;
          idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3);
        }
      }
    }
    this.push(pos, nor, col, idx, [0, 0, COAT.hair, 0], tail);
    return this;
  }

  /** An elephant's ear: a broad hanging sheet, rippled toward its free edge. */
  flap(root: V3, height: number, width: number, color: Color, edge: Color): this {
    const [U, V] = [14, 16];
    const c = new Color();
    for (const side of [1, -1]) {
      const pos: number[] = [];
      const col: number[] = [];
      const idx: number[] = [];
      const special: number[] = [];
      for (let i = 0; i <= U; i++) {
        const s = i / U; // from the head outward (backward)
        for (let k = 0; k <= V; k++) {
          const t = k / V; // top to bottom
          // Outline: rounded above, drawn to a point below.
          const top = 0.5 - 0.1 * s - 0.28 * s ** 4;
          const bottom = -0.42 - 0.34 * Math.sin(Math.min(1, s * 1.15) * Math.PI) * (1 - s * 0.35) + 0.1 * s;
          const y = (top + (bottom - top) * t) * height;
          const back = s * width * (1 - 0.22 * (2 * t - 0.8) ** 2);
          const ripple = Math.sin(t * 9 + s * 3) * 0.03 * s * s + Math.sin(t * 17 - s * 4) * 0.012 * s;
          const out = 0.1 * Math.sin(s * 1.9) + s * s * 0.1 + ripple;
          pos.push((root[0] + out * 1.3) * side, root[1] + y, root[2] - back * 0.86);
          c.copy(color).lerp(edge, clamp01(s * 1.3 - 0.6) * (0.5 + 0.5 * Math.sin(t * 21 + s * 13)));
          col.push(c.r, c.g, c.b);
          special.push(s);
          if (i < U && k < V) {
            const q = i * (V + 1) + k;
            const d = q + V + 1;
            if (side > 0) idx.push(q, d, q + 1, q + 1, d, d + 1);
            else idx.push(q, q + 1, d, q + 1, d + 1, d);
          }
        }
      }
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      this.push(pos, Array.from(g.getAttribute('normal').array), col, idx, [0, 0, COAT.hide, 0], 0);
      const tag = this.geometries[this.geometries.length - 1].getAttribute('aTag') as BufferAttribute;
      special.forEach((w, i) => tag.setW(i, w));
    }
    return this;
  }

  /** Joins the sculpted body (with its tags in `aTag`) and these parts, and writes the rig. */
  rig(body: BufferGeometry, spec: RigSpec): BufferGeometry {
    body.setAttribute('aTail', new BufferAttribute(new Float32Array(body.getAttribute('position').count), 1));
    const all = [body, ...this.geometries];
    const g = mergeGeometries(all);
    for (const p of all) p.dispose();
    if (!g) throw new Error('animal geometry merge failed');
    const P = g.getAttribute('position');
    const T = g.getAttribute('aTag');
    const tail = g.getAttribute('aTail');
    const n = P.count;
    const leg = new Float32Array(n * 4);
    const sole = new Float32Array(n * 2);
    const hip = new Float32Array(n * 4);
    const move = new Float32Array(n * 4);
    const ny = spec.poll[0] - spec.neck[0];
    const nz = spec.poll[1] - spec.neck[1];
    const nl = ny * ny + nz * nz;
    // Where the ankles are and how long the soles, as sculpted.
    const legs = [spec.front, spec.back].map((L, which): LegPose & { x: number } => {
      let toe = -Infinity;
      let heel = Infinity;
      let ankle = 0;
      let around = 0;
      let x = 0;
      let under = 0;
      for (let i = 0; i < n; i++) {
        if ((which ? T.getY(i) : T.getX(i)) < 0.9) continue;
        const y = P.getY(i);
        if (y < L.ankle * 0.22) {
          toe = Math.max(toe, P.getZ(i));
          heel = Math.min(heel, P.getZ(i));
          x += Math.abs(P.getX(i));
          under++;
        }
        if (Math.abs(y - L.ankle) < L.ankle * 0.25) {
          ankle += P.getZ(i);
          around++;
        }
      }
      if (!under || !around) throw new Error('no foot under the leg');
      const a: [number, number] = [L.ankle, ankle / around];
      // The joint must already lean the way it folds, if only a little.
      const straight = L.hip[1] + ((a[1] - L.hip[1]) * (L.hip[0] - L.knee[0])) / (L.hip[0] - a[0]);
      const fold = L.fold ?? (which ? -1 : 1);
      const knee = straight + fold * Math.max(fold * (L.knee[1] - straight), 0.014 * L.hip[0]);
      return { hip: L.hip, knee: [L.knee[0], knee], ankle: a, toe, heel, x: x / under };
    });
    const stance: Stance = {
      x: [legs[0].x, legs[1].x],
      z: [(legs[0].toe + legs[0].heel) / 2, (legs[1].toe + legs[1].heel) / 2],
      half: [(legs[0].toe - legs[0].heel) / 2, (legs[1].toe - legs[1].heel) / 2],
      legs: [legs[0], legs[1]],
    };
    for (let i = 0; i < n; i++) {
      const front = T.getX(i);
      const back = T.getY(i);
      const w = Math.max(front, back);
      const L = front >= back ? legs[0] : legs[1];
      if (w > 0.02) {
        leg.set([(front >= back ? 1 : 3) + (P.getX(i) > 0 ? 0 : 1), L.ankle[0], L.ankle[1], L.knee[1]], i * 4);
        sole.set([L.toe, L.heel], i * 2);
        hip.set([L.hip[0], L.hip[1], L.knee[0], clamp01(w)], i * 4);
      }
      const along = clamp01(((P.getY(i) - spec.neck[0]) * ny + (P.getZ(i) - spec.neck[1]) * nz) / nl);
      const z = P.getZ(i);
      const part = spec.carried === undefined ? along : clamp01((z - spec.neck[1]) / (spec.carried - spec.neck[1]));
      const head = z > spec.neck[1] - 0.45 * Math.sqrt(nl) ? part * part * (3 - 2 * part) * (1 - clamp01(w)) * (spec.nod ?? 1) : 0;
      move.set([head, tail.getX(i), T.getZ(i), T.getW(i)], i * 4);
    }
    g.deleteAttribute('aTag');
    g.deleteAttribute('aTail');
    g.setAttribute('aLeg', new BufferAttribute(leg, 4));
    g.setAttribute('aSole', new BufferAttribute(sole, 2));
    g.setAttribute('aHip', new BufferAttribute(hip, 4));
    g.setAttribute('aMove', new BufferAttribute(move, 4));
    g.computeBoundingSphere();
    g.userData.stance = stance;
    return g;
  }
}

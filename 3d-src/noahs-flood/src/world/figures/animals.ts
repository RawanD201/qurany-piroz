/**
 * Procedural animal models for the procession — symbolic pairs (the Quran does
 * not list the kinds; see the content policy). Ten species sculpted at their
 * real proportions from profiles and muscles (gfx/sculpt.ts, anatomy.ts), with
 * their own markings, facing +Z and standing on y = 0. Vertex attributes for
 * the walking shader are described in parts.ts.
 */
import { Color, type BufferGeometry } from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { worldNoise } from '../../core/noise';
import { Sculpt, type SculptedPoint, type V3, type V4, type VolumeOptions } from '../../gfx/sculpt';
import { frame, hoofedLegs, pawedLegs, type Frame } from './anatomy';
import type { PrintKind } from './Footprints';
import { COAT, Parts, type RigSpec } from './parts';

export interface AnimalKind {
  name: string;
  /** Metres covered by one full gait cycle. */
  stride: number;
  /** The mark its feet leave. */
  print: PrintKind;
  /** Rough body length, for spacing in the procession. */
  length: number;
  /** Neck base (y, z): the point the head turns about. */
  neck: readonly [number, number];
  /** Tint of the two animals of the pair (multiplies the painted coat). */
  pair: readonly [number, number];
  /** `coarse` ≥ 1 enlarges the sculpting grid (fewer triangles). */
  build(coarse?: number): BufferGeometry;
}

const col = (hex: number): Color => new Color().setHex(hex);
const EYE = col(0x0d0806);
const DARK = col(0x1a1310);

/** Curly fleece or shaggy fur: `amp` metres deep, `scale` locks per metre. */
const fleece = (amp: number, scale: number, drop = 1) => (x: number, y: number, z: number): number =>
  -amp * (0.5 + 0.55 * worldNoise.noise(x * scale + 5 + z * scale * 0.4, (y * drop + z * 0.35) * scale) + 0.45 * worldNoise.noise(z * scale * 1.7 + 3, (y * drop - x) * scale * 1.7 + 9));

/** Close curls: rounded in every direction, with no grain. */
const curls = (amp: number, scale: number) => (x: number, y: number, z: number): number =>
  -amp * (0.5 + 0.5 * (worldNoise.noise(x * scale + 5, y * scale) + worldNoise.noise(y * scale + 31, z * scale) + worldNoise.noise(z * scale + 57, x * scale)));

const spot = (p: SculptedPoint, c: V3, r: number, soft = 0.6): number =>
  1 - smoothstep(r * soft, r, Math.hypot(Math.abs(p.x) - c[0], p.y - c[1], p.z - c[2]));

/** Lighter below, darker along the back, as on almost every wild and tame beast. */
function countershade(p: SculptedPoint, back: Color, belly: Color, amount: number, from: number, to: number): void {
  const under = clamp01(-p.ny * 0.9 + 0.1) * (1 - smoothstep(from, to, p.y));
  p.color.lerp(belly, under * amount);
  p.color.lerp(back, smoothstep(0.45, 1, p.ny) * 0.35 * amount);
}

interface HeadShape {
  /** Poll and end of the muzzle. */
  line: Frame;
  stations: readonly V4[];
  color: Color;
  muzzle: Color;
  /** Where the muzzle colour begins (t), and the nostrils: t, u, x, size. */
  muzzleFrom: number;
  nostril: V4;
  /** Eye: t, u, x, radius. */
  eye: V4;
  /** Mouth: how far back it runs, and how far below the axis. */
  mouth: readonly [number, number];
}

/** Skull, jaw, cheeks, brow, nostrils and mouth. */
function head(s: Sculpt, h: HeadShape): void {
  const { line: L, stations: st, color } = h;
  const end = st[st.length - 1][0];
  s.loft(L.origin, L.dir, st, { color, k: 0.03 });
  const [et, eu, ex, er] = h.eye;
  // Cheek muscle, brow over the eye, and a hollow below it.
  s.blob(L.at(et * 0.92, eu - er * 3.6, ex * 0.72), [er * 1.6, er * 3.3, er * 3.6], { color, mirror: true, k: er * 1.5 });
  s.blob(L.at(et - er * 0.25, eu + er * 1.0, ex * 0.94), [er * 0.8, er * 0.6, er * 1.7], { color, mirror: true, k: er * 0.7 });
  s.blob(L.at(et, eu, ex * 1.06), [er * 0.8, er * 0.85, er * 1.15], { color: DARK, mirror: true, k: er * 0.6, carve: true });
  const [nt, nu, nx, nr] = h.nostril;
  s.blob(L.at(nt - nr * 0.4, nu + nr * 0.5, nx * 0.9), [nr * 1.2, nr * 1.5, nr * 1.7], { color: h.muzzle, mirror: true, k: nr });
  s.blob(L.at(nt + nr * 0.5, nu, nx * 1.12), [nr * 0.75, nr * 1.05, nr * 0.6], { color: DARK, mirror: true, k: nr * 0.4, carve: true });
  const [mb, mu] = h.mouth;
  s.limb(L.at(end * mb, mu * 0.9, ex * 0.95), L.at(end * 1.0, mu, 0.01), 0.004, 0.005, { color: DARK, mirror: true, k: 0.008, carve: true });
}

/** Paints the muzzle and a soft ring around the eye. */
function paintHead(p: SculptedPoint, h: HeadShape, ring?: Color, ringSize = 2.4): void {
  const { origin: o, dir: d } = h.line;
  const t = (p.y - o[1]) * d[1] + (p.z - o[2]) * d[2];
  const u = (p.y - o[1]) * d[2] - (p.z - o[2]) * d[1];
  if (Math.abs(u) < h.stations[h.stations.length - 1][0] * 0.24) p.color.lerp(h.muzzle, smoothstep(h.muzzleFrom, h.muzzleFrom + 0.07, t));
  if (ring) p.color.lerp(ring, 0.85 * spot(p, h.line.at(h.eye[0], h.eye[1], h.eye[2]), h.eye[3] * ringSize));
}

function eyes(parts: Parts, h: HeadShape, forward = 0.25, iris?: Color): Parts {
  const [t, u, x, r] = h.eye;
  return parts.eyes(h.line.at(t, u, x - r * 0.42), r, [1, 0.12, forward], EYE, iris);
}

/** The grids: the head and the feet finer than the body. */
interface Grids {
  hi: V3;
  loZ: number;
  cell: number;
  head: { lo: V3; hi: V3; cell: number };
  feet: { top: number; cell: number };
}

function sculpted(s: Sculpt, g: Grids, coarse: number, finish: (p: SculptedPoint) => void): BufferGeometry {
  const [w, top, front] = g.hi;
  return s.build({
    parts: [
      { ...g.head, cell: g.head.cell * coarse },
      { lo: [-w, 0, g.loZ], hi: [w, g.feet.top, front], cell: g.feet.cell * coarse },
      { lo: [-w, 0, g.loZ], hi: [w, top, front], cell: g.cell * coarse },
    ],
    symmetric: true,
    grounded: true,
    tagName: 'aTag',
    finish,
  });
}

// ----------------------------------------------------------------------- horse

interface Equine {
  /** Size against a horse of 1.5 m at the withers. */
  q: number;
  body: Color;
  points: Color;
  muzzle: Color;
  mane: Color;
  donkey: boolean;
}

function equine(e: Equine, coarse: number): BufferGeometry {
  const { q, donkey } = e;
  const P = (y: number, z: number, x = 0): V3 => [x * q, y * q, z * q];
  const S = (st: readonly V4[]): V4[] => st.map(([a, b, c, d]): V4 => [a * q, b * q, c * q, d * q]);
  const s = new Sculpt();
  const o = (k: number): VolumeOptions => ({ color: e.body, k: k * q });
  const low = donkey ? 0.035 : 0;
  s.loft([0, 0, 0], [0, 0, 1], S([
    [-0.81, 1.2, 1.08, 0.04],
    [-0.75, 1.33, 0.99, 0.13],
    [-0.62, 1.43, 0.94, 0.215],
    [-0.44, 1.485, 0.9, 0.25],
    [-0.22, 1.455, 0.86 - low, 0.25],
    [0, 1.41, 0.79 - low, 0.27 + low],
    [0.18, 1.42, 0.75 - low * 0.6, 0.262 + low],
    [0.35, 1.48 - low, 0.745, 0.222],
    [0.5, 1.46 - low, 0.78, 0.19],
    [0.63, 1.36, 0.88, 0.165],
    [0.72, 1.22, 1.0, 0.07],
  ]), o(0.08));
  // The neck rises from the withers; the crest is slim, the throat clean.
  const neck = frame(P(1.2, 0.46), P(donkey ? 1.84 : 1.92, donkey ? 0.98 : 1.0));
  s.loft(neck.origin, neck.dir, S([
    [0, 0.29, -0.25, 0.14],
    [0.2, 0.25, -0.215, 0.112],
    [0.42, 0.2, -0.16, 0.085],
    [0.64, 0.145, -0.115, 0.068],
    [0.82, 0.11, -0.09, 0.06],
    [0.92, 0.06, -0.06, 0.045],
  ]), o(0.09));
  s.blob(P(1.1, 0.62, 0.075), P(0.17, 0.13, 0.085), { ...o(0.07), mirror: true });
  // Hip bones and the hollow of the flank.
  s.blob(P(1.36, -0.36, 0.17), P(0.05, 0.09, 0.05), { ...o(0.08), mirror: true });
  s.blob(P(1.18, -0.24, 0.3), P(0.12, 0.08, 0.05), { ...o(0.08), mirror: true, carve: true });
  const long = donkey ? 1.08 : 1;
  const h: HeadShape = {
    line: frame(P(donkey ? 1.86 : 1.95, donkey ? 1.0 : 1.01), P(donkey ? 1.36 : 1.42, donkey ? 1.38 : 1.4)),
    stations: S([
      [-0.02, 0.03, -0.05, 0.035],
      [0.05, 0.075, -0.115, 0.072],
      [0.14, 0.088, -0.15, 0.083],
      [0.24, 0.085, -0.148, 0.081],
      [0.34, 0.07, -0.112, 0.066],
      [0.45, 0.058, -0.078, 0.05],
      [0.54, 0.054, -0.062, 0.047],
      [0.6 * long, 0.05, -0.06, 0.052],
      [0.645 * long, 0.03, -0.045, 0.04],
      [0.665 * long, 0.005, -0.02, 0.02],
    ]),
    color: e.body,
    muzzle: e.muzzle,
    muzzleFrom: 0.47 * q,
    nostril: [0.6 * long * q, 0.018 * q, 0.042 * q, 0.015 * q],
    eye: [0.2 * q, 0.04 * q, 0.078 * q, 0.021 * q],
    mouth: [0.83, -0.022 * q],
  };
  head(s, h);
  const rig = hoofedLegs(s, {
    x: 0.135 * q, front: 0.42 * q, back: -0.66 * q, elbow: 0.89 * q, stifle: 0.97 * q, withers: 1.46 * q, croup: 1.45 * q,
    bone: (donkey ? 0.027 : 0.0285) * q, muscle: donkey ? 0.86 : 1, hoof: (donkey ? 0.046 : 0.056) * q, upper: e.body, lower: e.points, horn: col(0x2b241e),
  });
  const spec: RigSpec = { neck: [1.2 * q, 0.46 * q], poll: [1.95 * q, 1.0 * q], nod: 0.75, ...rig };
  const pale = col(0xd6cdbd);
  const body = sculpted(s, {
    hi: P(2.1, 1.52, 0.34), loZ: -0.94 * q, cell: 0.027 * q,
    head: { lo: P(1.3, 0.92, -0.16), hi: P(2.12, 1.54, 0.16), cell: 0.0125 * q },
    feet: { top: 0.86 * q, cell: 0.0175 * q },
  }, coarse, (p) => {
    if (donkey) {
      countershade(p, e.mane, pale, 0.95, 0.72 * q, 1.02 * q);
      // The cross over the shoulders and along the back.
      const stripe = 1 - smoothstep(0.012, 0.03, Math.abs(p.x));
      if (p.z < 0.5 * q && p.y > 1.2 * q) p.color.lerp(e.mane, stripe * 0.85);
      const bar = 1 - smoothstep(0.014, 0.036, Math.abs(p.z - 0.36 * q));
      p.color.lerp(e.mane, bar * smoothstep(1.02 * q, 1.12 * q, p.y) * 0.85);
      paintHead(p, h, col(0xb3aa9b), 2.3);
    } else {
      countershade(p, e.points, col(0x7a563b), 0.5, 0.85 * q, 1.1 * q);
      // Dark lower legs fading upward.
      p.color.lerp(e.points, Math.max(p.tags[0], p.tags[1]) * (1 - smoothstep(0.42 * q, 0.68 * q, p.y)) * 0.9);
      paintHead(p, h, e.points, 2.2);
    }
  });

  const parts = eyes(new Parts(), h);
  const poll = h.line;
  if (donkey) {
    parts.ear(poll.at(0.03 * q, 0.06 * q, 0.045 * q), P(2.15, 0.93, 0.12), 0.043 * q, [0.55, 0.05, 0.8], { outer: e.body.clone().multiplyScalar(0.85), inner: col(0xb7a999), shape: 0.5, curl: 1.25 });
    parts.locks([P(1.55, 0.42), P(1.72, 0.66), P(1.9, 0.86), P(1.98, 0.98)], 90, [0.05 * q, 0.075 * q], 0.03 * q, [0, -1, 0], { color: e.mane, spread: 0.014, lie: 0.1 });
    parts.tube([P(1.38, -0.78), P(1.3, -0.88), P(1.0, -0.92), P(0.72, -0.91)], [0.032 * q, 0.026 * q, 0.018 * q, 0.014 * q], { color: e.body, tail: true });
    parts.brush(P(0.82, -0.915), P(0.46, -0.91), 0.034 * q, 26, e.mane, 0.8);
  } else {
    parts.ear(poll.at(0.02 * q, 0.062 * q, 0.045 * q), P(2.13, 0.985, 0.065), 0.03 * q, [0.45, 0, 0.9], { outer: e.body, inner: col(0x3a2a20), shape: 0.42, curl: 1.3 });
    // Mane over both sides of the crest, a forelock, and the long tail.
    parts.locks([P(1.52, 0.4), P(1.7, 0.6), P(1.92, 0.8), P(2.02, 0.94)], 330, [0.2 * q, 0.37 * q], 0.036 * q, [0, -0.95, 0.06], { color: e.mane, spread: 0.082 * q, lie: 0.03, tip: e.mane.clone().multiplyScalar(1.5) });
    parts.locks([P(2.03, 0.98), P(2.03, 1.06)], 22, [0.16 * q, 0.24 * q], 0.026 * q, [0, -0.8, 0.52], { color: e.mane, spread: 0.028, seed: 12 });
    parts.tube([P(1.39, -0.76), P(1.4, -0.85), P(1.27, -0.93), P(1.05, -0.95)], [0.036 * q, 0.034 * q, 0.03 * q, 0.02 * q], { color: e.mane, tail: true });
    parts.brush(P(1.4, -0.86), P(0.5, -0.99), 0.075 * q, 74, e.mane, 0.1);
  }
  return parts.rig(body, spec);
}

export const ANIMAL_KINDS: readonly AnimalKind[] = [
  {
    name: 'camel',
    stride: 1.9,
    print: 'camel',
    length: 2.6,
    neck: [1.45, 0.6],
    pair: [0xffffff, 0xe6d8c6],
    build(coarse = 1) {
      const c = col(0xad8a5e);
      const shag = col(0x7c5c3b);
      const pale = col(0xc2a57c);
      const s = new Sculpt();
      const hair = curls(0.014, 16);
      s.loft([0, 0, 0], [0, 0, 1], [
        [-0.82, 1.48, 1.34, 0.04],
        [-0.72, 1.62, 1.22, 0.13],
        [-0.54, 1.74, 1.22, 0.19],
        [-0.32, 1.84, 1.16, 0.235],
        [-0.05, 1.88, 1.04, 0.28],
        [0.2, 1.86, 0.97, 0.28],
        [0.42, 1.81, 0.98, 0.235],
        [0.58, 1.72, 1.06, 0.19],
        [0.7, 1.58, 1.2, 0.12],
        [0.76, 1.44, 1.3, 0.04],
      ], { color: c, k: 0.1 });
      s.loft([0, 1.84, -0.06], [0, 1, -0.12], [[-0.12, 0.42, -0.4, 0.23], [0.05, 0.32, -0.33, 0.19], [0.2, 0.2, -0.22, 0.13], [0.3, 0.1, -0.13, 0.08], [0.35, 0.03, -0.05, 0.03]], { color: c.clone().lerp(shag, 0.6), k: 0.2, relief: hair });
      s.blob([0, 1.01, 0.44], [0.1, 0.09, 0.13], { color: shag, k: 0.08 });
      // The long neck dips before it rises.
      const n = (a: V3, b: V3, ra: number, rb: number, under: Color): Sculpt => s.limb(a, b, ra, rb, { color: under, k: 0.09, flat: 0.62 });
      n([0, 1.5, 0.56], [0, 1.38, 0.86], 0.235, 0.17, c);
      n([0, 1.38, 0.86], [0, 1.5, 1.14], 0.17, 0.135, c);
      n([0, 1.5, 1.14], [0, 1.78, 1.32], 0.135, 0.11, c);
      n([0, 1.78, 1.32], [0, 2.1, 1.38], 0.11, 0.092, c);
      s.limb([0, 1.24, 0.82], [0, 1.4, 1.2], 0.08, 0.075, { color: shag, k: 0.08, relief: fleece(0.03, 14, 0.4), flat: 0.7 });
      s.limb([0, 1.4, 1.2], [0, 1.8, 1.42], 0.07, 0.05, { color: shag, k: 0.06, relief: fleece(0.025, 14, 0.4), flat: 0.7 });
      const h: HeadShape = {
        line: frame([0, 2.17, 1.36], [0, 2.02, 1.84]),
        stations: [
          [-0.05, 0.03, -0.05, 0.035],
          [0.03, 0.075, -0.1, 0.07],
          [0.12, 0.082, -0.115, 0.078],
          [0.21, 0.068, -0.1, 0.066],
          [0.3, 0.056, -0.078, 0.05],
          [0.39, 0.055, -0.07, 0.05],
          [0.46, 0.05, -0.07, 0.056],
          [0.505, 0.03, -0.055, 0.046],
          [0.525, 0.0, -0.03, 0.02],
        ],
        color: c,
        muzzle: col(0xa58460),
        muzzleFrom: 0.4,
        nostril: [0.45, 0.03, 0.034, 0.014],
        eye: [0.155, 0.032, 0.072, 0.022],
        mouth: [0.62, -0.03],
      };
      head(s, h);
      s.blob(h.line.at(0.02, 0.085, 0), [0.045, 0.03, 0.06], { color: shag, k: 0.03, relief: fleece(0.012, 26) });
      const rig = hoofedLegs(s, {
        x: 0.155, front: 0.46, back: -0.56, elbow: 1.14, stifle: 1.2, withers: 1.74, croup: 1.72,
        bone: 0.036, muscle: 0.86, hoof: 0.07, upper: c, lower: pale, horn: col(0x6d5134),
      });
      for (const [z, tag] of [[0.46, 0], [-0.56, 1]] as const) {
        const tags: V4 = tag ? [0, 1, 0, 0] : [1, 0, 0, 0];
        // Broad soft pads instead of hooves.
        s.blob([0.155, 0.035, z + 0.09], [0.088, 0.042, 0.115], { color: col(0x8a6a45), mirror: true, k: 0.03, tags });
        s.blob([0.17, 0.62, tag ? z + 0.02 : z + 0.055], [0.036, 0.05, 0.034], { color: shag, mirror: true, k: 0.03, tags });
      }
      const body = sculpted(s, {
        hi: [0.4, 2.36, 1.92], loZ: -0.9, cell: 0.032,
        head: { lo: [-0.15, 1.92, 1.27], hi: [0.15, 2.34, 1.93], cell: 0.0125 },
        feet: { top: 1.06, cell: 0.022 },
      }, coarse, (p) => {
        countershade(p, shag, pale, 0.55, 1.0, 1.5);
        paintHead(p, h, pale, 2.2);
        p.tags[2] = Math.max(p.tags[2], smoothstep(1.98, 2.1, p.y) * (p.z < 0.4 ? 0.5 : 0));
      });
      return eyes(new Parts(), h)
        .ear(h.line.at(0.0, 0.06, 0.055), [0.105, 2.33, 1.3], 0.026, [0.7, 0, 0.7], { outer: shag, inner: col(0x4a3524), shape: 0.55 })
        .tube([[0, 1.56, -0.78], [0, 1.45, -0.88], [0, 1.2, -0.9], [0, 1.0, -0.89]], [0.036, 0.028, 0.02, 0.014], { color: c, tail: true })
        .brush([0, 1.1, -0.9], [0, 0.82, -0.9], 0.03, 24, shag, 0.7)
        .rig(body, { neck: [1.45, 0.6], poll: [2.15, 1.36], nod: 0.35, ...rig });
    },
  },
  {
    name: 'cattle',
    stride: 1.25,
    print: 'cloven',
    length: 2.4,
    neck: [1.12, 0.6],
    pair: [0xffffff, 0xd9b48c],
    build(coarse = 1) {
      const c = col(0x5c3d2b);
      const d = col(0x2e201a);
      const pale = col(0xb08b68);
      const s = new Sculpt();
      s.loft([0, 0, 0], [0, 0, 1], [
        [-0.88, 1.24, 1.12, 0.04],
        [-0.82, 1.32, 1.0, 0.14],
        [-0.64, 1.36, 0.88, 0.215],
        [-0.42, 1.35, 0.76, 0.275],
        [-0.15, 1.31, 0.66, 0.325],
        [0.12, 1.31, 0.62, 0.32],
        [0.36, 1.37, 0.63, 0.262],
        [0.52, 1.36, 0.64, 0.22],
        [0.66, 1.28, 0.7, 0.17],
        [0.75, 1.15, 0.8, 0.07],
      ], { color: c, k: 0.09 });
      s.blob([0.2, 1.31, -0.46], [0.055, 0.05, 0.09], { color: c, mirror: true, k: 0.09 });
      s.blob([0.085, 1.33, -0.8], [0.04, 0.04, 0.05], { color: c, mirror: true, k: 0.06 });
      s.blob([0.33, 1.14, -0.36], [0.05, 0.11, 0.1], { color: c, mirror: true, k: 0.1, carve: true });
      s.blob([0, 1.38, 0.42], [0.09, 0.08, 0.2], { color: d, k: 0.12 });
      const neck = frame([0, 1.1, 0.5], [0, 1.32, 1.06]);
      s.loft(neck.origin, neck.dir, [[0, 0.27, -0.36, 0.165], [0.18, 0.225, -0.31, 0.135], [0.36, 0.17, -0.22, 0.115], [0.52, 0.13, -0.15, 0.1], [0.6, 0.08, -0.08, 0.07]], { color: d, k: 0.1 });
      // Dewlap: the loose fold hanging from the throat to the brisket.
      s.limb([0, 1.08, 0.98], [0, 0.82, 0.68], 0.1, 0.17, { color: d, k: 0.14, flat: 0.24 });
      const h: HeadShape = {
        line: frame([0, 1.46, 1.08], [0, 1.07, 1.44]),
        stations: [
          [-0.03, 0.03, -0.06, 0.06],
          [0.04, 0.07, -0.12, 0.108],
          [0.14, 0.082, -0.14, 0.116],
          [0.24, 0.076, -0.13, 0.098],
          [0.35, 0.066, -0.095, 0.078],
          [0.44, 0.062, -0.075, 0.074],
          [0.5, 0.054, -0.07, 0.078],
          [0.54, 0.03, -0.05, 0.062],
          [0.56, 0.0, -0.02, 0.03],
        ],
        color: d,
        muzzle: col(0x2a1d19),
        muzzleFrom: 0.46,
        nostril: [0.505, 0.022, 0.05, 0.017],
        eye: [0.17, 0.042, 0.104, 0.023],
        mouth: [0.72, -0.03],
      };
      head(s, h);
      s.blob(h.line.at(-0.02, 0.05, 0), [0.1, 0.045, 0.05], { color: d, k: 0.04, relief: fleece(0.012, 24) });
      const rig = hoofedLegs(s, {
        x: 0.185, front: 0.42, back: -0.68, elbow: 0.75, stifle: 0.82, withers: 1.34, croup: 1.36,
        bone: 0.034, muscle: 0.98, hoof: 0.066, cloven: true, upper: c, lower: d, horn: col(0x231c18),
      });
      const ring = col(0xcdb393);
      const horn = col(0xcfc4a8);
      const body = sculpted(s, {
        hi: [0.42, 1.62, 1.55], loZ: -0.98, cell: 0.03,
        head: { lo: [-0.2, 0.98, 1.0], hi: [0.2, 1.6, 1.56], cell: 0.0145 },
        feet: { top: 0.7, cell: 0.0195 },
      }, coarse, (p) => {
        countershade(p, d, pale, 0.6, 0.66, 0.95);
        paintHead(p, h, undefined);
        // Pale ring behind the dark nose, as on the old breeds.
        const t = (p.y - h.line.origin[1]) * h.line.dir[1] + (p.z - h.line.origin[2]) * h.line.dir[2];
        if (p.z > 1.2) p.color.lerp(ring, smoothstep(0.385, 0.42, t) * (1 - smoothstep(0.455, 0.48, t)) * 0.8);
        const hoofed = Math.max(p.tags[0], p.tags[1]);
        p.color.lerp(d, hoofed * (1 - smoothstep(0.3, 0.6, p.y)) * 0.6);
      });
      return eyes(new Parts(), h, 0.3)
        .tube([h.line.at(0.0, 0.035, 0.085), [0.2, 1.52, 1.08], [0.33, 1.58, 1.13], [0.39, 1.72, 1.2], [0.35, 1.87, 1.24]], [0.04, 0.038, 0.032, 0.022, 0.004], { color: horn, tip: d, coat: COAT.horn, both: true, rings: 9, ringDepth: 0.05, steps: 26 })
        .ear(h.line.at(0.05, 0.0, 0.1), [0.31, 1.38, 1.0], 0.052, [0.1, -0.25, 0.95], { outer: c, inner: col(0x9a7a60), shape: 0.5, curl: 1.0 })
        .tube([[0, 1.32, -0.84], [0, 1.27, -0.93], [0, 0.95, -0.95], [0, 0.6, -0.93]], [0.036, 0.03, 0.02, 0.014], { color: c, tail: true })
        .brush([0, 0.72, -0.935], [0, 0.32, -0.92], 0.042, 34, d, 0.8)
        .rig(body, { neck: [1.12, 0.6], poll: [1.42, 1.08], nod: 0.55, ...rig });
    },
  },
  {
    name: 'horse',
    stride: 1.5,
    print: 'hoof',
    length: 2.3,
    neck: [1.2, 0.46],
    pair: [0xffffff, 0xcfa27c],
    build: (coarse = 1) => equine({ q: 1, body: col(0x5b3a27), points: col(0x1b1512), muzzle: col(0x2a201c), mane: col(0x15110f), donkey: false }, coarse),
  },
  {
    name: 'donkey',
    stride: 1.08,
    print: 'hoof',
    length: 1.7,
    neck: [0.88, 0.34],
    pair: [0xffffff, 0xd8c6b0],
    build: (coarse = 1) => equine({ q: 0.735, body: col(0x857b70), points: col(0x958b7e), muzzle: col(0xc4bcae), mane: col(0x2e2925), donkey: true }, coarse),
  },
  {
    name: 'sheep',
    stride: 0.72,
    print: 'cloven',
    length: 1.1,
    neck: [0.6, 0.3],
    pair: [0xffffff, 0xeadfcb],
    build(coarse = 1) {
      const w = col(0xc9bfa8);
      const face = col(0x5a3a26);
      const s = new Sculpt();
      const curl = curls(0.011, 18);
      const o: VolumeOptions = { color: w, k: 0.06, relief: curl, tags: [0, 0, 1, 0] };
      s.loft([0, 0, 0], [0, 0, 1], [
        [-0.43, 0.62, 0.5, 0.05],
        [-0.38, 0.73, 0.39, 0.145],
        [-0.22, 0.765, 0.32, 0.195],
        [0, 0.755, 0.29, 0.215],
        [0.18, 0.75, 0.3, 0.195],
        [0.31, 0.73, 0.37, 0.15],
        [0.38, 0.66, 0.5, 0.06],
      ], o);
      s.limb([0, 0.62, 0.26], [0, 0.8, 0.45], 0.145, 0.09, { ...o, k: 0.1, flat: 0.86 });
      // The broad fat tail of the sheep of these lands.
      s.blob([0, 0.5, -0.45], [0.115, 0.16, 0.06], { ...o, k: 0.05 });
      s.blob([0.045, 0.39, -0.46], [0.055, 0.07, 0.045], { ...o, mirror: true, k: 0.03 });
      const h: HeadShape = {
        line: frame([0, 0.885, 0.49], [0, 0.7, 0.7]),
        stations: [
          [-0.03, 0.02, -0.03, 0.03],
          [0.02, 0.043, -0.055, 0.05],
          [0.07, 0.05, -0.066, 0.052],
          [0.13, 0.048, -0.056, 0.044],
          [0.19, 0.04, -0.042, 0.034],
          [0.24, 0.03, -0.036, 0.031],
          [0.265, 0.014, -0.024, 0.022],
          [0.275, 0, -0.01, 0.01],
        ],
        color: face,
        muzzle: col(0x3b2820),
        muzzleFrom: 0.215,
        nostril: [0.252, 0.012, 0.016, 0.006],
        eye: [0.085, 0.022, 0.047, 0.0125],
        mouth: [0.76, -0.012],
      };
      head(s, h);
      s.blob([0, 0.905, 0.465], [0.055, 0.035, 0.05], { ...o, k: 0.03, relief: curls(0.009, 24) });
      const rig = hoofedLegs(s, {
        x: 0.092, front: 0.22, back: -0.29, elbow: 0.42, stifle: 0.45, withers: 0.7, croup: 0.72,
        bone: 0.0155, muscle: 0.85, hoof: 0.027, cloven: true, upper: face, lower: face, horn: col(0x241c17),
      });
      const body = sculpted(s, {
        hi: [0.26, 1.06, 0.8], loZ: -0.55, cell: 0.0165,
        head: { lo: [-0.1, 0.6, 0.45], hi: [0.1, 1.0, 0.79], cell: 0.0082 },
        feet: { top: 0.36, cell: 0.0098 },
      }, coarse, (p) => {
        paintHead(p, h);
        if (p.tags[2] > 0.5) p.color.multiplyScalar(0.86 + 0.16 * smoothstep(0.35, 0.7, p.y));
      });
      return eyes(new Parts(), h, 0.2)
        .ear(h.line.at(0.02, 0.012, 0.045), [0.15, 0.765, 0.49], 0.03, [0.2, -0.3, 0.9], { outer: face, inner: col(0x8a6350), shape: 0.55, bend: 0.25 })
        .rig(body, { neck: [0.6, 0.3], poll: [0.87, 0.49], nod: 0.6, ...rig });
    },
  },
  {
    name: 'goat',
    stride: 0.76,
    print: 'cloven',
    length: 1.1,
    neck: [0.62, 0.26],
    pair: [0xffffff, 0xe0b48c],
    build(coarse = 1) {
      const c = col(0x2e2320);
      const l = col(0x6b4c35);
      const horn = col(0x776a58);
      const s = new Sculpt();
      const long = fleece(0.007, 30, 0.35);
      const o: VolumeOptions = { color: c, k: 0.05, relief: long };
      s.loft([0, 0, 0], [0, 0, 1], [
        [-0.42, 0.66, 0.56, 0.03],
        [-0.37, 0.72, 0.48, 0.09],
        [-0.22, 0.745, 0.41, 0.125],
        [0, 0.725, 0.36, 0.15],
        [0.17, 0.735, 0.36, 0.14],
        [0.29, 0.745, 0.4, 0.108],
        [0.36, 0.67, 0.5, 0.05],
      ], o);
      const neck = frame([0, 0.62, 0.25], [0, 0.95, 0.46]);
      s.loft(neck.origin, neck.dir, [[0, 0.13, -0.13, 0.085], [0.14, 0.095, -0.1, 0.065], [0.28, 0.07, -0.075, 0.052], [0.4, 0.045, -0.05, 0.042]], { ...o, k: 0.06 });
      const h: HeadShape = {
        line: frame([0, 0.985, 0.455], [0, 0.835, 0.67]),
        stations: [
          [-0.03, 0.02, -0.03, 0.028],
          [0.02, 0.045, -0.052, 0.045],
          [0.07, 0.048, -0.062, 0.048],
          [0.13, 0.038, -0.05, 0.038],
          [0.19, 0.03, -0.038, 0.029],
          [0.235, 0.026, -0.034, 0.029],
          [0.258, 0.012, -0.022, 0.02],
          [0.268, 0, -0.01, 0.01],
        ],
        color: c,
        muzzle: l,
        muzzleFrom: 0.18,
        nostril: [0.246, 0.01, 0.016, 0.006],
        eye: [0.08, 0.022, 0.044, 0.0125],
        mouth: [0.76, -0.012],
      };
      head(s, h);
      const rig = hoofedLegs(s, {
        x: 0.085, front: 0.24, back: -0.3, elbow: 0.44, stifle: 0.47, withers: 0.72, croup: 0.73,
        bone: 0.0152, muscle: 0.92, hoof: 0.026, cloven: true, upper: c, lower: c, horn: col(0x1c1512),
      });
      const body = sculpted(s, {
        hi: [0.22, 1.1, 0.78], loZ: -0.5, cell: 0.0155,
        head: { lo: [-0.09, 0.76, 0.41], hi: [0.09, 1.09, 0.77], cell: 0.0082 },
        feet: { top: 0.35, cell: 0.0095 },
      }, coarse, (p) => {
        paintHead(p, h);
        // Tan stripes down the face and tan lower legs.
        p.color.lerp(l, 0.8 * spot(p, h.line.at(0.13, 0.03, 0.026), 0.055, 0.3));
        p.color.lerp(l, Math.max(p.tags[0], p.tags[1]) * (1 - smoothstep(0.16, 0.3, p.y)) * 0.8);
      });
      return eyes(new Parts(), h, 0.2, col(0xa9782f))
        .tube([h.line.at(0.02, 0.035, 0.022), [0.034, 1.11, 0.44], [0.055, 1.22, 0.36], [0.085, 1.27, 0.24], [0.12, 1.24, 0.13]], [0.023, 0.021, 0.018, 0.012, 0.003], { color: horn, tip: DARK, coat: COAT.horn, both: true, rings: 16, ringDepth: 0.16, flat: 0.62, steps: 34 })
        .ear(h.line.at(0.03, 0.01, 0.042), [0.125, 0.79, 0.475], 0.032, [0.15, 0.1, 1], { outer: c, inner: l, shape: 0.6, bend: 0.1 })
        .locks([h.line.at(0.15, -0.045), h.line.at(0.215, -0.03)], 16, [0.09, 0.15], 0.016, [0, -1, 0.05], { color: c, spread: 0.008, tip: l })
        // Long hair hanging from the flanks, the haunches and the neck.
        .locks([[0, 0.7, -0.38], [0, 0.69, -0.1], [0, 0.69, 0.12], [0, 0.7, 0.32]], 230, [0.16, 0.27], 0.017, [0, -1, -0.12], { color: c, spread: 0.142, seed: 21, lie: 0.02 })
        .locks([[0, 0.58, -0.36], [0, 0.54, -0.1], [0, 0.53, 0.14], [0, 0.57, 0.31]], 240, [0.15, 0.28], 0.016, [0, -1, -0.12], { color: c, spread: 0.15, seed: 22, tip: l.clone().multiplyScalar(0.45), lie: 0.02 })
        .locks([[0, 0.92, 0.4], [0, 0.78, 0.3], [0, 0.72, 0.2]], 120, [0.12, 0.2], 0.015, [0, -1, -0.1], { color: c, spread: 0.08, seed: 23, lie: 0.02 })
        .tube([[0, 0.7, -0.39], [0, 0.78, -0.44], [0, 0.85, -0.44]], [0.02, 0.018, 0.012], { color: c, tail: true })
        .brush([0, 0.74, -0.42], [0, 0.9, -0.47], 0.02, 20, c, 0.3)
        .rig(body, { neck: [0.62, 0.26], poll: [0.97, 0.45], nod: 0.6, ...rig });
    },
  },
  {
    name: 'gazelle',
    stride: 0.92,
    print: 'cloven',
    length: 1.2,
    neck: [0.74, 0.26],
    pair: [0xffffff, 0xf1dcc0],
    build(coarse = 1) {
      const c = col(0xa8804f);
      const w = col(0xe8dfcd);
      const d = col(0x4c2f1b);
      const s = new Sculpt();
      const o: VolumeOptions = { color: c, k: 0.05 };
      s.loft([0, 0, 0], [0, 0, 1], [
        [-0.41, 0.76, 0.68, 0.025],
        [-0.36, 0.84, 0.6, 0.08],
        [-0.22, 0.87, 0.57, 0.11],
        [-0.04, 0.85, 0.52, 0.12],
        [0.13, 0.85, 0.49, 0.118],
        [0.26, 0.86, 0.51, 0.093],
        [0.34, 0.78, 0.61, 0.04],
      ], o);
      const neck = frame([0, 0.75, 0.24], [0, 1.13, 0.44]);
      s.loft(neck.origin, neck.dir, [[0, 0.115, -0.115, 0.07], [0.14, 0.075, -0.08, 0.05], [0.28, 0.052, -0.055, 0.038], [0.43, 0.036, -0.04, 0.032]], { ...o, k: 0.05 });
      const h: HeadShape = {
        line: frame([0, 1.165, 0.435], [0, 1.045, 0.62]),
        stations: [
          [-0.025, 0.018, -0.025, 0.024],
          [0.018, 0.038, -0.042, 0.038],
          [0.06, 0.042, -0.05, 0.041],
          [0.11, 0.033, -0.042, 0.031],
          [0.16, 0.026, -0.031, 0.023],
          [0.2, 0.022, -0.026, 0.022],
          [0.218, 0.01, -0.017, 0.015],
          [0.226, 0, -0.008, 0.008],
        ],
        color: c,
        muzzle: d,
        muzzleFrom: 0.196,
        nostril: [0.208, 0.009, 0.013, 0.005],
        eye: [0.068, 0.017, 0.038, 0.0125],
        mouth: [0.8, -0.01],
      };
      head(s, h);
      const rig = hoofedLegs(s, {
        x: 0.068, front: 0.24, back: -0.29, elbow: 0.56, stifle: 0.6, withers: 0.83, croup: 0.84,
        bone: 0.0112, muscle: 1.12, hoof: 0.0185, cloven: true, upper: c, lower: c, horn: DARK,
      });
      const body = sculpted(s, {
        hi: [0.17, 1.24, 0.71], loZ: -0.47, cell: 0.0145,
        head: { lo: [-0.075, 0.98, 0.38], hi: [0.075, 1.23, 0.71], cell: 0.007 },
        feet: { top: 0.55, cell: 0.0088 },
      }, coarse, (p) => {
        const trunk = 1 - Math.max(p.tags[0], p.tags[1]);
        // White below, a dark band above it, white rump and inner legs.
        const line = 0.615 + 0.05 * Math.max(0, -p.z - 0.05);
        const under = 1 - smoothstep(line - 0.02, line + 0.004, p.y);
        const between = p.z < 0.3 && p.z > -0.33 ? 1 : 0;
        p.color.lerp(d, between * trunk * smoothstep(line - 0.02, line, p.y) * (1 - smoothstep(line + 0.05, line + 0.085, p.y)) * 0.85);
        p.color.lerp(w, under * trunk);
        p.color.lerp(w, smoothstep(0.35, 0.8, -p.nz) * smoothstep(-0.32, -0.37, p.z) * smoothstep(0.5, 0.62, p.y));
        p.color.lerp(w, smoothstep(0.3, 0.8, -Math.sign(p.x) * p.nx) * 0.9 * (1 - trunk));
        p.color.lerp(w, smoothstep(0.5, 0.9, p.nz) * smoothstep(0.3, 0.42, p.z) * (1 - smoothstep(0.9, 1.05, p.y)) * 0.85);
        // Face: pale stripe from the horns past the eye to the nose, a dark one below it.
        const t = (p.y - h.line.origin[1]) * h.line.dir[1] + (p.z - h.line.origin[2]) * h.line.dir[2];
        if (t > -0.02 && p.y > 0.98) {
          const face = smoothstep(0.0, 0.05, t) * smoothstep(0.99, 1.07, p.y);
          const u = (p.y - h.line.origin[1]) * h.line.dir[2] - (p.z - h.line.origin[2]) * h.line.dir[1];
          const pale = 1 - smoothstep(0.006, 0.012, Math.abs(u - (0.034 - t * 0.09)));
          const dark = 1 - smoothstep(0.005, 0.011, Math.abs(u - (0.014 - t * 0.09)));
          p.color.lerp(d, dark * smoothstep(0.07, 0.09, t) * 0.8);
          p.color.lerp(w, pale * 0.8 * face);
          p.color.lerp(w, (1 - smoothstep(-0.03, -0.018, u)) * 0.85 * face);
        }
        paintHead(p, h, w, 1.9);
      });
      return eyes(new Parts(), h, 0.2)
        .tube([h.line.at(0.02, 0.028, 0.017), [0.028, 1.28, 0.4], [0.055, 1.39, 0.33], [0.07, 1.48, 0.32], [0.052, 1.55, 0.35]], [0.0135, 0.0135, 0.011, 0.008, 0.002], { color: col(0x2b221c), tip: DARK, coat: COAT.horn, both: true, rings: 18, ringDepth: 0.22, steps: 40 })
        .ear(h.line.at(0.0, 0.014, 0.033), [0.1, 1.28, 0.375], 0.027, [0.75, 0, 0.65], { outer: c, inner: w, shape: 0.5, curl: 1.1 })
        .tube([[0, 0.82, -0.38], [0, 0.79, -0.42], [0, 0.72, -0.43]], [0.012, 0.01, 0.007], { color: d, tail: true })
        .brush([0, 0.8, -0.42], [0, 0.66, -0.43], 0.014, 16, DARK, 0.3)
        .rig(body, { neck: [0.74, 0.26], poll: [1.15, 0.44], nod: 0.5, ...rig });
    },
  },
  {
    name: 'lion',
    stride: 1.08,
    print: 'paw',
    length: 2.0,
    neck: [0.88, 0.5],
    pair: [0xffffff, 0xf0e0c4],
    build(coarse = 1) {
      const c = col(0xa68252);
      const m = col(0x5b3d22);
      const dark = col(0x2c1d13);
      const l = col(0xdcc49a);
      const s = new Sculpt();
      const o: VolumeOptions = { color: c, k: 0.08 };
      s.loft([0, 0, 0], [0, 0, 1], [
        [-0.8, 0.9, 0.78, 0.035],
        [-0.73, 0.98, 0.68, 0.11],
        [-0.55, 1.03, 0.63, 0.155],
        [-0.3, 1.01, 0.62, 0.165],
        [-0.02, 0.985, 0.55, 0.19],
        [0.22, 1.01, 0.51, 0.195],
        [0.42, 1.06, 0.52, 0.17],
        [0.58, 1.02, 0.62, 0.13],
        [0.66, 0.92, 0.74, 0.05],
      ], o);
      s.limb([0, 0.92, 0.5], [0, 1.1, 0.82], 0.19, 0.13, { ...o, flat: 0.85 });
      // Mane: a ruff around the face, over the shoulders and down the chest.
      const shag = fleece(0.055, 10, 0.55);
      const mane = (k: number, color = m): VolumeOptions => ({ color, k, relief: shag, tags: [0, 0, 0.35, 1] });
      s.blob([0, 1.08, 0.74], [0.21, 0.255, 0.155], mane(0.06), -0.25);
      s.blob([0, 1.08, 0.55], [0.19, 0.2, 0.2], mane(0.08));
      s.blob([0, 0.84, 0.66], [0.165, 0.2, 0.15], mane(0.07, dark));
      s.blob([0, 0.66, 0.54], [0.12, 0.14, 0.14], mane(0.07, dark));
      // Skull, cheeks, the square muzzle, the nose and the pale chin.
      const face: VolumeOptions = { color: c, k: 0.035 };
      s.loft([0, 1.15, 0.78], [0, -0.22, 1], [
        [0, 0.1, -0.11, 0.1],
        [0.08, 0.108, -0.115, 0.108],
        [0.17, 0.085, -0.11, 0.098],
        [0.25, 0.052, -0.1, 0.072],
        [0.32, 0.042, -0.09, 0.062],
        [0.37, 0.032, -0.078, 0.052],
        [0.395, 0.01, -0.05, 0.03],
      ], face);
      const f = frame([0, 1.15, 0.78], [0, 1.15 - 0.22 * 0.4, 1.18]);
      s.blob(f.at(0.15, -0.045, 0.075), [0.034, 0.055, 0.06], { ...face, mirror: true });
      s.blob(f.at(0.325, -0.026, 0.034), [0.036, 0.032, 0.048], { color: l, k: 0.02, mirror: true });
      s.blob(f.at(0.335, -0.082, 0), [0.036, 0.024, 0.036], { color: l, k: 0.02 });
      s.blob(f.at(0.385, 0.018, 0), [0.027, 0.017, 0.016], { color: dark, k: 0.008, tags: [0, 0, 1.6, 0] });
      s.blob(f.at(0.19, 0.062, 0.054), [0.026, 0.011, 0.034], { ...face, mirror: true, k: 0.022 });
      s.blob(f.at(0.226, 0.036, 0.06), [0.016, 0.011, 0.014], { color: dark, mirror: true, k: 0.01, carve: true });
      s.limb(f.at(0.392, -0.004, 0), f.at(0.38, -0.045, 0), 0.004, 0.004, { color: dark, k: 0.008, carve: true });
      s.limb(f.at(0.378, -0.05, 0.004), f.at(0.29, -0.066, 0.064), 0.005, 0.004, { color: dark, mirror: true, k: 0.009, carve: true });
      const rig = pawedLegs(s, {
        x: 0.135, front: 0.4, back: -0.6, elbow: 0.62, stifle: 0.62, withers: 1.02, croup: 1.02,
        bone: 0.052, muscle: 1.0, paw: [0.068, 0.062, 0.1], flatFooted: 0, color: c, pawColor: c, claw: col(0x3a2c20),
      });
      const body = sculpted(s, {
        hi: [0.32, 1.46, 1.24], loZ: -0.88, cell: 0.0225,
        head: { lo: [-0.15, 0.94, 0.86], hi: [0.15, 1.36, 1.24], cell: 0.0098 },
        feet: { top: 0.24, cell: 0.0115 },
      }, coarse, (p) => {
        const plain = 1 - p.tags[3];
        countershade(p, m, l, 0.7 * plain, 0.6, 0.95);
        p.color.lerp(l, 0.55 * plain * spot(p, f.at(0.24, 0.016, 0.06), 0.036, 0.2));
        p.color.lerp(dark, 0.9 * plain * spot(p, f.at(0.215, 0.044, 0.05), 0.014, 0.3));
      });
      return new Parts()
        .eyes(f.at(0.211, 0.036, 0.051), 0.0165, [0.42, 0.02, 0.9], EYE, col(0xc48a2a))
        .ear(f.at(0.055, 0.08, 0.085), [0.142, 1.29, 0.815], 0.034, [0.35, 0, 0.94], { outer: c.clone().multiplyScalar(0.8), inner: c.clone().multiplyScalar(0.45), shape: 0.66, curl: 0.85, round: 0.5 })
        .tube([[0, 0.95, -0.76], [0, 0.86, -0.88], [0, 0.58, -0.96], [0, 0.36, -1.0], [0, 0.32, -1.12]], [0.034, 0.028, 0.022, 0.018, 0.014], { color: c, tail: true })
        .brush([0, 0.34, -1.04], [0, 0.31, -1.3], 0.05, 40, dark, 0.8)
        .rig(body, { neck: [0.88, 0.5], poll: [1.13, 0.8], nod: 0.55, ...rig });
    },
  },
  {
    name: 'bear',
    stride: 0.9,
    print: 'paw',
    length: 1.9,
    neck: [0.8, 0.52],
    pair: [0xffffff, 0xd9c2a4],
    build(coarse = 1) {
      const c = col(0x5d4531);
      const d = col(0x3c2c21);
      const l = col(0xa98a63);
      const s = new Sculpt();
      const fur = curls(0.013, 24);
      const o: VolumeOptions = { color: c, k: 0.1, relief: fur, tags: [0, 0, 0.3, 0] };
      s.loft([0, 0, 0], [0, 0, 1], [
        [-0.76, 0.82, 0.68, 0.05],
        [-0.68, 0.94, 0.56, 0.17],
        [-0.45, 1.01, 0.45, 0.27],
        [-0.15, 1.02, 0.37, 0.305],
        [0.14, 1.05, 0.37, 0.29],
        [0.36, 1.1, 0.43, 0.24],
        [0.52, 1.06, 0.52, 0.2],
        [0.64, 0.95, 0.64, 0.1],
      ], o);
      s.blob([0, 1.05, 0.34], [0.15, 0.1, 0.18], o);
      s.limb([0, 0.86, 0.5], [0, 0.93, 0.82], 0.23, 0.155, { ...o, flat: 0.88 });
      const face: VolumeOptions = { color: c, k: 0.05, relief: curls(0.004, 40), tags: [0, 0, 0.2, 0] };
      const f = frame([0, 0.97, 0.78], [0, 0.83, 1.22]);
      s.loft(f.origin, f.dir, [
        [-0.02, 0.1, -0.12, 0.11],
        [0.08, 0.125, -0.13, 0.135],
        [0.18, 0.108, -0.12, 0.122],
        [0.25, 0.06, -0.1, 0.085],
        [0.33, 0.048, -0.076, 0.058],
        [0.41, 0.044, -0.064, 0.048],
        [0.455, 0.03, -0.05, 0.038],
        [0.475, 0.005, -0.03, 0.018],
      ], face);
      s.blob(f.at(0.12, -0.02, 0.1), [0.05, 0.09, 0.08], { ...face, mirror: true });
      s.blob(f.at(0.462, 0.018, 0), [0.03, 0.024, 0.022], { color: DARK, k: 0.012, tags: [0, 0, 1.6, 0] });
      s.blob(f.at(0.478, 0.012, 0.015), [0.008, 0.008, 0.012], { color: DARK, mirror: true, k: 0.004, carve: true });
      s.blob(f.at(0.225, 0.064, 0.052), [0.026, 0.011, 0.03], { ...face, mirror: true, k: 0.026 });
      s.limb(f.at(0.46, -0.026, 0.0), f.at(0.31, -0.034, 0.062), 0.005, 0.004, { color: DARK, mirror: true, k: 0.01, carve: true });
      const rig = pawedLegs(s, {
        x: 0.185, front: 0.4, back: -0.5, elbow: 0.52, stifle: 0.52, withers: 1.0, croup: 0.98,
        bone: 0.082, muscle: 0.92, paw: [0.095, 0.068, 0.15], flatFooted: 1, color: c, pawColor: d, claw: col(0x8c7a62), relief: fur,
      });
      const body = sculpted(s, {
        hi: [0.42, 1.26, 1.32], loZ: -0.86, cell: 0.026,
        head: { lo: [-0.19, 0.7, 0.86], hi: [0.19, 1.16, 1.32], cell: 0.0115 },
        feet: { top: 0.2, cell: 0.0145 },
      }, coarse, (p) => {
        countershade(p, col(0x7d6146), d, 0.7, 0.45, 0.8);
        p.color.lerp(d, Math.max(p.tags[0], p.tags[1]) * (1 - smoothstep(0.2, 0.6, p.y)) * 0.8);
        p.color.lerp(l, 0.75 * smoothstep(1.05, 1.13, p.z) * (1 - smoothstep(1.195, 1.215, p.z)));
      });
      return new Parts()
        .eyes(f.at(0.262, 0.044, 0.058), 0.0135, [0.62, 0.1, 0.78], EYE, col(0x3a2010))
        .ear(f.at(0.05, 0.1, 0.098), [0.15, 1.13, 0.805], 0.05, [0.4, 0, 0.92], { outer: c, inner: d, shape: 0.66, curl: 0.75, round: 0.5 })
        .brush([0, 0.88, -0.74], [0, 0.78, -0.82], 0.03, 18, c, 0.2)
        .rig(body, { neck: [0.8, 0.52], poll: [0.95, 0.84], nod: 0.6, ...rig });
    },
  },
  {
    name: 'elephant',
    stride: 2.1,
    print: 'pad',
    length: 3.6,
    neck: [1.95, 0.85],
    pair: [0xffffff, 0xe9dfd4],
    build(coarse = 1) {
      const c = col(0x6f6962);
      const d = col(0x4f4a45);
      const pink = col(0x9a8175);
      const ivory = col(0xe2d8bf);
      const s = new Sculpt();
      const hide: V4 = [0, 0, COAT.hide, 0];
      const o: VolumeOptions = { color: c, k: 0.2, tags: hide };
      s.loft([0, 0, 0], [0, 0, 1], [
        [-1.36, 2.05, 1.8, 0.08],
        [-1.26, 2.24, 1.5, 0.28],
        [-1.0, 2.48, 1.24, 0.5],
        [-0.6, 2.66, 1.08, 0.64],
        [-0.15, 2.7, 1.0, 0.7],
        [0.3, 2.62, 1.02, 0.66],
        [0.7, 2.5, 1.14, 0.56],
        [1.0, 2.4, 1.36, 0.4],
        [1.16, 2.24, 1.6, 0.2],
      ], o);
      // Head: twin domes, heavy cheeks, temples hollowed behind the eyes.
      s.blob([0, 2.36, 1.38], [0.36, 0.44, 0.36], { ...o, k: 0.16 });
      s.blob([0.13, 2.7, 1.32], [0.17, 0.19, 0.22], { ...o, k: 0.12, mirror: true });
      s.blob([0.2, 2.12, 1.5], [0.16, 0.24, 0.2], { ...o, k: 0.12, mirror: true });
      s.blob([0.4, 2.42, 1.56], [0.07, 0.12, 0.09], { ...o, k: 0.09, mirror: true, carve: true });
      s.blob([0.265, 2.4, 1.62], [0.075, 0.05, 0.075], { ...o, k: 0.04, mirror: true });
      s.limb([0, 2.0, 1.52], [0, 1.72, 1.76], 0.15, 0.06, { ...o, k: 0.1, color: d });
      // Trunk, ringed with folds.
      const rings = (x: number, y: number, z: number): number => 0.0045 * Math.sin((y * 0.98 - z * 0.12) * 88 + Math.sin(x * 9) * 0.6);
      const trunk = (a: V3, b: V3, ra: number, rb: number, k: number, color = c): Sculpt => s.limb(a, b, ra, rb, { color, k, tags: hide, relief: rings });
      trunk([0, 2.42, 1.62], [0, 1.96, 1.9], 0.24, 0.185, 0.14);
      trunk([0, 1.96, 1.9], [0, 1.42, 1.99], 0.185, 0.135, 0.06);
      trunk([0, 1.42, 1.99], [0, 0.88, 1.95], 0.135, 0.1, 0.05);
      trunk([0, 0.88, 1.95], [0, 0.48, 1.93], 0.1, 0.078, 0.04, d);
      trunk([0, 0.48, 1.93], [0, 0.33, 2.06], 0.078, 0.062, 0.04, d);
      trunk([0, 0.33, 2.06], [0, 0.37, 2.17], 0.062, 0.052, 0.03, d);
      for (const [z, side] of [[0.72, 0], [-0.84, 1]] as const) {
        const T = (share: number, k: number): VolumeOptions => ({ color: c, mirror: true, k, tags: side ? [0, share, -1, 0] : [share, 0, -1, 0] });
        const top = side ? 1.72 : 1.66;
        s.limb([0.36, top + 0.28, z + (side ? -0.02 : 0.06)], [0.39, 1.25, z + (side ? 0.1 : 0)], 0.36, 0.25, { ...T(0.45, 0.2), flat: 0.72 });
        s.limb([0.39, 1.28, z + (side ? 0.1 : 0)], [0.37, 0.76, z + (side ? 0.05 : 0.03)], 0.245, 0.182, T(1, 0.12));
        s.limb([0.37, 0.76, z + (side ? 0.05 : 0.03)], [0.36, 0.26, z - (side ? 0.05 : 0)], 0.182, 0.168, T(1, 0.08));
        s.limb([0.36, 0.2, z], [0.36, 0.0, z + 0.03], 0.178, 0.205, { ...T(1, 0.06), color: d });
        for (let i = 0; i < 4; i++) {
          const a = (i - 1.4) * 0.52;
          s.blob([0.36 + Math.sin(a) * 0.185, 0.065, z + 0.03 + Math.cos(a) * 0.185], [0.036, 0.045, 0.026], { color: col(0xa79a86), mirror: true, k: 0.012, tags: side ? [0, 1, 1.6, 0] : [1, 0, 1.6, 0] });
        }
      }
      const body = sculpted(s, {
        hi: [0.86, 2.96, 2.26], loZ: -1.46, cell: 0.058,
        head: { lo: [-0.5, 0.24, 1.44], hi: [0.5, 2.94, 2.27], cell: 0.03 },
        feet: { top: 0.3, cell: 0.03 },
      }, coarse, (p) => {
        countershade(p, d, col(0x857b70), 0.6, 1.0, 1.7);
        // Skin that has lost its grey on the trunk, the brow and the ears.
        const fade = worldNoise.noise(p.x * 9 + 4, p.y * 8 + p.z * 6);
        p.color.lerp(pink, clamp01(fade * 1.5 - 0.25) * smoothstep(1.35, 1.7, p.z) * 0.6);
        p.color.multiplyScalar(0.9 + 0.12 * worldNoise.noise(p.z * 2.3, p.y * 2.1 + p.x));
      });
      const hair = col(0x231d19);
      return new Parts()
        .eyes([0.283, 2.375, 1.655], 0.03, [0.85, 0, 0.5], EYE, col(0x5a3a1c))
        .tube([[0.17, 2.0, 1.74], [0.22, 1.78, 1.9], [0.27, 1.6, 2.12], [0.27, 1.56, 2.36], [0.23, 1.64, 2.56]], [0.06, 0.058, 0.052, 0.04, 0.012], { color: ivory, coat: COAT.horn, both: true, steps: 22 })
        .flap([0.33, 2.32, 1.33], 1.04, 0.64, c, pink)
        .tube([[0, 2.2, -1.3], [0, 1.95, -1.44], [0, 1.45, -1.47], [0, 0.98, -1.44]], [0.06, 0.05, 0.034, 0.024], { color: c, coat: COAT.hide, tail: true })
        .brush([0, 1.06, -1.445], [0, 0.72, -1.44], 0.03, 18, hair, 0.85)
        .rig(body, {
          neck: [1.95, 0.85], poll: [2.35, 1.4], carried: 1.42, nod: 0.3,
          front: { hip: [1.62, 0.74], knee: [0.76, 0.76], ankle: 0.22 },
          // An elephant's hind knees fold forward, as ours do.
          back: { hip: [1.6, -0.78], knee: [0.76, -0.74], ankle: 0.22, fold: 1 },
        });
    },
  },
];

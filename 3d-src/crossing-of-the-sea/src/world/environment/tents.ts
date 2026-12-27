/**
 * Travelling tents: strips of woven goat hair and wool stretched over poles and
 * held by ropes, open toward local +z, with bedding, sacks and jars inside.
 * ARTISTIC; the Quran does not describe the camp. Nothing is dyed.
 */
import { BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute } from 'three';
import { basket, box, jar, paint, pole, sack } from '../../build/kit';
import type { SurfaceKind } from '../../build/surfaces';
import { createRng } from '../../core/noise';
import { worldNoise } from '../../core/simplex';

const hex = (h: number): Color => new Color().setHex(h);
const WOOD = hex(0x6f5439);
const ROPE = hex(0x8d7a5c);
const CLAY = [0xa8764e, 0xb48a63, 0x8f6445].map(hex);
const LINEN = [0xc9bb9e, 0xa38c6c, 0xb7a68a, 0x8d8577].map(hex);
const STRAW = hex(0xb39a63);

/** Goat hair and undyed wool, from nearly black-brown to cream. */
export const TENT_CLOTH: readonly number[] = [0x7a634e, 0x8d745b, 0xa98f70, 0xc2ad90, 0xd6c5a6, 0x97897a, 0x665445];

export interface TentShape {
  /** Length along the ridge, depth, height of the ridge, of the front edge and of the back edge. */
  length: number;
  depth: number;
  ridge: number;
  front: number;
  back: number;
  /** Where the ridge lies (0 = middle, positive toward the front). */
  ridgeAt: number;
  /** Poles along the ridge. */
  poles: number;
  /** Width of the closed parts of the front, from each side (0..0.5). */
  closed: number;
}

export const TENT_SHAPES: readonly TentShape[] = [
  // The long, low tent of a household.
  { length: 6.2, depth: 3.9, ridge: 2.15, front: 1.55, back: 0.7, ridgeAt: 0.35, poles: 3, closed: 0.18 },
  // A small ridge tent.
  { length: 4.0, depth: 3.4, ridge: 2.05, front: 0.55, back: 0.35, ridgeAt: 0, poles: 2, closed: 0.5 },
  // A deep one with its front held up as a porch.
  { length: 4.9, depth: 4.6, ridge: 2.2, front: 1.85, back: 0.85, ridgeAt: -0.2, poles: 2, closed: 0.28 },
];

type Add = (kind: SurfaceKind, g: BufferGeometry) => void;

/** Grid of points turned into cloth, its strips of weave shaded a little apart. */
function sheet(nu: number, nv: number, at: (u: number, v: number) => [number, number, number], shade: (u: number, v: number) => number): BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      pos.push(...at(i / nu, j / nv));
      const k = shade(i / nu, j / nv);
      col.push(k, k, k);
    }
  }
  const m = nu + 1;
  for (let j = 0; j < nv; j++) {
    for (let i = 0; i < nu; i++) {
      const p = j * m + i;
      idx.push(p, p + m, p + 1, p + 1, p + m, p + m + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  paint(g, new Color(1, 1, 1));
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  return g;
}

export function buildTent(shape: TentShape, seed: number, detail: number, add: Add): void {
  const rng = createRng(seed);
  const { length: L, depth: D, ridge, front, back, ridgeAt, poles, closed } = shape;
  const zr = ridgeAt;
  const [zf, zb] = [D / 2, -D / 2];
  const poleX = Array.from({ length: poles }, (_, i) => -L / 2 + 0.55 + (i * (L - 1.1)) / Math.max(1, poles - 1));
  const span = (L - 1.1) / Math.max(1, poles - 1);
  // The cloth hangs between the poles and is drawn down toward both ends.
  const ridgeY = (x: number): number => {
    const t = (x + L / 2 - 0.55) / span;
    const past = Math.max(0, Math.abs(x) - (L / 2 - 0.55)) / 0.55;
    return ridge - 0.2 * Math.sin(Math.PI * Math.min(1, Math.max(0, t - Math.floor(t)))) ** 2 * (t > 0 && t < poles - 1 ? 1 : 0) - past * past * 0.42;
  };
  const edgeY = (x: number, h: number): number => {
    const n = Math.max(2, Math.round(L / 2));
    const t = ((x + L / 2) / L) * n;
    return h - 0.13 * Math.sin(Math.PI * (t - Math.floor(t))) * Math.min(1, h);
  };
  const roof = (x: number, z: number): number => {
    const toFront = z >= zr;
    const t = toFront ? (z - zr) / (zf - zr) : (zr - z) / (zr - zb);
    const a = ridgeY(x);
    const b = edgeY(x, toFront ? front : back);
    // A taut membrane: steep by the ridge, flatter toward the edge.
    const y = a + (b - a) * (1 - (1 - t) ** 1.35);
    return y + (worldNoise.noise(x * 1.1 + seed, z * 1.4) * 0.05 + worldNoise.noise(x * 3.1, z * 2.3 + seed) * 0.018) * Math.min(1, t * 3 + 0.3);
  };
  const strip = (z: number): number => {
    const n = Math.floor((z + 9) / 0.56);
    const f = (z + 9) / 0.56 - n;
    // Seams between the strips are darker.
    return (0.86 + 0.26 * (((n * 0.618 + seed * 0.37) % 1) + 0)) * (f < 0.09 ? 0.72 : 1);
  };
  const nu = Math.round(18 * detail);
  const nv = Math.round(16 * detail);
  add('cloth', sheet(nu, nv, (u, v) => {
    const x = (u - 0.5) * L;
    const z = zb + v * D;
    return [x * (1 - 0.05 * Math.sin(Math.PI * v)), roof(x, z), z * (1 - 0.045 * Math.sin(Math.PI * u))];
  }, (_u, v) => strip(zb + v * D)));

  // Side and back walls hang in folds and trail on the ground.
  const wall = (from: [number, number], to: [number, number], pleats: number, open = 0): void => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const [nx, nz] = [(to[1] - from[1]) / len, -(to[0] - from[0]) / len];
    add('cloth', sheet(Math.max(4, Math.round(len * 6 * detail)), Math.max(3, Math.round(6 * detail)), (u, v) => {
      const x = from[0] + (to[0] - from[0]) * u;
      const z = from[1] + (to[1] - from[1]) * u;
      const top = roof(x, z) - 0.02;
      const fold = (Math.sin(u * len * pleats + seed) * 0.055 + worldNoise.noise(u * len * 1.7 + seed, v * 1.2) * 0.07) * v + open * v * v;
      return [x + nx * (fold + 0.1 * v), top * (1 - v) - 0.04 * v, z + nz * (fold + 0.1 * v)];
    }, (u, v) => 0.94 + 0.12 * Math.sin(u * len * pleats + seed) * v - 0.1 * v));
  };
  const hx = L / 2 - 0.04;
  wall([hx, zf - 0.05], [hx, zb + 0.05], 5.5);
  wall([-hx, zb + 0.05], [-hx, zf - 0.05], 5.0);
  wall([hx, zb + 0.04], [-hx, zb + 0.04], 5.2);
  const half = L * closed;
  if (closed >= 0.5) {
    // Both flaps meet; one is thrown back.
    wall([-hx, zf - 0.04], [-0.45, zf - 0.04], 5.4);
    wall([0.62, zf - 0.04], [hx, zf - 0.04], 6.2, 0.35);
  } else if (half > 0.3) {
    wall([-hx, zf - 0.04], [-hx + half, zf - 0.04], 6.0);
    wall([hx - half * 0.7, zf - 0.04], [hx, zf - 0.04], 5.6, 0.2);
  }

  for (const x of poleX) add('wood', pole([x + 0.03, -0.1, zr], [x, ridgeY(x) + 0.1, zr], 0.05, 0.038, WOOD, 7));
  const stays = Math.max(2, Math.round(L / 2));
  for (let i = 0; i <= stays; i++) {
    const x = -L / 2 + (i / stays) * L;
    for (const [z, h, out] of [[zf, front, 1], [zb, back, -1]] as const) {
      const y = roof(x, z);
      if (h > 0.9) add('wood', pole([x, -0.1, z], [x, y + 0.03, z], 0.036, 0.03, WOOD, 6));
      const reach = 0.8 + h * 0.75;
      const px = x * (1 + 0.08 * Math.sign(x));
      add('wood', pole([x, y, z], [px, 0.05, z + out * reach], 0.011, 0.011, ROPE, 4));
      add('wood', pole([px, -0.1, z + out * reach], [px, 0.17, z + out * (reach + 0.07)], 0.024, 0.02, WOOD, 5));
    }
  }
  for (const s of [-1, 1]) {
    add('wood', pole([(s * L) / 2, roof((s * L) / 2, zr), zr], [s * (L / 2 + 1.5), 0.05, zr], 0.011, 0.011, ROPE, 4));
    add('wood', pole([s * (L / 2 + 1.5), -0.1, zr], [s * (L / 2 + 1.57), 0.17, zr], 0.024, 0.02, WOOD, 5));
  }

  // Inside: a woven mat, rolled bedding, sacks and jars.
  add('wood', box(L * 0.72, 0.03, D * 0.6, 0, 0.0, -0.15, 0, STRAW.clone().multiplyScalar(0.82)));
  for (let i = 0; i < 3; i++) {
    const g = new CylinderGeometry(0.17, 0.17, 0.95, 10).rotateZ(Math.PI / 2).translate(-L / 2 + 0.95 + (i % 2) * 0.1, 0.18 + (i === 2 ? 0.28 : 0), zb + 0.62 + (i === 1 ? 0.36 : i === 2 ? 0.18 : 0));
    add('wood', paint(g, LINEN[i % LINEN.length]));
  }
  for (let i = 0; i < 3; i++) add('wood', sack(L / 2 - 0.65 - i * 0.5, 0, zb + 0.6 + rng() * 0.25, 0.8 + rng() * 0.35, LINEN[Math.floor(rng() * LINEN.length)]));
  const door = zf + 0.35;
  for (let i = 0; i < 3; i++) add('clay', jar(Math.floor(rng() * 3), L / 2 - 0.5 - i * 0.52, -0.02, door + rng() * 0.3, 0.5 + rng() * 0.32, rng() * 6, CLAY[Math.floor(rng() * CLAY.length)], 12));
  add('clay', basket(-L / 2 + 0.6, -0.01, door + 0.2, 0.28, 0.3, STRAW));
}

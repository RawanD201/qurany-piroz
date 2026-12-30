/**
 * Placement of the fragments left after the overturning (pure data, used by
 * the ruins renderer and by collision). Artistic reconstruction: the Quran
 * describes the township being overturned (11:82, 15:74) and calls what
 * remains a sign (29:35, 51:37); it does not describe the ruins.
 */
import { createRng, fbm2 } from '../core/noise';
import { ruinHeight } from './destruction';
import { WALL_THICKNESS, buildings, enclosure, terrainHeight, toWorld, townDistance } from './layout';

export interface RuinSlab {
  kind: 'slab';
  x: number;
  y: number;
  z: number;
  /** Size of the fragment (length, height, thickness). */
  w: number;
  h: number;
  t: number;
  /** Yaw, then tilt about the local x axis, then roll (radians). */
  yaw: number;
  tilt: number;
  roll: number;
  /** 0 plaster wall, 1 bare brick, 2 roof slab (dark). */
  tone: 0 | 1 | 2;
}

export interface RuinMound {
  kind: 'mound';
  x: number;
  y: number;
  z: number;
  r: number;
  h: number;
}

export type RuinFragment = RuinSlab | RuinMound;

/** Ground height after the overturning (analytic). */
export function aftermathGround(x: number, z: number): number {
  return terrainHeight(x, z) + ruinHeight(x, z, 1);
}

let cache: RuinFragment[] | null = null;

export function ruinFragments(): readonly RuinFragment[] {
  if (cache) return cache;
  const rng = createRng(8086);
  const out: RuinFragment[] = [];
  for (const b of buildings()) {
    if (rng() > 0.62) continue;
    const n = 1 + Math.floor(rng() * (b.kind === 'house' ? 2 : 3));
    for (let i = 0; i < n; i++) {
      const [x, z] = toWorld(b, (rng() - 0.5) * b.w * 0.9, (rng() - 0.5) * b.d * 0.9);
      if (rng() < 0.35) {
        const r = 1.4 + rng() * 2.4;
        out.push({ kind: 'mound', x, z, y: aftermathGround(x, z) - r * 0.35, r, h: 0.5 + rng() * 0.6 });
        continue;
      }
      const roof = rng() < 0.2;
      const w = roof ? 3 + rng() * 3 : 1.4 + rng() * 3.2;
      const h = roof ? 0.35 : 0.8 + rng() * 1.8;
      const t = roof ? 2 + rng() * 2 : 0.45 + rng() * 0.2;
      out.push({
        kind: 'slab',
        x,
        z,
        y: aftermathGround(x, z) - (roof ? 0.1 : h * 0.25),
        w,
        h,
        t,
        yaw: rng() * Math.PI * 2,
        tilt: roof ? (rng() - 0.5) * 0.7 : (rng() - 0.5) * 1.6,
        roll: (rng() - 0.5) * (roof ? 0.6 : 1.1),
        tone: roof ? 2 : rng() < 0.5 ? 0 : 1,
      });
    }
  }
  // Broken stretches of the enclosure wall.
  const wall = enclosure().segments;
  for (let i = 0; i < wall.length; i++) {
    if (rng() > 0.4) continue;
    const s = wall[i];
    const x = s.x + (rng() - 0.5) * 3;
    const z = s.z + (rng() - 0.5) * 3;
    out.push({
      kind: 'slab',
      x,
      z,
      y: aftermathGround(x, z) - 0.5,
      w: s.length * (0.4 + rng() * 0.5),
      h: 1 + rng() * 1.6,
      t: WALL_THICKNESS * 0.75,
      yaw: s.rot + (rng() - 0.5) * 0.6,
      tilt: (rng() - 0.5) * 1.4,
      roll: (rng() - 0.5) * 0.4,
      tone: 1,
    });
  }
  // Keep only fragments inside the destroyed area.
  cache = out.filter((f) => townDistance(f.x, f.z) < 55);
  return cache;
}

/** A great block of the land the township stood on, lying as it came down: its underside up. */
export interface RuinBlock {
  x: number;
  y: number;
  z: number;
  /** Half its width, and its thickness (metres). */
  r: number;
  thick: number;
  yaw: number;
  tilt: number;
  roll: number;
}

/** Where the camera passes and people may look around: no block stands there. */
const CLEAR: ReadonlyArray<readonly [number, number]> = [[-150, 72], [-120, 58], [-92, 46], [-58, 32], [-24, 18], [10, 4], [44, -10], [80, -26], [116, -42], [156, -56]];

let blockCache: RuinBlock[] | null = null;
export function ruinBlocks(): readonly RuinBlock[] {
  if (blockCache) return blockCache;
  const rng = createRng(1182);
  const out: RuinBlock[] = [];
  for (let tries = 0; tries < 900 && out.length < 44; tries++) {
    const x = (rng() * 2 - 1) * 190;
    const z = -130 + rng() * 275;
    const off = townDistance(x, z);
    const r = 5 + rng() * rng() * 13;
    if (off > 6 - r * 0.5) continue;
    if (CLEAR.some(([cx, cz]) => Math.hypot(cx - x, cz - z) < r + 15)) continue;
    if (out.some((b) => Math.hypot(b.x - x, b.z - z) < (b.r + r) * 0.95)) continue;
    const thick = 3.2 + r * 0.3 + rng() * 2.4;
    // Edge up or nearly flat; always sunk well into the broken ground.
    out.push({ x, z, r, thick, y: aftermathGround(x, z) - thick * (0.32 + rng() * 0.2), yaw: rng() * Math.PI * 2, tilt: (rng() - 0.5) * 0.95, roll: (rng() - 0.5) * 0.7 });
  }
  blockCache = out;
  return out;
}

/** The shape of a block before it is turned: rings of `around` points each, uneven sides and a rough top that was its underside. */
export function turnedBlock(b: RuinBlock, around: number): { pos: number[]; deep: number[]; rings: number } {
  const pos: number[] = [];
  const deep: number[] = [];
  const seed = b.x * 0.37 + b.z * 0.61;
  const outline = Array.from({ length: around }, (_, i) => {
    const a = (i / around) * Math.PI * 2;
    // Broken along a few straight joints rather than round.
    let r = 1.25;
    for (let k = 0; k < 6; k++) {
      const dir = seed + k * 1.05 + Math.sin(seed * 3 + k * 2.3) * 0.35;
      const c = Math.cos(a - dir);
      if (c > 0.05) r = Math.min(r, (0.72 + 0.26 * Math.sin(seed * 5 + k * 1.7)) / c);
    }
    return r * b.r;
  });
  const rows: Array<[grow: number, y: number]> = [[0.9, -0.5], [1, -0.3], [1.03, 0], [1, 0.3], [0.94, 0.47], [0.72, 0.52], [0.42, 0.5], [0.12, 0.54]];
  for (const [grow, y] of rows) {
    outline.forEach((r, i) => {
      const a = (i / around) * Math.PI * 2;
      const n = fbm2(Math.cos(a) * r * 0.32 + seed, Math.sin(a) * r * 0.32 + y * 5, 3, 1190) - 0.5;
      const k = r * grow + n * (grow > 0.9 ? 3.2 : 0.6);
      pos.push(Math.cos(a) * k, (y + (grow < 0.98 && y > 0 ? n * 0.55 : n * 0.12)) * b.thick, Math.sin(a) * k);
      deep.push((y + 0.5) * b.thick * 1.6 + 0.6);
    });
  }
  return { pos, deep, rings: rows.length };
}

/** How far a block reaches to each side, and its lowest and highest point, before it is turned. */
export function blockOutline(b: RuinBlock): { rim: number[]; low: number; high: number } {
  const n = 52;
  const { pos } = turnedBlock(b, n);
  const rim = new Array<number>(n).fill(0);
  let [low, high] = [Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3) {
    const k = (i / 3) % n;
    rim[k] = Math.max(rim[k], Math.hypot(pos[i], pos[i + 2]));
    low = Math.min(low, pos[i + 1]);
    high = Math.max(high, pos[i + 1]);
  }
  // Drawn with fewer points, a hollow in its side is bridged by a straight edge.
  const wide = rim.map((_, k) => Math.max(...[-2, -1, 0, 1, 2].map((d) => rim[(k + d + n) % n])));
  return { rim: wide, low, high };
}

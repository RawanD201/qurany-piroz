/**
 * Jacob's encampment (reconstruction). The Quran says Joseph later brought his
 * family "from the desert" (12:100, al-badw), so the family is shown living in
 * goat-hair tents with flocks at the edge of hill country. The place is not
 * named in the Quran and none is claimed here.
 *
 * Origin = the door of Jacob's tent. The tent opens to the south (+Z).
 */
import type { Mark, Obstacle } from '../../../core/types';
import type { StageLayout } from '../../../narrative/blocking';
import { worldNoise } from '../../../core/noise';
import { smoothstep } from '../../../core/math';
import { bump, distToPolyline } from '../../kit/ground';

export interface TentDef {
  x: number;
  z: number;
  /** Width (along local x) and depth (local z). */
  w: number;
  d: number;
  h: number;
  yaw: number;
  main?: boolean;
}

export const TENTS: readonly TentDef[] = [
  { x: 0, z: -0.6, w: 10, d: 6.6, h: 2.7, yaw: 0, main: true },
  { x: -15, z: -8, w: 7, d: 5, h: 2.2, yaw: 0.25 },
  { x: 15, z: -10, w: 7.5, d: 5, h: 2.3, yaw: -0.2 },
  { x: -7, z: -21, w: 6.5, d: 4.5, h: 2.1, yaw: 0.1 },
  { x: 24, z: -26, w: 6, d: 4.4, h: 2.1, yaw: -0.4 },
];

/** The roof of a tent: its poles along the ridge, its height at (u across, v from -1 at the back to 1 in front), and at the front edge. */
export function tentRoof(t: TentDef): { front: number; poles: readonly number[]; height(u: number, v: number): number } {
  const front = t.main ? t.h * 0.78 : t.h * 0.5;
  const back = t.h * 0.45;
  const poles = [-t.w / 3, 0, t.w / 3];
  return {
    front,
    poles,
    height: (u, v) => {
      // The ridge at v = 0 is raised on the poles, and sags between them.
      const k = Math.abs(v);
      const h = t.h + ((v > 0 ? front : back) - t.h) * Math.pow(k, 0.85);
      let sag = 1e9;
      for (const p of poles) sag = Math.min(sag, Math.abs(u - p));
      return h - Math.min(0.32, sag * sag * 0.06) * (1 - k * 0.5);
    },
  };
}

/** What a tent's cloth takes up: a small one all of its inside, Jacob's its roof and its three closed sides. */
export function tentSolids(t: TentDef, base: number): Obstacle[] {
  const at = (lx: number, lz: number, halfX: number, halfZ: number, from: number, top: number): Obstacle => {
    const [c, s] = [Math.cos(t.yaw), Math.sin(t.yaw)];
    return { kind: 'box', x: t.x + lx * c + lz * s, z: t.z - lx * s + lz * c, halfX, halfZ, yaw: t.yaw, from: base + from, top: base + top };
  };
  const { height } = tentRoof(t);
  const strips = 24;
  const out: Obstacle[] = [];
  for (let i = 0; i < strips; i++) {
    const [v0, v1] = [(i / strips) * 2 - 1, ((i + 1) / strips) * 2 - 1];
    const hs = [v0, v1].flatMap((v) => [0, 1, 2, 3, 4].map((k) => height((k / 8) * t.w, v)));
    out.push(at(0, ((v0 + v1) / 2) * (t.d / 2), t.w / 2, t.d / 2 / strips, t.main ? Math.min(...hs) - 0.04 : 0, Math.max(...hs) + 0.04));
  }
  if (t.main) {
    out.push(at(0, -t.d / 2, t.w / 2, 0.04, 0, t.h * 0.5));
    for (const side of [-1, 1]) out.push(at((side * t.w) / 2, -0.325 * (t.d / 2), 0.04, 0.675 * (t.d / 2), 0, t.h));
  }
  return out;
}

export const FOLD = { x: 21, z: 13, r: 6.5, gapAngle: Math.PI } as const;
/** Where the sheep graze by day: east of the way to the fold's opening. */
export const PASTURE = { x: 26.5, z: 29.5, rx: 8, rz: 6 } as const;
export const HEARTH = { x: 4, z: 9 } as const;
export const RISE = { x: -27, z: 9, r: 11, h: 2.4 } as const;

/** Where the brothers lead Joseph away (to the south-west, over the rise) and later return. */
export const PATH_OUT: ReadonlyArray<readonly [number, number]> = [
  [1, 12],
  [-8, 24],
  [-22, 40],
  [-40, 58],
  [-62, 78],
  [-88, 98],
];

/** Fixed trees (olive and terebinth) and boulders around the camp. */
export const TREES: ReadonlyArray<readonly [number, number, number]> = [
  [-34, -16, 1.1], [-44, 8, 1.3], [32, 4, 1.0], [38, -12, 1.2], [-20, 30, 0.9], [12, 34, 1.1],
  [46, 24, 1.3], [-56, -10, 1.2], [6, -38, 1.0], [-28, -34, 1.1], [58, -6, 1.0], [26, 44, 1.2],
];

export function homelandGround(x: number, z: number): number {
  const r = Math.hypot(x, z * 1.1);
  const open = smoothstep(26, 80, r);
  let h = worldNoise.fbm(x * 0.007 + 3.1, z * 0.007 - 1.7, 4) * 10 * open;
  h += worldNoise.fbm(x * 0.05, z * 0.05, 2) * 0.25;
  // Hill country to the north and east.
  h += smoothstep(30, 190, -z) * 26 * (0.65 + 0.35 * worldNoise.fbm(x * 0.012, 4.2, 2));
  h += smoothstep(60, 220, x) * 14;
  // The rise west of the camp where Joseph sits at night.
  h += bump(x, z, RISE.x, RISE.z, RISE.r, RISE.h);
  // A low ridge across the south-west hides the path's far end.
  h += bump(x, z, -66, 70, 40, 7);
  // The worn path stays smooth.
  const dp = distToPolyline(x, z, PATH_OUT);
  h -= (1 - smoothstep(0, 4, dp)) * 0.25;
  return h;
}

const marks: Record<string, Mark> = {
  rise: { x: RISE.x + 1.5, z: RISE.z, y: 0, yaw: -Math.PI / 2 },
  tentDoor: { x: 0, z: 4.6, yaw: Math.PI },
  tentStep: { x: 0.9, z: 7.4, yaw: Math.PI },
  jacobIn: { x: 0, z: 0.6, yaw: 0 },
  jacobDoor: { x: 0, z: 3.8, yaw: 0 },
  besideJacob: { x: 1.05, z: 4.15, yaw: 0.2 },
  josephPlay: { x: 6.5, z: 8.6, yaw: -2.6 },
  before: { x: 0, z: 11.5, yaw: Math.PI },
  beforeNear: { x: 0, z: 8.4, yaw: Math.PI },
  josephAmong: { x: 2.4, z: 10.4, yaw: Math.PI },
  foldGather: { x: 12, z: 21, yaw: 0 },
  foldCenter: { x: 12, z: 23, yaw: 0 },
  youngestHome: { x: 4.6, z: 5.8, yaw: Math.PI * 0.95 },
  hearth: { x: HEARTH.x + 1.6, z: HEARTH.z + 1.2, yaw: -2.2 },
  campfolk: { x: 7.5, z: 12.5, yaw: -2.4 },
  camels: { x: -12, z: 17, yaw: 0.7 },
  bearerEnd: { x: 0.4, z: 6.4, yaw: Math.PI },
  jacob: { x: 0, z: 3.8, yaw: 0 },
};

const obstacles: Obstacle[] = [
  // Tents (as boxes; the main tent's front is open so one can step under the awning).
  ...TENTS.map((t): Obstacle => (t.main
    ? { kind: 'box', x: t.x, z: t.z - 1.2, halfX: t.w / 2, halfZ: t.d / 2 - 1.2, yaw: t.yaw }
    : { kind: 'box', x: t.x, z: t.z, halfX: t.w / 2, halfZ: t.d / 2, yaw: t.yaw })),
  { kind: 'circle', x: HEARTH.x, z: HEARTH.z, r: 0.8 },
  ...TREES.map(([x, z, s]): Obstacle => ({ kind: 'circle', x, z, r: 0.5 * s })),
];
// The fold's dry-stone wall (with its opening to the west).
for (let i = 0; i < 28; i++) {
  const a = (i / 28) * Math.PI * 2;
  if (Math.abs(Math.atan2(Math.sin(a - FOLD.gapAngle), Math.cos(a - FOLD.gapAngle))) < 0.3) continue;
  obstacles.push({ kind: 'circle', x: FOLD.x + Math.cos(a) * FOLD.r, z: FOLD.z + Math.sin(a) * FOLD.r, r: 0.75 });
}

export const HOMELAND_LAYOUT: StageLayout = {
  id: 'homeland',
  marks,
  paths: { out: PATH_OUT },
  cast: {
    joseph: { kind: 'joseph', scale: 0.8 },
    jacob: { kind: 'jacob' },
    brothers: { kind: 'brother', count: 10, spread: 1.45 },
    nine: { kind: 'brother', count: 9, spread: 1.45 },
    youngest: { kind: 'youngest', scale: 0.74 },
    youngestGrown: { kind: 'youngest', scale: 0.96 },
    bearer: { kind: 'brother' },
    campfolk: { kind: 'traveller', count: 4, spread: 1.6 },
  },
  ground: homelandGround,
  obstacles,
  bounds: { center: [0, 6], radius: 70 },
  // The main tent's front half (under the awning) is open to the camera.
  solids: TENTS.map((t): Obstacle => ({ kind: 'box', x: t.x, z: t.z - (t.main ? 2.6 : 0), halfX: t.w / 2 - 0.3, halfZ: t.d / 2 - (t.main ? 2.4 : 0.3), yaw: t.yaw })),
};

/**
 * Where the idols of Quraysh stood before the Prophet's mission, after the early
 * histories: Hubal in the Kaaba over the pit of the gifts (al-Azraqi, Ibn al-Kalbi), 360
 * around the Kaaba (Sahih al-Bukhari 2478, 4287), fastened to the ground with lead
 * (al-Azraqi), Isaf and Na'ila beside Zamzam, one each on al-Safa and al-Marwa, and
 * al-Khalasa in the lower town. The places and forms of all but these few are not known:
 * uncarved standing stones, slabs with eyes and a nose as in the north of Arabia, posts
 * with a head, and plain figures stand for them. ARTISTIC RECONSTRUCTION.
 *
 * All of it is solid only while the idols stand (core/era.ts).
 */
import { TAU, mulberry32 } from '../core/math';
import { idolsStand } from '../core/era';
import type { Obstacle } from '../core/types';
import { PIT } from './KaabaRoom';
import { KAABA, KAABA_DOOR, KAABA_ROOM, KAABA_STEPS, ZAMZAM, kaabaToWorld, worldToKaaba } from './layout';
import { terrainHeight } from './terrainHeight';

export type IdolForm = 'stone' | 'stele' | 'pillar' | 'herm' | 'figure' | 'seated';
export type IdolId = 'k-hubal' | 'k-gods' | 'idols' | 'isaf' | 'nahik' | 'mutim' | 'khalasa';
export type Gift = 'milk' | 'grain' | 'dates' | 'eggs';

export interface IdolSpot {
  form: IdolForm;
  x: number;
  z: number;
  /** 0 looks along +z. */
  yaw: number;
  /** Height (m), and how broad it is beside others of its form. */
  h: number;
  wide: number;
  seed: number;
  wood?: boolean;
  /** Dressed in undyed cloth. */
  dressed?: boolean;
  /** Strings of beads and shells hung on it. */
  beads?: number;
  gift?: Gift;
  /** It stands on a bed of stones of this breadth, laid level on the slope. */
  bed?: number;
}

/** Half the breadth of each form for a height of 1. */
export const BREADTH: Record<IdolForm, number> = { stone: 0.285, stele: 0.19, pillar: 0.17, herm: 0.16, figure: 0.17, seated: 0.25 };
/** Room taken up by an idol and the lead at its foot. */
export const reachOf = (s: IdolSpot): number => BREADTH[s.form] * s.h * s.wide * (s.dressed ? 1.16 : 1.06) + 0.07;
/** Height of the ground, or of the bed of stones, on which it stands. */
export function footOf(s: IdolSpot): number {
  let top = terrainHeight(s.x, s.z);
  if (s.bed) for (let i = 0; i < 8; i++) top = Math.max(top, terrainHeight(s.x + Math.cos((i * TAU) / 8) * s.bed * 0.45, s.z + Math.sin((i * TAU) / 8) * s.bed * 0.45));
  return s.bed ? top + 0.05 : top;
}
/** Where the bowl or the heap before it lies. */
export function giftAt(s: IdolSpot): [number, number] {
  const d = reachOf(s) + 0.24;
  return [s.x + Math.sin(s.yaw) * d, s.z + Math.cos(s.yaw) * d];
}

/** How many stood around the Kaaba (Sahih al-Bukhari 2478). */
export const NUMBER = 360;

const { x: zx, z: zz } = ZAMZAM;
const toKaaba = (x: number, z: number): number => Math.atan2(-x, -z);

/** The man and the woman beside Zamzam, dressed as the histories relate. */
export const ISAF: IdolSpot = { form: 'figure', x: zx - 3.7, z: zz - 1.5, yaw: toKaaba(zx - 3.7, zz - 1.5), h: 1.62, wide: 1.04, seed: 11, dressed: true, beads: 1 };
export const NAILA: IdolSpot = { form: 'figure', x: zx - 3.7, z: zz + 1.6, yaw: toKaaba(zx - 3.7, zz + 1.6), h: 1.5, wide: 0.96, seed: 23, dressed: true, beads: 2 };

/** Stones on which people sit (Sanctuary.ts). */
const KEEP_OFF: ReadonlyArray<readonly [number, number, number]> = [[-14, 22, 1.7], [-15.3, 21.1, 1.6], [23, -12, 1.7]];
/** Ways that are left open toward the Kaaba, as angles; the widest leads to its door. */
const AISLES = [0.22, 0.91, 1.62, 2.4, 3.2, 4.0, 4.7] as const;

/** Whether an idol may stand there: off the round about the Kaaba, the ways to it, and the well. */
function free(x: number, z: number): boolean {
  const [lx, lz] = worldToKaaba(x, z);
  if (lx > KAABA_STEPS.to - 1 && Math.abs(lz - KAABA_DOOR.z) < 3.4) return false;
  if (Math.hypot(x - zx, z - zz) < 5.4) return false;
  if (KEEP_OFF.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) return false;
  const [a, r] = [Math.atan2(z, x), Math.hypot(x, z)];
  return !AISLES.some((w) => {
    const off = Math.atan2(Math.sin(a - w), Math.cos(a - w));
    return Math.abs(off) < 1 && Math.abs(Math.sin(off)) * r < 1.5;
  });
}

function around(): IdolSpot[] {
  const rng = mulberry32(NUMBER);
  const spots: Array<{ x: number; z: number; ring: number; keep: number }> = [];
  for (let ring = 0; ring < 7; ring++) {
    const r = 17.6 + ring * 2.15;
    const n = Math.floor((TAU * r) / 1.95);
    const turn = rng() * TAU;
    for (let i = 0; i < n; i++) {
      const a = turn + ((i + (rng() - 0.5) * 0.24) / n) * TAU;
      const d = r + (rng() - 0.5) * 0.5;
      const [x, z] = [Math.cos(a) * d, Math.sin(a) * d];
      if (free(x, z)) spots.push({ x, z, ring, keep: rng() + ring * 0.05 });
    }
  }
  // Isaf and Na'ila are two of them.
  const all = [...spots].sort((a, b) => a.keep - b.keep).slice(0, NUMBER - 2);
  return [ISAF, NAILA, ...all.map(({ x, z, ring }): IdolSpot => {
    const what = rng();
    const form: IdolForm = what < 0.36 ? 'stone' : what < 0.52 ? 'stele' : what < 0.61 ? 'pillar' : what < 0.75 ? 'herm' : what < 0.94 ? 'figure' : 'seated';
    const tall = rng();
    const h = (form === 'seated' ? 0.75 : 0.62) + tall * tall * (form === 'stone' ? 1.05 : 0.95);
    // Those within look toward the people who walk round the Kaaba, the others toward those who arrive.
    const yaw = toKaaba(x, z) + (ring < 2 ? 0 : Math.PI) + (rng() - 0.5) * 0.7;
    const s: IdolSpot = { form, x, z, yaw, h, wide: (h < 1.25 ? 0.9 : 0.76) + rng() * 0.22, seed: Math.floor(rng() * 1e6) };
    if (form === 'figure' && rng() < 0.3) s.wood = true;
    if (form === 'figure' && !s.wood && rng() < 0.3) s.dressed = true;
    if (form !== 'stele' && form !== 'pillar' && rng() < 0.3) s.beads = 1 + Math.floor(rng() * 2);
    if (rng() < 0.27) s.gift = (['milk', 'grain', 'dates', 'eggs'] as const)[Math.floor(rng() * rng() * 4)];
    return s;
  })];
}

export const AROUND: readonly IdolSpot[] = around();

/** Those outside the sanctuary: on the rocks of al-Safa and al-Marwa, and in the lower town. */
export const FAR: Readonly<Record<'nahik' | 'mutim' | 'khalasa', IdolSpot>> = {
  nahik: { form: 'figure', x: 89.2, z: 96.2, yaw: toKaaba(89.2, 96.2), h: 1.75, wide: 1, seed: 71, beads: 1, gift: 'milk', bed: 1.9 },
  mutim: { form: 'herm', x: 18.2, z: -258.2, yaw: toKaaba(18.2, -258.2), h: 1.7, wide: 1.05, seed: 83, beads: 1, gift: 'grain', bed: 1.8 },
  khalasa: { form: 'stone', x: 36, z: 690, yaw: Math.PI, h: 1.9, wide: 0.9, seed: 97, beads: 4, gift: 'eggs', bed: 1.9 },
};

const { halfZ: Z, floor: FLOOR } = KAABA_ROOM;
/** The stone on which Hubal stands, behind the pit, in the Kaaba's own axes. */
export const PLINTH = { x: PIT.x, z: PIT.z - PIT.half - 0.62, w: 0.92, d: 0.72, h: 0.42 } as const;
export const HUBAL: IdolSpot = { form: 'figure', x: PLINTH.x, z: PLINTH.z, yaw: 0, h: 1.78, wide: 1, seed: 5 };
/** The low benches along the walls, and those on them (the Kaaba's own axes). */
export const BENCHES: ReadonlyArray<{ x0: number; x1: number; z0: number; z1: number }> = [
  { x0: -2.45, x1: -0.66, z0: Z - 0.6, z1: Z },
  { x0: 0.66, x1: 2.1, z0: Z - 0.6, z1: Z },
  { x0: 0.95, x1: 2.55, z0: -Z, z1: -Z + 0.6 },
];
export const BENCH_UP = 0.3;
export const WITHIN: readonly IdolSpot[] = [
  { form: 'figure', x: -2.08, z: Z - 0.3, yaw: Math.PI, h: 0.98, wide: 1, seed: 301, beads: 1 },
  { form: 'stele', x: -1.52, z: Z - 0.26, yaw: Math.PI, h: 0.8, wide: 1, seed: 302 },
  { form: 'herm', x: -1, z: Z - 0.28, yaw: Math.PI, h: 1.05, wide: 0.95, seed: 303, wood: true },
  { form: 'seated', x: 1.02, z: Z - 0.32, yaw: Math.PI, h: 0.92, wide: 0.9, seed: 304 },
  { form: 'figure', x: 1.72, z: Z - 0.3, yaw: Math.PI, h: 1.12, wide: 0.92, seed: 305, wood: true, beads: 1 },
  { form: 'stone', x: 1.34, z: -Z + 0.3, yaw: 0, h: 0.74, wide: 0.9, seed: 306, beads: 1 },
  { form: 'figure', x: 2.12, z: -Z + 0.3, yaw: 0, h: 1.04, wide: 0.95, seed: 307 },
];
/** The jar with the seven arrows that were drawn before Hubal. */
export const ARROWS = { x: PIT.x + PIT.half + 0.46, z: PLINTH.z + 0.1, r: 0.17, up: FLOOR } as const;

/** Everything of the idols that one runs into. */
export function idolObstacles(): Obstacle[] {
  const out: Obstacle[] = [];
  const when = idolsStand;
  const put = (s: IdolSpot): void => {
    const g = footOf(s);
    out.push({ kind: 'circle', x: s.x, z: s.z, r: reachOf(s), top: g + s.h + 0.05, when });
    if (s.bed) out.push({ kind: 'circle', x: s.x, z: s.z, r: s.bed * 0.56, top: g + 0.3, when });
    if (!s.gift || s.bed) return;
    const [x, z] = giftAt(s);
    out.push({ kind: 'circle', x, z, r: 0.2, top: terrainHeight(x, z) + 0.26, when });
  };
  for (const s of [...AROUND, ...Object.values(FAR)]) put(s);
  const box = (x0: number, x1: number, z0: number, z1: number, top: number): void => {
    const [x, z] = kaabaToWorld((x0 + x1) / 2, (z0 + z1) / 2);
    out.push({ kind: 'box', x, z, halfX: (x1 - x0) / 2, halfZ: (z1 - z0) / 2, yaw: KAABA.yaw, top, when });
  };
  box(PLINTH.x - PLINTH.w / 2, PLINTH.x + PLINTH.w / 2, -Z, PLINTH.z + PLINTH.d / 2, FLOOR + PLINTH.h + HUBAL.h + 0.05);
  for (const b of BENCHES) box(b.x0, b.x1, b.z0, b.z1, FLOOR + BENCH_UP + 1.2);
  const [x, z] = kaabaToWorld(ARROWS.x, ARROWS.z);
  out.push({ kind: 'circle', x, z, r: ARROWS.r + 0.06, top: FLOOR + 1.15, when });
  return out;
}

/**
 * What is left at the edge of the sunken ground (pure data, used by the
 * renderer and by collision). Artistic reconstruction: the Quran says that the
 * earth swallowed Qarun and his dwelling (28:81); it describes no remains.
 * Only a few broken paving slabs and stones are shown, half-buried at the rim,
 * so that the place can still be recognised.
 */
import { createRng } from '../core/noise';
import { ruinHeight } from './destruction';
import { ESTATE, LOCATIONS, terrainHeight } from './layout';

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
  /** 0 paving stone, 1 plastered brick, 2 dark earth clod. */
  tone: 0 | 1 | 2;
}

/** Ground height after the sinking (analytic). */
export function aftermathGround(x: number, z: number): number {
  return terrainHeight(x, z) + ruinHeight(x, z, 1);
}

let cache: RuinSlab[] | null = null;

export function rimFragments(): readonly RuinSlab[] {
  if (cache) return cache;
  const rng = createRng(2881);
  const out: RuinSlab[] = [];
  // The broken end of the ramp that led up to the gateway.
  const g = LOCATIONS.estateGate;
  for (let i = 0; i < 4; i++) {
    const x = g.x - 6.5 - i * 1.8 + rng() * 0.6;
    const z = g.z + (rng() - 0.5) * 6;
    out.push({ kind: 'slab', x, z, y: aftermathGround(x, z) - 0.05, w: 1.6 + rng(), h: 0.22, t: 1.2 + rng() * 0.6, yaw: rng() * 0.6, tilt: (rng() - 0.5) * 0.5, roll: (rng() - 0.5) * 0.4, tone: 0 });
  }
  // Slabs and clods tipped over the lip all round.
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rng() * 0.2;
    const ex = Math.cos(a);
    const ez = Math.sin(a);
    // A point just outside the outer wall line, then pushed onto the lip.
    const s = 1 / Math.max(Math.abs(ex) / (ESTATE.hw + 7.5), Math.abs(ez) / (ESTATE.hd + 7.5));
    const x = ESTATE.x + ex * s + (rng() - 0.5) * 3;
    const z = ESTATE.z + ez * s + (rng() - 0.5) * 3;
    const tone = (rng() < 0.45 ? 0 : rng() < 0.6 ? 2 : 1) as RuinSlab['tone'];
    const w = tone === 2 ? 0.8 + rng() * 1.2 : 1 + rng() * 1.8;
    out.push({
      kind: 'slab',
      x,
      z,
      y: aftermathGround(x, z) - 0.15,
      w,
      h: tone === 0 ? 0.25 : 0.5 + rng() * 0.7,
      t: tone === 0 ? 1 + rng() * 0.8 : 0.6 + rng() * 0.5,
      yaw: rng() * Math.PI * 2,
      tilt: (rng() - 0.5) * 1.1,
      roll: (rng() - 0.5) * 0.8,
      tone,
    });
  }
  cache = out;
  return out;
}

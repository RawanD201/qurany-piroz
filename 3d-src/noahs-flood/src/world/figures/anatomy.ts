/**
 * Building blocks shared by the animals: a local frame for placing things on a
 * head or neck, and the legs of hoofed animals and of cats and bears, with
 * their real joints (elbow, knee, hock, fetlock) and the muscles that show.
 */
import type { Color } from 'three';
import type { Sculpt, V3, VolumeOptions } from '../../gfx/sculpt';
import { COAT, type LegRig } from './parts';

/** Coordinates along a line in the x = 0 plane: t forward, u up from it, x to the side. */
export interface Frame {
  origin: V3;
  dir: V3;
  at(t: number, u?: number, x?: number): V3;
}

export function frame(origin: V3, toward: V3): Frame {
  const dy = toward[1] - origin[1];
  const dz = toward[2] - origin[2];
  const l = Math.hypot(dy, dz);
  const [ay, az] = [dy / l, dz / l];
  return {
    origin,
    dir: [0, ay, az],
    at: (t, u = 0, x = 0) => [x, origin[1] + ay * t + az * u, origin[2] + az * t - ay * u],
  };
}

export interface HoofedLegs {
  /** Half the distance between the left and right feet. */
  x: number;
  /** Where the front and hind feet stand (z). */
  front: number;
  back: number;
  /** Heights of the elbow, of the stifle (the hind knee, at the flank) and of the withers and croup. */
  elbow: number;
  stifle: number;
  withers: number;
  croup: number;
  /** Radius of the cannon bone: everything else is in proportion to it. */
  bone: number;
  /** Bulk of the upper legs (1 = horse). */
  muscle: number;
  hoof: number;
  cloven?: boolean;
  upper: Color;
  lower: Color;
  horn: Color;
  /** Coat of the upper legs. */
  coat?: number;
  relief?: VolumeOptions['relief'];
}

export function hoofedLegs(s: Sculpt, L: HoofedLegs): { front: LegRig; back: LegRig } {
  const { x, front: f, back: b, elbow: E, stifle: S, bone: r } = L;
  const m = r * L.muscle;
  const coat = L.coat ?? 0;
  const up = (share: number, k: number): VolumeOptions => ({ color: L.upper, mirror: true, k, tags: [share, 0, coat, 0], relief: L.relief });
  const hind = (share: number, k: number): VolumeOptions => ({ color: L.upper, mirror: true, k, tags: [0, share, coat, 0], relief: L.relief });
  const low = (side: 0 | 1, k: number, flat = 1): VolumeOptions => ({ color: L.lower, mirror: true, k, flat, tags: side ? [0, 1, 0, 0] : [1, 0, 0, 0] });

  // Shoulder blade, upper arm and forearm.
  const shoulder = L.withers - E;
  s.limb([x * 0.92, E + shoulder * 0.78, f - E * 0.13], [x * 1.14, E + shoulder * 0.28, f + E * 0.14], m * 2.7, m * 3.4, { ...up(0.22, m * 3), flat: 0.55 });
  s.limb([x * 1.16, E + shoulder * 0.3, f + E * 0.13], [x * 1.1, E * 1.0, f - E * 0.09], m * 3.3, m * 2.8, { ...up(0.6, m * 2.6), flat: 0.6 });
  s.limb([x * 1.08, E * 0.99, f - E * 0.05], [x, E * 0.58, f + E * 0.018], m * 2.75, r * 1.45, { ...up(1, m * 1.8), flat: 0.8 });
  s.blob([x * 1.1, E * 0.88, f + E * 0.015], [m * 1.75, E * 0.15, m * 2.3], up(1, m * 1.4));
  // Knee, cannon bone with the tendon behind it, fetlock and pastern.
  s.blob([x, E * 0.548, f + E * 0.024], [r * 1.42, E * 0.056, r * 1.55], low(0, r * 1.2));
  s.limb([x, E * 0.51, f + E * 0.014], [x, E * 0.2, f], r * 1.02, r * 0.94, low(0, r, 0.88));
  s.limb([x, E * 0.5, f - E * 0.02], [x, E * 0.2, f - E * 0.026], r * 0.62, r * 0.62, low(0, r * 0.9));
  foot(s, x, f, E, r, L, low(0, r));

  // Haunch, thigh and gaskin.
  s.blob([x * 0.92, L.croup - S * 0.2, b + S * 0.13], [m * 3.7, S * 0.22, S * 0.25], hind(0.2, m * 3), 0.3);
  s.limb([x * 0.98, L.croup - S * 0.3, b + S * 0.03], [x * 1.12, S * 0.99, b + S * 0.25], m * 5.0, m * 4.1, { ...hind(0.6, m * 3.4), flat: 0.55 });
  s.limb([x * 1.0, S * 1.12, b - S * 0.03], [x * 1.06, S * 0.9, b + S * 0.07], m * 3.7, m * 2.4, { ...hind(0.8, m * 3.6), flat: 0.6 });
  s.limb([x * 1.1, S * 0.97, b + S * 0.25], [x, S * 0.62, b - S * 0.012], m * 3.3, r * 1.46, { ...hind(1, m * 3.6), flat: 0.72 });
  s.blob([x * 1.08, S * 0.84, b + S * 0.13], [m * 1.5, S * 0.15, m * 2.1], hind(1, m * 2), -0.55);
  s.limb([x * 1.02, S * 0.88, b + S * 0.05], [x, S * 0.65, b - S * 0.066], m * 1.9, Math.max(r * 0.74, 0.0125), low(1, r * 1.6));
  // Hock with its point, then the longer hind cannon.
  s.blob([x, S * 0.592, b - S * 0.018], [r * 1.3, S * 0.058, r * 1.75], low(1, r * 1.2));
  s.limb([x, S * 0.65, b - S * 0.07], [x, S * 0.54, b - S * 0.046], r * 0.72, r * 0.86, low(1, r));
  s.limb([x, S * 0.55, b - S * 0.022], [x, S * 0.19, b - S * 0.004], r * 1.12, r * 1.0, low(1, r, 0.88));
  s.limb([x, S * 0.54, b - S * 0.05], [x, S * 0.19, b - S * 0.03], r * 0.66, r * 0.62, low(1, r * 0.9));
  foot(s, x, b, E, r, L, low(1, r));

  return {
    front: { hip: [E * 1.12, f + E * 0.02], knee: [E * 0.548, f + E * 0.024], ankle: E * 0.18 },
    back: { hip: [S * 1.22, b + S * 0.1], knee: [S * 0.595, b - S * 0.03], ankle: E * 0.18 },
  };
}

function foot(s: Sculpt, x: number, z: number, E: number, r: number, L: HoofedLegs, o: VolumeOptions): void {
  s.blob([x, E * 0.18, z - E * 0.004], [r * 1.22, r * 1.4, r * 1.36], o);
  s.limb([x, E * 0.165, z + E * 0.004], [x, E * 0.075, z + E * 0.045], r * 0.98, r * 1.14, o);
  const h = L.hoof;
  const tags = o.tags ?? [0, 0, 0, 0];
  const hoof: VolumeOptions = { color: L.horn, mirror: true, k: r * 0.35, tags: [tags[0], tags[1], COAT.horn, 0] };
  const top = Math.min(E * 0.075, h * 1.25);
  if (L.cloven) {
    for (const d of [-1, 1]) {
      s.limb([x + d * h * 0.4, top, z + E * 0.045], [x + d * h * 0.46, 0, z + E * 0.05 + h * 0.35], h * 0.52, h * 0.62, hoof);
      s.blob([x + d * r * 0.7, E * 0.13, z - E * 0.035], [r * 0.45, r * 0.6, r * 0.45], hoof);
    }
  } else s.limb([x, top, z + E * 0.045], [x, 0, z + E * 0.045 + h * 0.3], h * 0.82, h * 1.05, hoof);
}

export interface PawedLegs {
  x: number;
  front: number;
  back: number;
  /** Heights of the elbow, stifle, shoulder and rump. */
  elbow: number;
  stifle: number;
  withers: number;
  croup: number;
  /** Radius of the wrist. */
  bone: number;
  muscle: number;
  /** Paw: half width, height, half length. */
  paw: V3;
  /** 1: the whole sole of the hind foot on the ground (bears). */
  flatFooted: number;
  color: Color;
  pawColor: Color;
  claw: Color;
  relief?: VolumeOptions['relief'];
}

export function pawedLegs(s: Sculpt, L: PawedLegs): { front: LegRig; back: LegRig } {
  const { x, front: f, back: b, elbow: E, stifle: S, bone: r } = L;
  const m = r * L.muscle;
  const F = (share: number, k: number): VolumeOptions => ({ color: L.color, mirror: true, k, tags: [share, 0, 0, 0], relief: L.relief });
  const H = (share: number, k: number): VolumeOptions => ({ color: L.color, mirror: true, k, tags: [0, share, 0, 0], relief: L.relief });
  const lift = L.withers - E;

  s.limb([x * 0.82, E + lift * 0.86, f - E * 0.16], [x * 1.05, E + lift * 0.36, f + E * 0.16], m * 1.9, m * 2.3, { ...F(0.25, m * 2), flat: 0.6 });
  s.limb([x * 1.06, E + lift * 0.36, f + E * 0.14], [x * 1.06, E * 0.98, f - E * 0.14], m * 2.2, m * 1.95, { ...F(0.65, m * 1.6), flat: 0.7 });
  s.limb([x * 1.05, E * 0.96, f - E * 0.12], [x, E * 0.3, f - E * 0.02], m * 1.9, r * 1.05, F(1, m * 1.2));
  s.limb([x, E * 0.32, f - E * 0.02], [x, L.paw[1] * 1.1, f], r * 1.04, r * 1.08, F(1, r * 0.8));
  paw(s, x, f, L, [1, 0, 0, 0]);

  const heel = S * (0.5 - 0.3 * L.flatFooted);
  s.blob([x * 0.86, L.croup - S * 0.24, b + S * 0.2], [m * 2.1, S * 0.32, S * 0.34], H(0.25, m * 2), 0.3);
  s.limb([x * 0.98, L.croup - S * 0.34, b + S * 0.12], [x * 1.08, S * 0.98, b + S * 0.36], m * 3.0, m * 2.2, { ...H(0.65, m * 2), flat: 0.6 });
  s.limb([x * 1.06, S * 0.98, b + S * 0.32], [x, heel, b - S * 0.12], m * 1.9, r * 0.98, { ...H(1, m * 1.4), flat: 0.8 });
  s.limb([x, heel * 1.06, b - S * 0.15], [x, heel * 0.9, b - S * 0.11], r * 0.72, r * 0.9, H(1, r * 0.8));
  s.limb([x, heel, b - S * 0.12], [x, L.paw[1] * 1.05, b - S * 0.01], r * 0.9, r * 0.98, H(1, r * 0.8));
  paw(s, x, b, L, [0, 1, 0, 0]);
  return {
    front: { hip: [E * 1.15, f], knee: [E * 0.55, f - E * 0.05], ankle: E * 0.16 },
    // On its toes the leg folds at the hock; flat on the sole it folds at the knee, forward.
    back:
      L.flatFooted > 0.5
        ? { hip: [S * 1.2, b + S * 0.2], knee: [S * 0.7, b + S * 0.16], ankle: S * 0.14, fold: 1 }
        : { hip: [S * 1.2, b + S * 0.2], knee: [heel, b - S * 0.12], ankle: S * 0.14 },
  };
}

function paw(s: Sculpt, x: number, z: number, L: PawedLegs, tags: readonly [number, number, number, number]): void {
  const [w, h, l] = L.paw;
  const o: VolumeOptions = { color: L.pawColor, mirror: true, k: h * 0.55, tags };
  s.blob([x, h * 0.75, z + l * 0.1], [w * 0.95, h * 0.95, l * 0.8], o);
  // Four toes, each with a claw just showing.
  for (let i = 0; i < 4; i++) {
    const t = (i - 1.5) / 1.5;
    const tx = x + t * w * 0.7;
    const tz = z + l * (0.82 - 0.16 * t * t);
    s.blob([tx, h * 0.58, tz], [w * 0.29, h * 0.62, l * 0.34], { ...o, k: h * 0.16 });
    s.limb([tx, h * 0.55, tz + l * 0.26], [tx, h * 0.2, tz + l * 0.42], h * 0.16, h * 0.07, { color: L.claw, mirror: true, k: h * 0.08, tags: [tags[0], tags[1], COAT.horn, 0] });
  }
}

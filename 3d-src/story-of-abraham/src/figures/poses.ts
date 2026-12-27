/**
 * People who do not stand or walk: sitting on the ground, kneeling, prostrate, hauling on a rope, raising
 * their hands. The same undyed clothes and plain heads without features as in people.ts.
 */
import { BufferAttribute, type BufferGeometry, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Sculpt, type V3, type VolumeOptions } from '../gfx/sculpt';
import type { Model } from './Company';
import { BEARD, GREY, LEATHER, SKIN, cloth, cord, folds, headcloth, paintFace, piece, plainHead, shade } from './people';

export const POSES = ['seated', 'elderSeated', 'womanSeated', 'kneeling', 'womanKneeling', 'prostrate', 'hauling', 'raising', 'womanCarrying', 'womanHolding', 'enthroned', 'lying'] as const;
export type PoseName = (typeof POSES)[number];

export type Arm = readonly [V3, V3];
const GOLD = new Color().setHex(0xc08a2e);
const tunic = shade(1);
const light = shade(1.22);
const under = shade(0.8);

const skin = (k = 0.012): VolumeOptions => ({ color: SKIN, k, tags: [0, 0, 0, 0] });
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Sleeve, bare forearm and hand from a shoulder to elbow and wrist. */
export function arm(s: Sculpt, shoulder: V3, [elbow, wrist]: Arm, color: Color, seed: number, sleeve = 0.4): void {
  s.limb(shoulder, elbow, 0.058, 0.056, cloth(color, 0.05, 0.2, folds(4, 0.008, 1.4, 1, seed)));
  s.limb(elbow, mix(elbow, wrist, sleeve), 0.053, 0.06, cloth(color, 0.03, 0.3, folds(4, 0.008, 1.2, 0.9, seed + 1)));
  s.limb(elbow, wrist, 0.037, 0.024, skin());
  s.limb(mix(elbow, wrist, 1.07), mix(elbow, wrist, 1.3), 0.027, 0.023, { ...skin(0.02), flat: 0.6 });
  s.limb(mix(elbow, wrist, 1.32), mix(elbow, wrist, 1.52), 0.021, 0.013, { ...skin(), flat: 0.6 });
}

/** Chest and shoulders as when standing, from the belt upward. */
export function chest(s: Sculpt, color: Color, from: number, seed: number): void {
  s.loft([0, 0, 0], [0, 1, 0], [
    [from, 0.15, -0.15, 0.2],
    [0.97, 0.114, -0.114, 0.164],
    [1.03, 0.106, -0.106, 0.154],
    [1.1, 0.114, -0.12, 0.165],
    [1.24, 0.118, -0.122, 0.18],
    [1.35, 0.098, -0.095, 0.188],
    [1.425, 0.068, -0.062, 0.14],
    [1.465, 0.045, -0.04, 0.06],
  ], cloth(color, 0.05, 0.2, folds(9, 0.016, 1.3, 0.8, seed)));
  s.limb([0, 1.42, -0.012], [0, 1.52, 0.004], 0.056, 0.052, skin(0.03));
}

/** A veil over head and shoulders, down to `hem`. */
function veil(s: Sculpt, hem: number, seed: number): void {
  s.blob([0, 1.645, -0.014], [0.1, 0.106, 0.12], cloth(tunic, 0.03, 0.08, folds(4, 0.005, 1.8, 1.4, seed)));
  s.loft([0, 0, -0.02], [0, 1, 0], [
    [hem, 0.21, -0.02, 0.26],
    [hem + 0.05, 0.205, -0.02, 0.262],
    [1.1, 0.15, -0.055, 0.236],
    [1.3, 0.13, -0.062, 0.214],
    [1.42, 0.12, -0.05, 0.158],
    [1.52, 0.115, -0.045, 0.112],
    [1.62, 0.11, -0.05, 0.098],
  ], cloth(tunic, 0.04, 0.4, folds(7, 0.016, 1.45, hem, seed + 1)));
  s.limb([0.095, 1.5, 0.03], [0.15, 1.1, 0.12], 0.036, 0.05, { ...cloth(tunic, 0.04, 0.4, folds(6, 0.008, 1.5, 1, seed)), mirror: true, flat: 0.7 });
  s.blob([0, 1.592, 0.1], [0.052, 0.082, 0.062], { color: SKIN, k: 0.014, carve: true });
  plainHead(s);
}

export interface Finish {
  /** How far the figure is let down after sculpting (m). */
  drop: number;
  lo: V3;
  hi: V3;
  extras?: BufferGeometry[];
  beard?: Color;
  wide?: number;
  /** The head is where it is when standing: its opening can be painted. */
  upright?: boolean;
  /** Leave the opening as it is sculpted. */
  plain?: boolean;
}

export function finish(s: Sculpt, coarse: number, o: Finish): BufferGeometry {
  const parts = [{ lo: o.lo, hi: o.hi, cell: 0.0215 * coarse }];
  if (o.upright) parts.unshift({ lo: [-0.17, 1.4, -0.19], hi: [0.17, 1.78, 0.19], cell: 0.0125 * coarse });
  const g = s.build({
    parts,
    tagName: 'aTag',
    finish: (p) => {
      if (o.upright && !o.plain && p.y > 1.45 && p.z > 0) paintFace(p, o.wide ?? 0.056, o.beard);
    },
  });
  const P = g.getAttribute('position');
  const T = g.getAttribute('aTag');
  const limb = new Float32Array(P.count * 4);
  const fabric = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) {
    fabric[i] = T.getW(i);
    limb[i * 4 + 3] = T.getW(i) * T.getZ(i) * 0.7;
  }
  g.deleteAttribute('aTag');
  g.setAttribute('aCloth', new BufferAttribute(fabric, 1));
  g.setAttribute('aLimb', new BufferAttribute(limb, 4));
  const all = [g, ...(o.extras ?? [])];
  const merged = all.length > 1 ? mergeGeometries(all) : g;
  if (!merged) throw new Error('pose geometry merge failed');
  if (all.length > 1) for (const p of all) p.dispose();
  merged.translate(0, -o.drop, 0);
  // Nothing reaches far into the ground.
  const Y = merged.getAttribute('position');
  for (let i = 0; i < Y.count; i++) if (Y.getY(i) < -0.03) Y.setY(i, -0.03);
  merged.computeBoundingSphere();
  return merged;
}

const belt = (): BufferGeometry[] => [piece(cord(1.03, 0.166, 0.118, 0.016, 0.002), LEATHER), piece(cord(1.672, 0.099, 0.117, 0.011, -0.014, -0.12), LEATHER)];

/** Cross-legged on the ground: hips at 0.9 before it is let down. */
export function lap(s: Sculpt, color: Color, seed: number): void {
  const c = (k = 0.07): VolumeOptions => cloth(color, k, 0.05, folds(5, 0.014, 1.0, 0.75, seed));
  s.blob([0, 0.89, -0.03], [0.215, 0.12, 0.19], c());
  for (const x of [1, -1]) {
    s.limb([0.1 * x, 0.9, 0.02], [0.37 * x, 0.885, 0.26], 0.105, 0.082, c());
    s.limb([0.37 * x, 0.875, 0.26], [0.06 * x, 0.85, 0.36], 0.078, 0.062, c(0.05));
    s.limb([0.02 * x, 0.835, 0.35 - 0.05 * x], [-0.13 * x, 0.83, 0.39 - 0.05 * x], 0.036, 0.03, { color: LEATHER, k: 0.02, tags: [0, 0, 0, 0] });
  }
  s.limb([-0.2, 0.86, 0.17], [0.2, 0.86, 0.17], 0.09, 0.09, c(0.09));
}

/** Sitting back on the heels: hips at 0.86 before it is let down. */
export function heels(s: Sculpt, color: Color, seed: number): void {
  const c = (k = 0.07): VolumeOptions => cloth(color, k, 0.05, folds(6, 0.014, 1.0, 0.65, seed));
  s.blob([0, 0.86, -0.1], [0.19, 0.14, 0.19], c());
  for (const x of [1, -1]) {
    s.limb([0.09 * x, 0.88, -0.02], [0.14 * x, 0.76, 0.34], 0.1, 0.08, c());
    s.limb([0.14 * x, 0.745, 0.34], [0.1 * x, 0.73, -0.16], 0.075, 0.07, c(0.05));
    s.limb([0.1 * x, 0.71, -0.2], [0.09 * x, 0.72, -0.34], 0.04, 0.032, { color: LEATHER, k: 0.02, tags: [0, 0, 0, 0] });
  }
  s.limb([-0.1, 0.78, 0.12], [0.1, 0.78, 0.12], 0.11, 0.11, c(0.1));
}

const SHOULDER = (x: number): V3 => [0.17 * x, 1.385, -0.012];

function build(name: PoseName, coarse: number): BufferGeometry {
  const s = new Sculpt();
  switch (name) {
    case 'seated':
    case 'elderSeated': {
      const old = name === 'elderSeated';
      const beard = old ? GREY : BEARD;
      chest(s, old ? light : tunic, 0.86, 3.1);
      lap(s, old ? light : tunic, 3.1);
      arm(s, SHOULDER(1), [[0.275, 1.1, 0.05], [0.24, 0.965, 0.25]], old ? light : tunic, 1);
      arm(s, SHOULDER(-1), [[-0.265, 1.09, 0.04], [-0.12, 0.97, 0.24]], old ? light : tunic, 2);
      if (old) s.loft([0, 0, -0.035], [0, 1, 0], [[0.8, 0.12, -0.04, 0.26], [0.86, 0.13, -0.05, 0.255], [1.15, 0.125, -0.03, 0.226], [1.33, 0.115, -0.035, 0.215], [1.42, 0.09, -0.02, 0.17], [1.46, 0.06, 0, 0.1]], cloth(shade(0.72), 0.03, 0.4, folds(6, 0.02, 1.4, 0.8, 4.4)));
      headcloth(s, light, 2.2);
      plainHead(s, beard);
      return finish(s, coarse, { drop: 0.795, lo: [-0.5, 0.74, -0.36], hi: [0.5, 1.86, 0.5], upright: true, beard, extras: old ? [] : belt() });
    }
    case 'womanSeated': {
      chest(s, under, 0.86, 5.2);
      lap(s, under, 5.2);
      arm(s, SHOULDER(1), [[0.22, 1.11, 0.05], [0.07, 1.0, 0.2]], under, 1, 0.8);
      arm(s, SHOULDER(-1), [[-0.22, 1.11, 0.05], [-0.06, 0.99, 0.2]], under, 2, 0.8);
      veil(s, 0.84, 5);
      return finish(s, coarse, { drop: 0.795, lo: [-0.5, 0.74, -0.36], hi: [0.5, 1.86, 0.5], upright: true, wide: 0.052 });
    }
    case 'womanHolding': {
      // On the ground, with something small and wrapped in her lap.
      chest(s, under, 0.86, 5.2);
      lap(s, under, 5.2);
      s.limb([-0.15, 1.0, 0.21], [0.14, 1.07, 0.2], 0.098, 0.09, cloth(shade(1.3), 0.03, 0.05, folds(5, 0.008, 1.2, 0.9, 1.1)));
      arm(s, SHOULDER(1), [[0.25, 1.1, 0.04], [0.06, 0.98, 0.29]], under, 1, 0.85);
      arm(s, SHOULDER(-1), [[-0.25, 1.09, 0.05], [-0.05, 0.93, 0.28]], under, 2, 0.85);
      veil(s, 0.84, 5);
      return finish(s, coarse, { drop: 0.795, lo: [-0.5, 0.74, -0.36], hi: [0.5, 1.86, 0.5], upright: true, wide: 0.052 });
    }
    case 'enthroned': {
      // On a seat of 0.46 m, hands on his knees. Fine pale linen, with a collar and bracelets of gold (43:53).
      const linen = shade(1.5);
      const c = (k = 0.06): VolumeOptions => cloth(linen, k, 0.04, folds(9, 0.01, 1.0, 0.1, 3.3));
      chest(s, linen, 0.84, 3.3);
      s.blob([0, 0.9, -0.02], [0.2, 0.12, 0.19], c());
      for (const x of [1, -1]) {
        s.limb([0.095 * x, 0.91, 0.03], [0.125 * x, 0.9, 0.42], 0.1, 0.08, c());
        s.limb([0.125 * x, 0.88, 0.43], [0.12 * x, 0.56, 0.45], 0.082, 0.085, c());
        s.limb([0.12 * x, 0.56, 0.44], [0.115 * x, 0.47, 0.43], 0.045, 0.034, skin(0.02));
        s.limb([0.115 * x, 0.42, 0.42], [0.12 * x, 0.405, 0.6], 0.038, 0.032, { color: LEATHER, k: 0.03, tags: [0, 0, 0, 0] });
        arm(s, SHOULDER(x), [[0.27 * x, 1.12, 0.05], [0.16 * x, 0.99, 0.33]], linen, x);
        s.limb([0.185 * x, 1.02, 0.26], [0.172 * x, 1.006, 0.295], 0.036, 0.036, { color: GOLD, k: 0.004, tags: [0, 0, 0, 0] });
      }
      s.limb([-0.09, 0.74, 0.44], [0.09, 0.74, 0.44], 0.075, 0.075, c(0.07));
      s.loft([0, 0, 0], [0, 1, 0], [[1.36, 0.118, -0.112, 0.19], [1.4, 0.102, -0.094, 0.175], [1.45, 0.07, -0.06, 0.1]], { color: GOLD, k: 0.006, tags: [0, 0, 0, 0] });
      headcloth(s, linen, 2.2);
      s.limb([-0.098, 1.68, 0.03], [0.098, 1.68, 0.03], 0.013, 0.013, { color: GOLD, k: 0.004, tags: [0, 0, 0, 0] });
      plainHead(s);
      return finish(s, coarse, { drop: 0.37, lo: [-0.44, 0.34, -0.36], hi: [0.44, 1.86, 0.7], upright: true });
    }
    case 'kneeling': {
      chest(s, tunic, 0.82, 1.4);
      heels(s, tunic, 1.4);
      arm(s, SHOULDER(1), [[0.25, 1.11, 0.03], [0.17, 0.92, 0.2]], tunic, 1);
      arm(s, SHOULDER(-1), [[-0.25, 1.11, 0.03], [-0.17, 0.92, 0.2]], tunic, 2);
      headcloth(s, light, 1.7);
      plainHead(s, BEARD);
      return finish(s, coarse, { drop: 0.67, lo: [-0.42, 0.62, -0.46], hi: [0.42, 1.86, 0.5], upright: true, beard: BEARD, extras: belt() });
    }
    case 'womanKneeling': {
      // Leaning a little forward, both hands reaching down before her.
      chest(s, under, 0.82, 6.4);
      heels(s, under, 6.4);
      arm(s, SHOULDER(1), [[0.2, 1.16, 0.18], [0.12, 1.0, 0.4]], under, 1, 0.75);
      arm(s, SHOULDER(-1), [[-0.2, 1.16, 0.18], [-0.12, 0.99, 0.4]], under, 2, 0.75);
      veil(s, 0.86, 3);
      const g = finish(s, coarse, { drop: 0.67, lo: [-0.42, 0.62, -0.46], hi: [0.42, 1.86, 0.62], upright: true, wide: 0.052 });
      g.rotateX(0.24);
      g.translate(0, 0.02, 0);
      return g;
    }
    case 'prostrate': {
      // Forehead, hands, knees and toes on the ground.
      const c = (k = 0.07, depth = 0.016): VolumeOptions => cloth(tunic, k, 0.12, folds(6, depth, 0.7, 0.05, 2.6));
      s.blob([0, 0.42, -0.2], [0.185, 0.17, 0.2], c());
      s.limb([0, 0.42, -0.16], [0, 0.31, 0.22], 0.165, 0.155, c(0.08));
      s.limb([-0.12, 0.29, 0.28], [0.12, 0.29, 0.28], 0.1, 0.1, c(0.08));
      for (const x of [1, -1]) {
        s.limb([0.09 * x, 0.38, -0.2], [0.13 * x, 0.09, 0.0], 0.115, 0.085, c());
        s.limb([0.13 * x, 0.075, 0.0], [0.1 * x, 0.08, -0.46], 0.075, 0.075, c(0.05));
        s.limb([0.09 * x, 0.09, -0.5], [0.09 * x, 0.02, -0.62], 0.038, 0.03, { color: LEATHER, k: 0.02, tags: [0, 0, 0, 0] });
        arm(s, [0.16 * x, 0.31, 0.3], [[0.285 * x, 0.15, 0.3], [0.215 * x, 0.045, 0.52]], tunic, x);
      }
      s.limb([0, 0.27, 0.36], [0, 0.18, 0.46], 0.06, 0.06, skin(0.03));
      s.blob([0, 0.125, 0.52], [0.075, 0.1, 0.095], skin(0.02));
      s.blob([0, 0.15, 0.525], [0.098, 0.115, 0.112], cloth(light, 0.02, 0.1, folds(5, 0.005, 0.3, 0, 1)));
      s.limb([0, 0.25, 0.44], [0, 0.31, 0.25], 0.11, 0.14, cloth(light, 0.05, 0.4, folds(7, 0.012, 0.5, 0.1, 1)));
      return finish(s, coarse, { drop: 0, lo: [-0.42, -0.06, -0.7], hi: [0.42, 0.66, 0.76] });
    }
    case 'hauling': {
      // Drawing on a rope: weight back, one foot before the other, both hands before the chest.
      const drape = folds(9, 0.021, 1.02, 0.28, 7.7);
      s.loft([0, 0, 0], [0, 1, 0], [[0.28, 0.19, -0.2, 0.226], [0.55, 0.16, -0.165, 0.2], [0.82, 0.135, -0.13, 0.178], [0.97, 0.112, -0.11, 0.16]], cloth(tunic, 0.04, 0.35, drape));
      chest(s, tunic, 0.94, 7.7);
      for (const [x, z] of [[1, 0.2], [-1, -0.2]]) {
        s.limb([0.085 * x, 0.6, z * 0.4], [0.088 * x, 0.1, z], 0.055, 0.033, skin(0.02));
        s.limb([0.088 * x, 0.045, z - 0.02], [0.095 * x, 0.03, z + 0.17], 0.04, 0.032, { color: LEATHER, k: 0.03, tags: [0, 0, 0, 0] });
      }
      arm(s, SHOULDER(1), [[0.265, 1.17, 0.12], [0.07, 1.2, 0.36]], tunic, 1);
      arm(s, SHOULDER(-1), [[-0.255, 1.14, 0.1], [-0.05, 1.06, 0.33]], tunic, 2);
      headcloth(s, light, 4.1);
      plainHead(s, BEARD);
      const g = finish(s, coarse, { drop: 0, lo: [-0.42, -0.02, -0.42], hi: [0.42, 1.86, 0.6], upright: true, beard: BEARD, extras: belt() });
      const P = g.getAttribute('position');
      // Leaning back from the ankles.
      for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) - Math.max(0, P.getY(i) - 0.1) ** 1.2 * 0.13);
      return g;
    }
    case 'raising': {
      // Both hands lifted before the face, the head bent back a little.
      const drape = folds(9, 0.021, 1.02, 0.2, 9.1);
      s.loft([0, 0, 0], [0, 1, 0], [[0.2, 0.168, -0.174, 0.226], [0.55, 0.145, -0.148, 0.192], [0.82, 0.13, -0.128, 0.176], [0.97, 0.112, -0.11, 0.16]], cloth(tunic, 0.04, 0.35, drape));
      chest(s, tunic, 0.94, 9.1);
      for (const x of [1, -1]) {
        s.limb([0.085 * x, 0.5, 0], [0.082 * x, 0.1, -0.025], 0.052, 0.033, skin(0.02));
        s.limb([0.082 * x, 0.045, -0.035], [0.092 * x, 0.03, 0.145], 0.038, 0.032, { color: LEATHER, k: 0.03, tags: [0, 0, 0, 0] });
        arm(s, SHOULDER(x), [[0.28 * x, 1.2, 0.14], [0.2 * x, 1.47, 0.29]], tunic, x);
      }
      headcloth(s, light, 0.9);
      plainHead(s, BEARD);
      return finish(s, coarse, { drop: 0, lo: [-0.42, -0.02, -0.4], hi: [0.42, 1.9, 0.46], upright: true, beard: BEARD, extras: belt() });
    }
    case 'womanCarrying': {
      // A woman holding something wrapped close to her; what it is stays hidden in the cloth.
      s.loft([0, 0, 0], [0, 1, 0], [[0.09, 0.17, -0.176, 0.228], [0.55, 0.148, -0.15, 0.196], [0.82, 0.132, -0.13, 0.178], [0.97, 0.114, -0.112, 0.162]], cloth(under, 0.04, 0.35, folds(9, 0.021, 1.02, 0.09, 2.3)));
      chest(s, under, 0.94, 2.3);
      for (const x of [1, -1]) s.limb([0.082 * x, 0.04, -0.035], [0.092 * x, 0.028, 0.15], 0.038, 0.032, { color: LEATHER, k: 0.03, tags: [0, 0, 0, 0] });
      s.limb([-0.17, 1.13, 0.2], [0.15, 1.2, 0.2], 0.105, 0.095, cloth(light, 0.05, 0.1, folds(5, 0.01, 1.3, 1, 1.1)));
      arm(s, SHOULDER(1), [[0.25, 1.11, 0.06], [0.05, 1.07, 0.27]], under, 1, 0.85);
      arm(s, SHOULDER(-1), [[-0.25, 1.1, 0.06], [-0.03, 1.04, 0.27]], under, 2, 0.85);
      veil(s, 0.5, 8);
      return finish(s, coarse, { drop: 0, lo: [-0.44, -0.02, -0.4], hi: [0.44, 1.86, 0.46], upright: true, wide: 0.052 });
    }
    case 'lying': {
      // Someone laid out beneath a cloth that covers him wholly.
      const c = (k = 0.09): VolumeOptions => cloth(light, k, 0.03, folds(7, 0.014, 0.4, 0, 6.6));
      s.limb([0, 0.1, -0.72], [0, 0.12, 0.42], 0.13, 0.2, c());
      s.blob([0, 0.14, 0.72], [0.12, 0.13, 0.14], c());
      s.limb([0, 0.13, 0.4], [0, 0.13, 0.66], 0.17, 0.09, c());
      s.limb([0, 0.16, -0.84], [0, 0.1, -0.7], 0.08, 0.1, c());
      s.loft([0, 0, 0], [0, 0, 1], [[-0.98, 0.03, -0.06, 0.2], [-0.8, 0.05, -0.06, 0.3], [0.4, 0.05, -0.06, 0.36], [0.92, 0.03, -0.06, 0.24]], c(0.06));
      return finish(s, coarse, { drop: 0, lo: [-0.46, -0.05, -1.05], hi: [0.46, 0.46, 1.0] });
    }
  }
}


export function buildPose(name: PoseName, fine: number): Model {
  const tiers = [fine, 2.9, 4.6].map((c) => build(name, Math.max(c, fine)));
  return { name, tiers, stride: 1.26, print: 'sandal', neck: [1.45, 0], stance: null };
}

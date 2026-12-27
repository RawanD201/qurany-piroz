/**
 * Musa. He is shown at the wish of the owner of the site, with light in place of his face: no feature is
 * modelled, and the light itself is drawn by gfx/faceLight.ts. His clothes are wool and linen in
 * their natural colours; the staff in his right hand is the one of 20:17-18. How he looked is
 * not told in the Quran: the figure is a picture.
 */
import { BufferAttribute, type BufferGeometry, Color, CylinderGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { Sculpt, type V3, type VolumeOptions } from '../gfx/sculpt';
import type { Model } from './Company';
import { HANGING, LEATHER, type Pose, SKIN, body, cloth, cord, finish as finishStanding, folds, piece, shade } from './people';
import { arm, chest, finish as finishPose, lap } from './poses';

export const MUSA_POSES = ['musa', 'musaYoung', 'musaSeated', 'musaHauling', 'musaPraying', 'musaRaised', 'musaStriking', 'musaTablets', 'musaHand', 'musaFallen'] as const;
export type MusaPose = (typeof MUSA_POSES)[number];
export const isMusa = (name: string): name is MusaPose => (MUSA_POSES as readonly string[]).includes(name);

const tunic = shade(1.05);
const light = shade(1.14);
const mantle = new Color(0.56, 0.5, 0.42);
const WOOD = new Color().setHex(0x5a432c);
const STONE = new Color().setHex(0x9a9184);
/** Under the light of the face: brighter than any cloth. */
const LIT = new Color(2.6, 2.5, 2.25);

const UP: V3 = [0, 1.6, 0.075];
/** Where the light of the face is and which way it looks; for one pose also the shining hand (20:22). */
export const MUSA_LIGHT: Record<MusaPose, { at: V3; dir: V3; hand?: V3 }> = {
  musa: { at: UP, dir: [0, 0, 1] },
  musaYoung: { at: UP, dir: [0, 0, 1] },
  musaSeated: { at: [0, 0.805, 0.075], dir: [0, 0, 1] },
  musaHauling: { at: [0, 1.6, -0.14], dir: [0, 0, 1] },
  musaPraying: { at: UP, dir: [0, 0.25, 0.97] },
  musaRaised: { at: UP, dir: [0, 0, 1] },
  musaStriking: { at: UP, dir: [0, 0, 1] },
  musaTablets: { at: UP, dir: [0, 0, 1] },
  musaHand: { at: UP, dir: [0, 0, 1], hand: [0.2, 1.3, 0.56] },
  musaFallen: { at: [0, 0.225, -1.6], dir: [0.25, 0.95, 0.2] },
};

const skin = (k = 0.012): VolumeOptions => ({ color: SKIN, k, tags: [0, 0, 0, 0] });

/** Headcloth down to the shoulders, a wide opening filled by a smooth form without features. */
function head(s: Sculpt, seed = 1.9): void {
  s.blob([0, 1.642, -0.014], [0.102, 0.108, 0.12], cloth(light, 0.02, 0.1, folds(5, 0.004, 1.8, 1.4, seed)));
  s.limb([0, 1.57, -0.045], [0, 1.36, -0.075], 0.11, 0.15, cloth(light, 0.05, 0.6, folds(7, 0.012, 1.6, 1.25, seed)));
  s.limb([0.087, 1.56, 0.012], [0.112, 1.31, 0.06], 0.031, 0.046, { ...cloth(light, 0.035, 0.6, folds(6, 0.008, 1.6, 1.25, seed + 2)), mirror: true, flat: 0.8 });
  s.blob([0, 1.594, 0.1], [0.06, 0.092, 0.062], { color: LIT, k: 0.012, carve: true });
  s.blob([0, 1.6, 0.012], [0.07, 0.1, 0.086], { color: LIT, k: 0.006 });
}

/** A mantle over the shoulders, open in front, to below the knee. */
function cloak(s: Sculpt, hem: number, seed = 5.1): void {
  s.loft([0, 0, -0.035], [0, 1, 0], [
    [hem, 0.17, 0.015, 0.222],
    [hem + 0.03, 0.184, 0.005, 0.24],
    [Math.max(0.8, hem + 0.1), 0.152, -0.012, 0.23],
    [1.15, 0.127, -0.032, 0.226],
    [1.33, 0.117, -0.036, 0.217],
    [1.42, 0.092, -0.02, 0.17],
    [1.46, 0.062, 0, 0.1],
  ], cloth(mantle, 0.03, 0.75, folds(6, 0.022, 1.4, hem, seed)));
}

/** The staff: a stripped branch, a little uneven. */
export function staffPiece(a: V3, b: V3, swing = 0, sides = 9): BufferGeometry {
  const from = new Vector3(...a);
  const to = new Vector3(...b);
  const len = from.distanceTo(to);
  const g = new CylinderGeometry(0.0185, 0.0145, len, sides, 14);
  const P = g.getAttribute('position');
  for (let i = 0; i < P.count; i++) {
    const t = P.getY(i) / len + 0.5;
    const knot = 1 + 0.16 * Math.exp(-(((t - 0.31) * 26) ** 2)) + 0.2 * Math.exp(-(((t - 0.63) * 30) ** 2)) + 0.35 * Math.exp(-(((t - 0.985) * 30) ** 2));
    P.setX(i, P.getX(i) * knot + 0.012 * Math.sin(t * 5.2) * (1 - t));
    P.setZ(i, P.getZ(i) * knot + 0.009 * Math.sin(t * 7.4 + 1));
  }
  g.computeVertexNormals();
  g.applyMatrix4(new Matrix4().compose(from.clone().add(to).multiplyScalar(0.5), new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), to.clone().sub(from).normalize()), new Vector3(1, 1, 1)));
  return piece(g, WOOD, 0, swing);
}

const belt = (): BufferGeometry => piece(cord(1.03, 0.168, 0.12, 0.016, 0.002), LEATHER);

function standing(coarse: number, pose: Pose, extras: BufferGeometry[], swing: readonly [number, number], top = 1.86): BufferGeometry {
  const s = new Sculpt();
  body(s, { hem: 0.13, tunic, seed: 2.7, pose });
  cloak(s, 0.34);
  head(s);
  return finishStanding(s, coarse, [belt(), ...extras], swing, 0.13, 0.056, undefined, top, true);
}

/** Standing still in long clothes, with arms of one's own. */
function still(coarse: number, arms: (s: Sculpt) => void, extras: BufferGeometry[], hi: V3, change?: (g: BufferGeometry) => void): BufferGeometry {
  const s = new Sculpt();
  s.loft([0, 0, 0], [0, 1, 0], [[0.13, 0.168, -0.174, 0.228], [0.55, 0.145, -0.148, 0.194], [0.82, 0.13, -0.128, 0.176], [0.97, 0.112, -0.11, 0.16]], cloth(tunic, 0.04, 0.35, folds(9, 0.021, 1.02, 0.13, 2.7)));
  chest(s, tunic, 0.94, 2.7);
  for (const x of [1, -1]) {
    s.limb([0.085 * x, 0.5, 0], [0.082 * x, 0.1, -0.025], 0.052, 0.033, skin(0.02));
    s.limb([0.082 * x, 0.045, -0.035], [0.092 * x, 0.03, 0.145], 0.038, 0.032, { color: LEATHER, k: 0.03, tags: [0, 0, 0, 0] });
  }
  cloak(s, 0.34);
  arms(s);
  head(s);
  const g = finishPose(s, coarse, { drop: 0, lo: [-0.46, -0.02, -0.42], hi, upright: true, plain: true, extras: [belt(), ...extras] });
  change?.(g);
  return g;
}

const SHOULDER = (x: number): V3 => [0.17 * x, 1.385, -0.012];
const DOWN: readonly [V3, V3] = [[-0.248, 1.12, -0.025], [-0.236, 0.88, 0.07]];

function tablet(x: number, tilt: number): BufferGeometry {
  // A plain slab, rounded above; nothing is written on it, since no one knows its script.
  const w = 0.2;
  const h = 0.3;
  const g = new CylinderGeometry(1, 1, 0.026, 40, 1).rotateX(Math.PI / 2);
  const P = g.getAttribute('position');
  for (let i = 0; i < P.count; i++) {
    const [a, b] = [P.getX(i), P.getY(i)];
    const box = 1 / Math.max(Math.abs(a), Math.abs(b), 0.001);
    const r = Math.hypot(a, b) < 0.01 ? 0 : b < 0 ? box : Math.min(box, 1.18);
    P.setXY(i, (a * r * w) / 2, (b * r * h) / 2);
  }
  g.computeVertexNormals();
  g.rotateX(-0.5).rotateY(tilt).translate(x, 1.25, 0.265);
  return piece(g, STONE);
}

function build(name: MusaPose, c: number): BufferGeometry {
  switch (name) {
    case 'musa':
      return standing(c, { right: [[0.262, 1.14, 0.045], [0.292, 1.165, 0.275]], left: HANGING.left }, [staffPiece([0.33, 0.005, 0.4], [0.292, 1.63, 0.35], 0.45)], [0.45, 0.9]);
    case 'musaYoung':
      return standing(c, HANGING, [], [0.9, 0.9]);
    case 'musaHand':
      return still(c, (s) => {
        arm(s, SHOULDER(1), [[0.25, 1.2, 0.17], [0.215, 1.27, 0.42]], tunic, 1);
        s.limb([0.21, 1.285, 0.45], [0.2, 1.3, 0.56], 0.036, 0.03, { color: LIT, k: 0.01, flat: 0.6, tags: [0, 0, 0, 0] });
        arm(s, SHOULDER(-1), DOWN, tunic, 2);
      }, [], [0.46, 1.86, 0.66]);
    case 'musaPraying':
      return still(c, (s) => {
        for (const x of [1, -1]) arm(s, SHOULDER(x), [[0.275 * x, 1.17, 0.13], [0.16 * x, 1.4, 0.3]], tunic, x);
      }, [], [0.46, 1.9, 0.5]);
    case 'musaRaised':
      return still(c, (s) => {
        arm(s, SHOULDER(1), [[0.31, 1.52, 0.1], [0.3, 1.76, 0.2]], tunic, 1);
        arm(s, SHOULDER(-1), DOWN, tunic, 2);
      }, [staffPiece([0.33, 1.42, 0.4], [0.26, 2.98, -0.06])], [0.46, 2.02, 0.5]);
    case 'musaStriking':
      return still(c, (s) => {
        arm(s, SHOULDER(1), [[0.24, 1.2, 0.17], [0.19, 1.05, 0.38]], tunic, 1);
        arm(s, SHOULDER(-1), DOWN, tunic, 2);
      }, [staffPiece([0.17, 0.02, 1.36], [0.19, 1.22, 0.22])], [0.46, 1.86, 0.56]);
    case 'musaTablets':
      return still(c, (s) => {
        for (const x of [1, -1]) arm(s, SHOULDER(x), [[0.262 * x, 1.12, 0.08], [0.1 * x, 1.12, 0.28]], tunic, x, 0.8);
      }, [tablet(-0.095, 0.12), tablet(0.115, -0.1)], [0.46, 1.86, 0.5]);
    case 'musaHauling':
      return still(c, (s) => {
        arm(s, SHOULDER(1), [[0.265, 1.17, 0.12], [0.07, 1.2, 0.36]], tunic, 1);
        arm(s, SHOULDER(-1), [[-0.255, 1.14, 0.1], [-0.05, 1.06, 0.33]], tunic, 2);
      }, [], [0.46, 1.86, 0.6], (g) => {
        const P = g.getAttribute('position');
        for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) - Math.max(0, P.getY(i) - 0.1) ** 1.2 * 0.13);
      });
    case 'musaSeated': {
      const s = new Sculpt();
      chest(s, tunic, 0.86, 2.7);
      lap(s, tunic, 2.7);
      arm(s, SHOULDER(1), [[0.275, 1.1, 0.05], [0.24, 0.965, 0.25]], tunic, 1);
      arm(s, SHOULDER(-1), [[-0.265, 1.09, 0.04], [-0.12, 0.97, 0.24]], tunic, 2);
      cloak(s, 0.8);
      head(s);
      return finishPose(s, c, { drop: 0.795, lo: [-0.5, 0.74, -0.36], hi: [0.5, 1.86, 0.5], upright: true, plain: true, extras: [belt()] });
    }
    case 'musaFallen': {
      // On his back, as he stood.
      const g = still(c, (s) => {
        arm(s, SHOULDER(1), [[0.3, 1.13, -0.02], [0.37, 0.89, 0.02]], tunic, 1);
        arm(s, SHOULDER(-1), [[-0.29, 1.13, -0.02], [-0.33, 0.88, 0.03]], tunic, 2);
      }, [], [0.46, 1.86, 0.42]);
      g.rotateX(-Math.PI / 2).translate(0, 0.15, 0);
      const P = g.getAttribute('position');
      for (let i = 0; i < P.count; i++) if (P.getY(i) < 0.005) P.setY(i, 0.005);
      const L = g.getAttribute('aLimb') as BufferAttribute;
      for (let i = 0; i < L.count; i++) L.setW(i, L.getW(i) * 0.2);
      g.computeBoundingSphere();
      return g;
    }
  }
}

/** The light of the face falls on his clothes: strongest beside it and on what is turned toward it. */
function lightUp(g: BufferGeometry, name: MusaPose): BufferGeometry {
  const { at, dir, hand } = MUSA_LIGHT[name];
  const [P, N, C] = ['position', 'normal', 'color'].map((k) => g.getAttribute(k));
  const sources = [new Vector3(...at).addScaledVector(new Vector3(...dir), 0.16), ...(hand ? [new Vector3(...hand)] : [])];
  const [p, n] = [new Vector3(), new Vector3()];
  for (let i = 0; i < C.count; i++) {
    if (C.getX(i) > 1.5) continue;
    n.fromBufferAttribute(N, i);
    let k = 1;
    sources.forEach((s, j) => {
      p.fromBufferAttribute(P, i).subVectors(s, p);
      const d = p.length();
      k += ((j ? 0.9 : 2.2) * Math.max(0, p.dot(n) / Math.max(d, 1e-3) + 0.25)) / (1 + (d / 0.3) ** 2);
    });
    C.setXYZ(i, C.getX(i) * k, C.getY(i) * k * 0.985, C.getZ(i) * k * 0.94);
  }
  return g;
}

export function buildMusa(name: MusaPose, fine: number): Model {
  const tiers = [fine, 2.6, 4.2].map((c) => lightUp(build(name, Math.max(c, fine)), name));
  return { name, tiers, stride: 1.32, print: 'sandal', neck: [1.45, 0], stance: null };
}

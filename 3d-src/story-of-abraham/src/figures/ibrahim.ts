/**
 * Ibrahim. With `IBRAHIM_SHOWN` he is a figure with light in place of his face, as Musa is in the
 * story of Moses: no feature is modelled, and the light itself is drawn by gfx/faceLight.ts. Without it
 * he is nowhere to be seen and everything else stays as it is. His clothes are wool and linen in their
 * natural colours. How he looked is not told in the Quran: the figure is a picture.
 */
import { BoxGeometry, type BufferGeometry, Color, Vector3 } from 'three';
import { Sculpt, type V3, type VolumeOptions } from '../gfx/sculpt';
import type { Model } from './Company';
import { HANGING, LEATHER, type Pose, SKIN, body, cloth, cord, finish as finishStanding, folds, piece, shade } from './people';
import { roast } from './roast';
import { arm, chest, finish as finishPose, heels, lap } from './poses';

/** Whether he is shown at all: the owner of the site decides. */
export const IBRAHIM_SHOWN: boolean = true;

export const IBRAHIM_POSES = ['ibrahim', 'ibrahimSeated', 'ibrahimPraying', 'ibrahimPointing', 'ibrahimRaised', 'ibrahimStriking', 'ibrahimCarrying', 'ibrahimServing', 'ibrahimLaying', 'ibrahimKneeling'] as const;
export type IbrahimPose = (typeof IBRAHIM_POSES)[number];
export const isIbrahim = (name: string): name is IbrahimPose => (IBRAHIM_POSES as readonly string[]).includes(name);

const tunic = shade(1.05);
const light = shade(1.14);
const mantle = new Color(0.74, 0.69, 0.59);
const STONE = new Color().setHex(0x7d766c);
/** Under the light of the face: brighter than any cloth. */
const LIT = new Color(2.6, 2.5, 2.25);

const UP: V3 = [0, 1.6, 0.075];
/** Where the light of the face is and which way it looks. */
export const IBRAHIM_LIGHT: Record<IbrahimPose, { at: V3; dir: V3 }> = {
  ibrahim: { at: UP, dir: [0, 0, 1] },
  ibrahimSeated: { at: [0, 0.805, 0.075], dir: [0, 0, 1] },
  ibrahimPraying: { at: UP, dir: [0, 0.25, 0.97] },
  ibrahimPointing: { at: UP, dir: [0, 0, 1] },
  ibrahimRaised: { at: UP, dir: [0, 0, 1] },
  ibrahimStriking: { at: UP, dir: [0, 0, 1] },
  ibrahimCarrying: { at: UP, dir: [0, 0, 1] },
  ibrahimServing: { at: UP, dir: [0, 0, 1] },
  ibrahimLaying: { at: [0, 1.34, 0.56], dir: [0, -0.45, 0.89] },
  ibrahimKneeling: { at: [0, 0.905, 0.075], dir: [0, 0, 1] },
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

/** A dressed block of stone in both hands. */
function block(y: number, z: number, tilt = 0): BufferGeometry {
  const g = new BoxGeometry(0.42, 0.2, 0.26, 6, 3, 4);
  const P = g.getAttribute('position');
  for (let i = 0; i < P.count; i++) {
    const [x, h, d] = [P.getX(i), P.getY(i), P.getZ(i)];
    const k = 1 - 0.05 * ((Math.abs(x) / 0.21) ** 6 + (Math.abs(h) / 0.1) ** 6 + (Math.abs(d) / 0.13) ** 6) + 0.02 * Math.sin(x * 40 + d * 31) * Math.cos(h * 37);
    P.setXYZ(i, x * k, h * k, d * k);
  }
  g.computeVertexNormals();
  g.rotateX(tilt).translate(0, y, z);
  return piece(g, STONE);
}

/** Leaning forward from the hips by `a` radians. */
function lean(g: BufferGeometry, a: number, hip = 0.9): void {
  const P = g.getAttribute('position');
  for (let i = 0; i < P.count; i++) {
    const [y, z] = [P.getY(i), P.getZ(i)];
    const t = Math.min(1, Math.max(0, (y - hip + 0.14) / 0.28));
    const b = a * t * t * (3 - 2 * t);
    const [c, s] = [Math.cos(b), Math.sin(b)];
    P.setY(i, hip + (y - hip) * c - z * s);
    P.setZ(i, (y - hip) * s + z * c - a * 0.14 * t);
  }
  g.computeVertexNormals();
  g.computeBoundingSphere();
}

function build(name: IbrahimPose, c: number): BufferGeometry {
  switch (name) {
    case 'ibrahim':
      return standing(c, HANGING, [], [0.9, 0.9]);
    case 'ibrahimPraying':
      return still(c, (s) => {
        for (const x of [1, -1]) arm(s, SHOULDER(x), [[0.275 * x, 1.17, 0.13], [0.16 * x, 1.4, 0.3]], tunic, x);
      }, [], [0.46, 1.9, 0.5]);
    case 'ibrahimPointing':
      return still(c, (s) => {
        arm(s, SHOULDER(1), [[0.27, 1.33, 0.24], [0.27, 1.42, 0.5]], tunic, 1);
        arm(s, SHOULDER(-1), DOWN, tunic, 2);
      }, [], [0.46, 1.86, 0.76]);
    case 'ibrahimRaised':
      return still(c, (s) => {
        arm(s, SHOULDER(1), [[0.31, 1.52, 0.1], [0.3, 1.76, 0.2]], tunic, 1);
        arm(s, SHOULDER(-1), DOWN, tunic, 2);
      }, [], [0.46, 2.02, 0.5]);
    case 'ibrahimStriking':
      return still(c, (s) => {
        arm(s, SHOULDER(1), [[0.27, 1.3, 0.24], [0.2, 1.22, 0.5]], tunic, 1);
        arm(s, SHOULDER(-1), [[-0.255, 1.13, 0.04], [-0.24, 0.94, 0.2]], tunic, 2);
      }, [], [0.46, 1.86, 0.76], (g) => lean(g, 0.12));
    case 'ibrahimCarrying':
      return still(c, (s) => {
        for (const x of [1, -1]) arm(s, SHOULDER(x), [[0.268 * x, 1.12, 0.07], [0.205 * x, 1.02, 0.29]], tunic, x, 0.7);
      }, [block(1.09, 0.35)], [0.46, 1.86, 0.52]);
    case 'ibrahimServing':
      return still(c, (s) => {
        for (const x of [1, -1]) arm(s, SHOULDER(x), [[0.268 * x, 1.12, 0.07], [0.27 * x, 1.02, 0.29]], tunic, x, 0.7);
      }, roast(c > 2 ? 2 : 1).map(({ g, color }) => piece(g.translate(0, 1.03, 0.52), color)), [0.46, 1.86, 0.52]);
    case 'ibrahimLaying':
      return still(c, (s) => {
        for (const x of [1, -1]) arm(s, SHOULDER(x), [[0.262 * x, 1.16, 0.16], [0.205 * x, 0.98, 0.36]], tunic, x, 0.7);
      }, [], [0.46, 1.86, 0.62], (g) => lean(g, 0.62));
    case 'ibrahimSeated': {
      const s = new Sculpt();
      chest(s, tunic, 0.86, 2.7);
      lap(s, tunic, 2.7);
      arm(s, SHOULDER(1), [[0.275, 1.1, 0.05], [0.24, 0.965, 0.25]], tunic, 1);
      arm(s, SHOULDER(-1), [[-0.265, 1.09, 0.04], [-0.12, 0.97, 0.24]], tunic, 2);
      cloak(s, 0.8);
      head(s);
      return finishPose(s, c, { drop: 0.795, lo: [-0.5, 0.74, -0.36], hi: [0.5, 1.86, 0.5], upright: true, plain: true, extras: [belt()] });
    }
    case 'ibrahimKneeling': {
      const s = new Sculpt();
      chest(s, tunic, 0.86, 2.7);
      heels(s, tunic, 2.7);
      for (const x of [1, -1]) arm(s, SHOULDER(x), [[0.262 * x, 1.12, 0.06], [0.14 * x, 0.97, 0.26]], tunic, x);
      cloak(s, 0.76);
      head(s);
      return finishPose(s, c, { drop: 0.695, lo: [-0.46, 0.64, -0.46], hi: [0.46, 1.86, 0.5], upright: true, plain: true, extras: [belt()] });
    }
  }
}

/** The light of the face falls on his clothes: strongest beside it and on what is turned toward it. */
function lightUp(g: BufferGeometry, name: IbrahimPose): BufferGeometry {
  const { at, dir } = IBRAHIM_LIGHT[name];
  const [P, N, C] = ['position', 'normal', 'color'].map((k) => g.getAttribute(k));
  const source = new Vector3(...at).addScaledVector(new Vector3(...dir), 0.16);
  const [p, n] = [new Vector3(), new Vector3()];
  for (let i = 0; i < C.count; i++) {
    if (C.getX(i) > 1.5) continue;
    n.fromBufferAttribute(N, i);
    p.fromBufferAttribute(P, i).subVectors(source, p);
    const d = p.length();
    const k = 1 + (2.2 * Math.max(0, p.dot(n) / Math.max(d, 1e-3) + 0.25)) / (1 + (d / 0.3) ** 2);
    C.setXYZ(i, C.getX(i) * k, C.getY(i) * k * 0.985, C.getZ(i) * k * 0.94);
  }
  return g;
}

export function buildIbrahim(name: IbrahimPose, fine: number): Model {
  const tiers = [fine, 2.6, 4.2].map((c) => lightUp(build(name, Math.max(c, fine)), name));
  return { name, tiers, stride: 1.32, print: 'sandal', neck: [1.45, 0], stance: null };
}

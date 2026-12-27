/**
 * What animals carry: packs and rolled tents on camels and donkeys, and riders
 * on horses. Shaped like the figures themselves (gfx/sculpt.ts) and joined to
 * the animal, so a load moves with the back it lies on. Riders are faceless like
 * everyone else; cloth, leather and hide keep their natural colours.
 */
import { BufferAttribute, Color, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { worldNoise } from '../core/simplex';
import { Sculpt, type V3, type VolumeOptions } from '../gfx/sculpt';
import { animalModel, type Model } from './Company';
import { withFar } from './thin';

const col = (hex: number): Color => new Color().setHex(hex);
const LINEN = col(0xc9bda3);
const WOOL = col(0x8a745a);
const GOAT = col(0x4a3b2e);
const LEATHER = col(0x4b3422);
const SKIN = col(0x7a5239);

const creases = (depth: number, scale: number) => (x: number, y: number, z: number): number =>
  depth * (worldNoise.noise(x * scale + z * scale * 0.7, y * scale * 0.8) + 0.5 * worldNoise.noise(z * scale * 2.1, y * scale * 1.7 + x * 3));

/** Joins a sculpted load to an animal: it belongs to the back, not to legs, head or tail. */
function join(animal: BufferGeometry, load: Sculpt, box: { lo: V3; hi: V3; cell: number }): BufferGeometry {
  const g = load.build({ parts: [box], symmetric: false });
  const n = g.getAttribute('position').count;
  for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(name)) g.deleteAttribute(name);
  g.setAttribute('aLeg', new BufferAttribute(new Float32Array(n * 4), 4));
  g.setAttribute('aSole', new BufferAttribute(new Float32Array(n * 2), 2));
  g.setAttribute('aHip', new BufferAttribute(new Float32Array(n * 4), 4));
  const move = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) move[i * 4 + 2] = 0.45;
  g.setAttribute('aMove', new BufferAttribute(move, 4));
  const out = mergeGeometries([animal, g]);
  if (!out) throw new Error('load does not fit the animal');
  out.userData = { ...animal.userData };
  out.computeBoundingSphere();
  animal.dispose();
  g.dispose();
  return out;
}

const loaded = (name: string, model: Model, load: (coarse: number) => [Sculpt, { lo: V3; hi: V3; cell: number }], fine: number, coarse: number): Model => ({
  ...model,
  name,
  tiers: withFar(model.tiers.slice(0, 2).map((t, i) => join(t, ...load(i ? Math.max(coarse, fine) : fine)))),
});

/** Sacks on both sides, a rolled tent of goat hair over them, and rope around it all. */
function pack(q: number, back: number, wide: number, hump: number): Sculpt {
  const s = new Sculpt();
  const o = (color: Color, k = 0.03, depth = 0.012): VolumeOptions => ({ color, k: k * q, relief: creases(depth * q, 7 / q) });
  // The blanket under the load.
  s.loft([0, back, -0.42 * q], [0, 0, 1], [
    [0, 0.05 * q, -0.42 * q, wide * 1.06],
    [0.1 * q, 0.07 * q, -0.5 * q, wide * 1.12],
    [0.74 * q, 0.06 * q, -0.5 * q, wide * 1.12],
    [0.84 * q, 0.03 * q, -0.42 * q, wide * 1.05],
  ], o(WOOL, 0.02, 0.006));
  s.blob([0, back - 0.32 * q, 0], [wide * 0.9, 0.42 * q, 0.5 * q], { color: WOOL, k: 0.03 * q, carve: true });
  for (const sx of [1, -1]) {
    s.blob([sx * (wide + 0.13 * q), back - 0.3 * q, 0.17 * q], [0.17 * q, 0.27 * q, 0.22 * q], o(LINEN));
    s.blob([sx * (wide + 0.14 * q), back - 0.28 * q, -0.22 * q], [0.18 * q, 0.29 * q, 0.21 * q], o(LINEN.clone().multiplyScalar(0.8)));
    s.limb([sx * (wide * 0.72), back + hump * 0.55 + 0.05 * q, -0.55 * q], [sx * (wide * 0.72), back + hump * 0.55 + 0.05 * q, 0.5 * q], 0.105 * q, 0.105 * q, o(GOAT, 0.015, 0.01));
  }
  for (const z of [-0.3, 0.02, 0.32]) s.limb([-wide * 1.0, back + hump * 0.55 + 0.14 * q, z * q], [wide * 1.0, back + hump * 0.55 + 0.14 * q, z * q], 0.018 * q, 0.018 * q, { color: LEATHER, k: 0.012 * q });
  return s;
}

/** A rider in a belted tunic, headcloth and cloak, holding the reins. */
function rider(): Sculpt {
  const s = new Sculpt();
  const cloth = (color: Color, k = 0.04, depth = 0.012): VolumeOptions => ({ color, k, relief: creases(depth, 9) });
  // Saddle cloth and girth.
  s.loft([0, 1.42, -0.34], [0, 0, 1], [
    [0, 0.05, -0.36, 0.265],
    [0.08, 0.06, -0.42, 0.292],
    [0.6, 0.05, -0.42, 0.29],
    [0.68, 0.03, -0.36, 0.26],
  ], cloth(WOOL, 0.02, 0.005));
  s.blob([0, 1.1, -0.02], [0.262, 0.33, 0.6], { color: WOOL, k: 0.02, carve: true });
  // Body.
  s.loft([0, 0, 0.0], [0, 1, 0], [
    [1.42, 0.15, -0.17, 0.2],
    [1.52, 0.15, -0.165, 0.2],
    [1.7, 0.112, -0.115, 0.16],
    [1.78, 0.108, -0.112, 0.154],
    [1.95, 0.12, -0.125, 0.182],
    [2.06, 0.098, -0.1, 0.19],
    [2.13, 0.066, -0.064, 0.14],
    [2.17, 0.045, -0.04, 0.06],
  ], cloth(LINEN));
  s.limb([-0.15, 1.75, 0], [0.15, 1.75, 0], 0.112, 0.112, { color: LEATHER, k: 0.01, flat: 1 });
  for (const sx of [1, -1]) {
    // Thigh over the horse's side, shin hanging.
    s.limb([0.1 * sx, 1.5, 0.05], [0.31 * sx, 1.3, 0.27], 0.105, 0.085, cloth(LINEN, 0.06));
    s.limb([0.31 * sx, 1.3, 0.27], [0.335 * sx, 1.08, 0.18], 0.078, 0.066, cloth(LINEN, 0.04));
    s.limb([0.33 * sx, 1.1, 0.19], [0.335 * sx, 0.86, 0.1], 0.048, 0.034, { color: SKIN, k: 0.02 });
    s.limb([0.335 * sx, 0.83, 0.08], [0.35 * sx, 0.8, 0.23], 0.04, 0.028, { color: LEATHER, k: 0.02 });
    // Arms forward to the reins.
    s.limb([0.17 * sx, 2.09, -0.01], [0.245 * sx, 1.84, 0.08], 0.058, 0.054, cloth(LINEN, 0.05));
    s.limb([0.245 * sx, 1.84, 0.08], [0.09 * sx, 1.72, 0.32], 0.042, 0.026, { color: SKIN, k: 0.02 });
    s.blob([0.075 * sx, 1.715, 0.35], [0.032, 0.03, 0.045], { color: SKIN, k: 0.02 });
    s.limb([0.07 * sx, 1.71, 0.36], [0.06 * sx, 1.62, 0.98], 0.009, 0.009, { color: LEATHER, k: 0.004 });
  }
  // Head within its cloth: no features.
  s.blob([0, 2.322, 0.0], [0.07, 0.094, 0.09], { color: SKIN, k: 0.006 });
  s.blob([0, 2.345, -0.014], [0.098, 0.105, 0.116], cloth(LINEN.clone().multiplyScalar(1.12), 0.02, 0.004));
  s.limb([0, 2.27, -0.045], [0, 2.1, -0.07], 0.108, 0.135, cloth(LINEN.clone().multiplyScalar(1.12), 0.05, 0.01));
  s.blob([0, 2.295, 0.1], [0.055, 0.084, 0.06], { color: SKIN, k: 0.012, carve: true });
  // A cloak falling from the shoulders over the horse's croup.
  s.limb([0, 2.05, -0.12], [0, 1.6, -0.36], 0.12, 0.2, { ...cloth(GOAT, 0.05, 0.02), flat: 1.5 });
  return s;
}

/** A traveller high on a camel: a blanket over the hump, two light bags, legs hanging before it. */
function camelRider(): Sculpt {
  const s = new Sculpt();
  const cloth = (color: Color, k = 0.04, depth = 0.012): VolumeOptions => ({ color, k, relief: creases(depth, 9) });
  s.loft([0, 1.96, -0.52], [0, 0, 1], [
    [0, 0.05, -0.42, 0.24],
    [0.14, 0.2, -0.52, 0.3],
    [0.5, 0.26, -0.56, 0.31],
    [0.84, 0.16, -0.5, 0.31],
    [0.96, 0.03, -0.4, 0.26],
  ], cloth(WOOL, 0.03, 0.007));
  s.blob([0, 1.42, -0.04], [0.285, 0.44, 0.62], { color: WOOL, k: 0.03, carve: true });
  for (const sx of [1, -1]) s.blob([sx * 0.36, 1.66, -0.34], [0.12, 0.2, 0.19], cloth(LINEN.clone().multiplyScalar(0.74)));
  const y = 0.78;
  s.loft([0, y, 0.0], [0, 1, 0], [
    [1.4, 0.17, -0.19, 0.22],
    [1.52, 0.16, -0.17, 0.21],
    [1.7, 0.115, -0.12, 0.165],
    [1.95, 0.12, -0.125, 0.182],
    [2.06, 0.098, -0.1, 0.19],
    [2.13, 0.066, -0.064, 0.14],
    [2.17, 0.045, -0.04, 0.06],
  ], cloth(LINEN));
  s.limb([-0.15, y + 1.74, 0], [0.15, y + 1.74, 0], 0.115, 0.115, { color: LEATHER, k: 0.01, flat: 1 });
  for (const sx of [1, -1]) {
    s.limb([0.1 * sx, y + 1.5, 0.05], [0.25 * sx, y + 1.42, 0.42], 0.11, 0.088, cloth(LINEN, 0.06));
    s.limb([0.25 * sx, y + 1.42, 0.42], [0.31 * sx, y + 1.06, 0.4], 0.084, 0.076, cloth(LINEN, 0.04));
    s.limb([0.31 * sx, y + 1.08, 0.4], [0.315 * sx, y + 0.94, 0.41], 0.045, 0.034, { color: SKIN, k: 0.02 });
    s.limb([0.315 * sx, y + 0.92, 0.39], [0.32 * sx, y + 0.88, 0.54], 0.038, 0.027, { color: LEATHER, k: 0.02 });
    s.limb([0.17 * sx, y + 2.09, -0.01], [0.25 * sx, y + 1.84, 0.09], 0.062, 0.056, cloth(LINEN, 0.05));
    s.limb([0.25 * sx, y + 1.84, 0.09], [0.08 * sx, y + 1.72, 0.32], 0.05, 0.03, cloth(LINEN, 0.03));
    s.blob([0.07 * sx, y + 1.71, 0.35], [0.032, 0.03, 0.045], { color: SKIN, k: 0.02 });
  }
  s.limb([0, y + 1.7, 0.36], [0, y + 1.5, 1.0], 0.009, 0.009, { color: LEATHER, k: 0.004 });
  s.blob([0, y + 2.322, 0.0], [0.07, 0.094, 0.09], { color: SKIN, k: 0.006 });
  s.blob([0, y + 2.345, -0.014], [0.098, 0.105, 0.116], cloth(LINEN.clone().multiplyScalar(1.12), 0.02, 0.004));
  s.limb([0, y + 2.27, -0.045], [0, y + 2.08, -0.08], 0.108, 0.142, cloth(LINEN.clone().multiplyScalar(1.12), 0.05, 0.01));
  s.blob([0, y + 2.295, 0.1], [0.055, 0.084, 0.06], { color: SKIN, k: 0.012, carve: true });
  return s;
}

export function camelWithRider(fine: number, coarse = 2.4): Model {
  return loaded('ridden camel', animalModel('camel', fine, coarse), (c) => [camelRider(), { lo: [-0.54, 1.3, -0.66], hi: [0.54, 3.28, 1.02], cell: 0.026 * c }], fine, coarse);
}

/** The load animals of the travelling people, and horses with their riders. */
export function camelWithPack(fine: number, coarse = 2.4): Model {
  return loaded('packed camel', animalModel('camel', fine, coarse), (c) => [pack(1.12, 1.86, 0.27, 0.32), { lo: [-0.72, 1.1, -0.72], hi: [0.72, 2.4, 0.66], cell: 0.034 * c }], fine, coarse);
}

export function donkeyWithPack(fine: number, coarse = 2.4): Model {
  return loaded('packed donkey', animalModel('donkey', fine, coarse), (c) => [pack(0.68, 1.07, 0.19, 0.04), { lo: [-0.48, 0.6, -0.46], hi: [0.48, 1.4, 0.42], cell: 0.026 * c }], fine, coarse);
}

export function horseWithRider(fine: number, coarse = 2.4): Model {
  return loaded('rider', animalModel('horse', fine, coarse), (c) => [rider(), { lo: [-0.42, 0.72, -0.72], hi: [0.42, 2.5, 1.04], cell: 0.0225 * c }], fine, coarse);
}

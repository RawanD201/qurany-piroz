/**
 * People in long undyed clothes, seen from a distance and without faces (see
 * docs/CONTENT-SOURCES.md): no eyes, nose or mouth is modelled, and the
 * headcloth shades where they would be. Four figures at human proportions
 * (1.72 m): a man in a belted tunic and headcloth, a woman in a long veil, an
 * elder in a cloak (without a staff, so that no one is taken for Musa, who is made in musa.ts), a man with a sack on his shoulder, a man with a
 * torch, a woman carrying a jar on her head, and a man of Pharaoh's forces. No weapon
 * is shown on anyone.
 *
 * The clothing is an artistic reconstruction: wool, linen and hide in their
 * natural colours, since cloth was not yet dyed.
 *
 *   color  — part colour; cloth is multiplied by each person's own shade
 *   aCloth — 1 cloth, 0 skin, leather and wood
 *   aLimb  — leg (−1 left, +1 right, 0 robe), share of the leg's swing, share of
 *            the arm's swing (signed by side), looseness in the wind
 */
import { BufferAttribute, Color, CylinderGeometry, LatheGeometry, TorusGeometry, Vector2, type BufferGeometry } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { smoothstep } from '../core/math';
import { worldNoise } from '../core/simplex';
import { Sculpt, type SculptedPoint, type V3, type V4, type VolumeOptions } from '../gfx/sculpt';

const col = (hex: number): Color => new Color().setHex(hex);
export const shade = (v: number): Color => new Color(v, v * 0.985, v * 0.96);

export const SKIN = col(0x7a5239);
export const BEARD = col(0x2b2320);
export const GREY = col(0x8d867c);
export const LEATHER = col(0x3d2c1e);
const WOOD = col(0x5c452e);

/** Natural shades of wool, linen and goat hair: cream, beige, camel, brown and grey. */
export const UNDYED: readonly number[] = [0xcfc4ad, 0xb9aa8c, 0x9d8a6b, 0x7e6a50, 0x62523f, 0x8b8373, 0xaa9b80, 0xc4b496, 0x736655, 0x4f4335];

/** Folds that hang from the belt or the shoulders and deepen toward the hem. */
export const folds = (count: number, depth: number, from: number, to: number, seed: number) => (x: number, y: number, z: number): number => {
  const a = Math.atan2(x, z);
  const t = Math.min(1, Math.max(0, (from - y) / (from - to)));
  const drift = worldNoise.noise(a * 0.9 + seed, y * 1.3 + seed) * 1.6;
  const pleat = Math.sin(a * count + seed + drift) * 0.62 + Math.sin(a * count * 1.63 + seed * 2.1 - drift * 1.3) * 0.38;
  return (pleat * (0.25 + 0.75 * t) + 0.4 * worldNoise.noise(a * 1.7 + seed * 3, y * 4.2)) * depth;
};

/** Tags while sculpting: share of the feet, share of the arms (signed), looseness, cloth. */
export const cloth = (color: Color, k: number, loose = 0.3, relief?: VolumeOptions['relief']): VolumeOptions => ({ color, k, relief, tags: [0, 0, loose, 1] });

export interface Pose {
  /** Shoulder → elbow → wrist, for the right (+x) and left arm. */
  right: readonly [V3, V3];
  left: readonly [V3, V3];
}

export const HANGING: Pose = { right: [[0.245, 1.12, -0.02], [0.24, 0.885, 0.085]], left: [[-0.245, 1.12, -0.025], [-0.235, 0.88, 0.07]] };

export function body(s: Sculpt, o: { hem: number; tunic: Color; seed: number; pose: Pose }): void {
  const { hem, seed } = o;
  const drape = folds(9, 0.021, 1.02, hem, seed);
  // The tunic, gathered at the belt.
  s.loft([0, 0, 0], [0, 1, 0], [
    [hem, 0.168, -0.174, 0.226],
    [hem + 0.1, 0.162, -0.168, 0.216],
    [0.55, 0.145, -0.148, 0.192],
    [0.82, 0.13, -0.128, 0.176],
    [0.97, 0.112, -0.11, 0.16],
    [1.03, 0.104, -0.104, 0.152],
    [1.1, 0.114, -0.12, 0.165],
    [1.24, 0.118, -0.122, 0.18],
    [1.35, 0.098, -0.095, 0.188],
    [1.425, 0.068, -0.062, 0.14],
    [1.465, 0.045, -0.04, 0.06],
  ], cloth(o.tunic, 0.04, 0.35, drape));
  // Shoulders, sleeves to the elbow, bare forearms and hands.
  for (const [sx, arm] of [[1, o.pose.right], [-1, o.pose.left]] as const) {
    const [elbow, wrist] = arm;
    const shoulder: V3 = [0.17 * sx, 1.385, -0.012];
    const tag = (loose: number, c: number): V4 => [0, sx, loose, c];
    s.limb(shoulder, elbow, 0.057, 0.057, { color: o.tunic, k: 0.05, tags: tag(0.25, 1), relief: folds(4, 0.008, 1.4, 1.0, seed + sx) });
    const mid: V3 = [elbow[0] + (wrist[0] - elbow[0]) * 0.4, elbow[1] + (wrist[1] - elbow[1]) * 0.4, elbow[2] + (wrist[2] - elbow[2]) * 0.4];
    s.limb(elbow, mid, 0.053, 0.062, { color: o.tunic, k: 0.03, tags: tag(0.35, 1), relief: folds(4, 0.008, 1.2, 0.9, seed - sx) });
    s.limb(elbow, wrist, 0.037, 0.024, { color: SKIN, k: 0.012, tags: tag(0, 0) });
    const dir = [wrist[0] - elbow[0], wrist[1] - elbow[1], wrist[2] - elbow[2]];
    const l = Math.hypot(dir[0], dir[1], dir[2]);
    const reach = (d: number): V3 => [wrist[0] + (dir[0] / l) * d, wrist[1] + (dir[1] / l) * d, wrist[2] + (dir[2] / l) * d];
    s.limb(reach(0.02), reach(0.075), 0.027, 0.024, { color: SKIN, k: 0.02, flat: 0.55, tags: tag(0, 0) });
    s.limb(reach(0.08), reach(0.135), 0.021, 0.013, { color: SKIN, k: 0.012, flat: 0.55, tags: tag(0, 0) });
    s.limb([wrist[0] * 0.98, wrist[1] - 0.02, wrist[2] + 0.02], [wrist[0] * 0.95, wrist[1] - 0.065, wrist[2] + 0.045], 0.011, 0.009, { color: SKIN, k: 0.012, tags: tag(0, 0) });
  }
  // Shins and feet, in sandals.
  for (const sx of [1, -1]) {
    const f = (color: Color, k: number): VolumeOptions => ({ color, k, tags: [sx, 0, 0, 0] });
    s.limb([0.085 * sx, 0.5, 0.0], [0.082 * sx, 0.1, -0.025], 0.052, 0.033, f(SKIN, 0.02));
    s.limb([0.082 * sx, 0.055, -0.035], [0.088 * sx, 0.036, 0.09], 0.036, 0.032, f(SKIN, 0.03));
    s.limb([0.088 * sx, 0.032, 0.09], [0.094 * sx, 0.026, 0.15], 0.034, 0.024, f(SKIN, 0.02));
    s.limb([0.082 * sx, 0.006, -0.04], [0.092 * sx, 0.006, 0.155], 0.04, 0.042, { ...f(LEATHER, 0.008), relief: (_x, y) => Math.max(0, y - 0.018) * 2 });
  }
  s.limb([0, 1.42, -0.012], [0, 1.52, 0.004], 0.056, 0.052, { color: SKIN, k: 0.03 });
}

/** The head within its opening in the cloth: a plain shape with no features. */
export function plainHead(s: Sculpt, beard?: Color): void {
  s.blob([0, 1.618, -0.004], [0.07, 0.094, 0.09], { color: SKIN, k: 0.006 });
  s.limb([0, 1.585, 0.03], [0, 1.545, 0.043], 0.054, 0.04, { color: SKIN, k: 0.03 });
  if (beard) {
    s.limb([0, 1.55, 0.042], [0, 1.482, 0.066], 0.056, 0.024, { color: beard, k: 0.012, relief: (x, y, z) => 0.004 * worldNoise.noise(x * 60, y * 22 + z * 9) });
    s.limb([0.054, 1.6, 0.026], [0.044, 1.55, 0.05], 0.02, 0.026, { color: beard, k: 0.012, mirror: true });
  }
}

const face: V3 = [0, 1.592, 0.1];

/** Within the opening of the headcloth there is only skin, and a beard on the men. */
export function paintFace(p: SculptedPoint, wide: number, beard?: Color): void {
  const y = p.y - 1.585;
  const inside = 1 - smoothstep(0.86, 1.02, Math.hypot(p.x / wide, y / (beard ? 0.112 : 0.09), (p.z - 0.075) / 0.062));
  if (inside <= 0 || p.nz < -0.1) return;
  const chin = beard ? smoothstep(-0.004, -0.02, y - Math.abs(p.x) * 0.55) : 0;
  p.color.lerp(chin > 0 && beard ? SKIN.clone().lerp(beard, chin) : SKIN, inside);
  if (inside > 0.5) p.tags[3] = 0;
}

/** Cloth over the head and down to the shoulders, open around the face. */
export function headcloth(s: Sculpt, color: Color, seed: number): void {
  s.blob([0, 1.642, -0.014], [0.098, 0.105, 0.116], cloth(color, 0.02, 0.1, folds(5, 0.004, 1.8, 1.4, seed)));
  s.limb([0, 1.57, -0.045], [0, 1.4, -0.065], 0.108, 0.135, { ...cloth(color, 0.05, 0.6, folds(7, 0.011, 1.6, 1.3, seed)) });
  s.limb([0.085, 1.56, 0.012], [0.1, 1.36, 0.055], 0.03, 0.042, { ...cloth(color, 0.035, 0.6, folds(6, 0.007, 1.6, 1.3, seed + 2)), mirror: true, flat: 0.8 });
  s.blob(face, [0.057, 0.088, 0.062], { color: SKIN, k: 0.012, carve: true });
}

/** Wood, leather and jars, given the same attributes as the sculpted figure. */
export function piece(g: BufferGeometry, color: Color, isCloth = 0, arm = 0): BufferGeometry {
  g.deleteAttribute('uv');
  const n = g.getAttribute('position').count;
  const c = new Float32Array(n * 3);
  const limb = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    c.set([color.r, color.g, color.b], i * 3);
    limb[i * 4 + 2] = arm;
  }
  g.setAttribute('color', new BufferAttribute(c, 3));
  g.setAttribute('aCloth', new BufferAttribute(new Float32Array(n).fill(isCloth), 1));
  g.setAttribute('aLimb', new BufferAttribute(limb, 4));
  return g;
}

export const cord = (y: number, rx: number, rz: number, thick: number, z = 0, tilt = 0): BufferGeometry =>
  new TorusGeometry(1, thick / rx, 6, 22).rotateX(Math.PI / 2).scale(rx, rx, rz).rotateX(tilt).translate(0, y, z);

export function finish(s: Sculpt, coarse: number, extras: BufferGeometry[], armSwing: readonly [number, number], hem: number, wide: number, beard?: Color, top = 1.86, plain = false): BufferGeometry {
  const g = s.build({
    parts: [
      { lo: [-0.17, 1.4, -0.19], hi: [0.17, 1.78, 0.19], cell: 0.0125 * coarse },
      { lo: [-0.46, 0, -0.4], hi: [0.46, top, 0.42], cell: 0.0215 * coarse },
    ],
    grounded: true,
    tagName: 'aTag',
    finish: (p) => {
      if (!plain && p.y > 1.45 && p.z > 0) paintFace(p, wide, beard);
    },
  });
  const P = g.getAttribute('position');
  const T = g.getAttribute('aTag');
  const n = P.count;
  const limb = new Float32Array(n * 4);
  const fabric = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const y = P.getY(i);
    const foot = T.getX(i);
    const arm = T.getY(i);
    const c = T.getW(i);
    fabric[i] = c;
    const own = Math.abs(foot) > 0.4 && c < 0.5;
    limb[i * 4] = own ? Math.sign(foot) : 0;
    limb[i * 4 + 1] = own ? 1 : c * (1 - smoothstep(hem + 0.05, 0.96, y)) * 0.8;
    limb[i * 4 + 2] = arm * (arm > 0 ? armSwing[0] : armSwing[1]) * smoothstep(1.42, 1.2, y);
    limb[i * 4 + 3] = c * Math.max(T.getZ(i), 0.55 * (1 - smoothstep(hem, hem + 0.45, y)));
  }
  g.deleteAttribute('aTag');
  g.setAttribute('aCloth', new BufferAttribute(fabric, 1));
  g.setAttribute('aLimb', new BufferAttribute(limb, 4));
  const all = [g, ...extras];
  const merged = mergeGeometries(all);
  for (const p of all) p.dispose();
  if (!merged) throw new Error('person geometry merge failed');
  merged.computeBoundingSphere();
  return merged;
}

/** Order of the figures that buildPeople() makes. */
export const PERSON = { man: 0, woman: 1, elder: 2, bearer: 3, torch: 4, jar: 5, soldier: 6 } as const;
/** Where the flame burns on the torch (sideways, up, forward). */
export const TORCH_TIP: V3 = [0.315, 2.06, 0.42];

/** The figures, in the order of PERSON. `coarse` ≥ 1 enlarges the sculpting grid. */
export function buildPeople(coarse = 1): BufferGeometry[] {
  const tunic = shade(1);
  const under = shade(0.78);
  const light = shade(1.22);

  const man = new Sculpt();
  body(man, { hem: 0.2, tunic, seed: 0.4, pose: HANGING });
  headcloth(man, light, 0.8);
  plainHead(man, BEARD);
  // The loose end of the belt.
  const belted = (y = 1.03): BufferGeometry[] => [piece(cord(y, 0.166, 0.118, 0.016, 0.002), LEATHER), piece(new CylinderGeometry(0.014, 0.01, 0.2, 6).scale(1, 1, 0.5).translate(0.05, y - 0.1, 0.128), LEATHER)];

  /** One long veil from the crown to below the knees; open on the right for a raised arm. */
  const veiled = (pose: Pose, raised: boolean, seed: number): Sculpt => {
    const s = new Sculpt();
    const side = raised ? -1 : 1;
    body(s, { hem: 0.09, tunic: under, seed, pose });
    s.blob([0, 1.645, -0.014], [0.1, 0.106, 0.12], cloth(tunic, 0.03, 0.08, folds(4, 0.005, 1.8, 1.4, 5)))
    .loft([0, 0, -0.02], [0, 1, 0], [
      [0.42, 0.19, 0.0, 0.225],
      [0.45, 0.2, -0.01, 0.238],
      [0.8, 0.17, -0.03, 0.235],
      [1.1, 0.145, -0.055, 0.232],
      [1.3, 0.13, -0.062, 0.214],
      [1.42, 0.12, -0.05, 0.158],
      [1.52, 0.115, -0.045, 0.112],
      [1.62, 0.11, -0.05, 0.098],
    ], cloth(tunic, 0.04, 0.6, folds(7, 0.016, 1.45, 0.42, 6.1)))
    .limb([side * 0.095, 1.5, 0.03], [side * 0.15, 1.12, 0.115], 0.036, 0.05, { ...cloth(tunic, 0.04, 0.5, folds(6, 0.008, 1.5, 1, 7)), mirror: !raised, flat: 0.7 })
    .limb([side * 0.15, 1.12, 0.115], [side * 0.17, 0.62, 0.105], 0.05, 0.055, { ...cloth(tunic, 0.04, 0.8, folds(6, 0.01, 1.2, 0.5, 8)), mirror: !raised, flat: 0.7 })
    .blob(face, [0.052, 0.082, 0.062], { color: SKIN, k: 0.014, carve: true });
    plainHead(s);
    return s;
  };
  const woman = veiled({ right: [[0.22, 1.13, 0.03], [0.07, 1.06, 0.17]], left: [[-0.22, 1.12, 0.03], [-0.06, 1.02, 0.17]] }, false, 2.3);

  const elder = new Sculpt();
  body(elder, { hem: 0.12, tunic: light, seed: 4.2, pose: HANGING });
  headcloth(elder, light, 3.6);
  plainHead(elder, GREY);
  // A cloak over the shoulders, open in front.
  elder.loft([0, 0, -0.035], [0, 1, 0], [
    [0.3, 0.17, 0.02, 0.21],
    [0.33, 0.182, 0.01, 0.228],
    [0.8, 0.15, -0.01, 0.222],
    [1.15, 0.125, -0.03, 0.222],
    [1.33, 0.115, -0.035, 0.215],
    [1.42, 0.09, -0.02, 0.17],
    [1.46, 0.06, 0.0, 0.1],
  ], cloth(shade(0.72), 0.03, 0.75, folds(6, 0.02, 1.4, 0.3, 4.4)));
  elder.limb([0.13, 1.4, 0.02], [0.19, 0.5, 0.06], 0.045, 0.05, { ...cloth(shade(0.72), 0.03, 0.7, folds(5, 0.01, 1.4, 0.4, 9)), mirror: true, flat: 0.75 });

  const bearer = new Sculpt();
  body(bearer, { hem: 0.36, tunic, seed: 6.6, pose: { right: [[0.27, 1.32, 0.13], [0.19, 1.53, 0.16]], left: HANGING.left } });
  bearer.blob([0, 1.658, -0.012], [0.094, 0.088, 0.112], cloth(light, 0.015, 0.05, folds(4, 0.009, 1.75, 1.55, 2)));
  bearer.blob([0, 1.585, 0.1], [0.06, 0.07, 0.06], { color: SKIN, k: 0.012, carve: true });
  plainHead(bearer, BEARD);
  bearer.limb([0.03, 1.5, -0.16], [0.25, 1.58, 0.1], 0.13, 0.115, { color: shade(0.85), k: 0.02, tags: [0, 0, 0, 1], relief: folds(5, 0.012, 1.8, 1.3, 1.5) });
  bearer.blob([-0.04, 1.43, -0.2], [0.1, 0.13, 0.09], { color: shade(0.85), k: 0.09, tags: [0, 0, 0, 1] });

  // A man holding a torch up before him.
  const lighter = new Sculpt();
  body(lighter, { hem: 0.24, tunic, seed: 8.8, pose: { right: [[0.29, 1.19, 0.12], [0.3, 1.4, 0.3]], left: HANGING.left } });
  headcloth(lighter, light, 5.2);
  plainHead(lighter, BEARD);
  const torch = [
    piece(new CylinderGeometry(0.02, 0.016, 0.82, 7).rotateX(0.12).translate(0.305, 1.52, 0.355), WOOD),
    piece(new CylinderGeometry(0.036, 0.026, 0.15, 9).rotateX(0.12).translate(0.312, 1.97, 0.41), col(0x1d1510)),
  ];

  // A man of Pharaoh's forces, in a shorter tunic. He is shown without weapons.
  const soldier = new Sculpt();
  body(soldier, { hem: 0.46, tunic, seed: 10.1, pose: HANGING });
  headcloth(soldier, light, 6.4);
  plainHead(soldier, BEARD);

  // A woman with a water jar on her head, one hand steadying it.
  const carrier = veiled({ right: [[0.33, 1.5, 0.02], [0.2, 1.75, 0.035]], left: [[-0.245, 1.12, 0.0], [-0.2, 0.9, 0.12]] }, true, 3.7);
  const pot = [[0.045, 0], [0.09, 0.02], [0.155, 0.12], [0.165, 0.2], [0.13, 0.29], [0.062, 0.34], [0.055, 0.385], [0.078, 0.405], [0.07, 0.41], [0.046, 0.385]].map(([r, y]) => new Vector2(r, y));
  const load = [
    piece(new TorusGeometry(0.072, 0.024, 7, 18).rotateX(Math.PI / 2).translate(0, 1.76, -0.01), col(0x8a7a5e)),
    piece(new LatheGeometry(pot, 20).translate(0, 1.765, -0.01).toNonIndexed(), col(0x9a6242)),
  ].map((g) => (g.index ? g : mergeVertices(g)));

  return [
    finish(man, coarse, [...belted(), piece(cord(1.672, 0.099, 0.117, 0.011, -0.014, -0.12), LEATHER)], [1, 1], 0.2, 0.056, BEARD),
    finish(woman, coarse, [], [0, 0], 0.09, 0.052),
    finish(elder, coarse, [piece(cord(1.672, 0.099, 0.117, 0.01, -0.014, -0.12), col(0x4a3b2b))], [0.8, 0.7], 0.12, 0.056, GREY),
    finish(bearer, coarse, belted(), [0, 1], 0.36, 0.06, BEARD),
    finish(lighter, coarse, [...belted(), ...torch], [0, 1], 0.24, 0.056, BEARD),
    finish(carrier, coarse, load, [0, 0.8], 0.09, 0.052, undefined, 1.96),
    finish(soldier, coarse, belted(), [1, 1], 0.46, 0.056, BEARD),
  ];
}

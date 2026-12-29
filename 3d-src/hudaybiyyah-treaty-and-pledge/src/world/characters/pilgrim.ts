import * as THREE from 'three';
import { robedFigure } from '../../gfx/robed';

/**
 * People, without any features where a face would be (the Prophet ﷺ is never depicted as a figure), facing +z and standing (or sitting) on y = 0.
 * Pilgrims wear the ihram: an unsewn wrap round the waist, another over the shoulders, and nothing on
 * the head (as for men in ihram). `color` shades the parts and is multiplied with the person's own
 * colour, so skin and hair are given as shares of it. `aPart` runs from 0 at the ground to 1 at the head.
 */
type Colour = readonly [number, number, number];
/** Height, middle x and z, half width, half depth, depth of the folds, shade. */
type Ring = readonly [number, number, number, number, number, number, number];

const CLOTH: Colour = [1, 1, 1];
const SKIN: Colour = [0.52, 0.36, 0.26];
const HAIR: Colour = [0.12, 0.1, 0.09];
const SOLE: Colour = [0.3, 0.23, 0.17];

/** Folds of cloth: neither evenly spaced nor equally deep. */
const FOLDS = [0.9, -0.7, 0.2, 0.75, -1, 0.35, -0.35, 1, -0.6, 0.5, -0.9, 0.1, 0.8, -0.8, 0.45, -0.2, 0.95, -1, 0.25, 0.6];

class Shape {
  private readonly pos: number[] = [];
  private readonly col: number[] = [];
  private readonly index: number[] = [];

  constructor(private readonly lite: boolean) {}

  private point(x: number, y: number, z: number, c: Colour, k: number): number {
    this.pos.push(x, y, z);
    this.col.push(c[0] * k, c[1] * k, c[2] * k);
    return this.pos.length / 3 - 1;
  }

  /**
   * A closed skin over level rings, listed from the bottom up, and shut at both ends.
   * `out` widens it by direction (0 = forward, a quarter turn = +x).
   */
  loft(rings: readonly Ring[], around: number, c: Colour, out: (angle: number, ring: number) => number = () => 1): this {
    const n = this.lite ? Math.max(6, Math.round(around * 0.55)) : around;
    const loops = rings.map(([y, x, z, w, d, fold, k], r) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2;
        const f = FOLDS[Math.floor((i * FOLDS.length) / n)] * fold;
        const m = (1 + f) * out(a, r);
        return this.point(x + Math.sin(a) * w * m, y, z + Math.cos(a) * d * m, c, k * (1 + f * 1.7));
      }),
    );
    for (let r = 0; r + 1 < loops.length; r++) {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        this.index.push(loops[r][i], loops[r][j], loops[r + 1][j], loops[r][i], loops[r + 1][j], loops[r + 1][i]);
      }
    }
    const [low, high] = [rings[0], rings[rings.length - 1]];
    const under = this.point(low[1], low[0], low[2], c, low[6] * 0.5);
    const top = this.point(high[1], high[0], high[2], c, high[6]);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      this.index.push(loops[0][j], loops[0][i], under, loops[loops.length - 1][i], loops[loops.length - 1][j], top);
    }
    return this;
  }

  /** A limb through `points` ([x, y, z, radius, shade]), from its lower end up. */
  limb(points: ReadonlyArray<readonly [number, number, number, number, number]>, c: Colour, sides = 9): this {
    return this.loft(points.map(([x, y, z, r, k]) => [y, x, z, r, r, 0, k]), sides, c);
  }

  /** The head and neck above the shoulders at height `y`: bare, or under a head cloth held by a cord. */
  head(y: number, z: number, covered = false): this {
    const face: Ring[] = [];
    const hair: Ring[] = [];
    this.limb([[0, y, z - 0.012, 0.062, 0.8], [0, y + 0.1, z, 0.056, 0.85]], SKIN, 10);
    for (let j = 0; j <= 8; j++) {
      const p = Math.PI * (1 - j / 8);
      const r = Math.max(0.03, Math.sin(p));
      face.push([y + 0.2 + Math.cos(p) * 0.128, 0, z + 0.012, r * 0.094, r * 0.108, 0, 0.92 + 0.08 * (j / 8)]);
      if (j >= 3) hair.push([y + 0.206 + Math.cos(p) * 0.132, 0, z - 0.004, r * 0.103, r * 0.116, 0, 0.85 + 0.3 * (j / 8)]);
    }
    this.loft(face, 14, SKIN);
    if (covered) {
      const cloth: Ring[] = [
        [y - 0.17, 0, z - 0.04, 0.235, 0.17, 0.05, 1.08],
        [y - 0.06, 0, z - 0.03, 0.232, 0.17, 0.05, 1.16],
        [y + 0.03, 0, z - 0.02, 0.165, 0.148, 0.03, 1.14],
        [y + 0.13, 0, z - 0.01, 0.138, 0.142, 0.01, 1.18],
        [y + 0.235, 0, z, 0.128, 0.136, 0, 1.22],
        [y + 0.25, 0, z, 0.132, 0.14, 0, 0.5],
        [y + 0.274, 0, z, 0.128, 0.136, 0, 0.5],
        [y + 0.285, 0, z, 0.12, 0.128, 0, 1.24],
        [y + 0.326, 0, z, 0.075, 0.08, 0, 1.26],
        [y + 0.342, 0, z, 0.012, 0.012, 0, 1.26],
      ];
      // Open in front, below the cord.
      return this.loft(cloth, 20, CLOTH, (a, k) => (k < 5 ? 1 - 0.42 * Math.max(0, Math.cos(a) - 0.72) * 3.5 : 1));
    }
    // Hair over the crown and the back of the head, short of where a face would be.
    return this.loft(hair, 14, HAIR, (a, r) => (r < 3 && Math.cos(a) > 0.25 ? 0.82 : 1));
  }

  build(height: number): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.col), 3));
    g.setAttribute('aPart', new THREE.BufferAttribute(new Float32Array(this.pos.length / 3).map((_, i) => Math.min(1, Math.max(0, this.pos[i * 3 + 1] / height))), 1));
    g.setIndex(this.index);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

/** The cloth over the shoulders, from its lower edge at `y` up to the neck. It hangs lower on the left. */
function upperWrap(s: Shape, y: number, z: number): void {
  s.loft(
    [
      [y, 0, z, 0.226, 0.176, 0.06, 0.82],
      [y + 0.1, 0, z, 0.232, 0.178, 0.055, 0.95],
      [y + 0.27, 0, z, 0.242, 0.176, 0.045, 0.98],
      [y + 0.41, 0, z, 0.25, 0.168, 0.035, 1.02],
      [y + 0.505, 0, z - 0.004, 0.226, 0.15, 0.03, 1.05],
      [y + 0.565, 0, z - 0.01, 0.142, 0.118, 0.03, 1.02],
      [y + 0.6, 0, z - 0.012, 0.082, 0.082, 0.02, 0.86],
    ],
    20,
    CLOTH,
    (a, r) => (r < 2 ? 1 + 0.07 * Math.sin(a) : 1),
  );
}

export function pilgrimGeometry(lite: boolean): THREE.BufferGeometry {
  const s = new Shape(lite);
  for (const side of [-1, 1]) {
    // Sandals, feet and shins below the hem.
    s.loft([[0, side * 0.098, 0.05, 0.052, 0.135, 0, 0.9], [0.022, side * 0.098, 0.05, 0.052, 0.135, 0, 1]], 10, SOLE);
    s.loft([[0.022, side * 0.098, 0.045, 0.043, 0.118, 0, 0.75], [0.06, side * 0.098, 0.015, 0.041, 0.08, 0, 0.85], [0.1, side * 0.096, -0.014, 0.037, 0.043, 0, 0.9], [0.24, side * 0.094, -0.018, 0.05, 0.056, 0, 0.9], [0.4, side * 0.092, -0.01, 0.054, 0.058, 0, 0.7]], 9, SKIN);
  }
  // The wrap round the waist, to the middle of the shins.
  s.loft(
    [
      [0.27, 0, 0, 0.226, 0.182, 0.1, 0.72],
      [0.33, 0, 0, 0.23, 0.186, 0.1, 0.86],
      [0.55, 0, 0, 0.222, 0.178, 0.08, 0.92],
      [0.78, 0, 0, 0.212, 0.168, 0.055, 0.95],
      [0.98, 0, 0, 0.196, 0.15, 0.03, 0.9],
    ],
    20,
    CLOTH,
  );
  upperWrap(s, 0.88, 0);
  for (const side of [-1, 1]) {
    // The arm: cloth to below the elbow, then the forearm and the hand.
    s.limb([[side * 0.262, 0.77, 0.112, 0.03, 0.85], [side * 0.27, 0.84, 0.092, 0.036, 0.9], [side * 0.282, 1.0, 0.036, 0.042, 0.8]], SKIN, 8);
    s.loft([[0.93, side * 0.284, 0.044, 0.086, 0.094, 0.1, 0.74], [1.06, side * 0.284, 0.012, 0.08, 0.088, 0.07, 0.93], [1.22, side * 0.262, 0, 0.076, 0.084, 0.04, 1], [1.34, side * 0.212, -0.002, 0.066, 0.078, 0.02, 1.03], [1.4, side * 0.16, -0.004, 0.05, 0.062, 0, 1.03]], 10, CLOTH);
  }
  return s.head(1.44, 0).build(1.76);
}

/** Sitting with the legs crossed, or on a saddle: a pilgrim, or a traveller with sleeves and a head cloth. */
export function seatedGeometry(lite: boolean, robed = false): THREE.BufferGeometry {
  const s = new Shape(lite);
  // The wrap stretched over the knees, which point to both sides and forward.
  const knees = (a: number): number => 1 + 0.2 * Math.max(0, Math.cos(2 * (Math.abs(a > Math.PI ? a - Math.PI * 2 : a) - 0.95))) - 0.1 * Math.max(0, Math.cos(a) - 0.8) * 5;
  s.loft(
    [
      [0.0, 0, 0.1, 0.33, 0.27, 0.03, 0.62],
      [0.06, 0, 0.1, 0.36, 0.295, 0.04, 0.82],
      [0.15, 0, 0.09, 0.345, 0.28, 0.045, 0.95],
      [0.22, 0, 0.05, 0.27, 0.22, 0.05, 0.98],
      [0.27, 0, 0, 0.21, 0.17, 0.04, 0.9],
    ],
    22,
    CLOTH,
    knees,
  );
  upperWrap(s, 0.22, 0);
  for (const side of [-1, 1]) {
    // Hands resting on the knees.
    if (robed) s.limb([[side * 0.254, 0.235, 0.28, 0.07, 0.62], [side * 0.27, 0.27, 0.22, 0.072, 0.85], [side * 0.285, 0.4, 0.09, 0.074, 0.95]], CLOTH, 9);
    s.limb([[side * 0.25, 0.225, robed ? 0.32 : 0.3, 0.032, 0.9], [side * 0.27, 0.27, 0.22, 0.035, 0.9], [side * 0.285, 0.4, 0.09, 0.04, 0.8]], SKIN, 8);
    s.loft([[0.31, side * 0.287, 0.11, 0.08, 0.088, 0.1, 0.74], [0.42, side * 0.285, 0.05, 0.08, 0.088, 0.07, 0.93], [0.57, side * 0.262, 0, 0.076, 0.084, 0.04, 1], [0.68, side * 0.212, -0.002, 0.066, 0.078, 0.02, 1.03], [0.74, side * 0.16, -0.004, 0.05, 0.062, 0, 1.03]], 10, CLOTH);
  }
  // A little into the ground (or the saddle), which gives way under them.
  return s.head(0.78, 0, robed).build(1.1).translate(0, -0.035, 0);
}

/** A robed traveller with a head cloth. */
export function travellerGeometry(lite: boolean): THREE.BufferGeometry {
  return robedFigure(lite).rotateY(Math.PI);
}

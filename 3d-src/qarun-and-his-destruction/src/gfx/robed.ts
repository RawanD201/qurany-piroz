/**
 * A person as people are shown here: a robe with folds, a sash, hanging sleeves and
 * a head cloth held by a cord, and no features at all where a face would be. About
 * 1.75 m tall, standing on y = 0 and turned to -z. `color` shades the parts (it is
 * multiplied with the person's own colour); `aPart` runs from 0 at the hem to 1 at
 * the head and drives the sway.
 */
import { BufferAttribute, BufferGeometry } from 'three';

/** Height, half width, half depth, how deep the folds go, shade. */
type Row = readonly [number, number, number, number, number];

const ROBE: readonly Row[] = [
  [0.015, 0.315, 0.262, 0.1, 0.66],
  [0.09, 0.318, 0.262, 0.1, 0.8],
  [0.3, 0.292, 0.238, 0.088, 0.88],
  [0.55, 0.266, 0.214, 0.07, 0.93],
  [0.8, 0.236, 0.186, 0.05, 0.96],
  [0.955, 0.21, 0.166, 0.03, 0.92],
  [0.97, 0.212, 0.17, 0.0, 0.55],
  [1.03, 0.212, 0.17, 0.0, 0.58],
  [1.045, 0.218, 0.172, 0.03, 0.94],
  [1.18, 0.24, 0.178, 0.028, 1.0],
  [1.3, 0.246, 0.168, 0.015, 1.02],
  [1.385, 0.214, 0.142, 0.0, 1.0],
  [1.45, 0.12, 0.1, 0.0, 0.8],
  [1.52, 0.06, 0.062, 0.0, 0.62],
];
const ROBE_LITE = [0, 2, 4, 6, 7, 9, 10, 11, 13];

/** Folds of cloth: neither evenly spaced nor equally deep. */
const FOLDS = [0.9, -0.7, 0.2, 0.75, -1, 0.35, -0.35, 1, -0.6, 0.5, -0.9, 0.1, 0.8, -0.8, 0.45, -0.2, 0.95, -1, 0.25, 0.6, -0.55, 0.7, -0.4, -0.75];

export function robedFigure(lite = false): BufferGeometry {
  const pos: number[] = [];
  const shade: number[] = [];
  const index: number[] = [];
  const point = (x: number, y: number, z: number, k: number): number => {
    pos.push(x, y, z);
    shade.push(k, k, k);
    return pos.length / 3 - 1;
  };
  /** Joins rings of n points (listed from the bottom up, going round from +z towards +x), outside out. */
  const skin = (rings: number[][], closed: boolean): void => {
    for (let r = 0; r + 1 < rings.length; r++) {
      const [a, b] = [rings[r], rings[r + 1]];
      const n = a.length;
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const j = (i + 1) % n;
        index.push(a[i], a[j], b[j], a[i], b[j], b[i]);
      }
    }
  };
  const cap = (ring: number[], y: number, k: number, up: boolean): void => {
    let [x, z] = [0, 0];
    for (const i of ring) {
      x += pos[i * 3] / ring.length;
      z += pos[i * 3 + 2] / ring.length;
    }
    const c = point(x, y, z, k);
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      if (up) index.push(a, b, c);
      else index.push(b, a, c);
    });
  };

  // The robe.
  const around = lite ? 10 : 24;
  const rows = lite ? ROBE_LITE.map((i) => ROBE[i]) : ROBE;
  const rings = rows.map(([y, w, d, fold, k]) =>
    Array.from({ length: around }, (_, i) => {
      const a = (i / around) * Math.PI * 2 + (lite ? 0 : y * 0.12);
      const f = FOLDS[Math.floor((i * FOLDS.length) / around)];
      const r = 1 + f * fold;
      return point(Math.sin(a) * w * r, y, Math.cos(a) * d * r, k * (1 + f * fold * 1.6));
    }),
  );
  skin(rings, true);
  if (!lite) {
    // The tips of the feet under the hem.
    for (const side of [-1, 1]) {
      const foot = [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return point(side * 0.1 + Math.sin(a) * 0.05, 0.005, -0.255 + Math.cos(a) * 0.1, 0.4);
      });
      cap(foot, 0.075, 0.5, true);
    }
  }

  // Sleeves, wide at the wrist: centre, radius and shade from the wrist up to the shoulder.
  const arm: ReadonlyArray<readonly [number, number, number, number, number]> = [
    [0.262, 0.8, -0.115, 0.082, 0.78],
    [0.288, 0.96, -0.052, 0.076, 0.92],
    [0.287, 1.13, 0.0, 0.072, 0.98],
    [0.246, 1.28, 0.006, 0.076, 1.02],
    [0.176, 1.37, 0.004, 0.05, 1.0],
  ];
  const sides = lite ? 5 : 9;
  for (const side of [-1, 1]) {
    const parts = lite ? [arm[0], arm[2], arm[4]] : arm;
    const loops = parts.map(([x, y, z, r, k], j) =>
      Array.from({ length: sides }, (_, i) => {
        const a = (i / sides) * Math.PI * 2;
        const crease = j < 3 ? 1 + 0.08 * FOLDS[(i * 5 + j) % FOLDS.length] : 1;
        return point(side * x + Math.sin(a) * r * crease, y - Math.sin(a) * side * (j > 2 ? r * 0.45 : 0), z + Math.cos(a) * r * crease, k);
      }),
    );
    skin(loops, true);
    cap(loops[0], arm[0][1] + 0.03, 0.42, false);
  }

  // The head: plain, without features.
  const lat = lite ? 5 : 9;
  const lon = lite ? 7 : 14;
  const head: number[][] = [];
  for (let j = 0; j <= lat; j++) {
    const p = Math.PI * (1 - j / lat);
    const r = Math.max(Math.sin(p), 0.02);
    head.push(Array.from({ length: lon }, (_, i) => {
      const a = (i / lon) * Math.PI * 2;
      return point(Math.sin(a) * r * 0.102, 1.618 + Math.cos(p) * 0.135, Math.cos(a) * r * 0.115, 0.92);
    }));
  }
  skin(head, true);

  // The head cloth: closed over the brow, open in front below it, falling on the shoulders and the back.
  // Height, half width, half depth, how far back it sits, half of the opening in front (radians), shade.
  const cloth: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
    [1.2, 0.23, 0.17, 0.045, 1.35, 1.12],
    [1.3, 0.262, 0.186, 0.026, 1.0, 1.2],
    [1.385, 0.232, 0.17, 0.018, 0.74, 1.22],
    [1.46, 0.166, 0.152, 0.018, 0.62, 1.16],
    [1.55, 0.136, 0.146, 0.012, 0.66, 1.2],
    [1.63, 0.131, 0.145, 0.01, 0.66, 1.24],
    [1.682, 0.128, 0.142, 0.006, 0.4, 1.24],
    [1.692, 0.131, 0.146, 0.004, 0.0, 0.5],
    [1.716, 0.127, 0.141, 0.004, 0.0, 0.5],
    [1.726, 0.12, 0.133, 0.004, 0.0, 1.26],
    [1.766, 0.076, 0.085, 0.004, 0.0, 1.28],
    [1.782, 0.006, 0.006, 0.004, 0.0, 1.28],
  ];
  const wide = lite ? 9 : 19;
  const sheets = (lite ? [0, 1, 3, 5, 7, 9, 11] : cloth.map((_, i) => i)).map((q) => {
    const [y, w, d, back, gap, k] = cloth[q];
    return Array.from({ length: wide }, (_, i) => {
      const a = -Math.PI + gap + ((Math.PI * 2 - gap * 2) * i) / (wide - 1);
      const f = q < 4 && !lite ? 0.05 * FOLDS[(i * 3) % FOLDS.length] : 0;
      return point(Math.sin(a) * w * (1 + f), y, Math.cos(a) * d * (1 + f) + back, k * (1 + f * 1.8));
    });
  });
  skin(sheets, false);

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(shade), 3));
  geometry.setAttribute('aPart', new BufferAttribute(new Float32Array(pos.length / 3).map((_, i) => Math.min(1, pos[i * 3 + 1] / 1.75)), 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

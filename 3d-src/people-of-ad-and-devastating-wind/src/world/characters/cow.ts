import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type Point = [number, number, number];

/** Gives a part its shade, which is multiplied by the animal's own colour. */
function shaded(g: THREE.BufferGeometry, shade: number): THREE.BufferGeometry {
  g.deleteAttribute('uv');
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count * 3).fill(shade), 3));
  return g;
}

function ball(r: Point, at: Point, shade: number, detail = 12, tilt = 0): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, detail, Math.max(6, Math.round(detail * 0.7)));
  g.scale(...r);
  if (tilt) g.rotateX(tilt);
  return shaded(g.translate(...at), shade);
}

/** A leg, a neck, a horn or a tail: a tube along `points`, as thick at each of them as `radii` says. */
function limb(points: Point[], radii: number[], shade: number, rings: number, sides: number): THREE.BufferGeometry {
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), rings, 1, sides);
  const p = g.getAttribute('position');
  const nor = g.getAttribute('normal');
  for (let i = 0; i < p.count; i++) {
    const u = (Math.floor(i / (sides + 1)) / rings) * (radii.length - 1);
    const k = Math.min(radii.length - 2, Math.floor(u));
    const r = radii[k] + (radii[k + 1] - radii[k]) * (u - k);
    p.setXYZ(i, p.getX(i) + nor.getX(i) * (r - 1), p.getY(i) + nor.getY(i) * (r - 1), p.getZ(i) + nor.getZ(i) * (r - 1));
  }
  g.computeVertexNormals();
  return shaded(g, shade);
}

/** A humped cow of the old Arabian kind (original model), facing -z and standing on y = 0. */
export function cowGeometry(): THREE.BufferGeometry {
  const parts = [
    // Belly, haunches, chest and the hump over the shoulders.
    ball([0.33, 0.37, 0.8], [0, 0.98, 0.02], 1, 16),
    ball([0.31, 0.36, 0.38], [0, 1.02, 0.52], 1),
    ball([0.28, 0.4, 0.38], [0, 0.98, -0.5], 0.96),
    ball([0.2, 0.2, 0.42], [0, 1.24, -0.46], 0.98),
    ball([0.13, 0.17, 0.23], [0, 1.33, -0.47], 0.95),
    // Neck with its dewlap, head and muzzle.
    limb([[0, 1.1, -0.66], [0, 1.2, -0.92], [0, 1.3, -1.14]], [0.26, 0.19, 0.14], 0.98, 6, 9),
    ball([0.045, 0.19, 0.3], [0, 1.0, -0.84], 0.94, 10, 0.62),
    ball([0.13, 0.15, 0.24], [0, 1.28, -1.26], 1, 12, -0.5),
    ball([0.085, 0.085, 0.1], [0, 1.15, -1.43], 0.55, 8),
    // Tail with its tuft.
    limb([[0, 1.24, 0.86], [0, 0.98, 0.96], [0, 0.55, 0.94]], [0.035, 0.022, 0.018], 0.9, 5, 5),
    ball([0.035, 0.1, 0.035], [0, 0.48, 0.94], 0.4, 6),
  ];
  for (const s of [-1, 1]) {
    parts.push(limb([[s * 0.09, 1.38, -1.18], [s * 0.24, 1.47, -1.18], [s * 0.29, 1.64, -1.22]], [0.032, 0.026, 0.008], 2.1, 5, 6));
    parts.push(ball([0.11, 0.05, 0.03], [s * 0.2, 1.34, -1.12], 0.9, 6));
    for (const back of [false, true]) {
      const z = back ? 0.56 : -0.52;
      const bend = back ? 0.06 : -0.02;
      parts.push(limb([[s * 0.17, 0.98, z], [s * 0.18, 0.68, z + bend * 0.4], [s * 0.18, 0.42, z + bend], [s * 0.18, 0.08, z]], [back ? 0.17 : 0.14, 0.1, 0.058, 0.05], 0.9, 7, 7));
      parts.push(ball([0.066, 0.05, 0.08], [s * 0.18, 0.04, z - 0.015], 0.35, 7));
    }
  }
  const g = mergeGeometries(parts, false) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return g;
}

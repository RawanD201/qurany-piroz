import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** How high above the ground the legs hang from the body (m). */
export const CAMEL_HIP = 1.42;
/** Where they hang: [x, z] of front left, front right, back left, back right. */
export const CAMEL_LEGS: ReadonlyArray<readonly [number, number]> = [
  [-0.22, 0.66],
  [0.22, 0.66],
  [-0.22, -0.7],
  [0.22, -0.7],
];

function tint(g: THREE.BufferGeometry, color: THREE.Color): THREE.BufferGeometry {
  const n = g.getAttribute('position').count;
  const c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) color.toArray(c, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

function ball(r: [number, number, number], at: [number, number, number], color: THREE.Color, detail = 20, tilt = 0): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, detail, Math.round(detail * 0.7));
  g.scale(...r);
  if (tilt) g.rotateX(tilt);
  g.translate(...at);
  return tint(g, color);
}

/** A limb or a neck: a tube along `points`, as thick at each of them as `radii` says. */
function limb(points: Array<[number, number, number]>, radii: number[], color: THREE.Color, rings: number, sides = 12): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, rings, 1, sides);
  const p = g.getAttribute('position');
  const nor = g.getAttribute('normal');
  for (let i = 0; i < p.count; i++) {
    const u = (Math.floor(i / (sides + 1)) / rings) * (radii.length - 1);
    const k = Math.min(radii.length - 2, Math.floor(u));
    const r = radii[k] + (radii[k + 1] - radii[k]) * (u - k);
    p.setXYZ(i, p.getX(i) + nor.getX(i) * (r - 1), p.getY(i) + nor.getY(i) * (r - 1), p.getZ(i) + nor.getZ(i) * (r - 1));
  }
  g.computeVertexNormals();
  return tint(g, color);
}

function join(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts) as THREE.BufferGeometry;
  for (const p of parts) p.dispose();
  return g;
}

/**
 * A dromedary with two woollen bags, facing +z and standing on y = 0: its body, and
 * the legs, each around its own hip, for front and back.
 */
export function camelParts(): { body: THREE.BufferGeometry; front: THREE.BufferGeometry; back: THREE.BufferGeometry } {
  const coat = new THREE.Color(0xb48f62);
  const under = new THREE.Color(0xa07c53);
  const dark = new THREE.Color(0x5b4634);
  const wool = new THREE.Color(0xa99a80);
  const mat = new THREE.Color(0x6e5a45);
  const cord = new THREE.Color(0x8c7654);
  const parts = [
    ball([0.42, 0.47, 1.0], [0, 1.58, 0], coat, 24),
    ball([0.36, 0.44, 0.44], [0, 1.52, 0.68], under),
    ball([0.34, 0.4, 0.4], [0, 1.6, -0.62], coat),
    ball([0.31, 0.46, 0.5], [0, 1.98, -0.05], coat),
    limb([[0, 1.66, 0.78], [0, 1.5, 1.2], [0, 1.62, 1.56], [0, 1.95, 1.76], [0, 2.2, 1.86]], [0.27, 0.19, 0.155, 0.125, 0.12], coat, 18, 14),
    ball([0.125, 0.14, 0.27], [0, 2.22, 1.98], coat, 16, 0.22),
    ball([0.09, 0.08, 0.11], [0, 2.14, 2.2], under, 12),
    ball([0.062, 0.03, 0.03], [0, 2.1, 2.29], dark, 8),
    limb([[0.075, 2.31, 1.86], [0.1, 2.4, 1.83]], [0.034, 0.012], coat, 3, 7),
    limb([[-0.075, 2.31, 1.86], [-0.1, 2.4, 1.83]], [0.034, 0.012], coat, 3, 7),
    limb([[0, 1.76, -0.96], [0, 1.5, -1.09], [0, 1.16, -1.1]], [0.05, 0.03, 0.045], dark, 6, 7),
    // The load: a felt mat around the hump, a bag on either side and the cords that hold them.
    ball([0.45, 0.32, 0.6], [0, 1.83, -0.05], mat, 22),
  ];
  for (const s of [-1, 1]) {
    parts.push(ball([0.2, 0.36, 0.46], [s * 0.53, 1.58, -0.08], wool, 18));
    for (const z of [-0.28, 0.14]) parts.push(limb([[s * 0.12, 2.18, z], [s * 0.46, 1.98, z], [s * 0.735, 1.6, z], [s * 0.55, 1.23, z]], [0.017, 0.017, 0.017, 0.017], cord, 12, 5));
  }
  const leg = (back: boolean): THREE.BufferGeometry => {
    const knee = back ? -0.07 : 0.03;
    return join([
      limb([[0, 0.14, 0], [0, -0.3, knee * 0.4], [0, -0.68, knee], [0, -1.02, knee * 0.6], [0, -1.34, 0]], [back ? 0.18 : 0.15, 0.115, 0.075, 0.056, 0.062], coat, 16, 10),
      ball([0.082, 0.075, 0.085], [0, -0.68, knee + (back ? 0 : 0.012)], under, 10),
      ball([0.105, 0.055, 0.135], [0, -1.375, 0.035], dark, 12),
    ]);
  };
  return { body: join(parts), front: leg(false), back: leg(true) };
}

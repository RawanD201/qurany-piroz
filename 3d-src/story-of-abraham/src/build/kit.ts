/**
 * Shapes that buildings and everyday things are made of. Everything is built in
 * world coordinates and merged per material, so a whole town costs few draw calls.
 */
import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  SphereGeometry,
  Vector2,
  Color,
  type Matrix4,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { worldNoise } from '../core/simplex';

/** Local (along the house axes) → world offset. */
export function rot(lx: number, lz: number, yaw: number): [number, number] {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return [lx * c + lz * s, -lx * s + lz * c];
}

/**
 * Gives every vertex one colour, and surface coordinates in metres (`uv`: along
 * the wall and up it, or the ground plan on top) unless the shape brings its own.
 */
export function paint(g: BufferGeometry, color: Color, ownUv = false): BufferGeometry {
  const pos = g.getAttribute('position');
  const n = pos.count;
  const c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) color.toArray(c, i * 3);
  g.setAttribute('color', new Float32BufferAttribute(c, 3));
  if (!ownUv) {
    const nor = g.getAttribute('normal');
    const uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const [nx, nz] = [nor.getX(i), nor.getZ(i)];
      const flat = Math.hypot(nx, nz);
      const top = Math.abs(nor.getY(i)) > 0.72;
      uv[i * 2] = top ? pos.getX(i) : (pos.getZ(i) * nx - pos.getX(i) * nz) / (flat || 1);
      uv[i * 2 + 1] = top ? pos.getZ(i) : pos.getY(i);
    }
    g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  }
  if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
  return g;
}

/** Oriented box standing on y. */
export function box(w: number, h: number, d: number, x: number, y: number, z: number, yaw: number, color: Color): BufferGeometry {
  const g = new BoxGeometry(w, h, d);
  g.rotateY(yaw);
  g.translate(x, y + h / 2, z);
  return paint(g, color);
}

/** Round pole between two points. */
export function pole(a: [number, number, number], b: [number, number, number], r0: number, r1: number, color: Color, sides = 7): BufferGeometry {
  const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const len = Math.hypot(dx, dy, dz);
  const g = new CylinderGeometry(r1, r0, len, sides, 1);
  g.translate(0, len / 2, 0);
  g.rotateX(Math.acos(Math.max(-1, Math.min(1, dy / len))));
  g.rotateY(Math.atan2(dx, dz));
  g.translate(a[0], a[1], a[2]);
  return paint(g, color);
}

/** A rough branch between two points: crooked, knotted, thinner toward its end, with a pale cut. */
export function branch(a: [number, number, number], b: [number, number, number], r0: number, r1: number, color: Color, rand: () => number, sides = 7, rows = 6): BufferGeometry {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const g = new CylinderGeometry(r1, r0, len, sides, rows);
  g.translate(0, len / 2, 0);
  const p = g.getAttribute('position');
  const [k1, k2, k3] = [rand() * 6, rand() * 6, rand() * 6];
  const bend = len * (0.03 + rand() * 0.05);
  const col = new Float32Array(p.count * 3);
  const cut = new Color().setHex(0xa58a66);
  for (let i = 0; i < p.count; i++) {
    const u = p.getY(i) / len;
    const at = Math.atan2(p.getZ(i), p.getX(i));
    const knot = 1 + 0.16 * Math.sin(u * 17 + k1 + at) + 0.12 * Math.sin(u * 9 + k2 - at * 2) + 0.07 * Math.sin(at * 3 + k3);
    const face = i >= (rows + 1) * (sides + 1);
    p.setXYZ(i, p.getX(i) * knot + bend * Math.sin(u * 3.1 + k1) + bend * 0.5 * Math.sin(u * 7 + k2), p.getY(i), p.getZ(i) * knot + bend * Math.sin(u * 3.6 + k3));
    const c = face ? cut : color;
    const shade = face ? 0.9 : 0.72 + 0.28 * Math.sin(at * 2 + k2 + u * 5) + 0.16 * Math.sin(u * 31 + k3);
    col.set([c.r * shade, c.g * shade, c.b * shade], i * 3);
  }
  g.computeVertexNormals();
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.rotateX(Math.acos(Math.max(-1, Math.min(1, (b[1] - a[1]) / len))));
  g.rotateY(Math.atan2(b[0] - a[0], b[2] - a[2]));
  g.translate(a[0], a[1], a[2]);
  return g;
}

/** Outline of a rectangle with rounded corners, anticlockwise from above; unit normals alongside. */
function outline(w: number, d: number, r: number, step: number): Array<[number, number, number, number]> {
  const pts: Array<[number, number, number, number]> = [];
  const hw = w / 2 - r;
  const hd = d / 2 - r;
  const corners = [[hw, hd, 0], [-hw, hd, 1], [-hw, -hd, 2], [hw, -hd, 3]];
  for (let i = 0; i < 4; i++) {
    const [x, z, q] = corners[i];
    for (let k = 0; k <= 2; k++) {
      const a = (q + k / 2) * (Math.PI / 2);
      pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
    }
    // Points along the wall let it wander a little, as hand-built walls do.
    const [nx, nz] = corners[(i + 1) % 4];
    const a = (q + 1) * (Math.PI / 2);
    const len = Math.hypot(nx - x, nz - z);
    const n = Math.floor(len / step);
    for (let k = 1; k < n; k++) {
      const t = k / n;
      pts.push([x + (nx - x) * t + Math.cos(a) * r, z + (nz - z) * t + Math.sin(a) * r, Math.cos(a), Math.sin(a)]);
    }
  }
  return pts;
}

export interface MudSolid {
  w: number;
  d: number;
  /** Rings from the bottom up: how far in from the outline, and the height. */
  rings: Array<[inset: number, y: number]>;
  radius?: number;
  /** How far the walls wander (m). */
  wobble?: number;
  /** Extra unevenness of the upper rings (broken walls). */
  ragged?: number;
  step?: number;
}

/** A hand-shaped block of mud brick: rounded corners, uneven walls, closed on top. */
export function mud(s: MudSolid, x: number, y: number, z: number, yaw: number, color: Color): BufferGeometry {
  const { w, d, rings, radius = 0.14, wobble = 0.035, ragged = 0, step = 1.4 } = s;
  const pts = outline(w, d, Math.min(radius, w / 2 - 0.01, d / 2 - 0.01), step);
  // The outline closes on a second copy of its first point, where `uv` starts again.
  pts.push(pts[0]);
  const n = pts.length;
  const along: number[] = [x * 1.3 + z * 2.1];
  for (let i = 1; i < n; i++) along.push(along[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const c = Math.cos(yaw);
  const sn = Math.sin(yaw);
  const push = (lx: number, ly: number, lz: number): void => {
    pos.push(x + lx * c + lz * sn, y + ly, z - lx * sn + lz * c);
  };
  rings.forEach(([inset, ry], ri) => {
    const high = ri / (rings.length - 1);
    for (let i = 0; i < n; i++) {
      const [px, pz, nx, nz] = pts[i];
      const off = worldNoise.noise((x + px) * 0.7 + ri * 0.13, (z + pz) * 0.7 + ry * 0.5) * wobble - inset;
      const lift = worldNoise.noise((x + px) * 1.1 + 40, (z + pz) * 1.1) * (wobble * 0.8 + ragged) * high;
      // Never let an inset carry a point past the middle.
      const lx = Math.abs(px) < 1e-6 ? 0 : px + nx * Math.max(off, -Math.abs(px));
      const lz = Math.abs(pz) < 1e-6 ? 0 : pz + nz * Math.max(off, -Math.abs(pz));
      push(lx, ry + lift, lz);
      uv.push(along[i], y + ry);
    }
  });
  for (let r = 0; r < rings.length - 1; r++) {
    for (let i = 0; i < n - 1; i++) {
      const a = r * n + i;
      const b = a + 1;
      idx.push(a, a + n, b, b, a + n, b + n);
    }
  }
  // The top, with its own points so its edge stays crisp.
  const last = (rings.length - 1) * n;
  const start = pos.length / 3;
  let my = 0;
  for (let i = 0; i < n; i++) {
    pos.push(pos[(last + i) * 3], pos[(last + i) * 3 + 1], pos[(last + i) * 3 + 2]);
    uv.push(pos[(last + i) * 3], pos[(last + i) * 3 + 2]);
    my += pos[(last + i) * 3 + 1] / n;
  }
  push(0, my - y, 0);
  uv.push(x, z);
  for (let i = 0; i < n - 1; i++) idx.push(start + i, start + n, start + i + 1);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Smooth over the seam of the outline.
  const nor = g.getAttribute('normal');
  for (let r = 0; r < rings.length; r++) {
    const a = r * n;
    const b = a + n - 1;
    const v = [nor.getX(a) + nor.getX(b), nor.getY(a) + nor.getY(b), nor.getZ(a) + nor.getZ(b)];
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    nor.setXYZ(a, v[0] / l, v[1] / l, v[2] / l);
    nor.setXYZ(b, v[0] / l, v[1] / l, v[2] / l);
  }
  return paint(g, color, true);
}

/** Rings of a flat-roofed building: walls leaning in, a rounded parapet, the roof inside it. */
export function houseRings(base: number, roof: number, parapet: number, lean: number): Array<[number, number]> {
  const top = roof + parapet;
  return [
    [0, base],
    [lean * 0.55, base + (roof - base) * 0.55],
    [lean, top - 0.12],
    [lean + 0.05, top - 0.03],
    [lean + 0.13, top],
    [lean + 0.22, top - 0.04],
    [lean + 0.27, top - 0.14],
    [lean + 0.3, roof],
  ];
}

/** Rings of a free-standing wall or block with a rounded top. */
export function blockRings(base: number, top: number, lean: number, round: number): Array<[number, number]> {
  return [
    [0, base],
    [lean, top - round],
    [lean + round * 0.3, top - round * 0.3],
    [lean + round, top],
  ];
}

/** Coarse cloth stretched between four corners (a, b front; c, d back), sagging in the middle. */
export function awning(corners: Array<[number, number, number]>, sag: number, flap: number, color: Color, seed: number): BufferGeometry {
  const nu = 14;
  const nv = 10;
  const pos: number[] = [];
  const idx: number[] = [];
  const [a, b, c, d] = corners;
  const at = (u: number, v: number, k: number): number => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v;
  for (let j = 0; j <= nv + 1; j++) {
    // The last row hangs down over the front edge.
    const v = Math.max(0, (j - 1) / nv);
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      const belly = 4 * u * (1 - u);
      const drop = sag * (belly * 0.45 + 4 * v * (1 - v) * 0.25 + belly * 4 * v * (1 - v) * 0.5);
      const ripple = worldNoise.noise(u * 5 + seed, v * 3 + seed * 1.7) * 0.05;
      const pull = 0.06 * Math.sin(Math.PI * u);
      const y = at(u, v, 1) - drop + ripple;
      const x = at(u, v, 0) + (at(u, 0.5, 0) - at(u, v, 0)) * pull;
      const z = at(u, v, 2) + (at(u, 0.5, 2) - at(u, v, 2)) * pull;
      pos.push(x, j === 0 ? y - flap * (0.8 + 0.35 * worldNoise.noise(u * 9 + seed, 3)) : y, z);
    }
  }
  const m = nu + 1;
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i < nu; i++) {
      const p = j * m + i;
      idx.push(p, p + 1, p + m, p + 1, p + m + 1, p + m);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return paint(g, color);
}

type Profile = Array<[r: number, y: number]>;

/** Thrown jars, one metre tall before scaling. */
export const JARS: Profile[] = [
  // Storage jar.
  [[0.001, 0], [0.14, 0], [0.22, 0.09], [0.31, 0.28], [0.335, 0.46], [0.29, 0.66], [0.18, 0.82], [0.13, 0.88], [0.135, 0.94], [0.175, 0.985], [0.165, 1], [0.12, 0.965], [0.105, 0.88], [0.001, 0.8]],
  // Tall water jar with a narrow neck.
  [[0.001, 0], [0.09, 0], [0.13, 0.06], [0.24, 0.3], [0.265, 0.5], [0.2, 0.7], [0.095, 0.81], [0.075, 0.9], [0.085, 0.96], [0.12, 1], [0.105, 1.0], [0.06, 0.93], [0.001, 0.86]],
  // Wide open pot.
  [[0.001, 0], [0.2, 0], [0.34, 0.14], [0.44, 0.38], [0.42, 0.62], [0.34, 0.74], [0.36, 0.8], [0.4, 0.83], [0.38, 0.845], [0.3, 0.76], [0.3, 0.66], [0.001, 0.6]],
];

export function jar(kind: number, x: number, y: number, z: number, size: number, turn: number, color: Color, sides = 16): BufferGeometry {
  const profile = JARS[kind % JARS.length];
  const g = new LatheGeometry(profile.map(([r, h]) => new Vector2(r, h)), sides);
  const parts: BufferGeometry[] = [paint(g, color)];
  if (kind === 1) {
    // Two handles from the neck to the shoulder.
    for (const s of [-1, 1]) {
      const path: Array<[number, number, number]> = [[s * 0.08, 0.93, 0], [s * 0.19, 0.92, 0], [s * 0.225, 0.82, 0], [s * 0.18, 0.7, 0]];
      for (let i = 0; i < 3; i++) parts.push(pole(path[i], path[i + 1], 0.02, 0.02, color, 5));
    }
  }
  const out = parts.length > 1 ? (mergeGeometries(parts) ?? parts[0]) : parts[0];
  if (parts.length > 1) for (const p of parts) p.dispose();
  out.scale(size, size, size);
  out.rotateY(turn);
  out.translate(x, y, z);
  return out;
}

/** A woven basket, and the heap of goods in it. */
export function basket(x: number, y: number, z: number, r: number, h: number, color: Color): BufferGeometry {
  const g = new LatheGeometry(
    [[0.001, 0.02], [0.78, 0], [0.92, 0.4], [1.0, 0.92], [1.05, 1], [0.98, 1.02], [0.93, 0.9], [0.001, 0.72]].map(([a, b]) => new Vector2(a * r, b * h)),
    16,
  );
  g.translate(x, y, z);
  return paint(g, color);
}

export function heap(x: number, y: number, z: number, r: number, h: number, color: Color): BufferGeometry {
  const g = new SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const n = 1 + worldNoise.noise(p.getX(i) * 4 + x, p.getZ(i) * 4 + z) * 0.12;
    p.setXYZ(i, p.getX(i) * r * n, Math.pow(p.getY(i), 1.3) * h * n, p.getZ(i) * r * n);
  }
  g.computeVertexNormals();
  g.translate(x, y, z);
  return paint(g, color);
}

/** A tied sack of coarse cloth, standing. */
export function sack(x: number, y: number, z: number, s: number, color: Color): BufferGeometry {
  const g = new SphereGeometry(0.34, 14, 10);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / 0.34;
    const a = Math.atan2(p.getZ(i), p.getX(i));
    const pinch = t > 0.7 ? 1 - (t - 0.7) * 2.2 : 1;
    const k = pinch * (t < 0 ? 1.12 : 1) * (1 + Math.sin(a * 7) * 0.05 * Math.max(0, t));
    p.setXYZ(i, p.getX(i) * k, Math.max(p.getY(i) * 1.3, -0.3) + 0.3, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  g.scale(s, s, s);
  g.translate(x, y, z);
  return paint(g, color);
}

/** A stack of split logs lying along the local x axis. */
export function logs(x: number, y: number, z: number, yaw: number, rows: number, len: number, color: Color, rand: () => number): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < rows + 2 - r; i++) {
      const lz = (i - (rows + 1 - r) / 2) * 0.17;
      const l = len * (0.86 + rand() * 0.24);
      const [ax, az] = rot(-l / 2, lz + (rand() - 0.5) * 0.04, yaw);
      const [bx, bz] = rot(l / 2, lz + (rand() - 0.5) * 0.04, yaw);
      const ly = y + 0.08 + r * 0.145;
      const thick = 0.062 + rand() * 0.028;
      out.push(pole([x + ax, ly, z + az], [x + bx, ly, z + bz], thick, thick * 0.92, color.clone().multiplyScalar(0.75 + rand() * 0.4), 6));
    }
  }
  return out;
}

/** Everything in `list` turned by `matrix` (used for fallen pieces). */
export function placed(g: BufferGeometry, matrix: Matrix4): BufferGeometry {
  g.applyMatrix4(matrix);
  return g;
}

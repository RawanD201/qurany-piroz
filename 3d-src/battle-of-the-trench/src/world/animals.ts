/**
 * Low-poly, vertex-coloured geometries shared by the camps and the moving
 * columns: horse, camel (standing and kneeling), a robed rider seated on
 * either, and the faceless standing figure. All original procedural models.
 *
 * Local frame: +Z forward (head), +Y up, origin on the ground under the body.
 */
import { BufferAttribute, IcosahedronGeometry, LatheGeometry, Vector2, type BufferGeometry, type Color } from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { GeoBuilder, tint } from './geo';

function blob(b: GeoBuilder, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: Color | number, detail = 1): void {
  const g = new IcosahedronGeometry(1, detail);
  g.scale(sx, sy, sz);
  g.translate(x, y, z);
  b.add(g, color);
}

function leg(b: GeoBuilder, x: number, z: number, top: number, len: number, r: number, color: Color | number, pitch = 0): void {
  b.cylinder(x, top - len / 2, z, r, r * 0.75, len, 5, color, 0, pitch);
}

/** Horse, ~1.55 m at the withers. */
export function buildHorse(coat: number): BufferGeometry {
  const b = new GeoBuilder();
  const c = tint(coat);
  const dark = tint(coat, 0.6);
  blob(b, 0, 1.25, 0, 0.36, 0.38, 0.95, c);
  blob(b, 0, 1.3, 0.62, 0.3, 0.36, 0.36, c);
  // Neck and head.
  b.cylinder(0, 1.62, 0.92, 0.13, 0.22, 0.78, 6, c, 0, 0.75);
  blob(b, 0, 1.9, 1.28, 0.12, 0.13, 0.32, c);
  b.box(0, 2.0, 1.02, 0.05, 0.28, 0.5, 0, dark, 0.7);
  // Legs.
  for (const [x, z] of [[-0.17, 0.62], [0.17, 0.62], [-0.17, -0.62], [0.17, -0.62]] as const) leg(b, x, z, 1.05, 1.05, 0.075, dark);
  // Tail.
  b.cylinder(0, 1.1, -1.02, 0.05, 0.11, 0.7, 5, dark, 0, -0.35);
  return b.build()!;
}

/** Camel standing (~2 m at the hump) or kneeling (couched). */
export function buildCamel(coat: number, kneeling: boolean): BufferGeometry {
  const b = new GeoBuilder();
  const c = tint(coat);
  const dark = tint(coat, 0.75);
  const y = kneeling ? 0.62 : 1.5;
  blob(b, 0, y, 0, 0.42, 0.42, 0.95, c);
  blob(b, 0, y + 0.42, -0.05, 0.3, 0.33, 0.42, tint(coat, 1.05));
  // Long neck curving forward and up; head.
  b.cylinder(0, y + 0.05, 0.98, 0.12, 0.2, 0.75, 6, c, 0, 1.25);
  b.cylinder(0, y + 0.45, 1.33, 0.1, 0.12, 0.62, 6, c, 0, 0.2);
  blob(b, 0, y + 0.78, 1.5, 0.12, 0.12, 0.27, c);
  if (kneeling) {
    // Folded legs under the body.
    for (const [x, z] of [[-0.3, 0.55], [0.3, 0.55], [-0.3, -0.5], [0.3, -0.5]] as const) blob(b, x, 0.18, z, 0.14, 0.15, 0.42, dark, 0);
  } else {
    for (const [x, z] of [[-0.2, 0.6], [0.2, 0.6], [-0.2, -0.62], [0.2, -0.62]] as const) leg(b, x, z, 1.3, 1.3, 0.07, dark);
  }
  b.cylinder(0, y - 0.1, -0.98, 0.03, 0.06, 0.5, 4, dark, 0, -0.3);
  return b.build()!;
}

/** A saddle cloth and a robed rider sitting at the given seat height. */
export function buildRider(seatY: number, robe: number, seatZ = 0.1): BufferGeometry {
  const b = new GeoBuilder();
  const c = tint(robe);
  const cloth = tint(robe, 0.7);
  b.box(0, seatY - 0.02, seatZ, 0.78, 0.08, 0.8, 0, cloth);
  // Seated, robed torso (no face), head cloth, legs down both sides.
  b.lathe(0, seatY, seatZ, [[0.0, 0], [0.24, 0.02], [0.22, 0.35], [0.2, 0.6], [0.12, 0.7], [0.0, 0.72]], 10, c);
  blob(b, 0, seatY + 0.84, seatZ + 0.02, 0.11, 0.13, 0.11, tint(robe, 0.9));
  b.lathe(0, seatY + 0.68, seatZ - 0.02, [[0.0, 0.32], [0.13, 0.28], [0.17, 0.12], [0.2, 0.0], [0.0, 0.0]], 10, tint(robe, 1.1));
  for (const s of [-1, 1]) b.cylinder(s * 0.3, seatY - 0.32, seatZ + 0.12, 0.07, 0.08, 0.68, 5, c, 0, 0.25, s * 0.2);
  return b.build()!;
}

/** Robed figure ~1.75 m tall with a head cloth over the shoulders; no facial features. */
export function buildPerson(bend = 0): BufferGeometry {
  const prof: Array<[number, number]> = [
    [0.0, 0.0], [0.31, 0.0], [0.3, 0.12], [0.26, 0.45], [0.22, 0.85], [0.2, 1.0], [0.215, 1.18],
    [0.225, 1.3], [0.2, 1.38], [0.12, 1.44], [0.06, 1.47], [0.0, 1.48],
  ];
  const robe = new LatheGeometry(prof.map(([r, y]) => new Vector2(r, y)), 14);
  robe.scale(1, 1, 0.72);
  const head = new IcosahedronGeometry(0.11, 2);
  head.scale(0.95, 1.12, 1);
  head.translate(0, 1.6, 0.015);
  const clothProf: Array<[number, number]> = [[0.0, 1.77], [0.1, 1.74], [0.135, 1.66], [0.15, 1.52], [0.22, 1.36], [0.25, 1.22], [0.0, 1.22]];
  const cloth = new LatheGeometry(clothProf.map(([r, y]) => new Vector2(r, y)), 12);
  cloth.scale(1, 1, 0.8);
  cloth.translate(0, 0, -0.03);
  const parts: BufferGeometry[] = [robe, head, cloth];
  const arms = new GeoBuilder();
  for (const side of [-1, 1]) arms.cylinder(side * 0.25, 1.02, 0.03 + bend * 0.25, 0.055, 0.085, 0.62, 7, 0xffffff, 0, -0.12 - bend * 0.9, side * 0.12);
  parts.push(arms.build()!);
  const flat = parts.map((g) => {
    if (g.getAttribute('uv')) g.deleteAttribute('uv');
    if (g.getAttribute('normal')) g.deleteAttribute('normal');
    if (g.getAttribute('color')) g.deleteAttribute('color');
    const ng = g.index ? g.toNonIndexed() : g;
    if (ng !== g) g.dispose();
    return ng;
  });
  const merged = mergeGeometries(flat)!;
  for (const g of flat) g.dispose();
  const g = mergeVertices(merged, 1e-4);
  merged.dispose();
  if (bend > 0) {
    // Lean the upper body forward (digging, lifting): rotate points above the hips about x.
    const p = g.getAttribute('position');
    const hip = 0.8;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y <= hip) continue;
      const k = Math.min(1, (y - hip) / 0.25);
      const a = bend * k;
      const dy = y - hip;
      const z = p.getZ(i);
      p.setY(i, hip + dy * Math.cos(a) - z * Math.sin(a) * 0.3);
      p.setZ(i, z * Math.cos(a) + dy * Math.sin(a));
    }
  }
  g.computeVertexNormals();
  return g;
}

/** A shallow palm-leaf basket (for carrying earth). */
export function buildBasket(): BufferGeometry {
  const g = new LatheGeometry([[0.001, 0], [0.18, 0.02], [0.27, 0.16], [0.29, 0.2]].map(([r, y]) => new Vector2(r, y)), 9);
  g.deleteAttribute('uv');
  const n = g.getAttribute('position').count;
  const col = new Float32Array(n * 3);
  const c = tint(0x9a8350);
  for (let i = 0; i < n; i++) {
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new BufferAttribute(col, 3));
  return g;
}

/** A digging tool (a short-handled pick/hoe), held in the hands. */
export function buildTool(): BufferGeometry {
  const b = new GeoBuilder();
  b.cylinder(0, 0.5, 0, 0.025, 0.03, 1.0, 5, 0x6b5038);
  b.box(0, 1.0, 0.1, 0.06, 0.06, 0.32, 0, 0x55514c);
  return b.build()!;
}

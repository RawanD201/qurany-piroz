// The arches between the columns of the halls and the piers of the Mas'a, in carved plaster.

import { BufferAttribute, BufferGeometry, Vector2 } from 'three';
import { archRise, pointedArch } from './geometry';

/** The plaster texture (textures.ts): its lower half is the arches' carved band, its upper half plain. */
const PLAIN_V = 0.76;

/** Gives a geometry the plaster's plain half, whatever its own UVs. */
export function plain(g: BufferGeometry): BufferGeometry {
  const position = g.getAttribute('position');
  const uv = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i++) uv.set([(position.getX(i) + position.getZ(i)) * 0.25, PLAIN_V + (((position.getY(i) * 0.25) % 1) - 0.5) * 0.3], i * 2);
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  return g;
}

export interface ArchShape {
  /** Half the width of the columns it stands on, metres. */
  pier: number;
  /** Where it springs from them, how high its point is, and the top of the wall over it. */
  spring: number;
  apex: number;
  top: number;
  depth: number;
}

/**
 * An arch between two columns `span` apart (from x = 0 to span, centred on z = 0): its two faces, each
 * with a carved band following the curve, and its underside.
 */
export function archBetween(span: number, { pier, spring, apex, top, depth }: ArchShape, segments: number): BufferGeometry {
  const rise = archRise(span - 2 * pier);
  const points = pointedArch(pier, span - pier, 0, segments).map((p) => new Vector2(p.x, spring + (p.y * (apex - spring)) / rise));
  const band = 0.5;
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const half = depth / 2;
  let along = 0;
  const lengths = points.map((p, i) => (along += i ? p.distanceTo(points[i - 1]) : 0));
  // The band's outer edge, square to the curve.
  const outer = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const t = new Vector2().subVectors(b, a).normalize();
    return new Vector2(p.x - t.y * band, Math.min(top - 0.02, p.y + t.x * band));
  });
  for (const side of [1, -1]) {
    const start = position.length / 3;
    points.forEach((p, i) => {
      const o = outer[i];
      position.push(p.x, p.y, side * (half + 0.03), o.x, o.y, side * (half + 0.03), p.x, o.y, side * half, p.x, top, side * half);
      for (let k = 0; k < 4; k++) normal.push(0, 0, side);
      const u = lengths[i] / 1.1;
      uv.push(u, 0.015, u, 0.485, p.x * 0.25, 0.6, p.x * 0.25, 0.9);
    });
    for (let i = 0; i + 1 < points.length; i++) {
      const a = start + i * 4;
      const b = a + 4;
      const quads = [
        [a, b, b + 1, a + 1],
        [a + 2, b + 2, b + 3, a + 3],
      ];
      for (const [p, q, r, s] of quads) index.push(...(side > 0 ? [p, r, q, p, s, r] : [p, q, r, p, r, s]));
    }
  }
  // The underside, and the narrow top edge of the band is left out (it is above eye level).
  const start = position.length / 3;
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const t = new Vector2().subVectors(b, a).normalize();
    for (const side of [1, -1]) {
      position.push(p.x, p.y, side * (half + 0.03));
      normal.push(t.y, -t.x, 0);
      uv.push(lengths[i] * 0.25, 0.76 + side * 0.1);
    }
  });
  for (let i = 0; i + 1 < points.length; i++) {
    const a = start + i * 2;
    index.push(a, a + 1, a + 3, a, a + 3, a + 2);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(index);
  return g;
}

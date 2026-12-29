/**
 * Keeps roughened shapes in one piece. three's round solids (icosahedron and the
 * like) are lists of loose triangles: a point shared by six faces is there six
 * times. Moved by a new random number each time, the faces come apart, and a rock
 * or a tree's crown turns into a heap of shards.
 */
import type { BufferGeometry } from 'three';

const keyOf = (x: number, y: number, z: number): string => `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`;

/** One random number for each point in space, however often the point is listed. Ask before moving the points. */
export function perPoint(g: BufferGeometry, random: () => number): (i: number) => number {
  const p = g.getAttribute('position');
  const known = new Map<string, number>();
  const values = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const key = keyOf(p.getX(i), p.getY(i), p.getZ(i));
    let v = known.get(key);
    if (v === undefined) {
      v = random();
      known.set(key, v);
    }
    values[i] = v;
  }
  return (i) => values[i];
}

/** Rounded light over the whole shape, also where its faces do not share their points. */
export function smoothNormals(g: BufferGeometry): BufferGeometry {
  g.computeVertexNormals();
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const sums = new Map<string, [number, number, number]>();
  const keys: string[] = [];
  for (let i = 0; i < p.count; i++) {
    const key = keyOf(p.getX(i), p.getY(i), p.getZ(i));
    keys.push(key);
    const s = sums.get(key);
    if (s) {
      s[0] += n.getX(i);
      s[1] += n.getY(i);
      s[2] += n.getZ(i);
    } else sums.set(key, [n.getX(i), n.getY(i), n.getZ(i)]);
  }
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = sums.get(keys[i])!;
    const l = Math.hypot(x, y, z);
    // The two sides of one sheet cancel out: each keeps its own light.
    if (l > 0.2) n.setXYZ(i, x / l, y / l, z / l);
  }
  return g;
}

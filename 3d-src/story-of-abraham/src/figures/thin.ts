/**
 * A lighter copy of a figure for far away: vertices that lie close together become one.
 * Parts that move differently (a leg and the belly beside it) are never joined, so the
 * copy walks exactly like the original.
 */
import { BufferAttribute, BufferGeometry } from 'three';

export function thin(source: BufferGeometry, cell: number): BufferGeometry {
  const index = source.index;
  if (!index) return source;
  const names = Object.keys(source.attributes);
  const pos = source.attributes.position;
  const parts = names.filter((n) => n.startsWith('a')).map((n) => source.attributes[n]);
  const groups = new Map<string, number>();
  const group = new Uint32Array(pos.count);
  const first: number[] = [];
  const sum: number[][] = [];
  const normal = source.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const p = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    let key = p.map((v) => Math.round(v / cell)).join();
    // Which limb it belongs to is the first number of each of the figure's own attributes.
    for (const a of parts) key += `|${Math.round(a.getX(i))}`;
    let g = groups.get(key);
    if (g === undefined) {
      g = first.length;
      groups.set(key, g);
      first.push(i);
      sum.push([0, 0, 0, 0, 0, 0, 0]);
    }
    group[i] = g;
    const s = sum[g];
    s[0] += p[0];
    s[1] += p[1];
    s[2] += p[2];
    s[3] += normal.getX(i);
    s[4] += normal.getY(i);
    s[5] += normal.getZ(i);
    s[6]++;
  }
  const faces: number[] = [];
  for (let f = 0; f < index.count; f += 3) {
    const [a, b, c] = [group[index.getX(f)], group[index.getX(f + 1)], group[index.getX(f + 2)]];
    if (a !== b && b !== c && a !== c) faces.push(a, b, c);
  }
  const out = new BufferGeometry();
  for (const name of names) {
    const from = source.attributes[name] as BufferAttribute;
    const size = from.itemSize;
    const to = new Float32Array(first.length * size);
    first.forEach((i, g) => {
      const s = sum[g];
      const n = Math.hypot(s[3], s[4], s[5]) || 1;
      for (let k = 0; k < size; k++) {
        to[g * size + k] = name === 'position' ? s[k] / s[6] : name === 'normal' ? s[3 + k] / n : from.getComponent(i, k);
      }
    });
    out.setAttribute(name, new BufferAttribute(to, size));
  }
  out.setIndex(faces);
  out.userData = source.userData;
  out.computeBoundingSphere();
  return out;
}

/** Grids of the two lightest models of an animal (metres): far away, and hardly more than a speck. */
const FAR_CELL = 0.075;
const SPECK_CELL = 0.15;

/** Adds the lightest models behind the two that are sculpted. */
export function withFar(tiers: BufferGeometry[]): BufferGeometry[] {
  const last = tiers[tiers.length - 1];
  return [...tiers, thin(last, FAR_CELL), thin(last, SPECK_CELL)];
}

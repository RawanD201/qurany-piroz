/**
 * Geometry helpers for the ark.
 *
 * Form (see ARK in world/layout.ts): the proportions and features follow
 * Genesis 6:14–16 — 300 × 50 × 30 cubits, rooms, pitch within and without, a
 * window finished a cubit from the top, a door in the side, three storeys. The
 * Hebrew word for the ark (tevah) means a box or chest, so the hull is a
 * box-like barge. Everything else is artistic reconstruction. Its material is in
 * ark/wood.ts and its furnishings in ark/hold.ts.
 *
 * All geometry is built directly in ark-local space (origin = centre of the hull
 * bottom, +Z toward the bow end, +Y up), so mesh-local == ark-local.
 */
import { BoxGeometry, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { solidsOf, type Slope } from '../../controls/solid/outline';

/** Texture tiling: one texture tile covers this many metres (u) × (v). */
const TILE_U = 4.0;
const TILE_V = 2.4;

/**
 * Axis-aligned box from min/max corners with UVs scaled to world size, so the
 * plank texture keeps a constant scale on every face. `alongZ` lays planks
 * along Z on the large faces instead of along X. Anything thin enough to be one
 * timber (posts, beams, rails, poles) gets the grain of a single plank instead,
 * running along its length.
 */
export function slab(
  x0: number, y0: number, z0: number,
  x1: number, y1: number, z1: number,
  alongZ = true,
): BufferGeometry {
  const w = Math.abs(x1 - x0);
  const h = Math.abs(y1 - y0);
  const d = Math.abs(z1 - z0);
  const g = new BoxGeometry(w, h, d);
  g.userData.yaw = 0;
  const uv = g.getAttribute('uv');
  // Face order: +x, -x, +y, -y, +z, -z (4 vertices each).
  const faceSize: Array<[number, number]> = [
    [d, h], [d, h],
    alongZ ? [d, w] : [w, d], alongZ ? [d, w] : [w, d],
    [w, h], [w, h],
  ];
  const axis = w >= h && w >= d ? 0 : h >= d ? 1 : 2;
  const across = axis === 0 ? Math.max(h, d) : axis === 1 ? Math.max(w, d) : Math.max(w, h);
  if (across < 0.75) {
    singleTimber(g, axis, x0 * 3.1 + y0 * 1.7 + z0 * 0.93);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return g;
  }
  for (let f = 0; f < 6; f++) {
    const [su, sv] = faceSize[f];
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      const swap = f === 2 || f === 3 ? alongZ : false;
      const u0 = uv.getX(i);
      const v0 = uv.getY(i);
      const u = swap ? v0 : u0;
      const v = swap ? u0 : v0;
      uv.setXY(i, (u * su) / TILE_U, (v * sv) / TILE_V);
    }
  }
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
}

/** Texture coordinates that put one plank of the texture on every side of a box. */
function singleTimber(g: BufferGeometry, axis: 0 | 1 | 2, seed: number): void {
  const uv = g.getAttribute('uv');
  const pos = g.getAttribute('position');
  const nrm = g.getAttribute('normal');
  g.computeBoundingBox();
  const box = g.boundingBox!;
  const size = [box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z];
  const min = [box.min.x, box.min.y, box.min.z];
  const start = Math.abs(Math.sin(seed * 12.9898) * 43758.5453) % 1;
  const plank = Math.floor(start * 8);
  for (let i = 0; i < pos.count; i++) {
    const p = [pos.getX(i), pos.getY(i), pos.getZ(i)];
    const n = [Math.abs(nrm.getX(i)), Math.abs(nrm.getY(i)), Math.abs(nrm.getZ(i))];
    const face = n[0] > 0.5 ? 0 : n[1] > 0.5 ? 1 : 2;
    // Coordinate across the visible face, and along the grain (end grain uses the other one).
    const cross = [0, 1, 2].find((a) => a !== face && a !== axis) ?? 0;
    const along = face === axis ? [0, 1, 2].find((a) => a !== face && a !== cross) ?? 0 : axis;
    const t = (p[cross] - min[cross]) / Math.max(size[cross], 1e-4);
    uv.setXY(i, start * 7 + (p[along] - min[along]) / TILE_U, (plank + 0.14 + 0.72 * t) / 8 + (face === axis ? 0.02 : 0));
  }
}

/** Merge many slabs into one geometry and dispose the parts. `userData.solids`: what each of them takes up. */
export function mergeSlabs(parts: BufferGeometry[]): BufferGeometry {
  const merged = mergeGeometries(parts);
  if (merged) merged.userData = { solids: parts.flatMap((p) => solidsOf(p, 'ark')) };
  for (const p of parts) p.dispose();
  if (!merged) throw new Error('mergeSlabs: incompatible geometries');
  merged.computeBoundingSphere();
  return merged;
}

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** A rectangle minus an inner rectangular hole, as up to four rectangles. */
export function rectMinusHole(outer: Rect, hole: Rect | null): Rect[] {
  if (!hole) return [outer];
  const out: Rect[] = [];
  if (hole.x0 > outer.x0) out.push({ x0: outer.x0, x1: hole.x0, z0: outer.z0, z1: outer.z1 });
  if (hole.x1 < outer.x1) out.push({ x0: hole.x1, x1: outer.x1, z0: outer.z0, z1: outer.z1 });
  if (hole.z0 > outer.z0) out.push({ x0: hole.x0, x1: hole.x1, z0: outer.z0, z1: hole.z0 });
  if (hole.z1 < outer.z1) out.push({ x0: hole.x0, x1: hole.x1, z0: hole.z1, z1: outer.z1 });
  return out;
}

/** An inclined plank ramp from (zA, yA) to (zB, yB) between x0 and x1, `thick` deep. */
export function rampSlab(x0: number, x1: number, zA: number, yA: number, zB: number, yB: number, thick = 0.3): BufferGeometry {
  // Order the ends by Z so the rotation stays within ±90° (top face stays up).
  if (zB < zA) {
    [zA, zB] = [zB, zA];
    [yA, yB] = [yB, yA];
  }
  const len = Math.hypot(zB - zA, yB - yA);
  const g = slab(x0, -thick, 0, x1, 0, len);
  g.translate(0, 0, -len / 2);
  const angle = Math.atan2(yB - yA, zB - zA);
  g.rotateX(-angle);
  g.translate(0, (yA + yB) / 2, (zA + zB) / 2);
  g.userData.slope = { x0, x1, zA, yA, zB, yB, thick } satisfies Slope;
  return g;
}

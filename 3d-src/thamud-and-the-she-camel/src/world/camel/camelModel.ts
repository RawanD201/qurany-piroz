/**
 * Builds the she-camel's skinned mesh from camelShape.ts:
 *   1. the signed distance field is polygonised with Surface Nets,
 *   2. normals come from the field's gradient (smooth, no faceting),
 *   3. each vertex is skinned to the bones of the primitives nearest to it
 *      (up to four bones, weights falling off with distance),
 *   4. vertex colours blend the primitives' coat colours, darker along the back.
 * Runs once at load time (a few hundred milliseconds at the finest setting).
 */
import type { Vector3 } from 'three';
import { Bone, BufferAttribute, BufferGeometry, Color, Skeleton, Uint16BufferAttribute } from 'three';
import { surfaceNets } from './surfaceNets';
import { BONES, CAMEL_BOUNDS, PRIMS, camelSdf, primDistance } from './camelShape';

export interface CamelGeometryInfo {
  geometry: BufferGeometry;
  vertexCount: number;
  triangleCount: number;
}

const tmpColor = new Color();

export function buildCamelGeometry(cell: number): CamelGeometryInfo {
  const min = CAMEL_BOUNDS.min;
  const max = CAMEL_BOUNDS.max;
  const size: [number, number, number] = [
    Math.ceil((max[0] - min[0]) / cell) + 1,
    Math.ceil((max[1] - min[1]) / cell) + 1,
    Math.ceil((max[2] - min[2]) / cell) + 1,
  ];
  const mesh = surfaceNets({ min, size, cell }, camelSdf);
  const pos = mesh.positions;
  const n = pos.length / 3;

  const normals = new Float32Array(n * 3);
  const colors = new Float32Array(n * 3);
  const skinIndex = new Uint16Array(n * 4);
  const skinWeight = new Float32Array(n * 4);
  const eps = cell * 0.5;
  const boneW = new Float32Array(BONES.length);
  const primColors = PRIMS.map((p) => new Color().setHex(p.color));
  const back = new Color().setHex(0xa98257);
  const sigma = 0.028;

  for (let v = 0; v < n; v++) {
    const x = pos[v * 3];
    const y = pos[v * 3 + 1];
    const z = pos[v * 3 + 2];
    // Normal from the gradient.
    const gx = camelSdf(x + eps, y, z) - camelSdf(x - eps, y, z);
    const gy = camelSdf(x, y + eps, z) - camelSdf(x, y - eps, z);
    const gz = camelSdf(x, y, z + eps) - camelSdf(x, y, z - eps);
    const gl = Math.hypot(gx, gy, gz) || 1;
    normals[v * 3] = gx / gl;
    normals[v * 3 + 1] = gy / gl;
    normals[v * 3 + 2] = gz / gl;

    // Bone weights and colour from nearby primitives.
    boneW.fill(0);
    let cr = 0;
    let cg = 0;
    let cb = 0;
    let cw = 0;
    for (let i = 0; i < PRIMS.length; i++) {
      const d = primDistance(PRIMS[i], x, y, z);
      const w = d <= 0 ? 1 : Math.exp(-d / sigma);
      if (w < 1e-5) continue;
      boneW[PRIMS[i].bone] += w;
      const wc = d <= 0 ? 1 : Math.exp(-d / 0.012);
      const c = primColors[i];
      cr += c.r * wc;
      cg += c.g * wc;
      cb += c.b * wc;
      cw += wc;
    }
    // Top four bones.
    const order: number[] = [];
    for (let k = 0; k < 4; k++) {
      let best = -1;
      let bw = 0;
      for (let b = 0; b < boneW.length; b++) {
        if (boneW[b] > bw && !order.includes(b)) {
          bw = boneW[b];
          best = b;
        }
      }
      if (best < 0) break;
      order.push(best);
    }
    let sum = 0;
    for (const b of order) sum += boneW[b];
    for (let k = 0; k < 4; k++) {
      skinIndex[v * 4 + k] = order[k] ?? 0;
      skinWeight[v * 4 + k] = order[k] !== undefined && sum > 0 ? boneW[order[k]] / sum : k === 0 ? 1 : 0;
    }

    if (cw > 0) tmpColor.setRGB(cr / cw, cg / cw, cb / cw);
    else tmpColor.setHex(0xc9a274);
    // Darker along the back and hump, a little lighter underneath.
    const up = normals[v * 3 + 1];
    if (up > 0.2 && y > 1.5) tmpColor.lerp(back, Math.min(1, (up - 0.2) * 0.9) * 0.5);
    const shade = 0.94 + 0.06 * Math.sin(x * 37 + z * 23) * Math.sin(y * 29);
    colors[v * 3] = tmpColor.r * shade;
    colors[v * 3 + 1] = tmpColor.g * shade;
    colors[v * 3 + 2] = tmpColor.b * shade;
  }

  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(normals, 3));
  g.setAttribute('color', new BufferAttribute(colors, 3));
  g.setAttribute('skinIndex', new Uint16BufferAttribute(skinIndex, 4));
  g.setAttribute('skinWeight', new BufferAttribute(skinWeight, 4));
  g.setIndex(new BufferAttribute(mesh.indices, 1));
  g.computeBoundingSphere();
  g.computeBoundingBox();
  return { geometry: g, vertexCount: n, triangleCount: mesh.indices.length / 3 };
}

/** Creates the bone hierarchy in its rest pose (identity rotations). */
export function createSkeleton(): { bones: Bone[]; skeleton: Skeleton } {
  const bones = BONES.map((def) => {
    const b = new Bone();
    b.name = def.name;
    return b;
  });
  BONES.forEach((def, i) => {
    if (def.parent >= 0) {
      const p = BONES[def.parent].pos;
      bones[i].position.set(def.pos[0] - p[0], def.pos[1] - p[1], def.pos[2] - p[2]);
      bones[def.parent].add(bones[i]);
    } else {
      bones[i].position.set(def.pos[0], def.pos[1], def.pos[2]);
    }
  });
  // The inverse bind matrices are computed from the bones' current world matrices:
  // update them while the root is still unparented (model space = world space).
  bones[0].updateMatrixWorld(true);
  return { bones, skeleton: new Skeleton(bones) };
}

/** Rest position of a bone in model space. */
export function restPos(i: number, out: Vector3): Vector3 {
  const p = BONES[i].pos;
  return out.set(p[0], p[1], p[2]);
}

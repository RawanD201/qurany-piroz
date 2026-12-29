/**
 * Terrain meshes from a stage's ground function: a vertex-coloured height grid
 * (procedural "ground" surface shading), and a distant horizon band of hills so
 * every stage sits in a landscape that reaches the sky.
 */
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Mesh, MeshStandardMaterial } from 'three';
import type { QualityProfile } from '../../core/types';
import type { SharedUniforms } from '../../core/uniforms';
import { worldNoise } from '../../core/noise';
import { createSurfaceMaterial } from './surface';
import { addRelief } from '../../gfx/relief';

export type ColorFn = (x: number, z: number, h: number, slope: number, out: Color) => Color;

export interface TerrainOptions {
  ground: (x: number, z: number) => number;
  color: ColorFn;
  /** Rectangle: centre and size (m). */
  cx: number;
  cz: number;
  sx: number;
  sz: number;
  /** Segments along the longer side (the other side scales). */
  segments: number;
  uniforms: SharedUniforms;
  quality: QualityProfile;
  receiveShadow?: boolean;
  /** Grid cells for which this returns true (given the cell's bounds) are dropped (e.g. a well shaft). */
  hole?: (x0: number, z0: number, x1: number, z1: number) => boolean;
}

/** sRGB hex → linear colour helper. */
export const col = (hex: number): Color => new Color().setHex(hex);

/** Cell size of the grid buildTerrain() makes for these options (m). */
export function terrainCell(sx: number, sz: number, segments: number): number {
  return Math.max(sx, sz) / segments;
}

export function buildTerrain(o: TerrainOptions): Mesh {
  const long = Math.max(o.sx, o.sz);
  const nx = Math.max(8, Math.round((o.segments * o.sx) / long));
  const nz = Math.max(8, Math.round((o.segments * o.sz) / long));
  const vx = nx + 1;
  const vz = nz + 1;
  const pos = new Float32Array(vx * vz * 3);
  const colors = new Float32Array(vx * vz * 3);
  const heights = new Float32Array(vx * vz);
  const x0 = o.cx - o.sx / 2;
  const z0 = o.cz - o.sz / 2;
  const dx = o.sx / nx;
  const dz = o.sz / nz;
  for (let j = 0; j < vz; j++) {
    for (let i = 0; i < vx; i++) {
      const x = x0 + i * dx;
      const z = z0 + j * dz;
      heights[j * vx + i] = o.ground(x, z);
    }
  }
  const c = new Color();
  for (let j = 0; j < vz; j++) {
    for (let i = 0; i < vx; i++) {
      const k = j * vx + i;
      const x = x0 + i * dx;
      const z = z0 + j * dz;
      const h = heights[k];
      const hl = heights[j * vx + Math.max(0, i - 1)];
      const hr = heights[j * vx + Math.min(nx, i + 1)];
      const hd = heights[Math.max(0, j - 1) * vx + i];
      const hu = heights[Math.min(nz, j + 1) * vx + i];
      const slope = Math.hypot((hr - hl) / (2 * dx), (hu - hd) / (2 * dz));
      pos[k * 3] = x;
      pos[k * 3 + 1] = h;
      pos[k * 3 + 2] = z;
      o.color(x, z, h, slope, c);
      colors[k * 3] = c.r;
      colors[k * 3 + 1] = c.g;
      colors[k * 3 + 2] = c.b;
    }
  }
  const idx = new Uint32Array(nx * nz * 6);
  let p = 0;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * vx + i;
      const b = a + 1;
      const d = a + vx;
      const e = d + 1;
      if (o.hole && o.hole(x0 + i * dx, z0 + j * dz, x0 + (i + 1) * dx, z0 + (j + 1) * dz)) continue;
      idx[p++] = a;
      idx[p++] = d;
      idx[p++] = b;
      idx[p++] = b;
      idx[p++] = d;
      idx[p++] = e;
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('color', new BufferAttribute(colors, 3));
  g.setIndex(new BufferAttribute(p === idx.length ? idx : idx.slice(0, p), 1));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  const mat = createSurfaceMaterial({ uniforms: o.uniforms, kind: 'ground', octaves: o.quality.level === 'low' ? 2 : 3, roughness: 0.97 });
  addRelief(mat, { kind: 'ground', level: o.quality.level, strength: 0.85 });
  const mesh = new Mesh(g, mat);
  mesh.name = 'terrain';
  mesh.receiveShadow = !!o.receiveShadow && o.quality.shadows;
  return mesh;
}

export interface HorizonOptions {
  cx: number;
  cz: number;
  radius: number;
  /** Base and amplitude of the hill silhouette (m). */
  base: number;
  height: number;
  /** Silhouette colour (sRGB) — it is fogged toward the sky anyway. */
  color: number;
  seed: number;
  /** Optional sector (radians) left low, e.g. where a river valley opens. */
  gap?: { angle: number; width: number };
}

/** A ring of distant hills (a vertical band with a noisy top edge), unlit-ish and fogged. */
export function buildHorizon(o: HorizonOptions): Mesh {
  const seg = 192;
  const pos = new Float32Array((seg + 1) * 2 * 3);
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    let h = o.base + o.height * (0.55 + 0.45 * worldNoise.fbm(Math.cos(a) * 2.2 + o.seed, Math.sin(a) * 2.2 - o.seed, 4));
    h += o.height * 0.35 * worldNoise.ridged(Math.cos(a) * 5 + o.seed * 2, Math.sin(a) * 5, 3);
    if (o.gap) {
      const d = Math.abs(Math.atan2(Math.sin(a - o.gap.angle), Math.cos(a - o.gap.angle)));
      h *= 0.25 + 0.75 * Math.min(1, d / o.gap.width);
    }
    const x = o.cx + Math.cos(a) * o.radius;
    const z = o.cz + Math.sin(a) * o.radius;
    pos.set([x, -40, z, x, h, z], i * 6);
  }
  const idx: number[] = [];
  for (let i = 0; i < seg; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new MeshStandardMaterial({ color: col(o.color), roughness: 1, metalness: 0, side: DoubleSide });
  const mesh = new Mesh(g, m);
  mesh.name = 'horizon';
  mesh.frustumCulled = false;
  return mesh;
}

/** Linear blend between two sRGB hex colours into `out`. */
export function mixHex(a: number, b: number, t: number, out: Color): Color {
  const ca = tmpA.setHex(a);
  const cb = tmpB.setHex(b);
  return out.copy(ca).lerp(cb, Math.min(1, Math.max(0, t)));
}
const tmpA = new Color();
const tmpB = new Color();

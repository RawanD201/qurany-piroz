/**
 * Terrain mesh: a detailed square grid clipped to a disc (WORLD.terrainRadius)
 * plus a low-detail ring out to WORLD.farRadius, both from terrainHeight().
 * Vertex colours paint the sand, reddish sand at the foot of the rocks, worn
 * tracks, the square, damp ground by the spring and the tilled fields; the
 * shader adds grain, wind ripples and furrows (shaders.ts). No textures.
 */
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshStandardMaterial } from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, distToSegment, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { FIELDS, PASTURE, PATHS, SPRING, SQUARE, WELL, WORLD } from './layout';
import { MASSIF_SHAPES, terrainHeight } from './terrainHeight';
import { SAND_GLSL, patchSurface } from './shaders';
import { GROUND_ORDER } from './wellShaft';
import { addRelief } from '../gfx/relief';

export interface TerrainOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const srgb = (hex: number): Color => new Color().setHex(hex);

const C = {
  sandLight: srgb(0xd9bc8f),
  sandMid: srgb(0xc9a375),
  sandRed: srgb(0xbf875b),
  gravel: srgb(0x9c8266),
  path: srgb(0xcdb28c),
  square: srgb(0xd2c09e),
  damp: srgb(0x8b7155),
  grass: srgb(0x8f8a56),
  soil: srgb(0x7a5c40),
  far: srgb(0xb88e64),
};

const tmp = new Color();

function pathDistance(x: number, z: number): number {
  let best = Infinity;
  for (const p of PATHS) {
    for (let i = 0; i < p.length - 1; i++) {
      const d = distToSegment(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]);
      if (d < best) best = d;
    }
  }
  return best;
}

/** 0..1 inside a tilled field (soft edges). */
export function fieldMask(x: number, z: number): number {
  let m = 0;
  for (const f of FIELDS) {
    const dx = x - f.x;
    const dz = z - f.z;
    const c = Math.cos(f.yaw);
    const s = Math.sin(f.yaw);
    const lx = dx * c - dz * s;
    const lz = dx * s + dz * c;
    const k = (1 - smoothstep(f.halfX - 1.5, f.halfX + 0.5, Math.abs(lx))) * (1 - smoothstep(f.halfZ - 1.5, f.halfZ + 0.5, Math.abs(lz)));
    if (k > m) m = k;
  }
  return m;
}

function groundColor(x: number, z: number, h: number, ny: number, out: Color): { color: Color; field: number } {
  const n1 = worldNoise.fbm(x * 0.008 + 11, z * 0.008 - 4, 3);
  const n2 = worldNoise.noise(x * 0.06, z * 0.06);
  const r = Math.hypot(x, z);
  out.copy(C.sandMid).lerp(C.sandLight, clamp01(0.5 + n1 * 0.9));
  // Darker gravel plains (reg) in patches away from the settlement.
  const reg = smoothstep(0.15, 0.45, worldNoise.fbm(x * 0.004 - 3, z * 0.004 + 9, 2)) * smoothstep(90, 200, r);
  out.lerp(C.gravel, reg * 0.55);
  // Reddish sand washed down at the foot of the rocks.
  let nearRock = 0;
  for (const s of MASSIF_SHAPES) {
    const dx = x - s.cx;
    const dz = z - s.cz;
    if (dx * dx + dz * dz > (s.maxRadius + 40) ** 2) continue;
    const d = Math.hypot(dx, dz) - s.natural(Math.atan2(dz, dx), 0.5);
    nearRock = Math.max(nearRock, 1 - smoothstep(0, 30, d));
  }
  out.lerp(C.sandRed, nearRock * 0.55);
  // Dry grass and gravel on the pasture.
  const dp = Math.hypot(x - PASTURE.center[0], z - PASTURE.center[1]);
  out.lerp(C.grass, (1 - smoothstep(PASTURE.radius * 0.4, PASTURE.radius, dp)) * smoothstep(0.1, 0.6, n2 + 0.3) * 0.45);
  // Worn tracks.
  const dpath = pathDistance(x, z);
  out.lerp(C.path, (1 - smoothstep(1.4, 3.4, dpath + n2 * 0.8)) * 0.7);
  // The square.
  const dsq = Math.hypot(x - SQUARE.center[0], z - SQUARE.center[1]);
  out.lerp(C.square, (1 - smoothstep(SQUARE.radius - 4, SQUARE.radius + 2, dsq + n2 * 2)) * 0.85);
  // Trampled, damp ground around the well and the spring.
  const dw = Math.hypot(x - WELL.center[0], z - WELL.center[1]);
  out.lerp(C.damp, (1 - smoothstep(3, 9, dw + n2 * 1.5)) * 0.35);
  const ds = Math.hypot(x - SPRING.center[0], z - SPRING.center[1]);
  out.lerp(C.grass, (1 - smoothstep(SPRING.radius + 2, SPRING.radius + 12, ds + n2 * 3)) * 0.55);
  out.lerp(C.damp, (1 - smoothstep(SPRING.radius - 1, SPRING.radius + 2.5, ds)) * 0.8);
  // Tilled fields.
  const field = fieldMask(x, z);
  out.lerp(C.soil, field);
  // Distant hills: steeper slopes look rockier.
  if (r > 420) out.lerp(C.far, smoothstep(420, 900, r) * 0.5 + (1 - ny) * 0.8 * smoothstep(400, 700, r));
  const v = 0.94 + n2 * 0.06;
  out.r *= v;
  out.g *= v;
  out.b *= v;
  void h;
  return { color: out, field };
}

export class Terrain implements SceneModule {
  readonly object = new Group();
  private readonly material: MeshStandardMaterial;
  private readonly geometries: BufferGeometry[] = [];

  constructor(opts: TerrainOptions) {
    this.object.name = 'terrain';
    const q = opts.quality;
    this.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
    patchSurface(this.material, {
      uniforms: opts.uniforms,
      key: 'th-sand',
      functions: SAND_GLSL,
      albedo: `float hh;
  float k = th_sandK(vThWorld, thWN, hh);
  if (vField > 0.01) {
    float ridge = th_furrow(vThWorld);
    vec3 crop = th_srgb(vec3(0.45, 0.53, 0.25));
    vec3 soil = th_srgb(vec3(0.42, 0.31, 0.21));
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(soil, crop, smoothstep(0.55, 0.95, ridge)), vField * 0.85);
    hh += ridge * 0.6 * vField;
  }
  thAlbedo = vec3(k);
  thBump = hh;`,
      bumpScale: 0.7,
      detailOctaves: q.detailOctaves,
      vertexHeader: 'attribute float aField;\nvarying float vField;',
      vertexBody: 'vField = aField;',
      dustAmount: 0.25,
    });
    addRelief(this.material, { kind: 'ground', level: q.level, strength: 0.8 });

    const disc = this.buildDisc(q.terrainSegments);
    const ring = this.buildRing(q.level === 'low' ? 72 : 120, q.level === 'low' ? 18 : 26);
    for (const g of [disc, ring]) {
      this.geometries.push(g);
      const m = new Mesh(g, this.material);
      m.receiveShadow = q.shadows;
      m.renderOrder = GROUND_ORDER;
      this.object.add(m);
    }
  }

  private buildDisc(segments: number): BufferGeometry {
    const R = WORLD.terrainRadius;
    const n = segments + 1;
    const cell = (2 * R) / segments;
    const pos = new Float32Array(n * n * 3);
    const nor = new Float32Array(n * n * 3);
    const col = new Float32Array(n * n * 3);
    const fld = new Float32Array(n * n);
    const keep = new Uint8Array(n * n);
    const hs = new Float32Array(n * n);
    // Heights on a one-cell wider footprint so every kept vertex has neighbours.
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = -R + i * cell;
        const z = -R + j * cell;
        if (Math.hypot(x, z) > R + cell * 3) continue;
        hs[j * n + i] = terrainHeight(x, z);
        if (Math.hypot(x, z) <= R + cell * 1.5) keep[j * n + i] = 1;
      }
    }
    const H = (i: number, j: number, fallback: number): number => {
      if (i < 0 || j < 0 || i >= n || j >= n) return fallback;
      return hs[j * n + i];
    };
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        if (!keep[k]) continue;
        const x = -R + i * cell;
        const z = -R + j * cell;
        const h = hs[k];
        const nx = H(i - 1, j, h) - H(i + 1, j, h);
        const nz = H(i, j - 1, h) - H(i, j + 1, h);
        const ny = 2 * cell;
        const len = Math.hypot(nx, ny, nz);
        pos[k * 3] = x;
        pos[k * 3 + 1] = h;
        pos[k * 3 + 2] = z;
        nor[k * 3] = nx / len;
        nor[k * 3 + 1] = ny / len;
        nor[k * 3 + 2] = nz / len;
        const { color, field } = groundColor(x, z, h, ny / len, tmp);
        col[k * 3] = color.r;
        col[k * 3 + 1] = color.g;
        col[k * 3 + 2] = color.b;
        fld[k] = field;
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < n - 1; j++) {
      for (let i = 0; i < n - 1; i++) {
        const a = j * n + i;
        const b = a + 1;
        const c = a + n;
        const d = c + 1;
        if (!keep[a] || !keep[b] || !keep[c] || !keep[d]) continue;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nor, 3));
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.setAttribute('aField', new BufferAttribute(fld, 1));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  }

  private buildRing(segments: number, rings: number): BufferGeometry {
    const r0 = WORLD.terrainRadius - 30;
    const r1 = WORLD.farRadius;
    const n = segments;
    const pos: number[] = [];
    const nor: number[] = [];
    const col: number[] = [];
    const fld: number[] = [];
    for (let j = 0; j <= rings; j++) {
      // Rings get wider with distance.
      const t = j / rings;
      const r = r0 + (r1 - r0) * t * t;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        // Tuck the inner edge under the detailed disc.
        const h = terrainHeight(x, z) - (j === 0 ? 0.6 : 0);
        const e = 6 + r * 0.01;
        const nx = terrainHeight(x - e, z) - terrainHeight(x + e, z);
        const nz = terrainHeight(x, z - e) - terrainHeight(x, z + e);
        const len = Math.hypot(nx, 2 * e, nz);
        pos.push(x, h, z);
        nor.push(nx / len, (2 * e) / len, nz / len);
        const { color } = groundColor(x, z, h, (2 * e) / len, tmp);
        col.push(color.r, color.g, color.b);
        fld.push(0);
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < rings; j++) {
      for (let i = 0; i < n; i++) {
        const a = j * n + i;
        const b = j * n + ((i + 1) % n);
        const c = (j + 1) * n + i;
        const d = (j + 1) * n + ((i + 1) % n);
        idx.push(a, b, c, b, d, c);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3));
    g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
    g.setAttribute('aField', new BufferAttribute(new Float32Array(fld), 1));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  }

  update(_ctx: FrameContext): void {
    // Static; dust and lighting come from shared uniforms.
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.material.dispose();
    this.object.clear();
  }
}

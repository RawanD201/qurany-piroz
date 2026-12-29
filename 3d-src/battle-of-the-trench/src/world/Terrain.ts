/**
 * Terrain mesh from baseHeight(): a square grid warped to be finest near the
 * middle of the trench and the camp (cell size grows with distance), clipped
 * to a disc, plus a low-detail ring out to the horizon.
 *
 * The trench corridor is cut out of this mesh: the Trench module draws that
 * strip with the same colours and shader, so the seam is invisible and the
 * pit can be dug without the terrain poking through.
 *
 * Vertex colours paint silt and gravel on the plain, darker soil in the palm
 * groves, worn tracks and the shallow watercourse; `aRock` marks basalt (lava
 * fields, Mount Sal', steep far hills), shaded procedurally (shaders.ts).
 */
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshStandardMaterial } from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, distToSegment, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { BELIEVERS_CAMP, GHATAFAN_CAMP, GROVES, PATHS, QURAYSH_CAMP, SETTLEMENT, STRONGHOLDS, TRENCH, UHUD, WADI, WORLD } from './layout';
import { baseHeight, harraMask, rampWeight, salRadius, trenchDistance } from './terrainHeight';
import { BASALT_GLSL, GROUND_GLSL, patchSurface } from './shaders';
import { addRelief } from '../gfx/relief';

export interface TerrainOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const srgb = (hex: number): Color => new Color().setHex(hex);

const C = {
  silt: srgb(0xb59c7c),
  siltDark: srgb(0x9e8668),
  gravel: srgb(0x8d7c69),
  path: srgb(0xb9a382),
  soil: srgb(0x7c6650),
  scrub: srgb(0x7f7a52),
  wadi: srgb(0xaa9a83),
  trampled: srgb(0xa58d6f),
  basalt: srgb(0x4a3f37),
  far: srgb(0x9a7f62),
  granite: srgb(0x7a4f3c),
  crust: srgb(0xc6b292),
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

/** 0..1 inside a palm grove (soft edges, broken up by noise). */
export function groveMask(x: number, z: number): number {
  let m = 0;
  for (const g of GROVES) {
    const dx = (x - g.c[0]) / g.rx;
    const dz = (z - g.c[1]) / g.rz;
    const q = Math.sqrt(dx * dx + dz * dz) + worldNoise.noise(x * 0.01 + 4, z * 0.01 - 2) * 0.25;
    m = Math.max(m, 1 - smoothstep(0.7, 1.05, q));
  }
  return m;
}

/** Ground colour and rockiness (0..1 basalt) at (x, z). Shared with the trench strip. */
export function groundColor(x: number, z: number, ny: number, out: Color): { color: Color; rock: number } {
  const n1 = worldNoise.fbm(x * 0.006 + 11, z * 0.006 - 4, 3);
  const n2 = worldNoise.noise(x * 0.05, z * 0.05);
  const r = Math.hypot(x, z);
  out.copy(C.silt).lerp(C.siltDark, clamp01(0.5 + n1 * 1.2));
  // Broad, pale crusts and darker damp hollows break up the plain.
  const crust = worldNoise.noise(x * 0.0025 + 1.3, z * 0.0025 - 6.1);
  out.lerp(C.crust, smoothstep(0.25, 0.75, crust) * 0.35);
  // Gravel spreads on the open plain.
  const reg = smoothstep(0.1, 0.45, worldNoise.fbm(x * 0.0035 - 3, z * 0.0035 + 9, 2));
  out.lerp(C.gravel, reg * 0.5 * smoothstep(-100, -400, z));
  // Scrub on the plain.
  out.lerp(C.scrub, smoothstep(0.35, 0.75, worldNoise.noise(x * 0.02 + 5, z * 0.02 - 1)) * 0.25);
  // Darker, watered soil in the palm groves.
  out.lerp(C.soil, groveMask(x, z) * 0.75);
  // Trampled ground around the settlement and the camps.
  const ds = Math.hypot(x - SETTLEMENT.center[0], z - SETTLEMENT.center[1]);
  out.lerp(C.trampled, (1 - smoothstep(SETTLEMENT.radius * 0.6, SETTLEMENT.radius * 1.1, ds)) * 0.45);
  const dc = Math.max(Math.abs(x - BELIEVERS_CAMP.center[0]) - BELIEVERS_CAMP.halfX, Math.abs(z - BELIEVERS_CAMP.center[1]) - BELIEVERS_CAMP.halfZ);
  out.lerp(C.trampled, (1 - smoothstep(-10, 12, dc)) * 0.35);
  for (const cp of [QURAYSH_CAMP, GHATAFAN_CAMP]) {
    const d = Math.hypot(x - cp.center[0], z - cp.center[1]);
    out.lerp(C.trampled, (1 - smoothstep(cp.radius * 0.7, cp.radius * 1.15, d + n2 * 8)) * 0.22);
  }
  const dsh = Math.hypot(x - STRONGHOLDS.center[0], z - STRONGHOLDS.center[1]);
  out.lerp(C.trampled, (1 - smoothstep(40, 70, dsh)) * 0.4);
  // The dry watercourse.
  if (z < -500) {
    let best = Infinity;
    for (let i = 0; i < WADI.length - 1; i++) best = Math.min(best, distToSegment(x, z, WADI[i][0], WADI[i][1], WADI[i + 1][0], WADI[i + 1][1]));
    out.lerp(C.wadi, (1 - smoothstep(4, 26, best + n2 * 4)) * 0.7);
  }
  // Worn tracks.
  const dp = pathDistance(x, z);
  out.lerp(C.path, (1 - smoothstep(1.2, 3.2, dp + n2 * 0.7)) * 0.45);
  // Basalt: lava fields, Mount Sal' and the steep far hills.
  let rock = harraMask(x, z);
  const q = salRadius(x, z);
  rock = Math.max(rock, (1 - smoothstep(0.7, 1.05, q)) * (0.55 + 0.45 * (1 - ny)));
  if (r > 1300) {
    out.lerp(C.far, smoothstep(1300, 2600, r) * 0.6);
    rock = Math.max(rock, smoothstep(0.95, 0.75, ny) * smoothstep(1300, 2000, r));
    // Uhud: bare reddish granite and dark rock, not sand.
    const uh = Math.hypot((x - UHUD.center[0]) / (UHUD.halfLength * 1.05), (z - UHUD.center[1]) / (UHUD.halfDepth * 1.3));
    const onUhud = 1 - smoothstep(0.75, 1.05, uh);
    out.lerp(C.granite, onUhud * 0.85);
    rock = Math.max(rock, onUhud * 0.35);
  }
  out.lerp(C.basalt, rock * 0.85);
  const v = 0.95 + n2 * 0.05;
  out.r *= v;
  out.g *= v;
  out.b *= v;
  return { color: out, rock };
}

/** Surface material for the ground (also used by the trench strip, with a dig term). */
export function groundAlbedoGlsl(): string {
  return `float hh;
  float k = bt_groundK(vThWorld, thWN, hh);
  thAlbedo = vec3(k);
  if (vRock > 0.01) {
    float hb;
    vec3 b = bt_basalt(vThWorld, thWN, hb) / max(diffuseColor.rgb, vec3(0.03));
    thAlbedo = mix(thAlbedo, b, smoothstep(0.0, 0.8, vRock));
    hh = mix(hh, hb, vRock);
  }
  thBump = hh;`;
}

export class Terrain implements SceneModule {
  readonly object = new Group();
  private readonly material: MeshStandardMaterial;
  private readonly geometries: BufferGeometry[] = [];

  constructor(opts: TerrainOptions) {
    this.object.name = 'terrain';
    const q = opts.quality;
    this.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0 });
    patchSurface(this.material, {
      uniforms: opts.uniforms,
      key: 'bt-ground',
      functions: GROUND_GLSL + BASALT_GLSL,
      fragmentHeader: 'varying float vRock;',
      albedo: groundAlbedoGlsl(),
      bumpScale: 0.75,
      detailOctaves: q.detailOctaves,
      vertexHeader: 'attribute float aRock;\nvarying float vRock;',
      vertexBody: 'vRock = aRock;',
      dustAmount: 0.3,
    });
    addRelief(this.material, { kind: 'ground', level: q.level, strength: 0.85 });

    const disc = this.buildDisc(q.terrainSegments);
    const ring = this.buildRing(q.level === 'low' ? 200 : q.level === 'medium' ? 320 : 420, q.level === 'low' ? 34 : q.level === 'medium' ? 52 : 64);
    for (const g of [disc, ring]) {
      this.geometries.push(g);
      const m = new Mesh(g, this.material);
      m.receiveShadow = q.shadows;
      this.object.add(m);
    }
  }

  private buildDisc(segments: number): BufferGeometry {
    const R = WORLD.terrainRadius;
    const n = segments + 1;
    const warp = (i: number): number => {
      const u = (i / segments) * 2 - 1;
      return Math.sign(u) * Math.pow(Math.abs(u), 1.35) * R;
    };
    const coords = new Float64Array(n);
    for (let i = 0; i < n; i++) coords[i] = warp(i);
    const pos = new Float32Array(n * n * 3);
    const nor = new Float32Array(n * n * 3);
    const col = new Float32Array(n * n * 3);
    const rockA = new Float32Array(n * n);
    const keep = new Uint8Array(n * n);
    const dist = new Float32Array(n * n);
    const inX = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const k = j * n + i;
        const x = coords[i];
        const z = coords[j];
        const cell = Math.max(coords[Math.min(n - 1, i + 1)] - coords[i], 1);
        if (Math.hypot(x, z) > R + cell * 1.5) continue;
        keep[k] = 1;
        const h = baseHeight(x, z);
        const e = Math.max(1.5, cell * 0.5);
        const nx = baseHeight(x - e, z) - baseHeight(x + e, z);
        const nz = baseHeight(x, z - e) - baseHeight(x, z + e);
        const len = Math.hypot(nx, 2 * e, nz);
        pos[k * 3] = x;
        pos[k * 3 + 1] = h;
        pos[k * 3 + 2] = z;
        nor[k * 3] = nx / len;
        nor[k * 3 + 1] = (2 * e) / len;
        nor[k * 3 + 2] = nz / len;
        const { color, rock } = groundColor(x, z, (2 * e) / len, tmp);
        col[k * 3] = color.r;
        col[k * 3 + 1] = color.g;
        col[k * 3 + 2] = color.b;
        rockA[k] = rock;
        dist[k] = trenchDistance(x, z);
        inX[k] = x > TRENCH.x0 - 3 && x < TRENCH.x1 + 3 ? 1 : 0;
      }
    }
    // Is this triangle inside the trench corridor (drawn by the Trench module)?
    const cut = (a: number, b: number, c: number): boolean => {
      if (!inX[a] && !inX[b] && !inX[c]) return false;
      const da = dist[a];
      const db = dist[b];
      const dc = dist[c];
      const xm = (pos[a * 3] + pos[b * 3] + pos[c * 3]) / 3;
      const w = TRENCH.rim + 1.5 + rampWeight(xm) * 13;
      const minAbs = Math.min(Math.abs(da), Math.abs(db), Math.abs(dc));
      if (minAbs < w) return true;
      const maxAbs = Math.max(Math.abs(da), Math.abs(db), Math.abs(dc));
      const straddle = Math.min(da, db, dc) < 0 && Math.max(da, db, dc) > 0;
      return straddle && maxAbs < 22;
    };
    const idx: number[] = [];
    for (let j = 0; j < n - 1; j++) {
      for (let i = 0; i < n - 1; i++) {
        const a = j * n + i;
        const b = a + 1;
        const c = a + n;
        const d = c + 1;
        if (!keep[a] || !keep[b] || !keep[c] || !keep[d]) continue;
        if (!cut(a, c, b)) idx.push(a, c, b);
        if (!cut(b, c, d)) idx.push(b, c, d);
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(nor, 3));
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.setAttribute('aRock', new BufferAttribute(rockA, 1));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  }

  private buildRing(segments: number, rings: number): BufferGeometry {
    const r0 = WORLD.terrainRadius - 40;
    const r1 = WORLD.farRadius;
    const n = segments;
    const pos: number[] = [];
    const nor: number[] = [];
    const col: number[] = [];
    const rockA: number[] = [];
    for (let j = 0; j <= rings; j++) {
      // Rings get wider with distance.
      const t = j / rings;
      const r = r0 + (r1 - r0) * t * t;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        // Tuck the inner edge under the detailed disc.
        const h = baseHeight(x, z) - (j === 0 ? 0.8 : 0);
        const e = 8 + r * 0.01;
        const nx = baseHeight(x - e, z) - baseHeight(x + e, z);
        const nz = baseHeight(x, z - e) - baseHeight(x, z + e);
        const len = Math.hypot(nx, 2 * e, nz);
        pos.push(x, h, z);
        nor.push(nx / len, (2 * e) / len, nz / len);
        const { color, rock } = groundColor(x, z, (2 * e) / len, tmp);
        col.push(color.r, color.g, color.b);
        rockA.push(rock);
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
    g.setAttribute('aRock', new BufferAttribute(new Float32Array(rockA), 1));
    g.setIndex(idx);
    g.computeBoundingSphere();
    return g;
  }

  /** The shared ground material (the trench strip clones its look). */
  get groundMaterial(): MeshStandardMaterial {
    return this.material;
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

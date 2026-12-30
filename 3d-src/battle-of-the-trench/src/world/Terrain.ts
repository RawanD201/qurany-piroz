/**
 * The land as far as the horizon, in squares that are fine beside the trench, the
 * camps, the town and the strongholds and grow coarser with the distance from them.
 * Every square hides the joints to coarser neighbours behind a short skirt.
 *
 * The trench corridor is cut out of this mesh: the Trench module draws that
 * strip with the same colours and shader, so the seam is invisible and the
 * pit can be dug without the terrain poking through.
 *
 * Vertex colours paint silt and gravel on the plain, trampled ground and bare
 * rock; `aRock` marks basalt (lava fields, Mount Sal', the mountains), shaded
 * procedurally (shaders.ts). The ways, the beds and the soil of the gardens are
 * finer than the mesh: the shader takes them from the map (coverPixels in land.ts).
 */
import { BufferAttribute, BufferGeometry, Color, DataTexture, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, Vector4, type IUniform } from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, distToSegment, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { BELIEVERS_CAMP, GHATAFAN_CAMP, ORIGIN, PATHS, QURAYSH_CAMP, SAL, SETTLEMENT, STRONGHOLDS, TRENCH, UHUD, beyondPlay, trenchReach } from './layout';
import { baseHeight, harraMask, hillAt, rampWeight, reckonHeight, trenchDistance } from './terrainHeight';
import { coverPixels } from './yathrib/land';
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
  scrub: srgb(0x7f7a52),
  trampled: srgb(0xa58d6f),
  basalt: srgb(0x4a3f37),
  far: srgb(0x9a7f62),
  granite: srgb(0x7a4f3c),
  crust: srgb(0xc6b292),
};

const tmp = new Color();

/** Metres to the nearest track of the story (those of the map are drawn by the shader). */
function pathDistance(x: number, z: number): number {
  let best = Infinity;
  for (const p of PATHS) for (let i = 0; i < p.length - 1; i++) best = Math.min(best, distToSegment(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]));
  return best;
}

/** Ground colour and rockiness (0..1 basalt) at (x, z). Shared with the trench strip. */
export function groundColor(x: number, z: number, ny: number, out: Color): { color: Color; rock: number } {
  const n1 = worldNoise.fbm(x * 0.006 + 11, z * 0.006 - 4, 3);
  const n2 = worldNoise.noise(x * 0.05, z * 0.05);
  out.copy(C.silt).lerp(C.siltDark, clamp01(0.5 + n1 * 1.2));
  // Broad, pale crusts and darker damp hollows break up the plain.
  const crust = worldNoise.noise(x * 0.0025 + 1.3, z * 0.0025 - 6.1);
  out.lerp(C.crust, smoothstep(0.25, 0.75, crust) * 0.35);
  // Gravel spreads on the open plain.
  const reg = smoothstep(0.1, 0.45, worldNoise.fbm(x * 0.0035 - 3, z * 0.0035 + 9, 2));
  out.lerp(C.gravel, reg * 0.5 * smoothstep(-100, -400, z));
  // Scrub on the plain.
  out.lerp(C.scrub, smoothstep(0.35, 0.75, worldNoise.noise(x * 0.02 + 5, z * 0.02 - 1)) * 0.25);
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
  const court = 1 - smoothstep(48, 74, dsh);
  // Worn tracks.
  out.lerp(C.path, (1 - smoothstep(1.2, 3.2, pathDistance(x, z) + n2 * 0.7)) * 0.45);
  // Basalt: the lava fields and Mount Sal'. The ground inside the strongholds is trodden earth.
  const lava = harraMask(x, z) * (1 - 0.8 * court);
  const hill = hillAt(x, z);
  const north = smoothstep(-1500, -2600, z);
  let rock = Math.max(lava, hill * (0.55 + 0.45 * (1 - ny)) * (1 - 0.65 * north));
  // Uhud: bare reddish granite and dark rock, not sand.
  out.lerp(C.granite, hill * north * 0.85);
  // Steep far hills.
  rock = Math.max(rock, smoothstep(0.95, 0.75, ny) * smoothstep(1300, 2000, Math.hypot(x, z)) * (1 - 0.65 * north * hill));
  out.lerp(C.basalt, rock * 0.85);
  out.lerp(C.trampled, court * 0.75);
  const v = 0.95 + n2 * 0.05;
  out.r *= v;
  out.g *= v;
  out.b *= v;
  return { color: out, rock };
}

let cover: { uCover: IUniform<DataTexture>; uCoverBox: IUniform<Vector4> } | null = null;
/** The ways, gardens and beds of the map for the ground shader (shared by the terrain and the trench strip). */
export function groundUniforms(): NonNullable<typeof cover> {
  if (cover) return cover;
  const { data, nx, nz, x0, z0, cell } = coverPixels();
  const map = new DataTexture(data, nx, nz);
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  cover = { uCover: { value: map }, uCoverBox: { value: new Vector4(x0 - ORIGIN[0], z0 - ORIGIN[1], 1 / (nx * cell), 1 / (nz * cell)) } };
  return cover;
}
export const GROUND_HEADER = 'uniform sampler2D uCover;\nuniform vec4 uCoverBox;';

/** Surface material for the ground (also used by the trench strip, with a dig term). */
export function groundAlbedoGlsl(): string {
  return `vec2 cuv = (vThWorld.xz - uCoverBox.xy) * uCoverBox.zw;
  if (cuv.x > 0.0 && cuv.y > 0.0 && cuv.x < 1.0 && cuv.y < 1.0) {
    vec4 cv = texture2D(uCover, cuv);
    float ragged = 1.6 * (bt_vnoise(vThWorld * 0.31) - 0.5);
    diffuseColor.rgb = mix(diffuseColor.rgb, bt_srgb(vec3(0.486, 0.4, 0.314)), 0.75 * smoothstep(0.1, 0.9, cv.g + 0.12 * ragged));
    diffuseColor.rgb = mix(diffuseColor.rgb, bt_srgb(vec3(0.667, 0.604, 0.514)), 0.7 * (1.0 - smoothstep(-3.0, 6.0, cv.b * 31.9 - 8.0 + 2.0 * ragged)));
    diffuseColor.rgb = mix(diffuseColor.rgb, bt_srgb(vec3(0.74, 0.655, 0.53)), 0.62 * (1.0 - smoothstep(0.2, 3.8, cv.r * 31.9 - 8.0 + ragged)));
  }
  float hh;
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

/** Cells along each side of a square. */
const N = 32;
/** The largest squares: 4096 m, with cells of 128 m. */
const LARGEST = 4096;

/** The size a cell may have at a distance of (up to) `r` around a point (m). */
function cellFor(x: number, z: number, r: number, share: number): number {
  const line = trenchReach(x, z) - r;
  let cell = line < 50 ? 4 : line < 240 * share ? 8 : line < 1000 * share ? 16 : line < 2600 * share ? 32 : line < 5200 ? 64 : 128;
  const near = (at: readonly [number, number], reach: number, to: number): void => {
    if (Math.hypot(x - at[0], z - at[1]) - r < reach) cell = Math.min(cell, to);
  };
  near(SETTLEMENT.center, 200 * share, 8);
  near(STRONGHOLDS.center, 170 * share, 8);
  near(SAL.center, 330 * share, 8);
  for (const camp of [QURAYSH_CAMP, GHATAFAN_CAMP]) near(camp.center, 120 * share, 8);
  const out = beyondPlay(x, z) - r;
  cell = Math.min(cell, out < 0 ? 16 : out < 1300 * share ? 32 : out < 3600 ? 64 : 128);
  // The mountain on the horizon keeps its crests.
  if (Math.abs(x - UHUD.center[0]) - r < UHUD.halfLength && Math.abs(z - UHUD.center[1]) - r < UHUD.halfDepth) cell = Math.min(cell, 32);
  return cell;
}

/** Every square of the land: its corner and its size. */
function squares(level: QualityProfile['level']): Array<readonly [number, number, number]> {
  const out: Array<readonly [number, number, number]> = [];
  const [share, coarser] = level === 'high' ? [1, 1] : level === 'medium' ? [0.6, 1] : [0.6, 2];
  const split = (x: number, z: number, size: number): void => {
    const half = size / 2;
    if (size / N > cellFor(x + half, z + half, half * Math.SQRT2, share) * coarser) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) split(x + i * half, z + j * half, half);
    else out.push([x, z, size]);
  };
  for (let x = -2; x < 3; x++) for (let z = -2; z < 3; z++) split(x * LARGEST, z * LARGEST, LARGEST);
  return out;
}

/** Is a triangle inside the trench corridor (drawn by the Trench module)? */
function isCut(a: number, b: number, c: number, xm: number): boolean {
  if (xm < TRENCH.x0 - 3 || xm > TRENCH.x1 + 3) return false;
  const w = TRENCH.rim + 1.5 + rampWeight(xm) * 13;
  if (Math.min(Math.abs(a), Math.abs(b), Math.abs(c)) < w) return true;
  return Math.min(a, b, c) < 0 && Math.max(a, b, c) > 0 && Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) < 22;
}

function buildSquare(x0: number, z0: number, size: number): BufferGeometry {
  const cell = size / N;
  const n = N + 1;
  // Heights with one more row on every side, for the slopes at the edge.
  const m = n + 2;
  const reckon = cell > 8 ? reckonHeight : baseHeight;
  const h = new Float32Array(m * m);
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) h[j * m + i] = reckon(x0 + (i - 1) * cell, z0 + (j - 1) * cell);
  const total = n * n + 4 * n;
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const col = new Float32Array(total * 3);
  const rockA = new Float32Array(total);
  const cross = z0 < 400 && z0 + size > -200 && x0 < TRENCH.x1 + 40 && x0 + size > TRENCH.x0 - 40;
  const off = new Float32Array(n * n).fill(1e4);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const at = (j + 1) * m + i + 1;
      const x = x0 + i * cell;
      const z = z0 + j * cell;
      const nx = h[at - 1] - h[at + 1];
      const nz = h[at - m] - h[at + m];
      const len = Math.hypot(nx, 2 * cell, nz);
      pos.set([x, h[at], z], k * 3);
      nor.set([nx / len, (2 * cell) / len, nz / len], k * 3);
      const { color, rock } = groundColor(x, z, (2 * cell) / len, tmp);
      col.set([color.r, color.g, color.b], k * 3);
      rockA[k] = rock;
      if (cross) off[k] = trenchDistance(x, z);
    }
  }
  const idx: number[] = [];
  const face = (a: number, b: number, c: number): void => {
    if (cross && isCut(off[a], off[b], off[c], (pos[a * 3] + pos[b * 3] + pos[c * 3]) / 3)) return;
    idx.push(a, b, c);
  };
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * n + i;
      face(a, a + n, a + 1);
      face(a + 1, a + n, a + n + 1);
    }
  }
  // The skirt: the edge once more, a little lower, seen from both sides.
  const deep = 0.6 + cell * 0.3;
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < n; i++) {
      const top = side === 0 ? i : side === 1 ? N * n + i : side === 2 ? i * n : i * n + N;
      const low = n * n + side * n + i;
      for (const a of [pos, nor, col]) a.copyWithin(low * 3, top * 3, top * 3 + 3);
      pos[low * 3 + 1] -= deep;
      rockA[low] = rockA[top];
      if (i === 0) continue;
      const before = side < 2 ? top - 1 : top - n;
      // None beside the trench: it would hang into the pit, and there are no joints there.
      if (Math.min(Math.abs(off[top]), Math.abs(off[before])) < 45) continue;
      idx.push(before, top, low - 1, top, low, low - 1, top, before, low - 1, low, top, low - 1);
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
      fragmentHeader: `${GROUND_HEADER}\nvarying float vRock;`,
      extra: groundUniforms(),
      albedo: groundAlbedoGlsl(),
      bumpScale: 0.75,
      detailOctaves: q.detailOctaves,
      vertexHeader: 'attribute float aRock;\nvarying float vRock;',
      vertexBody: 'vRock = aRock;',
      dustAmount: 0.3,
    });
    addRelief(this.material, { kind: 'ground', level: q.level, strength: 0.85 });

    for (const [x, z, size] of squares(q.level)) {
      const g = buildSquare(x, z, size);
      this.geometries.push(g);
      const m = new Mesh(g, this.material);
      m.receiveShadow = q.shadows;
      this.object.add(m);
    }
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
    cover?.uCover.value.dispose();
    this.object.clear();
  }
}

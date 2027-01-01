/**
 * The ground: one finely built patch for the whole traced map, a ring of hills around
 * it, and the far country to the horizon. Where a finer patch lies over a coarser one,
 * the coarser sinks out of sight; patches have skirts so no gap shows at their edges.
 *
 * Every mesh is cut into tiles that share their vertices, so that only the
 * ground in view is drawn.
 */
import { BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshStandardMaterial, ShaderChunk, Sphere, Vector3, type DataTexture } from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { GROUND_GLSL } from '../gfx/ground';
import { NIGHT_LIGHT_GLSL, nightUniforms } from '../gfx/nightLight';
import { buildAxisRegions } from './gridAxis';
import { LAND_SHADE_GLSL, heightMap } from './landShade';
import { MAKKAH_MAP, makkahLane, makkahOutside } from './makkahGround';
import { baseLevel, terrainHeight } from './terrainHeight';

const tint = new SimplexNoise2D(911);

/** What the ground is made of at a place. */
export interface Ground {
  /** Sand and gravel in the beds of the valleys. */
  wash: number;
  /** Trodden smooth by people. */
  trod: number;
  /** 0..1 how much grows there. */
  green: number;
}

export function groundAt(x: number, z: number, h: number, out: Ground): Ground {
  const n = tint.fbm(x / 210, z / 210, 2);
  const away = smoothstep(0, 380, makkahOutside(x, z));
  out.trod = makkahLane(x, z);
  // Thin scrub in the dry valleys outside the town; hardly anything between the houses.
  const low = 1 - smoothstep(6, 34, h - baseLevel(x, z));
  out.green = clamp01((0.12 + 0.34 * n) * low * away);
  out.wash = clamp01(low * (0.35 + 0.9 * tint.fbm(x / 90 + 7, z / 90, 2)));
  return out;
}

const rock = (h: number): string => {
  const c = new Color().setHex(h);
  return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
};

const SURFACE = /* glsl */ `
#include <color_fragment>
{
  vec3 wp = vGroundPos;
  vec3 N0 = normalize(vGroundNor);
  gdInit(wp, length(cameraPosition - wp));
  float wash = vZone.x, trod = vZone.y;
  // The mountains of Makkah: brown-grey granite, almost black where it has weathered longest.
  vec3 soilA = mix(${rock(0xb39577)}, ${rock(0xc4a686)}, wash);
  vec3 soilB = mix(${rock(0x9a7f62)}, ${rock(0xb09374)}, wash);
  vec3 cover = ${rock(0x7c7350)};
  vec3 dark = ${rock(0x42392f)};
  vec3 pale = ${rock(0x94846f)};
  float grow = vAoGreen.y * smoothstep(0.34, 0.66, gdPatchy.g * 0.6 + gdBroad.r * 0.4 + (vAoGreen.y - 0.4) * 0.5);
  float slope = 1.0 - N0.y + (gdPatchy.r - 0.5) * 0.07 + (gdBroad.g - 0.5) * 0.04;
  // A ring around the Kaaba that feet have swept and polished.
  float ring = length(wp.xz);
  ring = smoothstep(7.5, 10.0, ring) * (1.0 - smoothstep(13.0, 21.0, ring));
  // Stones thicken toward the mountains; where people walk they have been kicked aside.
  gdGravel = clamp(0.5 + 0.5 * smoothstep(0.004, 0.09, slope) - 0.16 * wash - 0.16 * trod - 0.4 * ring, 0.0, 1.0);
  gdRipple = wash * (1.0 - trod * 0.8) * (1.0 - smoothstep(0.02, 0.07, slope));
  vec3 c = gdSoil(cover, soilA, soilB, grow, 0.75);
  float bare = smoothstep(0.045, 0.17, slope);
  gdBedding = 0.1;
  gdRock(wp, N0, clamp(bare, 0.0, 1.0), dark, pale, c);
  c = mix(c, mix(soilA, soilB, 0.4) * (0.82 + 0.3 * gd1.b) * (0.9 + 0.2 * gdBroad.r), trod * (1.0 - gdRockiness) * 0.4);
  gdBump *= 1.0 - 0.25 * trod;
  if (ring > 0.0) {
    c *= 1.0 + 0.16 * ring * (0.6 + 0.8 * gdPatchy.g);
    gdBump *= 1.0 - 0.5 * ring;
  }
  c *= vAoGreen.x * 1.2;
  diffuseColor.rgb = c;
}
`;

const LONG = `#ifdef LONG_SHADOWS\nvarying float vLandShade;\n${LAND_SHADE_GLSL}\n#endif`;

function groundMaterial(u: SharedUniforms, land: DataTexture | null, far: boolean): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ roughness: 0.96, metalness: 0, polygonOffset: far, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
  if (land) mat.defines = { ...mat.defines, LONG_SHADOWS: '' };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNoiseTex: u.uNoiseTex, uGroundTex: u.uGroundTex, uRockTex: u.uRockTex, uKeyDir: u.uKeyDir, uLandTex: { value: land } }, nightUniforms(u));
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec2 aZone;\nattribute vec2 aAoGreen;\nvarying vec3 vGroundPos;\nvarying vec3 vGroundNor;\nvarying vec2 vZone;\nvarying vec2 vAoGreen;\n${LONG}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvGroundPos = position;\nvGroundNor = normal;\nvZone = aZone;\nvAoGreen = aAoGreen;\n#ifdef LONG_SHADOWS\nvLandShade = landShade(position);\n#endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vGroundPos;\nvarying vec3 vGroundNor;\nvarying vec2 vZone;\nvarying vec2 vAoGreen;\n${GROUND_GLSL}\n${NIGHT_LIGHT_GLSL}\n#ifdef LONG_SHADOWS\nvarying float vLandShade;\n#endif`)
      .replace('#include <color_fragment>', SURFACE)
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(normalize(normalize(vGroundNor) + gdBump), 0.0)).xyz);')
      .replace(
        '#include <lights_fragment_begin>',
        `float landShade = 1.0;\n#ifdef LONG_SHADOWS\nlandShade = vLandShade;\n#endif\n${ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\ndirectLight.color *= landShade;')}`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * nightGlow(vGroundPos, normalize(normalize(vGroundNor) + gdBump * 0.7), 0.0);');
  };
  return mat;
}

interface Grid {
  nx: number;
  nz: number;
  place: (i: number, j: number, out: Float32Array, o: number) => void;
  /** Depth of the strip hanging from each edge. */
  skirt: number;
  /** Quads along the side of a tile. */
  tile: number;
}

/** Builds the tiles of a grid; normals and hollows come from the neighbouring vertices. */
function gridTiles(g: Grid): BufferGeometry[] {
  const { nx, nz } = g;
  const vx = nx + 1;
  const vz = nz + 1;
  const count = vx * vz;
  const extra = g.skirt > 0 ? 2 * (vx + vz) : 0;
  const pos = new Float32Array((count + extra) * 3);
  const nor = new Float32Array((count + extra) * 3);
  const zone = new Uint8Array((count + extra) * 2);
  const ag = new Uint8Array((count + extra) * 2);
  for (let j = 0; j < vz; j++) for (let i = 0; i < vx; i++) g.place(i, j, pos, (j * vx + i) * 3);

  const Y = (i: number, j: number): number => pos[(Math.max(0, Math.min(nz, j)) * vx + Math.max(0, Math.min(nx, i))) * 3 + 1];
  const what: Ground = { wash: 0, trod: 0, green: 0 };
  for (let j = 0; j < vz; j++) {
    for (let i = 0; i < vx; i++) {
      const o = (j * vx + i) * 3;
      const a = (j * vx + Math.min(nx, i + 1)) * 3;
      const b = (j * vx + Math.max(0, i - 1)) * 3;
      const c = (Math.min(nz, j + 1) * vx + i) * 3;
      const d = (Math.max(0, j - 1) * vx + i) * 3;
      const ax = pos[a] - pos[b];
      const ay = pos[a + 1] - pos[b + 1];
      const az = pos[a + 2] - pos[b + 2];
      const bx = pos[c] - pos[d];
      const by = pos[c + 1] - pos[d + 1];
      const bz = pos[c + 2] - pos[d + 2];
      let x = by * az - bz * ay;
      let y = bz * ax - bx * az;
      let z = bx * ay - by * ax;
      if (y < 0) [x, y, z] = [-x, -y, -z];
      const l = Math.hypot(x, y, z) || 1;
      nor[o] = x / l;
      nor[o + 1] = y / l;
      nor[o + 2] = z / l;
      // Hollows see less of the sky; crests see more.
      const h = pos[o + 1];
      const span = Math.hypot(ax, az) * 0.5 || 1;
      const near = (Y(i + 1, j) + Y(i - 1, j) + Y(i, j + 1) + Y(i, j - 1)) / 4 - h;
      const wide = (Y(i + 3, j + 1) + Y(i - 3, j - 1) + Y(i - 1, j + 3) + Y(i + 1, j - 3)) / 4 - h;
      const hollow = (near / span) * 1.1 + (wide / (span * 3)) * 1.5;
      const ao = Math.max(0.6, Math.min(1.14, 1 - hollow * 0.8));
      groundAt(pos[o], pos[o + 2], h, what);
      const k = j * vx + i;
      zone[k * 2] = 255 * what.wash;
      zone[k * 2 + 1] = 255 * clamp01(what.trod);
      ag[k * 2] = (255 * ao) / 1.2;
      ag[k * 2 + 1] = 255 * what.green;
    }
  }

  const at = (i: number, j: number): number => j * vx + i;
  const groups: number[][] = [];
  const tx = Math.max(1, Math.round(nx / g.tile));
  const tz = Math.max(1, Math.round(nz / g.tile));
  for (let q = 0; q < tz; q++) {
    for (let p = 0; p < tx; p++) {
      const index: number[] = [];
      for (let j = Math.floor((q * nz) / tz); j < Math.floor(((q + 1) * nz) / tz); j++) {
        for (let i = Math.floor((p * nx) / tx); i < Math.floor(((p + 1) * nx) / tx); i++) {
          const a = at(i, j);
          const b = at(i + 1, j);
          const c = at(i, j + 1);
          const d = at(i + 1, j + 1);
          // Alternate the diagonal to avoid a directional grain.
          if ((i + j) & 1) index.push(a, c, b, b, c, d);
          else index.push(a, c, d, a, d, b);
        }
      }
      groups.push(index);
    }
  }

  if (g.skirt > 0) {
    let k = count;
    const index: number[] = [];
    const edge = (ids: number[]): void => {
      const start = k;
      for (const id of ids) {
        pos[k * 3] = pos[id * 3];
        pos[k * 3 + 1] = pos[id * 3 + 1] - g.skirt;
        pos[k * 3 + 2] = pos[id * 3 + 2];
        nor.copyWithin(k * 3, id * 3, id * 3 + 3);
        zone.copyWithin(k * 2, id * 2, id * 2 + 2);
        ag.copyWithin(k * 2, id * 2, id * 2 + 2);
        k++;
      }
      for (let t = 0; t < ids.length - 1; t++) {
        const a = ids[t];
        const b = ids[t + 1];
        const a2 = start + t;
        const b2 = start + t + 1;
        // Both windings: seen from either side.
        index.push(a, a2, b, b, a2, b2, a, b, a2, b, b2, a2);
      }
    };
    const row = (n: number, f: (i: number) => number): number[] => Array.from({ length: n }, (_, i) => f(i));
    edge(row(vx, (i) => at(i, 0)));
    edge(row(vx, (i) => at(i, nz)));
    edge(row(vz, (j) => at(0, j)));
    edge(row(vz, (j) => at(nx, j)));
    groups.push(index);
  }

  const P = new BufferAttribute(pos, 3);
  const N = new BufferAttribute(nor, 3);
  const Z = new BufferAttribute(zone, 2, true);
  const A = new BufferAttribute(ag, 2, true);
  return groups.map((index) => {
    const geo = new BufferGeometry();
    geo.setAttribute('position', P);
    geo.setAttribute('normal', N);
    geo.setAttribute('aZone', Z);
    geo.setAttribute('aAoGreen', A);
    geo.setIndex(index);
    geo.boundingSphere = boundsOf(pos, index);
    return geo;
  });
}

function boundsOf(pos: Float32Array, index: readonly number[]): Sphere {
  const lo = new Vector3(Infinity, Infinity, Infinity);
  const hi = new Vector3(-Infinity, -Infinity, -Infinity);
  const p = new Vector3();
  for (const i of index) {
    p.fromArray(pos, i * 3);
    lo.min(p);
    hi.max(p);
  }
  return new Sphere(lo.clone().add(hi).multiplyScalar(0.5), lo.distanceTo(hi) / 2);
}

/** Half the width of the ring of hills around the map. */
const RING = 2300;

/** How far a point lies inside the finer patch over it (0 outside). */
const underMap = (x: number, z: number): number => Math.max(0, Math.min(x - MAKKAH_MAP.x0, MAKKAH_MAP.x1 - x, z - MAKKAH_MAP.z0, MAKKAH_MAP.z1 - z));

interface MapMesh {
  tiles: BufferGeometry[];
  nx: number;
  nz: number;
}

function mapTiles(cell: number): MapMesh {
  const { x0, x1, z0, z1 } = MAKKAH_MAP;
  const nx = Math.ceil((x1 - x0) / cell);
  const nz = Math.ceil((z1 - z0) / cell);
  const tiles = gridTiles({
    nx,
    nz,
    place: (i, j, out, o) => {
      out[o] = x0 + ((x1 - x0) * i) / nx;
      out[o + 2] = z0 + ((z1 - z0) * j) / nz;
      out[o + 1] = terrainHeight(out[o], out[o + 2]);
    },
    skirt: 26,
    tile: 96,
  });
  return { tiles, nx, nz };
}

/** Everything beyond the map, finest next to it and coarser toward the horizon. */
function countryTiles(cell: number): BufferGeometry[] {
  const axis = buildAxisRegions([[-RING, RING, cell]], 1.075, -13500, 13500);
  const n = axis.length - 1;
  return gridTiles({
    nx: n,
    nz: n,
    place: (i, j, out, o) => {
      const [x, z] = [axis[i], axis[j]];
      out[o] = x;
      out[o + 1] = terrainHeight(x, z) - Math.min(42, underMap(x, z) * 0.35);
      out[o + 2] = z;
    },
    skirt: 0,
    tile: 64,
  });
}

export interface TerrainOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

export class Terrain implements SceneModule {
  readonly object = new Group();
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: MeshStandardMaterial[] = [];
  private readonly land: DataTexture | null;
  private readonly map: MapMesh;
  private readonly heights: Float32Array;

  constructor(opts: TerrainOptions) {
    this.object.name = 'terrain';
    const q = opts.quality;
    this.land = q.level === 'low' ? null : heightMap();
    const near = groundMaterial(opts.uniforms, this.land, false);
    const far = groundMaterial(opts.uniforms, this.land, true);
    this.materials.push(near, far);
    this.map = mapTiles(q.patchCell);
    this.heights = this.map.tiles[0].getAttribute('position').array as Float32Array;
    this.add(this.map.tiles, near, 'terrain-map', q.shadows);
    this.add(countryTiles(q.corridorCell), far, 'terrain-country', q.shadows);
  }

  /** Height of the ground as it is drawn, so that feet stand on it and not in it. */
  readonly surface = (x: number, z: number): number => {
    const { x0, x1, z0, z1 } = MAKKAH_MAP;
    const { nx, nz } = this.map;
    const u = ((x - x0) / (x1 - x0)) * nx;
    const v = ((z - z0) / (z1 - z0)) * nz;
    const i = Math.floor(u);
    const j = Math.floor(v);
    if (i < 0 || j < 0 || i >= nx || j >= nz) return terrainHeight(x, z);
    const at = (a: number, b: number): number => this.heights[((j + b) * (nx + 1) + i + a) * 3 + 1];
    const [f, g] = [u - i, v - j];
    const [a, b, c, d] = [at(0, 0), at(1, 0), at(0, 1), at(1, 1)];
    // The same diagonals as the tiles have.
    if ((i + j) & 1) return f + g <= 1 ? a + (b - a) * f + (c - a) * g : d + (c - d) * (1 - f) + (b - d) * (1 - g);
    return g >= f ? a + (d - c) * f + (c - a) * g : a + (b - a) * f + (d - b) * g;
  };

  private add(tiles: BufferGeometry[], mat: MeshStandardMaterial, name: string, shadows: boolean): void {
    for (const geo of tiles) {
      const mesh = new Mesh(geo, mat);
      mesh.name = name;
      // After the buildings, which hide a good part of it.
      mesh.renderOrder = 2;
      mesh.matrixAutoUpdate = false;
      mesh.receiveShadow = shadows;
      mesh.castShadow = shadows;
      this.geometries.push(geo);
      this.object.add(mesh);
    }
  }

  update(_ctx: FrameContext): void {
    // Static.
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.land?.dispose();
    this.object.clear();
  }
}

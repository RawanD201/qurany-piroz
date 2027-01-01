/**
 * The ground: one grid of the whole oasis that widens toward the horizon, and over it
 * fine squares around the visitor, built a few at a time as one goes. Where a fine square
 * lies, the coarse ground sinks under it and is not drawn. What the ground is made of
 * (ways, lava, beds of valleys, gardens) is read from the rasters of cover.ts, so that it
 * is as sharp far away as close by.
 */
import { BufferAttribute, BufferGeometry, ClampToEdgeWrapping, Color, DataTexture, Group, LinearFilter, Mesh, MeshStandardMaterial, RedFormat, ShaderChunk, Sphere, UnsignedByteType, Vector3, Vector4 } from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { era } from '../core/era';
import { clamp01, smoothstep } from '../core/math';
import { SimplexNoise2D } from '../core/noise';
import { GROUND_GLSL } from '../gfx/ground';
import { NIGHT_LIGHT_GLSL, nightUniforms } from '../gfx/nightLight';
import { COARSE, DITCH_SPAN, FINE, bedAt, ditchAt, ditchMap, dugAt, lavaAt } from './cover';
import { buildAxisRegions } from './gridAxis';
import { LAND_SHADE_GLSL, heightMap } from './landShade';
import { WORLD } from './map/geography';
import { BANK, DITCH, baseLevel, terrainHeight } from './terrainHeight';

const tint = new SimplexNoise2D(911);

/** 0..1 how much of the open ground carries scrub. */
export function greenAt(x: number, z: number, h: number): number {
  const low = 1 - smoothstep(8, 40, h - baseLevel(x, z));
  const bed = bedAt(x, z);
  // Along the valleys the roots find water.
  const damp = 0.34 * (1 - smoothstep(6, 60, bed)) * smoothstep(-6, 4, bed);
  return clamp01((0.2 + 0.42 * tint.fbm(x / 230, z / 230, 2) + damp) * low * (1 - 0.88 * lavaAt(x, z)));
}

const rock = (h: number): string => {
  const c = new Color().setHex(h);
  return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
};

const box4 = (r: { x0: number; z0: number; nx: number; nz: number; cell: number }): string => `vec4(${r.x0.toFixed(1)}, ${r.z0.toFixed(1)}, ${(1 / (r.nx * r.cell)).toExponential(6)}, ${(1 / (r.nz * r.cell)).toExponential(6)})`;

const SURFACE = /* glsl */ `
#include <color_fragment>
{
  vec3 wp = vGroundPos;
#ifdef UNDER
  if (vUnder > 0.97) discard;
#endif
  vec3 N0 = normalize(vGroundNor);
  gdInit(wp, length(cameraPosition - wp));
  // Ways, lava, valley beds, gardens.
  vec4 fineAt = ${box4(FINE)}, coarseAt = ${box4(COARSE)};
  vec2 uvF = (wp.xz - fineAt.xy) * fineAt.zw, uvC = (wp.xz - coarseAt.xy) * coarseAt.zw;
  vec4 kf = texture2D(uCover, uvF), kc = texture2D(uCoverFar, uvC);
  float inF = step(max(abs(uvF.x - 0.5), abs(uvF.y - 0.5)), 0.499);
  float inC = step(max(abs(uvC.x - 0.5), abs(uvC.y - 0.5)), 0.499);
  vec4 k = mix(kc * vec4(0.0, 1.0, 1.0, 0.0) * inC, kf, inF);
  float ragged = (gdPatchy.r - 0.5) * 0.2 + (gd2.b - 0.5) * 0.12 * gdMid;
  float trod = smoothstep(0.40, 0.56, k.r + ragged * 0.6);
  float lava = smoothstep(0.42, 0.6, k.g + ragged);
  float bed = smoothstep(0.36, 0.62, k.b + ragged * 0.8);
  float plot = smoothstep(0.35, 0.65, k.a);
  // Silt that the floods have laid down: pale brown, greyer in the beds.
  vec3 soilA = mix(${rock(0xb39a7d)}, ${rock(0xc0af93)}, bed);
  vec3 soilB = mix(${rock(0x988067)}, ${rock(0x988a76)}, bed);
  // Over hundreds of metres the open ground changes: grey crusts where salt comes up, and
  // dark gravel washed down from the lava.
  vec4 wide = texture2D(uNoiseTex, wp.xz * 0.00093 + 0.37);
  float salt = smoothstep(0.52, 0.68, wide.r * 0.62 + gdBroad.b * 0.26 + gdPatchy.g * 0.12) * (1.0 - bed);
  float gravel = smoothstep(0.5, 0.7, wide.g * 0.6 + gdBroad.r * 0.24 + gdPatchy.b * 0.16) * (1.0 - bed);
  soilA = mix(mix(soilA, ${rock(0xc9b896)}, salt * 0.8), ${rock(0x86725f)}, gravel * 0.7);
  soilB = mix(mix(soilB, ${rock(0xb3a283)}, salt * 0.7), ${rock(0x68584c)}, gravel * 0.7);
  vec3 cover = ${rock(0x767047)};
  float grow = (1.0 - 0.75 * salt) * (1.0 - 0.45 * gravel) * vAoGreen.y * smoothstep(0.34, 0.66, gdPatchy.g * 0.6 + gdBroad.r * 0.4 + (vAoGreen.y - 0.4) * 0.5) * (1.0 - bed * 0.85) * (1.0 - plot);
  float slope = 1.0 - N0.y + (gdPatchy.r - 0.5) * 0.07 + (gdBroad.g - 0.5) * 0.04;
  // Chips of lava lie thick near it and on the slopes, hardly any in silt, on the ways or in gardens.
  gdGravel = clamp(0.3 + 0.4 * smoothstep(0.004, 0.09, slope) + 0.34 * gravel + 0.5 * lava - 0.3 * salt + 0.22 * bed - 0.12 * trod - plot, 0.0, 1.0);
  gdRipple = bed * (1.0 - trod) * (1.0 - lava) * 0.8;
  gdStoneD = mix(${rock(0x4d4238)}, ${rock(0x262322)}, max(lava, gravel * 0.7));
  gdStoneP = mix(${rock(0xb5a58e)}, ${rock(0x7d7268)}, max(lava, gravel * 0.7));
  vec3 c = gdSoil(cover, soilA, soilB, grow, 0.75);
  float height = wp.y;
  // Mountains of old volcanic rock, reddish brown; the lava is young and nearly black.
  float bare = smoothstep(0.03, 0.13, slope + 0.05 * smoothstep(20.0, 120.0, height)) * smoothstep(5.0, 22.0, height) * (1.0 - bed);
  gdBedding = 0.12;
  vec3 stoneD = mix(${rock(0x4a352a)}, ${rock(0x1d1b1b)}, lava);
  vec3 stoneP = mix(${rock(0x9a7560)}, ${rock(0x4d4845)}, lava);
  // Between the humps of the lava, blown dust and thin soil.
  float crust = lava * smoothstep(0.3, 0.5, gdPatchy.g * 0.5 + gdBroad.b * 0.25 + gd2.b * 0.3 + slope * 1.4);
  c = mix(c, c * vec3(0.5, 0.48, 0.48), lava * 0.85);
  gdShelf = mix(0.32, 0.12, lava);
  gdRock(wp, N0, clamp(max(bare, crust * 0.92), 0.0, 1.0), stoneD, stoneP, c);
  if (plot > 0.0) {
    // Dug, watered earth, with barley and clover between the palms.
    float open = plot * (1.0 - smoothstep(0.87, 0.95, k.a));
    float sown = mix(smoothstep(0.44, 0.6, gdBroad.g * 0.55 + gdPatchy.r * 0.45), 0.5 + 0.5 * smoothstep(0.24, 0.46, gdPatchy.r * 0.5 + gd2.b * 0.5), open);
    float rows = 0.5 + 0.5 * sin((wp.x * 0.86 + wp.z * 0.5) * 5.2);
    vec3 dug = mix(${rock(0x6d5236)}, ${rock(0x8a6b48)}, gdPatchy.b) * (0.72 + 0.5 * gd1.b) * mix(1.0, 0.82 + 0.3 * rows, gdNear * (1.0 - sown));
    vec3 crop = mix(${rock(0x4f6227)}, ${rock(0x83823a)}, gdPatchy.g) * (0.55 + 0.9 * gd1.b) * (0.8 + 0.4 * gdTussock);
    // Open fields: clover here, the pale stubble of barley there.
    float stubble = smoothstep(0.755, 0.795, k.a);
    crop = mix(crop, mix(${rock(0x5b7030)}, ${rock(0xb99c5c)}, stubble) * (0.62 + 0.76 * gd1.b) * (0.82 + 0.36 * gdTussock) * mix(1.0, 0.86 + 0.24 * rows, gdNear), open);
    c = mix(c, mix(dug, crop, sown * (0.55 + 0.45 * smoothstep(0.3, 0.6, gd2.b))), plot);
  }
  c = mix(c, mix(soilA, soilB, 0.42) * (0.84 + 0.3 * gd1.b) * (0.9 + 0.2 * gdBroad.r) * mix(1.0, 0.8, lava), trod * 0.82);
  gdBump *= 1.0 - 0.45 * trod;
  gdBump *= 1.0 + 0.5 * lava * (1.0 - trod);
#ifdef DITCH
  vec2 ditchUv = (wp.xz - uDitchAt.xy) * uDitchAt.zw;
  if (max(abs(ditchUv.x - 0.5), abs(ditchUv.y - 0.5)) < 0.5) {
    // Damp earth from below lies on the bank; the floor of the trench is dark.
    vec2 q = texture2D(uDitch, ditchUv).rg;
    float off = (q.r * 2.0 - 1.0) * ${DITCH_SPAN.toFixed(1)} + (gd2.b - 0.5) * 0.9 * gdMid;
    float heap = q.g * smoothstep(${(BANK.half + 0.6).toFixed(1)}, ${(BANK.half - 1.4).toFixed(1)}, abs(off - ${BANK.mid.toFixed(1)}));
    float cut = q.g * smoothstep(${(DITCH.top + 0.3).toFixed(1)}, ${(DITCH.top - 1.3).toFixed(1)}, abs(off));
    c = mix(c, mix(${rock(0xc09a6b)}, ${rock(0xa07a50)}, gdPatchy.b) * (0.8 + 0.36 * gd1.b), heap * 0.75);
    c = mix(c, mix(${rock(0x86643f)}, ${rock(0x6b4d31)}, gdPatchy.g) * (0.78 + 0.4 * gd1.b), cut * 0.85);
#ifdef UNDER
    // Far off the ground is too coarse to be cut into: the shade in the trench is painted.
    c *= mix(1.0, 0.5, cut);
#endif
  }
#endif
  c *= vAoGreen.x * 1.2;
  diffuseColor.rgb = c;
}
`;

const LONG = `#ifdef LONG_SHADOWS\nvarying float vLandShade;\n${LAND_SHADE_GLSL}\n#endif`;
/** How far a point of the coarse ground lies under the fine squares: 1 well within them. */
const UNDER = `#ifdef UNDER\nuniform sampler2D uUnder;\nuniform vec4 uUnderAt;\nvarying float vUnder;\n#endif`;

type DitchMap = ReturnType<typeof ditchMap>;

function groundMaterial(u: SharedUniforms, land: DataTexture | null, under: DataTexture | null, cover: readonly [DataTexture, DataTexture], ditch: DitchMap | null): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ roughness: 0.96, metalness: 0 });
  mat.defines = { ...mat.defines, ...(land ? { LONG_SHADOWS: '' } : {}), ...(under ? { UNDER: '' } : {}), ...(ditch ? { DITCH: '' } : {}) };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNoiseTex: u.uNoiseTex, uGroundTex: u.uGroundTex, uRockTex: u.uRockTex, uKeyDir: u.uKeyDir, uLandTex: { value: land }, uCover: { value: cover[0] }, uCoverFar: { value: cover[1] }, uUnder: { value: under }, uUnderAt: { value: UNDER_AT } }, ditch ? { uDitch: { value: ditch.map }, uDitchAt: { value: new Vector4(...ditch.at) } } : {}, nightUniforms(u));
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec2 aAoGreen;\nvarying vec3 vGroundPos;\nvarying vec3 vGroundNor;\nvarying vec2 vAoGreen;\n${LONG}\n${UNDER}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvGroundPos = position;\nvGroundNor = normal;\nvAoGreen = aAoGreen;\n#ifdef LONG_SHADOWS\nvLandShade = landShade(position);\n#endif\n#ifdef UNDER\nvec2 underUv = (position.xz - uUnderAt.xy) * uUnderAt.zw;\nvUnder = max(abs(underUv.x - 0.5), abs(underUv.y - 0.5)) < 0.5 ? texture2D(uUnder, underUv).r : 0.0;\ntransformed.y -= smoothstep(0.5, 0.95, vUnder) * 7.0;\n#endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vGroundPos;\nvarying vec3 vGroundNor;\nvarying vec2 vAoGreen;\nuniform sampler2D uCover;\nuniform sampler2D uCoverFar;\n#ifdef DITCH\nuniform sampler2D uDitch;\nuniform vec4 uDitchAt;\n#endif\n${GROUND_GLSL}\n${NIGHT_LIGHT_GLSL}\n#ifdef LONG_SHADOWS\nvarying float vLandShade;\n#endif\n#ifdef UNDER\nvarying float vUnder;\n#endif`)
      .replace('#include <color_fragment>', SURFACE)
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(normalize(normalize(vGroundNor) + gdBump), 0.0)).xyz);')
      .replace(
        '#include <lights_fragment_begin>',
        `float landShade = 1.0;\n#ifdef LONG_SHADOWS\nlandShade = vLandShade;\n#endif\n${ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\ndirectLight.color *= landShade;')}`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * nightGlow(vGroundPos, normalize(normalize(vGroundNor) + gdBump * 0.7), 0.0);');
  };
  mat.customProgramCacheKey = () => `ground:${land ? 1 : 0}:${under ? 1 : 0}:${ditch ? 1 : 0}`;
  return mat;
}

interface Grid {
  nx: number;
  nz: number;
  place: (i: number, j: number, out: Float32Array, o: number) => void;
  /** Quads along the side of a tile. */
  tile: number;
}

/** Builds the tiles of a grid; normals and hollows come from the neighbouring vertices. */
function gridTiles(g: Grid): BufferGeometry[] {
  const { nx, nz } = g;
  const vx = nx + 1;
  const vz = nz + 1;
  const count = vx * vz;
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const ag = new Uint8Array(count * 2);
  for (let j = 0; j < vz; j++) for (let i = 0; i < vx; i++) g.place(i, j, pos, (j * vx + i) * 3);

  const Y = (i: number, j: number): number => pos[(Math.max(0, Math.min(nz, j)) * vx + Math.max(0, Math.min(nx, i))) * 3 + 1];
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
      const k = j * vx + i;
      ag[k * 2] = (255 * ao) / 1.2;
      ag[k * 2 + 1] = 255 * greenAt(pos[o], pos[o + 2], h);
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

  const P = new BufferAttribute(pos, 3);
  const N = new BufferAttribute(nor, 3);
  const A = new BufferAttribute(ag, 2, true);
  return groups.map((index) => {
    const geo = new BufferGeometry();
    geo.setAttribute('position', P);
    geo.setAttribute('normal', N);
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

/** Side of a fine square. */
const SQUARE = 96;
const [SX, SZ] = [Math.ceil((WORLD.x1 - WORLD.x0 + 2 * SQUARE) / SQUARE), Math.ceil((WORLD.z1 - WORLD.z0 + 2 * SQUARE) / SQUARE)];
const [X0, Z0] = [WORLD.x0 - SQUARE, WORLD.z0 - SQUARE];
const UNDER_AT = { x: X0, y: Z0, z: 1 / (SX * SQUARE), w: 1 / (SZ * SQUARE) };

interface Fine {
  i: number;
  j: number;
  mesh: Mesh;
  heights: Float32Array;
  /** Quads along its side. */
  n: number;
}

/** Whether the trench runs through a square, which must then be finer. */
function trenched(i: number, j: number): boolean {
  for (let q = 0; q <= 12; q++) {
    for (let p = 0; p <= 12; p++) {
      const [x, z] = [X0 + (i + p / 12) * SQUARE, Z0 + (j + q / 12) * SQUARE];
      if (Math.abs(ditchAt(x, z)) < 14 && dugAt(x, z) > 0) return true;
    }
  }
  return false;
}

/** One fine square, with a strip hanging from its edges. */
function fineSquare(i: number, j: number, n: number): { geometry: BufferGeometry; heights: Float32Array } {
  const c = SQUARE / n;
  const m = n + 1;
  const [x0, z0] = [X0 + i * SQUARE, Z0 + j * SQUARE];
  // Heights with two more rows around, for the slope and the hollows at the edge.
  const e = n + 5;
  const wide = new Float32Array(e * e);
  for (let q = 0; q < e; q++) for (let p = 0; p < e; p++) wide[q * e + p] = terrainHeight(x0 + (p - 2) * c, z0 + (q - 2) * c);
  const count = m * m + 4 * m;
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const ag = new Uint8Array(count * 2);
  const heights = new Float32Array(m * m);
  for (let q = 0; q < m; q++) {
    for (let p = 0; p < m; p++) {
      const k = q * m + p;
      const at = (q + 2) * e + p + 2;
      const h = wide[at];
      heights[k] = h;
      pos.set([x0 + p * c, h, z0 + q * c], k * 3);
      const [gx, gz] = [(wide[at + 1] - wide[at - 1]) / (2 * c), (wide[at + e] - wide[at - e]) / (2 * c)];
      const l = Math.hypot(gx, gz, 1);
      nor.set([-gx / l, 1 / l, -gz / l], k * 3);
      const near = (wide[at + 1] + wide[at - 1] + wide[at + e] + wide[at - e]) / 4 - h;
      const far = (wide[at + 2] + wide[at - 2] + wide[at + 2 * e] + wide[at - 2 * e]) / 4 - h;
      const ao = Math.max(0.42, Math.min(1.16, 1 - ((near / c) * 1.1 + (far / (2 * c)) * 1.2) * 1.15));
      ag[k * 2] = (255 * ao) / 1.2;
      ag[k * 2 + 1] = 255 * greenAt(pos[k * 3], pos[k * 3 + 2], h);
    }
  }
  const index: number[] = [];
  for (let q = 0; q < n; q++) {
    for (let p = 0; p < n; p++) {
      const a = q * m + p;
      const [b, d, f] = [a + 1, a + m, a + m + 1];
      if ((p + q) & 1) index.push(a, d, b, b, d, f);
      else index.push(a, d, f, a, f, b);
    }
  }
  let k = m * m;
  const edge = (id: (t: number) => number): void => {
    const start = k;
    for (let t = 0; t < m; t++, k++) {
      const o = id(t);
      pos.set([pos[o * 3], pos[o * 3 + 1] - 3.5, pos[o * 3 + 2]], k * 3);
      nor.copyWithin(k * 3, o * 3, o * 3 + 3);
      ag.copyWithin(k * 2, o * 2, o * 2 + 2);
    }
    for (let t = 0; t < n; t++) {
      const [a, b, a2, b2] = [id(t), id(t + 1), start + t, start + t + 1];
      index.push(a, a2, b, b, a2, b2, a, b, a2, b, b2, a2);
    }
  };
  edge((t) => t);
  edge((t) => n * m + t);
  edge((t) => t * m);
  edge((t) => t * m + n);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(pos, 3));
  geometry.setAttribute('normal', new BufferAttribute(nor, 3));
  geometry.setAttribute('aAoGreen', new BufferAttribute(ag, 2, true));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return { geometry, heights };
}

export interface TerrainOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

export class Terrain implements SceneModule {
  readonly object = new Group();
  private readonly coarse: BufferGeometry[];
  private readonly far: MeshStandardMaterial;
  private readonly near: MeshStandardMaterial;
  private readonly land: DataTexture | null;
  private readonly cover: readonly [DataTexture, DataTexture];
  /** Where the trench runs; only after the Prophet's arrival. */
  private readonly ditch: DitchMap | null;
  private readonly under: DataTexture;
  private readonly mask = new Uint8Array(SX * SZ);
  private readonly squares = new Map<number, Fine>();
  /** Quads along the side of a fine square, and how far away they are drawn. */
  private readonly n: number;
  private readonly fineN: number;
  private readonly reach: number;
  private readonly shadows: boolean;

  constructor(opts: TerrainOptions) {
    this.object.name = 'terrain';
    const q = opts.quality;
    this.shadows = q.shadows;
    this.n = Math.round(SQUARE / q.patchCell);
    this.fineN = q.level === 'high' ? 84 : q.level === 'medium' ? 62 : 40;
    this.reach = q.level === 'high' ? 330 : q.level === 'medium' ? 250 : 180;
    this.land = q.level === 'low' ? null : heightMap();
    this.cover = [FINE.texture(), COARSE.texture()];
    this.under = new DataTexture(this.mask, SX, SZ, RedFormat, UnsignedByteType);
    this.under.unpackAlignment = 1;
    this.under.magFilter = this.under.minFilter = LinearFilter;
    this.under.wrapS = this.under.wrapT = ClampToEdgeWrapping;
    this.ditch = era() === 'after' ? ditchMap() : null;
    this.far = groundMaterial(opts.uniforms, this.land, this.under, this.cover, this.ditch);
    this.near = groundMaterial(opts.uniforms, this.land, null, this.cover, this.ditch);
    const cell = q.corridorCell;
    const ax = buildAxisRegions([[WORLD.x0, WORLD.x1, cell]], 1.09, -15000, 15000);
    const az = buildAxisRegions([[WORLD.z0, WORLD.z1, cell]], 1.09, -15000, 15000);
    this.coarse = gridTiles({
      nx: ax.length - 1,
      nz: az.length - 1,
      place: (i, j, out, o) => {
        out[o] = ax[i];
        out[o + 1] = terrainHeight(ax[i], az[j]);
        out[o + 2] = az[j];
      },
      tile: 48,
    });
    for (const geo of this.coarse) this.add(geo, this.far, 'terrain-oasis', false);
  }

  /** Height of the ground as it is drawn, so that feet stand on it and not in it. */
  readonly surface = (x: number, z: number): number => {
    const [u, v] = [(x - X0) / SQUARE, (z - Z0) / SQUARE];
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const s = this.squares.get(j * SX + i);
    if (!s || i < 0 || j < 0 || i >= SX) return terrainHeight(x, z);
    const { n } = s;
    const [a, b] = [(u - i) * n, (v - j) * n];
    const p = Math.min(n - 1, Math.floor(a));
    const q = Math.min(n - 1, Math.floor(b));
    const [f, g] = [a - p, b - q];
    const k = q * (n + 1) + p;
    const h = s.heights;
    const [h0, h1, h2, h3] = [h[k], h[k + 1], h[k + n + 1], h[k + n + 2]];
    // The same diagonals as the squares have.
    if ((p + q) & 1) return f + g <= 1 ? h0 + (h1 - h0) * f + (h2 - h0) * g : h3 + (h2 - h3) * (1 - f) + (h1 - h3) * (1 - g);
    return g >= f ? h0 + (h3 - h2) * f + (h2 - h0) * g : h0 + (h1 - h0) * f + (h3 - h1) * g;
  };

  private add(geo: BufferGeometry, mat: MeshStandardMaterial, name: string, casts: boolean): Mesh {
    const mesh = new Mesh(geo, mat);
    mesh.name = name;
    // After the buildings, which hide a good part of it.
    mesh.renderOrder = 2;
    mesh.matrixAutoUpdate = false;
    mesh.receiveShadow = this.shadows;
    mesh.castShadow = this.shadows && casts;
    this.object.add(mesh);
    return mesh;
  }

  /** Lays fine squares around a point, at most `most` of them; the nearest first. */
  lay(x: number, z: number, reach: number, most: number): number {
    const want: Array<[number, number, number]> = [];
    const r = Math.ceil(reach / SQUARE);
    const [ci, cj] = [Math.floor((x - X0) / SQUARE), Math.floor((z - Z0) / SQUARE)];
    for (let j = Math.max(0, cj - r); j <= Math.min(SZ - 1, cj + r); j++) {
      for (let i = Math.max(0, ci - r); i <= Math.min(SX - 1, ci + r); i++) {
        if (this.squares.has(j * SX + i)) continue;
        const d = Math.hypot(X0 + (i + 0.5) * SQUARE - x, Z0 + (j + 0.5) * SQUARE - z);
        if (d < reach) want.push([d, i, j]);
      }
    }
    want.sort((a, b) => a[0] - b[0]);
    for (const [, i, j] of want.slice(0, most)) {
      const n = trenched(i, j) ? this.fineN : this.n;
      const { geometry, heights } = fineSquare(i, j, n);
      this.squares.set(j * SX + i, { i, j, n, heights, mesh: this.add(geometry, this.near, 'terrain-near', true) });
      this.mask[j * SX + i] = 255;
      this.under.needsUpdate = true;
    }
    return want.length;
  }

  update(ctx: FrameContext): void {
    const { x, y, z } = ctx.camera.position;
    const high = Math.max(0, y - terrainHeight(x, z) - 2);
    const reach = this.reach - high * 0.5;
    if (reach > 60) this.lay(x, z, reach, 1);
    for (const [key, s] of this.squares) {
      const d = Math.hypot(X0 + (s.i + 0.5) * SQUARE - x, Z0 + (s.j + 0.5) * SQUARE - z);
      if (d < this.reach + 130 + (high < 160 ? 0 : -this.reach - 130)) continue;
      this.object.remove(s.mesh);
      s.mesh.geometry.dispose();
      this.squares.delete(key);
      this.mask[key] = 0;
      this.under.needsUpdate = true;
    }
  }

  dispose(): void {
    for (const g of this.coarse) g.dispose();
    for (const s of this.squares.values()) s.mesh.geometry.dispose();
    this.far.dispose();
    this.near.dispose();
    this.land?.dispose();
    this.under.dispose();
    this.ditch?.map.dispose();
    for (const t of this.cover) t.dispose();
    this.object.clear();
  }
}

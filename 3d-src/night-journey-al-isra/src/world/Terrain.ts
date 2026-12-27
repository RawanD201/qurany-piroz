/**
 * The ground: detailed patches (Makkah, Yathrib, Jerusalem, the overlook) where
 * visitors walk or the camera comes close, and one corridor mesh for the country between and the far
 * horizon. The corridor grid is aligned with the route: fine beneath the path of
 * light and wider toward its edges. Where a patch lies over it, the corridor
 * sinks out of sight; patches have skirts so no gap shows at their edges.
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
import { JERUSALEM, PATCHES, PLATFORM, ROUTE_DIR, ROUTE_RIGHT, patchDepth, platformDistance, routeAcross, routeAlong, worldToPlatform } from './layout';
import { jordanAt } from './jordan';
import { MAKKAH_MAP, makkahLane, makkahOutside } from './makkahGround';
import { MOON_SHADE_GLSL, heightMap } from './moonShade';
import { duneZone, lavaAt, limestoneAt, terrainHeight, yathribLava } from './terrainHeight';
import { TOWN_SITES } from './townSites';

const tint = new SimplexNoise2D(911);

/** What the ground is made of at a place. */
export interface Ground {
  lava: number;
  dune: number;
  lime: number;
  /** Trodden smooth by people. */
  trod: number;
  /** 0..1 how much grows there. */
  green: number;
}

const near: [number, number] = [0, 0];

export function groundAt(x: number, z: number, out: Ground): Ground {
  const n = tint.fbm(x / 210, z / 210, 2);
  const mk = 1 - smoothstep(0, 380, makkahOutside(x, z));
  out.trod = 0;
  if (mk >= 1) {
    out.lava = out.dune = out.lime = out.green = 0;
    out.trod = makkahLane(x, z);
    return out;
  }
  out.lava = Math.max(lavaAt(x, z) * (1 - mk), yathribLava(x, z));
  out.dune = duneZone(x, z) * (1 - mk);
  out.lime = limestoneAt(x, z);
  // Thin scrub in the dry country; more in the hills of Syria, and most toward the Mediterranean.
  const north = smoothstep(11000, 13000, routeAlong(x, z)) * smoothstep(900, -600, routeAcross(x, z));
  out.green = clamp01((0.1 + 0.3 * n) * (1 - out.dune) * (1 - out.lava) * (1 - mk) + out.lime * (0.1 + 0.4 * n + 0.42 * north));
  // The thicket along the Jordan.
  const [river] = jordanAt(x, z, near);
  if (river < 90) out.green = Math.max(out.green, 0.95 * (1 - smoothstep(24, 90, river + 22 * n)));
  // Gardens and fields around the towns that live from their wells.
  for (const t of TOWN_SITES) {
    const reach = t.r * 1.7;
    if (Math.abs(x - t.x) > reach || Math.abs(z - t.z) > reach) continue;
    const d = Math.hypot(x - t.x, z - t.z);
    if (d >= reach) continue;
    const near = 1 - smoothstep(t.r * 0.95, reach, d + 24 * n);
    const watered = Math.min(1, t.palms / (t.r * t.r * 0.012));
    out.green = clamp01(Math.max(out.green, near * watered * (0.5 + 0.4 * n) * (1 - out.lava)));
    out.trod = Math.max(out.trod, (1 - smoothstep(t.r * 0.8, t.r * 1.15, d)) * (t.palms > 60 ? 0.35 : 0.7));
  }
  const rj = Math.hypot(x - JERUSALEM.x, z - JERUSALEM.z);
  if (rj < 1700) {
    const [u, v] = worldToPlatform(x, z);
    const olives = smoothstep(330, 480, u) * (1 - smoothstep(760, 1180, u + 160 * n));
    out.green = clamp01(out.green + olives * 0.3);
    // Streets of the city west and north of the platform.
    const d = platformDistance(u, v);
    if (u < 170 && d > 0 && d < 420) out.trod = Math.max(out.trod, (1 - smoothstep(240, 420, d)) * smoothstep(-190, -120, -u) * 0.75);
    if (d <= PLATFORM.wall) out.trod = 0.55;
  }
  return out;
}

const rock = (h: number): string => {
  const c = new Color().setHex(h);
  return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`;
};

const glsl = (n: number): string => n.toFixed(5);
const PLATFORM_GLSL = `
const vec2 PLATFORM_AT = vec2(${glsl(JERUSALEM.x)}, ${glsl(JERUSALEM.z)});
const vec2 PLATFORM_TURN = vec2(${glsl(Math.cos(PLATFORM.yaw))}, ${glsl(Math.sin(PLATFORM.yaw))});
const vec2 PLATFORM_HALF = vec2(${glsl(PLATFORM.halfU)}, ${glsl(PLATFORM.halfV)});
const float PLATFORM_Y = ${glsl(PLATFORM.y)};
const vec4 MAKKAH_AT = vec4(${glsl((MAKKAH_MAP.x0 + MAKKAH_MAP.x1) / 2)}, ${glsl((MAKKAH_MAP.z0 + MAKKAH_MAP.z1) / 2)}, ${glsl((MAKKAH_MAP.x1 - MAKKAH_MAP.x0) / 2)}, ${glsl((MAKKAH_MAP.z1 - MAKKAH_MAP.z0) / 2)});
`;

const SURFACE = /* glsl */ `
#include <color_fragment>
{
  vec3 wp = vGroundPos;
  vec3 N0 = normalize(vGroundNor);
  gdInit(wp, length(cameraPosition - wp));
  float lava = vZone.x, dune = vZone.y, lime = vZone.z, trod = vZone.w;
  vec3 soilA = mix(mix(mix(${rock(0xa88d69)}, ${rock(0x3b3531)}, lava), ${rock(0xc49a68)}, dune), ${rock(0x8d6f53)}, lime);
  vec3 soilB = mix(mix(mix(${rock(0x927754)}, ${rock(0x59493b)}, lava), ${rock(0xb58a5b)}, dune), ${rock(0xa99274)}, lime);
  vec3 cover = mix(${rock(0x7c7350)}, ${rock(0x787052)}, lime);
  vec3 dark = mix(mix(mix(${rock(0x41372f)}, ${rock(0x231f1d)}, lava), ${rock(0x7e513a)}, dune), ${rock(0x776e5e)}, lime);
  vec3 pale = mix(mix(mix(${rock(0x7b6856)}, ${rock(0x40372f)}, lava), ${rock(0xb48258)}, dune), ${rock(0xa39a85)}, lime);
  // The mountains of Makkah: brown-grey granite, almost black where it has weathered longest.
  float granite = 1.0 - smoothstep(0.0, 420.0, length(max(abs(wp.xz - MAKKAH_AT.xy) - MAKKAH_AT.zw, 0.0)));
  dark = mix(dark, ${rock(0x37312b)}, granite);
  pale = mix(pale, ${rock(0x857b6d)}, granite);
  soilA = mix(soilA, ${rock(0xc29a74)}, granite * 0.8);
  soilB = mix(soilB, ${rock(0xb0885f)}, granite * 0.8);
  float grow = vAoGreen.y * smoothstep(0.34, 0.66, gdPatchy.g * 0.6 + gdBroad.r * 0.4 + (vAoGreen.y - 0.4) * 0.5);
  vec3 c = gdSoil(cover, soilA, soilB, grow, 0.75);
  float slope = 1.0 - N0.y + (gdPatchy.r - 0.5) * 0.07 + (gdBroad.g - 0.5) * 0.04;
  float bare = smoothstep(0.045, 0.17, slope) * (1.0 - dune) * (1.0 - lime);
  bare = max(bare, dune * smoothstep(0.17, 0.3, slope));
  bare = max(bare, lime * smoothstep(0.12, 0.34, slope) * 0.72);
  bare = max(bare, lava * smoothstep(0.3, 0.62, gdPatchy.g + slope * 1.6));
  gdBedding = clamp(max(dune, lime * 0.7), 0.1, 1.0);
  gdRock(wp, N0, clamp(bare, 0.0, 1.0), dark, pale, c);
  // Ripples the wind has drawn on open sand.
  float sand = dune * (1.0 - gdRockiness) * gdNear;
  if (sand > 0.01) {
    float line = dot(wp.xz, vec2(0.86, 0.5)) * 21.0 + gdPatchy.r * 26.0 + gd2.r * 5.0;
    gdBump *= 1.0 - 0.7 * sand;
    gdBump.xz += vec2(0.86, 0.5) * cos(line) * 0.2 * sand * (1.0 - smoothstep(0.8, 2.4, fwidth(line)));
  }
  c = mix(c, mix(soilA, soilB, 0.4) * (0.82 + 0.3 * gd1.b) * (0.9 + 0.2 * gdBroad.r), trod * (1.0 - gdRockiness) * 0.7);
  gdBump *= 1.0 - 0.25 * trod;
  // Feet have polished a ring around the Kaaba.
  float ring = length(wp.xz);
  ring = smoothstep(7.5, 10.0, ring) * (1.0 - smoothstep(13.0, 21.0, ring));
  if (ring > 0.0) {
    c *= 1.0 + 0.16 * ring * (0.6 + 0.8 * gdPatchy.g);
    gdBump *= 1.0 - 0.5 * ring;
  }
  // The platform in Jerusalem: worn flagstones, earth and weeds over many of them.
  vec2 pq = wp.xz - PLATFORM_AT;
  pq = vec2(pq.x * PLATFORM_TURN.x - pq.y * PLATFORM_TURN.y, pq.x * PLATFORM_TURN.y + pq.y * PLATFORM_TURN.x);
  vec2 inset = PLATFORM_HALF - abs(pq);
  if (min(inset.x, inset.y) > -6.5 && wp.y > PLATFORM_Y - 0.3) {
    float eye = length(cameraPosition - wp);
    float line = floor(pq.y / 1.22);
    float h1 = fract(sin(line * 127.1) * 43758.5453);
    float wide = 1.1 + 1.0 * h1;
    float across = pq.x / wide + h1 * 7.0;
    vec2 cell = vec2(floor(across), line);
    float each = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    float other = fract(each * 57.31);
    vec2 in2 = vec2(fract(across) * wide, fract(pq.y / 1.22) * 1.22);
    vec2 rim = min(in2, vec2(wide, 1.22) - in2);
    float d = min(rim.x, rim.y) + (gd1.b - 0.5) * 0.05;
    vec2 px = fwidth(pq);
    float seen = (1.0 - smoothstep(45.0, 170.0, eye)) * (1.0 - smoothstep(0.35, 1.1, max(px.x, px.y)));
    float joint = (1.0 - smoothstep(0.015, 0.075, d)) * seen;
    // Whole stretches have been carried off or lie under soil.
    float cover = smoothstep(0.46, 0.6, gdPatchy.r * 0.42 + gdBroad.r * 0.42 + gdPatchy.g * 0.16 + (each - 0.5) * 0.16 * seen);
    vec3 slab = mix(vec3(0.33, 0.27, 0.19), vec3(0.47, 0.4, 0.295), mix(0.5, each, seen)) * (0.72 + 0.42 * gdPatchy.g) * (0.82 + 0.36 * gd1.b);
    // From high above, slabs and soil run together.
    cover = mix(cover, 0.45 + 0.35 * (gdPatchy.r - 0.5), smoothstep(260.0, 900.0, eye));
    slab = mix(slab, vec3(0.2, 0.19, 0.15), 0.4 * smoothstep(0.5, 0.75, gdBroad.g));
    vec3 weeds = mix(vec3(0.135, 0.125, 0.07), vec3(0.2, 0.19, 0.105), gd2.b);
    vec3 earth = mix(mix(soilA, soilB, 0.5) * (0.8 + 0.34 * gd1.b), weeds, smoothstep(0.42, 0.66, gdPatchy.b * 0.5 + gdBroad.g * 0.5));
    slab = mix(slab, mix(vec3(0.07, 0.062, 0.05), weeds * 0.8, 0.55), joint * 0.85);
    c = mix(slab, earth, cover);
    vec2 slope2 = (vec2(other, fract(other * 31.7)) - 0.5) * 0.07;
    vec2 lip = (step(rim, rim.yx) * sign(in2 - vec2(wide, 1.22) * 0.5)) * (1.0 - smoothstep(0.02, 0.1, d)) * 0.5;
    vec2 b2 = (slope2 + lip) * seen;
    vec3 flat3 = vec3(b2.x * PLATFORM_TURN.x + b2.y * PLATFORM_TURN.y, 0.0, -b2.x * PLATFORM_TURN.y + b2.y * PLATFORM_TURN.x);
    gdBump = mix(flat3 + gdBump * 0.3, gdBump, cover);
  }
  c *= vAoGreen.x * 1.2;
  diffuseColor.rgb = c;
}
`;

const LONG = `#ifdef LONG_SHADOWS\nvarying float vLandShade;\n${MOON_SHADE_GLSL}\n#endif`;

function groundMaterial(u: SharedUniforms, land: DataTexture | null, far: boolean): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ roughness: 0.96, metalness: 0, polygonOffset: far, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
  if (land) mat.defines = { ...mat.defines, LONG_SHADOWS: '' };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNoiseTex: u.uNoiseTex, uGroundTex: u.uGroundTex, uRockTex: u.uRockTex, uMoonDir: u.uMoonDir, uLandTex: { value: land } }, nightUniforms(u));
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec4 aZone;\nattribute vec2 aAoGreen;\nvarying vec3 vGroundPos;\nvarying vec3 vGroundNor;\nvarying vec4 vZone;\nvarying vec2 vAoGreen;\n${LONG}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvGroundPos = position;\nvGroundNor = normal;\nvZone = aZone;\nvAoGreen = aAoGreen;\n#ifdef LONG_SHADOWS\nvLandShade = moonShade(position);\n#endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vGroundPos;\nvarying vec3 vGroundNor;\nvarying vec4 vZone;\nvarying vec2 vAoGreen;\n${GROUND_GLSL}\n${PLATFORM_GLSL}\n${NIGHT_LIGHT_GLSL}\n#ifdef LONG_SHADOWS\nvarying float vLandShade;\n#endif`)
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
  const zone = new Uint8Array((count + extra) * 4);
  const ag = new Uint8Array((count + extra) * 2);
  for (let j = 0; j < vz; j++) for (let i = 0; i < vx; i++) g.place(i, j, pos, (j * vx + i) * 3);

  const Y = (i: number, j: number): number => pos[(Math.max(0, Math.min(nz, j)) * vx + Math.max(0, Math.min(nx, i))) * 3 + 1];
  const what: Ground = { lava: 0, dune: 0, lime: 0, trod: 0, green: 0 };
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
      const ao = Math.max(0.42, Math.min(1.16, 1 - hollow * 1.15));
      groundAt(pos[o], pos[o + 2], what);
      const k = j * vx + i;
      zone[k * 4] = 255 * what.lava;
      zone[k * 4 + 1] = 255 * what.dune;
      zone[k * 4 + 2] = 255 * what.lime;
      zone[k * 4 + 3] = 255 * clamp01(what.trod);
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
        zone.copyWithin(k * 4, id * 4, id * 4 + 4);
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
  const Z = new BufferAttribute(zone, 4, true);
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

function patchTiles(k: number, finest: number): BufferGeometry[] {
  const rect = PATCHES[k];
  const cell = finest * (rect.coarse ?? 1);
  const nx = Math.ceil((rect.halfX * 2) / cell);
  const nz = Math.ceil((rect.halfZ * 2) / cell);
  return gridTiles({
    nx,
    nz,
    place: (i, j, out, o) => {
      const x = rect.x - rect.halfX + (i * rect.halfX * 2) / nx;
      const z = rect.z - rect.halfZ + (j * rect.halfZ * 2) / nz;
      out[o] = x;
      // Out of sight where a finer patch lies over this one.
      out[o + 1] = terrainHeight(x, z) - Math.min(30, Math.max(0, patchDepth(x, z, k) - cell) * 0.4);
      out[o + 2] = z;
    },
    skirt: 26,
    tile: 96,
  });
}

function corridorTiles(cell: number): BufferGeometry[] {
  const across = buildAxisRegions([[-1500, 1700, cell]], 1.045, -20000, 20000);
  const along = buildAxisRegions([[-900, 13400, cell]], 1.055, -14000, 27000).reverse();
  return gridTiles({
    nx: across.length - 1,
    nz: along.length - 1,
    // i runs to the right of the route and j backward along it, so that triangles face up.
    place: (i, j, out, o) => {
      const s = along[j];
      const c = across[i];
      const x = ROUTE_DIR.x * s + ROUTE_RIGHT.x * c;
      const z = ROUTE_DIR.z * s + ROUTE_RIGHT.z * c;
      let y = terrainHeight(x, z);
      // Out of sight under the detailed patches: deeper the farther in from their edges.
      y -= Math.min(42, Math.max(0, patchDepth(x, z)) * 0.3);
      out[o] = x;
      out[o + 1] = y;
      out[o + 2] = z;
    },
    skirt: 0,
    tile: 72,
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

  constructor(opts: TerrainOptions) {
    this.object.name = 'terrain';
    const q = opts.quality;
    this.land = q.level === 'low' ? null : heightMap();
    const near = groundMaterial(opts.uniforms, this.land, false);
    const far = groundMaterial(opts.uniforms, this.land, true);
    this.materials.push(near, far);
    PATCHES.forEach((_, k) => this.add(patchTiles(k, q.patchCell), near, 'terrain-patch', q.shadows));
    this.add(corridorTiles(q.corridorCell), far, 'terrain-corridor', false);
  }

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

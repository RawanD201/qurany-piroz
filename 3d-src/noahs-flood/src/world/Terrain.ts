/**
 * Terrain mesh: a detailed disc (radius WORLD.terrainRadius) plus a low-detail far
 * ring out to WORLD.farRadius, both built from terrainHeight(). Vertex colours give
 * the broad picture (grass, dry steppe, river mud, packed earth, rock); the shader
 * adds soil and rock relief from the shared detail textures, layered cliffs, wet
 * ground, puddles and the silt the flood leaves behind. No image files.
 *
 * The disc's own height grid is also published as a texture (uTerrainTex), so the
 * water's shoreline and the grass meet exactly the ground that is drawn.
 */
import {
  BufferAttribute,
  BufferGeometry,
  ClampToEdgeWrapping,
  Color,
  DataTexture,
  DataUtils,
  Group,
  HalfFloatType,
  LinearFilter,
  Mesh,
  MeshStandardMaterial,
  RGBAFormat,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, distToSegment, smoothstep } from '../core/math';
import { worldNoise } from '../core/noise';
import { SKY_GLSL, skyUniforms } from '../gfx/glsl';
import { LAND_SINK_GLSL, terrainHeight } from './terrainHeight';
import { ARK_SITE, JUDI, RIVER, SETTLEMENT, SON_HILL, WORLD } from './layout';

export interface TerrainOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

/** Colours are authored in sRGB; Color.setHex converts them to the linear working space. */
const srgb = (hex: number): Color => new Color().setHex(hex);

const C = {
  grass: srgb(0x767a4c),
  lush: srgb(0x5f6e3f),
  dry: srgb(0xae9a72),
  steppe: srgb(0x988d62),
  mud: srgb(0x75634a),
  sand: srgb(0xb09d7c),
  earth: srgb(0xa68e6e),
  rock: srgb(0x8f8474),
  darkRock: srgb(0x6b6257),
};

const SITE_COS = Math.cos(ARK_SITE.yaw);
const SITE_SIN = Math.sin(ARK_SITE.yaw);

function riverDistance(x: number, z: number): number {
  const p = RIVER.points;
  let best = Infinity;
  for (let i = 0; i < p.length - 1; i++) {
    const d = distToSegment(x, z, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

const tmp = new Color();
/** Written by groundColor(): how rocky, how grassy and how dry the point is (0..1). */
const surface = { rock: 0, grass: 0, dry: 0 };

/** Ground colour (linear) for a point, given its height and normal.y. Also fills `surface`. */
function groundColor(x: number, z: number, h: number, ny: number, out: Color): Color {
  const n1 = worldNoise.fbm(x * 0.006 + 11, z * 0.006 - 4, 3);
  const n2 = worldNoise.noise(x * 0.045, z * 0.045);
  const r = Math.hypot(x, z);

  // Base: greener on the plain, drier on higher ground and far away.
  const dryness = clamp01(0.35 + n1 * 0.55 + (h - 12) / 90 + smoothstep(500, 1600, r) * 0.35);
  out.copy(C.grass).lerp(C.steppe, smoothstep(0.25, 0.6, dryness)).lerp(C.dry, smoothstep(0.6, 0.95, dryness));
  let grass = 1 - smoothstep(0.45, 1.0, dryness);
  surface.dry = smoothstep(0.2, 0.8, dryness);

  // Lush strip and mud along the river.
  if (r < 900) {
    const dr = riverDistance(x, z);
    const lush = (1 - smoothstep(RIVER.halfWidth * 1.4, RIVER.halfWidth * 5, dr)) * 0.75;
    out.lerp(C.lush, lush);
    grass = Math.max(grass, lush);
    surface.dry *= 1 - lush;
    const bank = 1 - smoothstep(RIVER.halfWidth * 0.7, RIVER.halfWidth * 1.7, dr);
    out.lerp(C.mud, bank);
    grass *= 1 - bank;
  }
  if (h < 2.5) out.lerp(C.sand, smoothstep(2.5, 0.5, h) * 0.5);

  // Packed earth in the settlement and on the construction terrace.
  const ds = Math.hypot(x - SETTLEMENT.center[0], z - SETTLEMENT.center[1]);
  const town = 1 - smoothstep(SETTLEMENT.radius * 0.45, SETTLEMENT.radius * 1.05, ds + n2 * 18);
  out.lerp(C.earth, town * 0.85);
  grass *= 1 - town;
  // Dusty lanes: eight spokes from the gathering place and a ring road.
  if (ds < SETTLEMENT.radius * 1.2 && ds > SETTLEMENT.plaza.radius - 2) {
    const ang = Math.atan2(z - SETTLEMENT.center[1], x - SETTLEMENT.center[0]);
    const sector = Math.PI / 4;
    const k = ang / sector - Math.round(ang / sector);
    const lateral = Math.abs(k) * sector * ds;
    const spoke = 1 - smoothstep(2.2, 4.2, lateral + n2 * 1.2);
    const ring = 1 - smoothstep(2.0, 3.8, Math.abs(ds - 70) + n2 * 1.2);
    const lane = Math.max(spoke, ring) * (1 - smoothstep(SETTLEMENT.radius, SETTLEMENT.radius * 1.2, ds));
    out.lerp(C.sand, lane * 0.55);
    grass *= 1 - lane;
  }
  if (ds < SETTLEMENT.plaza.radius) out.lerp(C.sand, 0.35 * (1 - smoothstep(SETTLEMENT.plaza.radius - 6, SETTLEMENT.plaza.radius, ds)));
  {
    const dx = x - ARK_SITE.center[0];
    const dz = z - ARK_SITE.center[1];
    const lx = dx * SITE_COS - dz * SITE_SIN;
    const lz = dx * SITE_SIN + dz * SITE_COS;
    const m = (1 - smoothstep(ARK_SITE.terraceHalfWidth - 10, ARK_SITE.terraceHalfWidth + 8, Math.abs(lx) + n2 * 9)) *
      (1 - smoothstep(ARK_SITE.terraceHalfLength - 12, ARK_SITE.terraceHalfLength + 8, Math.abs(lz) + n2 * 9));
    out.lerp(tmp.copy(C.earth).lerp(C.sand, 0.35), m * 0.9);
    grass *= 1 - m;
  }

  // Rock on steep slopes and high on the mountain.
  const slope = 1 - ny;
  let rock = smoothstep(0.12, 0.3, slope + n2 * 0.06);
  rock = Math.max(rock, smoothstep(150, 230, h + n1 * 30) * 0.85);
  const dj = Math.hypot(x - JUDI.ledge.center[0], z - JUDI.ledge.center[1]);
  rock = Math.max(rock, (1 - smoothstep(60, 110, dj)) * 0.4);
  const dk = Math.hypot(x - SON_HILL.center[0], z - SON_HILL.center[1]);
  rock = Math.max(rock, (1 - smoothstep(18, 62, dk)) * clamp01(0.42 + worldNoise.fbm(x * 0.06, z * 0.06, 3) * 0.9));
  out.lerp(tmp.copy(C.rock).lerp(C.darkRock, clamp01(0.4 + n2)), rock * 0.9);
  grass *= 1 - smoothstep(0.1, 0.6, rock);

  // Small brightness variation.
  const v = 0.94 + n2 * 0.08;
  out.r *= v;
  out.g *= v;
  out.b *= v;
  surface.rock = rock;
  surface.grass = grass;
  return out;
}

const FRAG_PARS = /* glsl */ `
#include <common>
${SKY_GLSL}
uniform sampler2D uNoiseTex;
uniform sampler2D uGroundTex;
uniform sampler2D uRockTex;
uniform float uWetness;
uniform float uRain;
uniform float uTime;
uniform float uMudLine;
uniform float uWaterLevel;
${LAND_SINK_GLSL}
varying vec3 vTerrainPos;
varying vec3 vTerrainN;
varying vec3 vSurf; // sky visibility, rock, grass

vec3 terrainBump;   // world-space normal offset gathered while colouring
float terrainPuddle;
float terrainRock;
float terrainMud;
`;

const FRAG_COLOR = /* glsl */ `
#include <color_fragment>
{
  vec2 P = vTerrainPos.xz;
  vec3 N = normalize(vTerrainN);
  float camD = length(vViewPosition);
  float near = 1.0 - smoothstep(18.0, 120.0, camD);
  float mid = 1.0 - smoothstep(160.0, 900.0, camD);
  vec4 broad = texture2D(uNoiseTex, P * 0.0061);
  vec4 patchy = texture2D(uNoiseTex, P * 0.037 + broad.rg * 0.2);
  vec2 P2 = vec2(P.x * 0.8 - P.y * 0.6, P.x * 0.6 + P.y * 0.8);
  vec4 g1 = texture2D(uGroundTex, P * 0.31);
  vec4 g2 = texture2D(uGroundTex, P2 * 0.067);
  float close = 1.0 - smoothstep(6.0, 38.0, camD);
  vec4 g0 = texture2D(uGroundTex, P2 * 1.07);
  float tussock = texture2D(uNoiseTex, P2 * 0.19).a;

  float grass = smoothstep(0.32, 0.62, vSurf.z * 0.95 + (patchy.g - 0.5) * 1.1 + (g2.b - 0.5) * 0.5);
  terrainRock = smoothstep(0.36, 0.62, vSurf.y + (patchy.r - 0.5) * 0.7 + (g2.b - 0.5) * 0.45);

  // Soil shows between the grass; both vary from one patch to the next.
  vec3 soil = mix(vec3(0.275, 0.208, 0.143), vec3(0.4, 0.322, 0.232), patchy.r);
  vec3 cover = diffuseColor.rgb * mix(vec3(0.78, 0.86, 0.7), vec3(1.22, 1.12, 1.0), smoothstep(0.25, 0.75, broad.g));
  float lawn = vSurf.z * (1.0 - vSurf.y);
  vec3 ground = mix(mix(cover, soil, lawn * 0.75), cover, grass);
  ground *= mix(1.0, 0.68 + g1.b * 0.64, near) * mix(1.0, 0.8 + g2.b * 0.4, mid) * mix(1.0, 0.72 + g0.b * 0.56, close);
  // Tussocks catch the light and shade the gaps between them.
  ground *= mix(1.0, 0.74 + tussock * 0.52, mid * grass * lawn);
  // Broken stones, each with a tone of its own (0 between them): thick on slopes and banks, sparse in the grass.
  float stony = clamp(0.34 + 0.8 * smoothstep(0.01, 0.12, 1.0 - N.y) + (broad.a - 0.5) * 0.7 - grass * 0.6, 0.0, 1.0);
  float some1 = smoothstep(0.1, 0.3, g1.a) * step(0.35 + 0.65 * fract(g1.a * 7.31), stony + 0.2) * near;
  float some0 = smoothstep(0.1, 0.3, g0.a) * step(0.35 + 0.65 * fract(g0.a * 7.31), stony + 0.25) * close;
  ground = mix(ground, mix(vec3(0.15, 0.13, 0.11), vec3(0.47, 0.42, 0.35), g1.a) * (0.8 + g1.b * 0.3), some1 * 0.85);
  ground = mix(ground, mix(vec3(0.16, 0.14, 0.118), vec3(0.48, 0.43, 0.36), g0.a) * (0.8 + g0.b * 0.3), some0 * 0.75);
  terrainBump = vec3(g1.r - 0.5, 0.0, g1.g - 0.5) * near * mix(0.62, 0.5, grass);
  terrainBump += vec3(g2.r - 0.5, 0.0, g2.g - 0.5) * mid * 0.6 + vec3(g0.r - 0.5, 0.0, g0.g - 0.5) * close * 0.55;

  if (terrainRock > 0.002) {
    // Layered, cracked rock: projected from the two steepest sides and from above.
    vec3 an = abs(N);
    an = an * an * an;
    an /= an.x + an.y + an.z;
    vec4 rx = texture2D(uRockTex, vTerrainPos.zy * vec2(0.021, 0.027));
    vec4 rz = texture2D(uRockTex, vTerrainPos.xy * vec2(0.021, 0.027));
    vec4 ry = texture2D(uRockTex, P * 0.026);
    vec4 r = rx * an.x + rz * an.z + ry * an.y;
    vec4 fx = texture2D(uRockTex, vTerrainPos.zy * 0.117);
    vec4 fz = texture2D(uRockTex, vTerrainPos.xy * 0.117);
    vec4 fine = mix(fz, fx, an.x / max(an.x + an.z, 1e-3));
    // Beds of harder and softer stone: the hard ones stand out as ledges.
    float bedY = vTerrainPos.y * 0.021 + (broad.r - 0.5) * 0.45 + patchy.r * 0.04;
    float bed = smoothstep(0.36, 0.64, texture2D(uNoiseTex, vec2(0.13, bedY)).r);
    // Thin beds bend only gently, over whole hillsides; joints shift them block by block.
    float fold = texture2D(uNoiseTex, P * 0.0027, 3.0).r - 0.5;
    float thinY = vTerrainPos.y * 0.094 + fold * 2.6 + (r.b - 0.5) * 0.06;
    float thinBeds = texture2D(uNoiseTex, vec2(0.57, thinY)).g;
    float thinAbove = texture2D(uNoiseTex, vec2(0.57, thinY + 0.02)).g;
    float bedAbove = smoothstep(0.36, 0.64, texture2D(uNoiseTex, vec2(0.13, bedY + 0.016)).r);
    float ledges = (bed - bedAbove) * 0.9 + (thinBeds - thinAbove) * 1.9 * mid;
    vec3 stone = mix(vec3(0.235, 0.2, 0.165), vec3(0.43, 0.36, 0.28), bed) * (0.5 + r.b * 0.95) * mix(1.0, 0.6 + fine.b * 0.8, near) * (0.88 + thinBeds * 0.24);
    stone *= mix(0.55, 1.0, r.a) * mix(1.0, mix(0.65, 1.0, fine.a), near) * (1.0 + clamp(ledges, -0.45, 0.3));
    stone = mix(stone, stone * vec3(1.18, 0.98, 0.8), smoothstep(0.45, 0.75, patchy.g));
    // Soil and scree settle on the flatter shelves.
    float shelf = smoothstep(0.8, 0.94, N.y) * smoothstep(0.35, 0.65, patchy.g + g2.b * 0.3);
    terrainRock *= 1.0 - shelf * 0.75;
    ground = mix(ground, stone, terrainRock);
    vec3 rb = vec3(0.0, rx.g - 0.5, rx.r - 0.5) * an.x + vec3(rz.r - 0.5, rz.g - 0.5, 0.0) * an.z + vec3(ry.r - 0.5, 0.0, ry.g - 0.5) * an.y;
    vec3 rf = vec3(0.0, fx.g - 0.5, fx.r - 0.5) * an.x + vec3(fz.r - 0.5, fz.g - 0.5, 0.0) * an.z;
    terrainBump = mix(terrainBump, rb * 1.5 * mix(0.4, 1.0, mid) + rf * near * 0.9 + vec3(0.0, ledges * 0.7, 0.0), terrainRock);
  }

  // What the receding flood uncovers: silt in broad sheets, and the green that shows through it.
  float drained = step(0.5, uMudLine) * smoothstep(uMudLine + 2.0, uMudLine - 6.0, vTerrainPos.y);
  float sheet = broad.r * 0.55 + patchy.g * 0.33 + g2.b * 0.12;
  terrainMud = drained * (1.0 - terrainRock * 0.7) * smoothstep(0.36, 0.6, sheet + (1.0 - vSurf.z) * 0.1) * 0.85;
  vec3 silt = mix(vec3(0.205, 0.148, 0.092), vec3(0.34, 0.262, 0.172), patchy.r) * (0.75 + g2.b * 0.5);
  ground = mix(ground, silt, terrainMud);

  // Water gathers first in the hollows.
  float wet = max(uWetness, terrainMud * 0.55) * (0.86 + 0.28 * (1.0 - g2.b));
  float level = smoothstep(0.978, 0.9975, N.y);
  float hollow = smoothstep(0.475, 0.43, (g2.b - 0.5) * 0.1 + (g1.b - 0.5) * 0.05 + broad.g * 0.45 + texture2D(uNoiseTex, P2 * 0.021 + 0.3).r * 0.35 + patchy.r * 0.2);
  terrainPuddle = level * hollow * smoothstep(0.45, 0.95, wet) * (1.0 - terrainRock) * (1.0 - grass * 0.6);
  ground *= mix(vec3(1.0), vec3(0.47, 0.49, 0.53), wet * (1.0 - terrainRock * 0.35));
  ground = mix(ground, ground * 0.5, terrainPuddle);
  // Damp edge where the ground meets the water.
  ground *= mix(0.55, 1.0, smoothstep(0.0, 1.3, vTerrainPos.y - landSunk(vTerrainPos.xz) - uWaterLevel));

  diffuseColor.rgb = ground * vSurf.x;
}
`;

const FRAG_NORMAL = /* glsl */ `
#include <normal_fragment_maps>
{
  vec3 wn = transpose(mat3(viewMatrix)) * normal;
  vec3 bump = terrainBump * (1.0 - terrainPuddle * 0.97);
  if (uRain > 0.01 && terrainPuddle > 0.02) {
    vec2 rp = vTerrainPos.xz * 1.7;
    vec2 cell = floor(rp);
    float h = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    vec2 c = fract(rp) - 0.5 - (vec2(h, fract(h * 17.3)) - 0.5) * 0.5;
    float d = length(c);
    float age = fract(uTime * 1.3 + h);
    bump.xz += (c / max(d, 0.01)) * sin((d - age * 0.5) * 50.0) * smoothstep(0.09, 0.0, abs(d - age * 0.5)) * (1.0 - age) * 0.35 * uRain * terrainPuddle;
  }
  wn = normalize(wn + bump);
  normal = normalize(mat3(viewMatrix) * wn);
}
`;

const FRAG_ROUGH = /* glsl */ `
#include <roughnessmap_fragment>
{
  float wet = max(uWetness, terrainMud * 0.7);
  roughnessFactor = mix(roughnessFactor, 0.55, wet);
  roughnessFactor = mix(roughnessFactor, 0.36, terrainPuddle);
}
`;

/** Wet ground mirrors the sky; dry ground adds nothing here. */
const FRAG_SHEEN = /* glsl */ `
#include <emissivemap_fragment>
{
  float wet = max(uWetness * 0.5, terrainMud * 0.15);
  float shine = max(wet, terrainPuddle);
  if (shine > 0.01) {
    vec3 wn = transpose(mat3(viewMatrix)) * normal;
    vec3 V = normalize(cameraPosition - vTerrainPos);
    float fres = 0.02 + 0.98 * pow(1.0 - clamp(dot(wn, V), 0.0, 1.0), 5.0);
    vec3 R = reflect(-V, wn);
    R.y = abs(R.y);
    totalEmissiveRadiance += skyLight(R) * fres * shine * mix(0.45, 1.0, terrainPuddle) * vSurf.x;
  }
}
`;

export class Terrain implements SceneModule {
  readonly object = new Group();
  private readonly material: MeshStandardMaterial;
  private readonly geometries: BufferGeometry[] = [];
  private map: DataTexture | null = null;
  /** The drawn grid: metres between its points, and for each of them its height and how stony it is. */
  private grid = { side: 0, step: 1, h: new Float32Array(0), stony: new Float32Array(0) };

  constructor(opts: TerrainOptions) {
    this.object.name = 'terrain';
    const u = opts.uniforms;

    this.material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0 });
    this.material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      Object.assign(shader.uniforms, skyUniforms(u), {
        uNoiseTex: u.uNoiseTex,
        uGroundTex: u.uGroundTex,
        uRockTex: u.uRockTex,
        uWetness: u.uWetness,
        uRain: u.uRain,
        uTime: u.uTime,
        uMudLine: u.uMudLine,
        uWaterLevel: u.uWaterLevel,
        uLandSink: u.uLandSink,
      });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\n${LAND_SINK_GLSL}\nattribute vec3 aSurf;\nvarying vec3 vTerrainPos;\nvarying vec3 vTerrainN;\nvarying vec3 vSurf;`)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTerrainPos = position;\nvTerrainN = normal;\nvSurf = aSurf;\n// The stone keeps its own markings while the flood closes over it.\ntransformed.y -= landSunk(position.xz);');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', FRAG_PARS)
        .replace('#include <color_fragment>', FRAG_COLOR)
        .replace('#include <roughnessmap_fragment>', FRAG_ROUGH)
        .replace('#include <normal_fragment_maps>', FRAG_NORMAL)
        .replace('#include <emissivemap_fragment>', FRAG_SHEEN);
    };

    const disc = new Mesh(this.buildDisc(opts.quality.terrainSegments, u), this.material);
    disc.name = 'terrain-disc';
    disc.receiveShadow = true;
    const ring = new Mesh(this.buildFarRing(), this.material);
    ring.name = 'terrain-far';
    this.object.add(disc, ring);
    this.object.matrixAutoUpdate = false;
    disc.matrixAutoUpdate = false;
    ring.matrixAutoUpdate = false;
  }

  /** Height of the ground exactly as it is drawn: the flat triangles between the points of the grid. */
  surface(x: number, z: number): number {
    const { side, step, h } = this.grid;
    const gx = (x + WORLD.terrainRadius) / step;
    const gz = (z + WORLD.terrainRadius) / step;
    const i = Math.floor(gx);
    const j = Math.floor(gz);
    if (i < 0 || j < 0 || i >= side - 1 || j >= side - 1) return terrainHeight(x, z);
    const fx = gx - i;
    const fz = gz - j;
    const k = j * side + i;
    const [a, b, c, d] = [h[k], h[k + 1], h[k + side], h[k + side + 1]];
    return fx + fz <= 1 ? a + (b - a) * fx + (c - a) * fz : d + (c - d) * (1 - fx) + (b - d) * (1 - fz);
  }

  /** How thickly loose stones lie here, 0..1. */
  stonyAt(x: number, z: number): number {
    const { side, step, stony } = this.grid;
    const i = Math.round((x + WORLD.terrainRadius) / step);
    const j = Math.round((z + WORLD.terrainRadius) / step);
    return i < 0 || j < 0 || i >= side || j >= side ? 0 : stony[j * side + i];
  }

  /** Square grid with every quad outside the disc radius removed. */
  private buildDisc(segments: number, u: SharedUniforms): BufferGeometry {
    const R = WORLD.terrainRadius;
    const N = Math.max(32, Math.round(segments));
    const step = (2 * R) / N;
    const V = N + 1;
    // Heights with a one-sample border for normals.
    const W = V + 2;
    const heights = new Float32Array(W * W);
    for (let j = 0; j < W; j++) {
      const z = -R + (j - 1) * step;
      for (let i = 0; i < W; i++) {
        const x = -R + (i - 1) * step;
        heights[j * W + i] = terrainHeight(x, z);
      }
    }
    const at = (i: number, j: number): number =>
      heights[Math.min(W - 1, Math.max(0, j)) * W + Math.min(W - 1, Math.max(0, i))];

    const positions = new Float32Array(V * V * 3);
    const normals = new Float32Array(V * V * 3);
    const colors = new Float32Array(V * V * 3);
    const surf = new Float32Array(V * V * 3);
    const map = new Uint16Array(V * V * 4);
    const stony = new Float32Array(V * V);
    const drawn = new Float32Array(V * V);
    const col = new Color();
    // How much of the sky each point sees, from the horizon in eight directions.
    const dirs: Array<[number, number]> = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const reach = [Math.max(1, Math.round(9 / step)), Math.max(2, Math.round(26 / step)), Math.max(4, Math.round(70 / step))];
    for (let j = 0; j < V; j++) {
      for (let i = 0; i < V; i++) {
        const x = -R + i * step;
        const z = -R + j * step;
        const hi = (j + 1) * W + (i + 1);
        const h = heights[hi];
        const n = j * V + i;
        const k = n * 3;
        positions[k] = x;
        positions[k + 1] = h;
        positions[k + 2] = z;
        let nx = heights[hi - 1] - heights[hi + 1];
        let ny = 2 * step;
        let nz = heights[hi - W] - heights[hi + W];
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len;
        ny /= len;
        nz /= len;
        normals[k] = nx;
        normals[k + 1] = ny;
        normals[k + 2] = nz;
        groundColor(x, z, h, ny, col);
        colors[k] = col.r;
        colors[k + 1] = col.g;
        colors[k + 2] = col.b;

        let blocked = 0;
        for (const [dx, dz] of dirs) {
          const diag = dx !== 0 && dz !== 0 ? Math.SQRT2 : 1;
          let rise = 0;
          for (const s of reach) rise = Math.max(rise, (at(i + 1 + dx * s, j + 1 + dz * s) - h) / (s * step * diag));
          blocked += rise / Math.sqrt(1 + rise * rise);
        }
        const open = 1 - blocked / dirs.length;
        surf[k] = 0.34 + 0.66 * smoothstep(0.3, 0.98, open);
        surf[k + 1] = surface.rock;
        surf[k + 2] = surface.grass;
        drawn[n] = h;
        stony[n] = clamp01((0.42 + surface.rock * 0.4) * (1 - surface.grass));
        map[n * 4] = DataUtils.toHalfFloat(h);
        map[n * 4 + 1] = DataUtils.toHalfFloat(surface.grass * (1 - surface.rock));
        map[n * 4 + 2] = DataUtils.toHalfFloat(surface.dry);
      }
    }

    const indices: number[] = [];
    const limit = R + step * 0.75;
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const cx = -R + (i + 0.5) * step;
        const cz = -R + (j + 0.5) * step;
        if (cx * cx + cz * cz > limit * limit) continue;
        const a = j * V + i;
        const b = a + 1;
        const c = a + V;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    // The same grid as a texture (height, grass, dryness): texel centres sit on the mesh vertices.
    const tex = new DataTexture(map, V, V, RGBAFormat, HalfFloatType);
    tex.magFilter = LinearFilter;
    tex.minFilter = LinearFilter;
    tex.wrapS = ClampToEdgeWrapping;
    tex.wrapT = ClampToEdgeWrapping;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    this.map = tex;
    this.grid = { side: V, step, h: drawn, stony };
    u.uTerrainTex.value = tex;
    u.uTerrainUv.value.set(1 / (step * V), (R / step + 0.5) / V);

    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(positions, 3));
    geo.setAttribute('normal', new BufferAttribute(normals, 3));
    geo.setAttribute('color', new BufferAttribute(colors, 3));
    geo.setAttribute('aSurf', new BufferAttribute(surf, 3));
    geo.setIndex(V * V > 65535 ? new BufferAttribute(new Uint32Array(indices), 1) : new BufferAttribute(new Uint16Array(indices), 1));
    geo.computeBoundingSphere();
    this.geometries.push(geo);
    return geo;
  }

  /** Polar ring from just inside the disc edge to the far horizon. */
  private buildFarRing(): BufferGeometry {
    const inner = WORLD.terrainRadius - 20;
    const outer = WORLD.farRadius;
    const rings = 72;
    const segs = 480;
    const radii: number[] = [];
    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      radii.push(inner + (outer - inner) * Math.pow(t, 1.6));
    }
    const V = (rings + 1) * (segs + 1);
    const positions = new Float32Array(V * 3);
    const colors = new Float32Array(V * 3);
    const surf = new Float32Array(V * 3);
    const col = new Color();
    let k = 0;
    for (let r = 0; r <= rings; r++) {
      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2;
        const x = Math.cos(a) * radii[r];
        const z = Math.sin(a) * radii[r];
        // Slightly lowered so the detailed disc wins where they overlap.
        const h = terrainHeight(x, z) - 0.3 - (r === 0 ? 0.5 : 0);
        positions[k] = x;
        positions[k + 1] = h;
        positions[k + 2] = z;
        k += 3;
      }
    }
    const indices: number[] = [];
    for (let r = 0; r < rings; r++) {
      for (let s = 0; s < segs; s++) {
        const a = r * (segs + 1) + s;
        const b = a + 1;
        const c = a + segs + 1;
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(positions, 3));
    geo.setIndex(new BufferAttribute(new Uint32Array(indices), 1));
    geo.computeVertexNormals();
    const normals = geo.getAttribute('normal');
    for (let i = 0; i < V; i++) {
      groundColor(positions[i * 3], positions[i * 3 + 2], positions[i * 3 + 1], normals.getY(i), col);
      col.toArray(colors, i * 3);
      surf[i * 3] = 0.95;
      surf[i * 3 + 1] = surface.rock;
      surf[i * 3 + 2] = surface.grass;
    }
    geo.setAttribute('color', new BufferAttribute(colors, 3));
    geo.setAttribute('aSurf', new BufferAttribute(surf, 3));
    geo.computeBoundingSphere();
    this.geometries.push(geo);
    return geo;
  }

  update(_ctx: FrameContext): void {
    // Wetness, rain, mud and how far the flood covers the hills are driven by shared uniforms.
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    this.geometries.length = 0;
    this.map?.dispose();
    this.material.dispose();
  }
}

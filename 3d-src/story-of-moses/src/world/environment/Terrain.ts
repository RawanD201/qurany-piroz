import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { worldNoise } from '../../core/simplex';
import type { QualityProfile } from '../../core/types';
import { GROUND_GLSL } from '../../gfx/ground';
import { type HeightGrid, buildHeightGrid, inGrid, sampleGrid } from '../heightGrid';
import {
  CAMP_PATH,
  CAMP_RADIUS,
  FAR_PATH,
  LOCATIONS,
  PASSAGE_HALF_WIDTH,
  PASSAGE_LENGTH,
  RIVER_HALF_WIDTH,
  RIVER_Y,
  WORLD_HALF_EXTENT,
  corridorCenterX,
  distanceToPolyline,
  isSeaArea,
  riverZ,
  terrainHeight,
  toS,
  valleyFloor,
} from '../layout';
import { trodden } from '../city/plan';
import type { SharedUniforms } from '../sharedUniforms';
import { patchStandardMaterial } from '../shaders/standardPatch';
import { GLSL_SKY } from '../shaders/chunks';
import { buildAxisRegions } from '../gridAxis';

/** The finer ground of the valley, laid over the coarse one. */
export const VALLEY_AREA = { minX: -1760, maxX: -40, minZ: 2360, maxZ: 3640 } as const;

const C = (hex: number): THREE.Color => new THREE.Color(hex);
// sRGB hex -> linear
const DRY_SAND = C(0xdcc49a);
const PALE_SAND = C(0xe8d5ae);
const OCHRE_SAND = C(0xc9a877);
const WET_SAND = C(0x9c8a6b);
const SEABED = C(0xb09d7c);
const SEABED_DEEP = C(0x857a64);
const PASSAGE = C(0xd6c39d);
const PATH = C(0xbd9f74);
const CAMP = C(0xb89c72);
const DESERT = C(0xc0a274);
const FAR_LAND = C(0xa98260);
const STEPPE = C(0x9b9360);
const EARTH = C(0x9c7f58);
const MEADOW = C(0x737c3c);

/** Written by groundColor(): 0..1 how rocky, how grown over and how sandy a point is. */
const surface = { rock: 0, grass: 0, sand: 0 };

/** Broad colour of the ground (linear). Also fills `surface`. */
function groundColor(x: number, z: number, h: number, ny: number, out: THREE.Color): void {
  const s = toS(z);
  const n1 = worldNoise.fbm(x * 0.0055 + 11, z * 0.0055 - 4, 2) * 0.5 + 0.5;
  const n2 = worldNoise.noise(x * 0.034, z * 0.034) * 0.5 + 0.5;
  surface.grass = 0;
  if (isSeaArea(x, z) && h < 0.4) {
    const lateral = Math.abs(x - corridorCenterX(s));
    const inPassage = 1 - smoothstep(PASSAGE_HALF_WIDTH - 2, PASSAGE_HALF_WIDTH + 10, lateral);
    out.copy(SEABED).lerp(SEABED_DEEP, clamp01(-h / 34));
    out.lerp(PASSAGE, inPassage * 0.75);
    out.lerp(WET_SAND, (1 - smoothstep(0.0, 0.5, Math.abs(h - 0.1))) * 0.6 * (1 - inPassage));
    out.multiplyScalar(0.88 + 0.24 * n1);
    surface.rock = 0;
    surface.sand = 1;
    return;
  }
  const slope = 1 - ny;
  const far = smoothstep(PASSAGE_LENGTH + 300, PASSAGE_LENGTH + 1500, s);
  let rock = smoothstep(0.07, 0.2, slope + (n2 - 0.5) * 0.09);
  rock = Math.max(rock, smoothstep(70, 170, h + (n1 - 0.5) * 60) * 0.75);
  const valley = valleyFloor(x, z);
  const sand = (1 - rock) * (1 - smoothstep(0.02, 0.35, valley));
  out.copy(DRY_SAND).lerp(PALE_SAND, clamp01((n1 - 0.35) * 1.8)).lerp(OCHRE_SAND, smoothstep(6, 26, h) * 0.6 * n2);
  out.lerp(DESERT, smoothstep(14, 60, h) * 0.7);
  out.lerp(WET_SAND, (1 - smoothstep(0.05, 0.9, h)) * 0.75);
  if (far > 0) out.lerp(FAR_LAND, far * smoothstep(10, 60, h) * 0.8);
  // Thin desert growth in the hollows; the river's plain is green.
  let grass = clamp01((n1 - 0.5) * 2.4 + (n2 - 0.5)) * 0.4 * smoothstep(1.6, 5, h) * (1 - smoothstep(30, 70, h));
  if (valley > 0) {
    out.lerp(EARTH, valley);
    const wet = 1 - smoothstep(RIVER_HALF_WIDTH + 60, 620, Math.abs(z - riverZ(x)) + (n1 - 0.5) * 160);
    grass = Math.max(grass, smoothstep(0.4, 0.9, valley) * (0.2 + 0.8 * wet) * clamp01(0.35 + n2 * 0.8));
    const on = Math.abs(z - LOCATIONS.city.z) < 200 && Math.abs(x - LOCATIONS.city.x) < 330 ? trodden(x, z) : 0;
    grass *= 1 - on;
    out.lerp(MEADOW, grass * valley * 0.75);
    out.lerp(PATH, on * 0.75);
  }
  out.lerp(STEPPE, grass * (1 - valley) * 0.7);
  // Trodden ground of the camp and the paths
  const dc = Math.hypot(x - LOCATIONS.camp.x, z - LOCATIONS.camp.z);
  const camp = 1 - smoothstep(CAMP_RADIUS * 0.6, CAMP_RADIUS * 1.15, dc);
  out.lerp(CAMP, camp * 0.55);
  if (Math.abs(x) < 220 && ((z > -20 && z < 340) || (s > PASSAGE_LENGTH - 20 && s < PASSAGE_LENGTH + 230))) {
    const on = 1 - smoothstep(2.0, 7.5, Math.min(distanceToPolyline(x, z, CAMP_PATH), distanceToPolyline(x, z, FAR_PATH)));
    out.lerp(PATH, on * 0.7);
    grass *= 1 - on;
  }
  surface.rock = rock * (1 - camp);
  surface.grass = grass * (1 - rock) * (1 - camp * 0.8);
  surface.sand = sand;
}

/** 0..1: how much grows at a point of the valley. */
export function growthAt(x: number, z: number): number {
  groundColor(x, z, terrainHeight(x, z), 1, scratch);
  return surface.grass;
}
const scratch = new THREE.Color();

const PARS = /* glsl */ `
varying vec3 vGN;
varying vec4 vSurf; // open sky, rock, growth, sand
float gRough;
float gWet;
/** 0..1: how far the ground at this place has been laid bare and dry. */
float laidDry(float s, float lat, float ragged) {
  float open = clamp(drained(clamp(s, 0.0, PASSAGE_LENGTH)) * 6.0 - 5.0, 0.0, 1.0) * (1.0 - smoothstep(0.42, 0.55, closeU(s)));
  if (open <= 0.0) return 0.0;
  // On the beaches the dry strip runs out in a ragged edge.
  float beach = max(-s, s - PASSAGE_LENGTH);
  float wide = mix(PASSAGE_HALF_WIDTH + 24.0, PASSAGE_HALF_WIDTH + 4.0 + ragged * 0.4, smoothstep(-30.0, 10.0, beach));
  return open * (1.0 - smoothstep(wide - 7.0, wide + 5.0, lat)) * (1.0 - smoothstep(24.0, 60.0, beach + ragged));
}
/** Height above which the sand is dry; below it, wet from the swash (moves with the waves). */
float wetLine(vec2 xz) {
  float s = -xz.y;
  float toward = s < PASSAGE_LENGTH * 0.5 ? 1.0 : -1.0;
  float ph = dot(xz, vec2(0.12, toward)) * 0.11 - uTime * 0.85 + vnoise(xz * 0.02) * 4.0;
  return 0.18 + 0.2 * pow(0.5 + 0.5 * sin(ph), 3.0) + 0.25 * vnoise(xz * 0.07);
}
/** Wind ripples: slope of wavy ridges lying across the wind, and how strong they are here. */
vec3 sandRipples(vec2 q, float camD) {
  const vec2 dir = vec2(0.5524, -0.8336);
  float ph = dot(q, dir) * 23.0 + gdPatchy.r * 7.0 + (gd2.b - 0.5) * 4.5 + texture2D(uNoiseTex, q * 0.19).g * 4.0;
  float seen = 1.0 - smoothstep(0.7, 2.2, fwidth(ph));
  float k = smoothstep(0.44, 0.7, gdPatchy.g * 0.6 + gd2.r * 0.4) * seen;
  // Steeper on the lee side.
  return vec3(dir * (cos(ph) + 0.35 * cos(ph * 2.0 + 0.8)) * 0.15, 0.5 + 0.5 * sin(ph)) * vec3(k, k, k);
}
`;

const VERTEX_PARS = /* glsl */ `
attribute vec4 aSurf;
varying vec3 vGN;
varying vec4 vSurf;
`;

/** The plots of the valley: rows of green or ripe crops, turned earth, and the channels between them. */
const FIELDS = /* glsl */ `
#ifdef VALLEY
  {
    vec2 q = vec2(wp.x + 0.2 * wp.z, wp.z - 0.12 * wp.x);
    vec2 size = vec2(74.0, 46.0);
    float lane = floor(q.y / size.y);
    q.x += hash12(vec2(lane, 4.0)) * 60.0;
    vec2 id = floor(q / size);
    vec2 e = (0.5 - abs(fract(q / size) - 0.5)) * size;
    float edge = min(e.x, e.y) + (gd2.b - 0.5) * 1.6 + (gdPatchy.g - 0.5) * 2.0;
    float kind = hash12(id + 7.0);
    float field = smoothstep(0.24, 0.5, vSurf.z) * smoothstep(1.0, 2.6, edge) * step(kind, 0.86) * smoothstep(${(RIVER_Y + 2.4).toFixed(1)}, ${(RIVER_Y + 3.0).toFixed(1)}, wp.y);
    float ang = hash12(id + 2.0) < 0.5 ? 0.12 : 1.69;
    vec2 across = vec2(sin(ang), cos(ang));
    float rowAt = dot(wp.xz, across) / 1.05;
    float seen = 1.0 - smoothstep(0.25, 0.7, fwidth(rowAt));
    float ridge = 0.5 + 0.5 * cos(rowAt * 6.2831853);
    float plot = hash12(id + 13.0);
    float ripe = step(0.52, kind) * (1.0 - step(0.72, kind));
    float bare = step(0.72, kind);
    vec3 crop = mix(mix(mix(vec3(0.085, 0.12, 0.03), vec3(0.15, 0.19, 0.055), plot), mix(vec3(0.42, 0.3, 0.11), vec3(0.54, 0.42, 0.19), plot), ripe), mix(vec3(0.17, 0.115, 0.07), vec3(0.27, 0.19, 0.12), plot), bare);
    crop *= mix(0.86, 0.6 + 0.6 * ridge, seen) * (0.74 + 0.52 * gdPatchy.g) * (0.82 + gd2.b * 0.36);
    ground = mix(ground, crop, field);
    gdBump.xz += across * sin(rowAt * 6.2831853) * seen * field * 0.24;
    // Irrigation: narrow ditches along the lanes, dark with water.
    float ditch = (1.0 - smoothstep(0.45, 1.0, e.y)) * smoothstep(0.24, 0.5, vSurf.z) * step(${(RIVER_Y + 2.4).toFixed(1)}, wp.y);
    ground = mix(ground, vec3(0.05, 0.055, 0.045), ditch * 0.85);
    gWet = max(gWet, ditch);
    // Mud along the river's edge.
    float mudK = 1.0 - smoothstep(${(RIVER_Y + 0.1).toFixed(1)}, ${(RIVER_Y + 1.5).toFixed(1)}, wp.y + (gdPatchy.r - 0.5) * 0.9);
    ground = mix(ground, vec3(0.13, 0.095, 0.062) * (0.75 + gd1.b * 0.5), mudK * 0.9);
    gWet = max(gWet, mudK * 0.7);
  }
#endif
`;

const COLOR = /* glsl */ `
{
  vec3 wp = vCrossWorldPos;
  #ifndef VALLEY
  if (wp.x > ${(VALLEY_AREA.minX + 6).toFixed(1)} && wp.x < ${(VALLEY_AREA.maxX - 6).toFixed(1)} && wp.z > ${(VALLEY_AREA.minZ + 6).toFixed(1)} && wp.z < ${(VALLEY_AREA.maxZ - 6).toFixed(1)}) discard;
  #endif
  float s = -wp.z;
  #ifndef VALLEY
  // The bed under deep water is hardly seen: it needs no detail.
  if (wp.y < -14.0 && uCameraPos.y > -1.0) {
    float open = corridorHalfWidth(s);
    if (open < 0.1 || abs(wp.x - corridorCenterX(s)) > open + 20.0) {
      gl_FragColor = vec4(vec3(0.09, 0.12, 0.1) * (uAmbientSky + uLightColor * 0.3), 1.0);
      return;
    }
  }
  #endif
  vec3 N = normalize(vGN);
  float camD = length(vViewPosition);
  gdInit(wp, camD);
  gRough = 0.96;
  gWet = 0.0;
  float hw = corridorHalfWidth(s);
  float lat = abs(wp.x - corridorCenterX(s));
  // The bed laid dry, and the strip of beach before and behind it that people walk over.
  float inside = laidDry(s, lat, (gdPatchy.r - 0.5) * 30.0);

  // Soil and thin growth
  float grass = smoothstep(0.32, 0.62, vSurf.z * 0.95 + (gdPatchy.g - 0.5) * 1.1 + (gd2.b - 0.5) * 0.5);
  vec3 ground = gdSoil(diffuseColor.rgb, vec3(0.37, 0.27, 0.17), vec3(0.55, 0.43, 0.285), grass, vSurf.z);

  // Sand: smooth, sorted by the wind into paler and darker patches, rippled close by.
  float sandy = smoothstep(0.3, 0.7, vSurf.w + (gdPatchy.r - 0.5) * 0.5) * (1.0 - grass * 0.7);
  vec3 sand = diffuseColor.rgb * mix(vec3(0.86, 0.85, 0.83), vec3(1.13, 1.12, 1.1), smoothstep(0.25, 0.75, gdBroad.g)) * (0.9 + 0.2 * gdPatchy.g);
  sand *= 1.0 + (gd0.b - 0.5) * 0.24 * gdClose + (gd1.b - 0.5) * 0.12 * gdNear;
  vec3 rip = sandRipples(wp.xz, camD);
  sand *= 1.0 - 0.09 * rip.z;
  // Grit, pebbles and bits of shell, washed together in places.
  float grit = gd1.a * gdNear * smoothstep(0.52, 0.7, gdPatchy.a + (1.0 - smoothstep(0.4, 3.5, abs(wp.y - 0.6))) * 0.14);
  sand = mix(sand, mix(vec3(0.34, 0.27, 0.2), vec3(0.74, 0.68, 0.58), step(0.55, gdTussock)) * (0.7 + gd1.b * 0.6), grit * 0.55);
  vec3 sandBump = vec3(rip.x, 0.0, rip.y) + vec3(gd1.r - 0.5, 0.0, gd1.g - 0.5) * gdNear * (0.14 + 0.5 * grit) + vec3(gd2.r - 0.5, 0.0, gd2.g - 0.5) * gdMid * 0.22;

  // The bed of the sea laid dry ("a dry path", 20:77; how it looked is artistic): pale, sun-dried sand
  // in low ripples, here and there a pan of mud baked hard and cracked, a few stones and bleached shells.
  if (inside > 0.0) {
    vec3 dry = mix(vec3(0.70, 0.585, 0.43), vec3(0.83, 0.725, 0.565), smoothstep(0.25, 0.75, gdBroad.g)) * (0.93 + 0.14 * gdPatchy.g);
    dry *= 1.0 + (gd0.b - 0.5) * 0.2 * gdClose + (gd1.b - 0.5) * 0.12 * gdNear;
    dry *= 1.0 - 0.07 * rip.z;
    float plates = smoothstep(0.54, 0.64, gdBroad.a * 0.55 + gdPatchy.b * 0.5);
    vec4 cr = texture2D(uRockTex, wp.xz * 0.19);
    vec4 cr2 = texture2D(uRockTex, wp.zx * 0.061 + 0.3);
    float crack = (1.0 - cr.a) * gdNear * 0.8 + (1.0 - cr2.a) * gdMid * 0.5;
    vec3 mudC = vec3(0.735, 0.63, 0.485) * (0.86 + cr.b * 0.28) * (0.93 + gdPatchy.r * 0.14);
    mudC = mix(mudC, vec3(0.36, 0.285, 0.2), clamp(crack, 0.0, 1.0) * 0.7);
    dry = mix(dry, mudC, plates * 0.85);
    float shells = gd1.a * gdNear * smoothstep(0.6, 0.76, gdPatchy.a);
    dry = mix(dry, mix(vec3(0.5, 0.42, 0.33), vec3(0.93, 0.89, 0.82), step(0.5, gdTussock)) * (0.75 + gd1.b * 0.45), shells * 0.6);
    sand = mix(sand, dry, inside);
    sandBump = mix(sandBump, vec3(cr.r - 0.5, 0.0, cr.g - 0.5) * gdNear * 0.5, plates * inside * 0.8);
    sandy = max(sandy, inside);
  }
  ground = mix(ground, sand, sandy);
  gdBump = mix(gdBump, sandBump, sandy);

  float rock = smoothstep(0.36, 0.62, vSurf.y + (gdPatchy.r - 0.5) * 0.7 + (gd2.b - 0.5) * 0.45);
  float farShore = smoothstep(PASSAGE_LENGTH + 200.0, PASSAGE_LENGTH + 1400.0, s);
  gdRock(wp, N, rock, mix(vec3(0.3, 0.215, 0.145), vec3(0.235, 0.145, 0.105), farShore), mix(vec3(0.6, 0.47, 0.33), vec3(0.47, 0.325, 0.235), farShore), ground);
  ${FIELDS}

  // Tide line: a ragged band of dried weed and debris just above the reach of the waves.
  float tide = 1.0 - smoothstep(0.0, 0.05, abs(wp.y - 0.6 - 0.16 * vnoise(wp.xz * 0.05) - 0.05 * (gdPatchy.g - 0.5)));
  tide *= smoothstep(0.52, 0.74, gd2.b * 0.55 + gd1.a * 0.2 * gdNear + gdPatchy.r * 0.4) * (1.0 - inside);
  ground = mix(ground, vec3(0.21, 0.175, 0.115), tide * 0.5 * step(wp.y, 2.0));
  // Wet sand below the swash line: darker and more saturated.
  #ifndef VALLEY
  float wl = wetLine(wp.xz);
  float wet = 1.0 - smoothstep(wl - 0.05, wl + 0.08, wp.y);
  float shoreK = step(-0.2, wp.y) * (1.0 - inside);
  ground *= mix(vec3(1.0), vec3(0.58, 0.55, 0.5), max(wet * 0.85, (1.0 - smoothstep(0.35, 0.9, wp.y)) * 0.35) * shoreK);
  gWet = max(gWet, wet * shoreK);

  // Ground under water: the water surface absorbs the light; here only a gentle green cast.
  if (wp.y < 0.0) ground = mix(ground, ground * vec3(0.55, 0.78, 0.76), (1.0 - exp(wp.y * 0.2)) * (1.0 - inside));
  #endif
  gRough = mix(0.96, 0.68, clamp(gWet, 0.0, 1.0));
  gdBump *= 1.0 - 0.6 * gWet;
  diffuseColor.rgb = ground * vSurf.x;
}
`;

const EMISSIVE = /* glsl */ `
#ifndef VALLEY
{
  vec3 wp = vCrossWorldPos;
  float s = -wp.z;
  float inside = laidDry(s, abs(wp.x - corridorCenterX(s)), 0.0);
  // Wet sand mirrors the sky at low angles (a thin, uneven film of water).
  if (gWet > 0.02) {
    vec3 Vw = normalize(uCameraPos - wp);
    vec2 jit = (gd1.rg - 0.5) * 0.12 * gdNear + (gd2.rg - 0.5) * 0.1;
    vec3 Rw = reflect(-Vw, normalize(vec3(jit.x, 1.0, jit.y)));
    float Fw = 0.02 + 0.98 * pow(1.0 - max(Vw.y, 0.0), 5.0);
    // The sun itself is broken up by the grain of the sand: only a dull gleam of it is left.
    vec3 above = skyColor(vec3(Rw.x, max(Rw.y, 0.24), Rw.z), 0.0);
    totalEmissiveRadiance += min(above, vec3(0.8)) * Fw * gWet * 0.2;
  }
  float dayK = clamp(luminance3(uLightColor) * 0.3 + luminance3(uAmbientSky) * 0.4, 0.0, 1.3);
  float depth = -wp.y;
  if (depth > 0.05 && depth < 7.0) {
    float c = caustic(wp.xz * 0.3 + uWind.xy * uTime * 0.2, uTime * 1.1);
    totalEmissiveRadiance += diffuseColor.rgb * vec3(0.75, 1.0, 0.9) * c * (1.0 - smoothstep(0.5, 7.0, depth)) * smoothstep(0.05, 0.5, depth) * 0.5 * dayK * (1.0 - inside);
  }
}
#endif
`;

/** Squares the ground is cut into, so that those out of view are not drawn. */
const SQUARES_X = 5;
const SQUARES_Z = 13;

/**
 * The ground: land, beaches, sea bed and the floor of the passage in one
 * adaptive grid, and the valley of the city in a finer one laid over it.
 */
export class Terrain {
  readonly mesh = new THREE.Group();
  grid!: HeightGrid;
  valley!: HeightGrid;
  private readonly materials: THREE.MeshStandardMaterial[];

  constructor(shared: SharedUniforms, quality: QualityProfile) {
    this.mesh.name = 'Terrain';
    this.materials = [this.material(shared, false), this.material(shared, true)];
    this.build(quality);
  }

  /** Height of the ground as it is drawn. */
  readonly ground = (x: number, z: number): number => sampleGrid(inGrid(this.valley, x, z, 8) ? this.valley : this.grid, x, z);

  private material(shared: SharedUniforms, valley: boolean): THREE.MeshStandardMaterial {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, name: valley ? 'Valley' : 'Terrain' });
    if (valley) mat.defines = { ...mat.defines, VALLEY: '' };
    return patchStandardMaterial(mat, shared, {
      key: valley ? 'valley' : 'terrain',
      passageLighting: !valley,
      vertexPars: VERTEX_PARS,
      vertexTransform: 'vGN = normal;\nvSurf = aSurf;',
      fragmentPars: GLSL_SKY + GROUND_GLSL + PARS,
      colorFragment: COLOR,
      roughnessFragment: 'roughnessFactor = gRough;',
      normalFragment: 'crossWorldNormalOffset = gdBump;',
      emissiveFragment: EMISSIVE,
    });
  }

  private build(quality: QualityProfile): void {
    const q = quality.terrainSpacing;
    const L = PASSAGE_LENGTH;
    const growth = 1 + 0.036 * q;
    const xs = buildAxisRegions([[-300, 300, 2.8 * q]], growth, -WORLD_HALF_EXTENT, WORLD_HALF_EXTENT);
    // z: fine at both shores and on land where people walk, coarser under the middle of the sea.
    const zs = buildAxisRegions(
      [
        [-(L + 380), -(L - 300), 3.4 * q],
        [-(L - 300), -300, 13 * q],
        [-300, 420, 3.4 * q],
      ],
      growth,
      -(L + WORLD_HALF_EXTENT),
      WORLD_HALF_EXTENT,
    );
    this.grid = buildHeightGrid(xs, zs, terrainHeight);
    this.add(this.grid, this.materials[0], SQUARES_X, SQUARES_Z);

    const a = VALLEY_AREA;
    const step = 7 * q;
    const axis = (from: number, to: number): number[] => {
      const n = Math.round((to - from) / step);
      return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
    };
    this.valley = buildHeightGrid(axis(a.minX, a.maxX), axis(a.minZ, a.maxZ), terrainHeight);
    this.add(this.valley, this.materials[1], 3, 3);
  }

  private add(g: HeightGrid, material: THREE.Material, nx: number, nz: number): void {
    for (const part of cut(gridGeometry(g), g, nx, nz)) {
      const mesh = new THREE.Mesh(part, material);
      mesh.name = 'Terrain';
      mesh.receiveShadow = true;
      // After what stands on it: hidden ground then costs nothing.
      mesh.renderOrder = 1;
      mesh.userData.hotspot = 'terrain';
      this.mesh.add(mesh);
    }
  }

  setQuality(q: QualityProfile): void {
    this.clear();
    this.build(q);
  }

  private clear(): void {
    for (const m of [...this.mesh.children]) {
      (m as THREE.Mesh).geometry.dispose();
      m.removeFromParent();
    }
  }

  dispose(): void {
    this.clear();
    for (const m of this.materials) m.dispose();
  }
}

function gridGeometry(g: HeightGrid): THREE.BufferGeometry {
  const nx = g.xs.length;
  const nz = g.zs.length;
  const count = nx * nz;
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const col = new Uint8Array(count * 4);
  const surf = new Uint8Array(count * 4);
  const c = new THREE.Color();
  const byte = (v: number): number => Math.round(clamp01(v) * 255);
  // How much of the sky each point sees, from the horizon in eight directions.
  const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const reach = [2, 6, 14];
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      const k = j * nx + i;
      const [x, z, y] = [g.xs[i], g.zs[j], g.h[k]];
      pos.set([x, y, z], k * 3);
      const il = Math.max(0, i - 1);
      const ir = Math.min(nx - 1, i + 1);
      const jd = Math.max(0, j - 1);
      const ju = Math.min(nz - 1, j + 1);
      const dx = (g.h[j * nx + ir] - g.h[j * nx + il]) / (g.xs[ir] - g.xs[il]);
      const dz = (g.h[ju * nx + i] - g.h[jd * nx + i]) / (g.zs[ju] - g.zs[jd]);
      const l = Math.hypot(dx, 1, dz);
      nor.set([-dx / l, 1 / l, -dz / l], k * 3);
      groundColor(x, z, y, 1 / l, c);
      col.set([byte(c.r), byte(c.g), byte(c.b), 255], k * 4);
      let open = 1;
      if (y > 4) {
        let blocked = 0;
        for (const [ax, az] of dirs) {
          let rise = 0;
          for (const r of reach) {
            const ii = Math.min(nx - 1, Math.max(0, i + ax * r));
            const jj = Math.min(nz - 1, Math.max(0, j + az * r));
            const d = Math.hypot(g.xs[ii] - x, g.zs[jj] - z);
            if (d > 0) rise = Math.max(rise, (g.h[jj * nx + ii] - y) / d);
          }
          blocked += rise / Math.sqrt(1 + rise * rise);
        }
        open = 1 - blocked / 8;
      }
      surf.set([byte(0.45 + 0.55 * smoothstep(0.42, 0.97, open)), byte(surface.rock), byte(surface.grass), byte(surface.sand)], k * 4);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  // Colours are stored in linear space (three.js does not convert them).
  geo.setAttribute('color', new THREE.BufferAttribute(col, 4, true));
  geo.setAttribute('aSurf', new THREE.BufferAttribute(surf, 4, true));
  return geo;
}

/** The grid cut into blocks that share its vertices. */
function cut(all: THREE.BufferGeometry, g: HeightGrid, cx: number, cz: number): THREE.BufferGeometry[] {
  const nx = g.xs.length;
  const nz = g.zs.length;
  const out: THREE.BufferGeometry[] = [];
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  for (let bj = 0; bj < cz; bj++) {
    for (let bi = 0; bi < cx; bi++) {
      const i0 = Math.floor((bi * (nx - 1)) / cx);
      const i1 = Math.floor(((bi + 1) * (nx - 1)) / cx);
      const j0 = Math.floor((bj * (nz - 1)) / cz);
      const j1 = Math.floor(((bj + 1) * (nz - 1)) / cz);
      const idx = new Uint32Array((i1 - i0) * (j1 - j0) * 6);
      let p = 0;
      box.makeEmpty();
      for (let j = j0; j < j1; j++) {
        for (let i = i0; i < i1; i++) {
          const a = j * nx + i;
          const c = a + nx;
          // Triangles (a, c, b) and (b, c, d): the same as sampleGrid().
          idx.set([a, c, a + 1, a + 1, c, c + 1], p);
          p += 6;
          box.expandByPoint(v.set(g.xs[i], g.h[a], g.zs[j]));
        }
      }
      box.expandByPoint(v.set(g.xs[i1], g.h[j1 * nx + i1], g.zs[j1]));
      const geo = new THREE.BufferGeometry();
      for (const name of ['position', 'normal', 'color', 'aSurf']) geo.setAttribute(name, all.getAttribute(name));
      geo.setIndex(new THREE.BufferAttribute(idx, 1));
      geo.boundingBox = box.clone();
      geo.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
      out.push(geo);
    }
  }
  return out;
}



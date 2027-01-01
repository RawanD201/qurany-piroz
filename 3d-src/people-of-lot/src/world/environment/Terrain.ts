import * as THREE from 'three';
import { clamp01, smoothstep } from '../../core/math';
import { fbm2 } from '../../core/noise';
import { worldNoise } from '../../core/simplex';
import type { QualityProfile } from '../../core/types';
import { GROUND_GLSL } from '../../gfx/ground';
import { DOME_HEIGHT, GLSL_RUIN } from '../destruction';
import { type GridSpec, type HeightGrid, buildHeightGrid } from '../heightGrid';
import { GROUND_MAP, SQUARE_OUTLINE, THRESHING_FLOORS, WEST_ROAD, closestOnPolyline, townDistanceOnLand, wadiDepth } from '../layout';
import { GLSL_PLATE, PIT_DEPTH, plateDistance } from '../plate';
import type { SharedUniforms } from '../sharedUniforms';

export function gridSpecFor(q: QualityProfile): GridSpec {
  switch (q.level) {
    case 'low':
      return { spacing: 4.6, coreHalf: 320, growth: 1.05, extent: 7000 };
    case 'medium':
      return { spacing: 3.5, coreHalf: 320, growth: 1.034, extent: 7000 };
    default:
      return { spacing: 2.8, coreHalf: 320, growth: 1.026, extent: 7000 };
  }
}

/** Squares along each side of the ground. */
const SQUARES = 7;

const C = (hex: number) => new THREE.Color(hex);
// Linear-space palette (from sRGB hex).
const SAND = C(0xb6a184);
const SAND_PALE = C(0xc9b89b);
const STEPPE = C(0x9a916a);
const GREEN = C(0x737a4c);
const SOIL = C(0xa08a6d);
const MOUNTAIN = C(0x9a8471);
const ROAD = C(0xb39f83);
const SHINGLE = C(0xb3a48e);

/** Written by groundColor(): how rocky and how grown over a point is (0..1), and how dry. */
const surface = { rock: 0, grass: 0, dry: 0 };

/** Macro ground colour (linear) from height, slope and noise. Also fills `surface`. */
function groundColor(x: number, z: number, y: number, ny: number, out: THREE.Color): void {
  const r = Math.hypot(x, z);
  const n1 = fbm2(x / 140, z / 140, 3, 401);
  const n2 = fbm2(x / 37, z / 37, 2, 402);
  const slope = 1 - ny;
  let rock = smoothstep(0.09, 0.24, slope + (n2 - 0.5) * 0.09);
  rock = Math.max(rock, smoothstep(90, 210, y + (n1 - 0.5) * 60) * 0.7);
  // Growth: thickest where the fields and wells are, thinning out into the dry plain.
  const off = townDistanceOnLand(x, z);
  const wadi = wadiDepth(x, z);
  const tilled = Math.exp(-(((off - 85) / 95) ** 2)) * smoothstep(5, 26, off) * (z < -60 ? 0.45 : 1);
  let grass = clamp01((n1 - 0.42) * 2.6 + (n2 - 0.5) * 1.5) * 0.75 * (1 - smoothstep(700, 2200, r) * 0.75);
  grass = Math.max(grass * smoothstep(-10, 34, off), tilled * clamp01(0.2 + n2 * 0.8));
  // Water runs in the wadi in winter: bushes along its banks, shingle on its floor.
  grass = Math.max(grass, smoothstep(0.02, 0.3, wadi) * (1 - smoothstep(0.45, 0.85, wadi)) * 0.75);
  grass *= 1 - smoothstep(0.7, 0.95, wadi) * 0.9;
  grass *= 1 - smoothstep(0.15, 0.7, rock);
  surface.dry = clamp01(1 - tilled * 0.85 + (n2 - 0.5) * 0.6);
  out.copy(SAND).lerp(SAND_PALE, clamp01((n1 - 0.4) * 2.2));
  out.lerp(STEPPE, grass * 0.9);
  out.lerp(GREEN, grass * tilled * 0.45);
  out.lerp(SHINGLE, smoothstep(0.75, 0.98, wadi) * 0.85);
  // Trampled earth around the township.
  out.lerp(SOIL, (1 - smoothstep(-10, 44, off)) * 0.6);
  out.lerp(MOUNTAIN, smoothstep(1800, 3600, r) * 0.8);
  // The western road beyond the painted ground map.
  if (r > 380 && r < 2600 && x < 0) {
    const on = 1 - smoothstep(2, 7, closestOnPolyline(WEST_ROAD, x, z).d);
    out.lerp(ROAD, on * 0.7);
    grass *= 1 - on;
  }
  surface.rock = rock;
  surface.grass = grass;
}

const FLOORS = THRESHING_FLOORS.map(([x, z]) => `floorAt = max(floorAt, 1.0 - smoothstep(6.4, 7.4, length(w - vec2(${x.toFixed(1)}, ${z.toFixed(1)})) + frayed));`).join('\n    ');

const FRAG_PARS = /* glsl */ `
#include <common>
${GROUND_GLSL}
${GLSL_PLATE}
uniform sampler2D uGroundMap;
uniform vec3 uGroundBounds;
varying vec3 vPos;
varying vec3 vWN;
varying vec3 vSurf; // sky visibility, rock, growth
varying float vAsh;
varying float vBroken;
float gRough;
float th21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
/** Distance from the edge of the gathering place; negative on it. */
float squareDistance(vec2 p) {
  const vec2 o[${SQUARE_OUTLINE.length}] = vec2[${SQUARE_OUTLINE.length}](${SQUARE_OUTLINE.map(([x, z]) => `vec2(${x.toFixed(1)}, ${z.toFixed(1)})`).join(', ')});
  float best = 1e9;
  float s = 1.0;
  vec2 b = o[${SQUARE_OUTLINE.length - 1}];
  for (int i = 0; i < ${SQUARE_OUTLINE.length}; i++) {
    vec2 a = o[i];
    vec2 e = b - a;
    vec2 q = p - a;
    vec2 v = q - e * clamp(dot(q, e) / dot(e, e), 0.0, 1.0);
    best = min(best, dot(v, v));
    if ((a.y > p.y) != (b.y > p.y) && p.x < e.x * q.y / e.y + a.x) s = -s;
    b = a;
  }
  return s * sqrt(best);
}
/** Worn flagstones in uneven courses: colour factor, height, joint. */
vec3 flags(vec2 p) {
  float row = floor(p.y);
  p.x += th21(vec2(row, 3.0)) * 3.0;
  float wide = 0.75 + 0.5 * th21(vec2(row, 9.0));
  p.x /= wide;
  vec2 i = floor(p);
  vec2 f = fract(p);
  // Some are broken across, and the wider ones were laid as two.
  float r = th21(i);
  float cut = 0.34 + 0.32 * th21(i + 17.0);
  float two = step(0.55, r);
  float across = two > 0.5 && th21(i + 31.0) > 0.5 ? 1.0 : 0.0;
  vec2 e = min(f, 1.0 - f) * vec2(wide, 0.72);
  float seam = mix(abs(f.x - cut + (f.y - 0.5) * 0.1) * wide, abs(f.y - cut) * 0.72, across);
  float edge = min(min(e.x, e.y), mix(1.0, seam, two));
  // No corner has stayed sharp.
  edge -= 0.035 * smoothstep(0.1, 0.0, max(e.x, e.y));
  float part = two * step(cut, mix(f.x, f.y, across));
  r = th21(i + part * 7.0);
  return vec3(0.74 + 0.46 * r, smoothstep(0.005, 0.07, edge) * (0.72 + 0.28 * th21(i + 5.0 + part)), 1.0 - smoothstep(0.006, 0.034, edge));
}
`;

const FRAG_COLOR = /* glsl */ `
#include <color_fragment>
{
  vec2 w = vPos.xz;
  #ifdef PLATE
  if (plateAt(w) > 0.3) discard;
  #endif
  vec3 N = normalize(vWN);
  float camD = length(vViewPosition);
  gdInit(vPos, camD);
  float grass = smoothstep(0.32, 0.62, vSurf.z * 0.95 + (gdPatchy.g - 0.5) * 1.1 + (gd2.b - 0.5) * 0.5);
  vec3 soilA = vec3(0.315, 0.24, 0.168);
  vec3 soilB = vec3(0.48, 0.39, 0.285);
  // Broken limestone and flint: thick on the slopes and in the wadi, thin where the earth is deep.
  float steep = 1.0 - N.y;
  gdGravel = clamp(0.3 + 0.55 * smoothstep(0.008, 0.1, steep) + (gdBroad.a - 0.5) * 0.7 - 0.25 * grass, 0.0, 1.0);
  gdStoneD = vec3(0.2, 0.165, 0.13);
  gdStoneP = vec3(0.6, 0.53, 0.42);
  vec3 ground = gdSoil(diffuseColor.rgb, soilA, soilB, grass, vSurf.z);
  // The hills are built of beds of limestone: the hard ones come out of the slopes as broken ledges.
  float bedsAt = texture2D(uNoiseTex, vec2(0.31 + gdBroad.g * 0.02, vPos.y * 0.047 + gdBroad.r * 0.12)).r;
  float ledge = smoothstep(0.5, 0.62, bedsAt + (gdPatchy.b - 0.5) * 0.14) * smoothstep(0.02, 0.09, steep);
  float rock = smoothstep(0.36, 0.62, vSurf.y + ledge * 0.5 + (gdPatchy.r - 0.5) * 0.7 + (gd2.b - 0.5) * 0.45);
  gdRock(vPos, N, rock, vec3(0.26, 0.21, 0.165), vec3(0.54, 0.46, 0.355), ground);
  gRough = 0.96;

  float frayed = (gdPatchy.a - 0.5) * 1.6 + (gd1.b - 0.5) * 0.9;
  vec2 gmUV = (w + (vec2(gdPatchy.r, gdPatchy.g) - 0.5) * 2.4 + (gd1.rg - 0.5) * 0.8 - uGroundBounds.xy) / uGroundBounds.z;
  if (gmUV.x > 0.0 && gmUV.y > 0.0 && gmUV.x < 1.0 && gmUV.y < 1.0) {
    vec4 gm = texture2D(uGroundMap, gmUV);
    // Streets and roads: earth packed by feet, hooves and wheels, paler where it is worn most.
    float way = smoothstep(0.18, 0.72, gm.r + (gd2.b - 0.5) * 0.25);
    if (way > 0.0) {
      vec3 packed = mix(vec3(0.40, 0.305, 0.205), vec3(0.56, 0.45, 0.32), smoothstep(0.35, 1.0, gm.r) * (0.4 + 0.6 * gdPatchy.g));
      packed *= mix(1.0, 0.78 + gd1.b * 0.44, gdNear) * mix(1.0, 0.8 + gd0.b * 0.4, gdClose) * (0.86 + gd2.b * 0.28);
      packed = mix(packed, vec3(0.5, 0.45, 0.38) * (0.7 + gd1.b * 0.5), gd1.a * gdNear * 0.35);
      ground = mix(ground, packed, way * 0.94);
      gdBump *= 1.0 - way * 0.45;
    }
    // The gathering place and the threshing floors: worn flagstones, dusted with earth.
    float floorAt = abs(w.x) + abs(w.y) < 60.0 ? 1.0 - smoothstep(-1.6, 0.6, squareDistance(w) + frayed * 1.4) : 0.0;
    ${FLOORS}
    if (floorAt > 0.0) {
      // Hewn by hand: no joint runs quite straight.
      vec3 fl = flags((w + (gd1.rg - 0.5) * 0.05 + (gdPatchy.rg - 0.5) * 0.5) / vec2(0.94, 0.66));
      float dust = smoothstep(0.42, 0.72, gdPatchy.g * 0.7 + gd2.b * 0.3);
      vec3 stone = mix(vec3(0.31, 0.265, 0.21), vec3(0.44, 0.385, 0.31), gdPatchy.r) * fl.x * (0.74 + gd1.b * 0.34 + gd0.b * 0.2 * gdClose);
      float joint = fl.z * (1.0 - smoothstep(30.0, 160.0, camD));
      stone = mix(stone, vec3(0.27, 0.205, 0.14), joint * 0.75);
      stone = mix(stone, soilB * 0.9 * (0.8 + gd1.b * 0.4), dust * 0.6);
      ground = mix(ground, stone, floorAt);
      // Each stone has settled its own way.
      float sunk = fl.x * 19.0;
      gdBump = mix(gdBump, vec3(gd0.r - 0.5, 0.0, gd0.g - 0.5) * gdClose * 0.34 + vec3(gd2.r - 0.5, 0.0, gd2.g - 0.5) * 0.2 + vec3(fract(sunk) - 0.5, 0.0, fract(sunk * 1.7) - 0.5) * 0.075 * (1.0 - dust), floorAt);
      gRough = mix(gRough, 0.86, floorAt * (1.0 - dust));
    }
    // Fields: rows of green barley, ripe wheat or turned earth, each plot a little different.
    float field = smoothstep(0.34, 0.66, gm.g + (gd2.b - 0.5) * 0.4 + (gdPatchy.a - 0.5) * 0.9);
    if (field > 0.0) {
      float ang = gm.b * 3.14159265;
      float rowAt = dot(w, vec2(sin(ang), cos(ang))) / 0.92;
      float seen = 1.0 - smoothstep(0.25, 0.7, fwidth(rowAt));
      float ridge = 0.5 + 0.5 * cos(rowAt * 6.2831853);
      float plot = fract(gm.b * 37.0);
      float ripe = smoothstep(0.25, 0.4, gm.a) * (1.0 - smoothstep(0.75, 0.9, gm.a));
      float bare = smoothstep(0.75, 0.9, gm.a);
      vec3 green = mix(vec3(0.115, 0.135, 0.05), vec3(0.17, 0.185, 0.072), plot);
      vec3 grain = mix(vec3(0.42, 0.32, 0.15), vec3(0.53, 0.43, 0.235), plot);
      vec3 turned = mix(vec3(0.2, 0.142, 0.095), vec3(0.3, 0.222, 0.15), plot);
      vec3 crop = mix(mix(green, grain, ripe), turned, bare);
      // Only the plough leaves lines: the seed was thrown by hand.
      crop *= mix(0.86, 0.56 + 0.66 * ridge, seen * mix(0.22, 1.0, bare)) * mix(1.0, 0.7 + 0.6 * gdTussock, gdMid * (1.0 - bare)) * (0.72 + 0.56 * gdPatchy.g) * (0.8 + gd2.b * 0.4);
      // Thin places where the soil shows, more of them along the edges.
      float thin = smoothstep(0.58, 0.8, gdPatchy.r * 0.6 + gdBroad.a * 0.25 + (1.0 - gm.g) * 0.5);
      crop = mix(crop, soilA * (0.8 + gd1.b * 0.4), thin * 0.6);
      ground = mix(ground, crop, field);
      gdBump.xz += vec2(sin(ang), cos(ang)) * sin(rowAt * 6.2831853) * seen * field * mix(0.05, 0.42, bare);
    }
  }

  // After the overturning: slabs of broken ground, their undersides up, sifted over with ash and dust.
  if (vAsh > 0.001 || vBroken > 0.001) {
    float torn = clamp(vAsh * 1.6 + vBroken, 0.0, 1.0);
    vec3 deep = ground * 0.7;
    vec3 bumpWas = gdBump;
    gdRock(vPos * vec3(1.9, 1.6, 1.9) + 31.0, N, torn, vec3(0.155, 0.1, 0.07), vec3(0.4, 0.275, 0.185), deep);
    ground = mix(ground, deep, torn);
    gdBump = mix(bumpWas, gdBump, torn);
    float lies = smoothstep(0.82, 0.97, N.y) * smoothstep(0.3, 0.62, gdPatchy.g * 0.6 + gd2.b * 0.4);
    vec3 ash = mix(vec3(0.19, 0.155, 0.125), vec3(0.33, 0.275, 0.22), gdPatchy.r) * (0.75 + gd1.b * 0.5);
    ground = mix(ground, ash, lies * clamp(vAsh * 1.5, 0.0, 1.0) * 0.85);
    ground = mix(ground, vec3(0.3, 0.26, 0.21) * (0.6 + gd1.b * 0.7), gd1.a * gdNear * torn * 0.6);
  }
  diffuseColor.rgb = ground * vSurf.x;
}
`;

/**
 * The ground: one adaptive grid from the township to the horizon. The vertex
 * shader applies the overturned ground (from the shared ruin map) and the
 * transient heaving; the fragment shader paints streets, paving, fields, rock,
 * grit and the broken ground of the aftermath.
 */
export class Terrain {
  /** The ground in squares, so that those out of view are not drawn. */
  readonly mesh = new THREE.Group();
  /** The surface of the land that is turned over: the same ground, cut along the break. Shown once it moves. */
  readonly plate: THREE.Mesh;
  readonly grid: HeightGrid;
  /** Over GROUND_MAP: height, growth (0..1), dryness (0..1), for plants placed on the GPU. */
  readonly info: THREE.DataTexture;
  private readonly materials: THREE.MeshStandardMaterial[];

  constructor(opts: { shared: SharedUniforms; quality: QualityProfile; groundMap: THREE.Texture }) {
    this.grid = buildHeightGrid(gridSpecFor(opts.quality));
    const geometry = this.buildGeometry(this.grid);
    this.info = this.buildInfo(this.grid, 512);
    const stays = this.material(opts, false);
    const lifted = this.material(opts, true);
    this.materials = [stays, lifted];
    this.mesh.name = 'Terrain';
    for (const part of this.squares(geometry, this.grid)) {
      const mesh = new THREE.Mesh(part, stays);
      mesh.name = 'Terrain';
      mesh.receiveShadow = true;
      // After what stands on it: hidden ground then costs nothing.
      mesh.renderOrder = 1;
      this.mesh.add(mesh);
    }
    this.plate = new THREE.Mesh(this.plateGeometry(geometry, this.grid), lifted);
    this.plate.name = 'PlateGround';
    this.plate.receiveShadow = true;
    this.plate.frustumCulled = false;
    this.plate.visible = false;
  }

  /** The grid cut into squares that share its vertices. */
  private squares(ground: THREE.BufferGeometry, g: HeightGrid): THREE.BufferGeometry[] {
    const nx = g.xs.length;
    const cells = Math.ceil((nx - 1) / SQUARES);
    const all = ground.getIndex()!.array;
    const lists: number[][] = Array.from({ length: SQUARES * SQUARES }, () => []);
    for (let k = 0; k < all.length; k += 3) {
      const first = Math.min(all[k], all[k + 1], all[k + 2]);
      const i = Math.min(SQUARES - 1, Math.floor((first % nx) / cells));
      const j = Math.min(SQUARES - 1, Math.floor(Math.floor(first / nx) / cells));
      lists[j * SQUARES + i].push(all[k], all[k + 1], all[k + 2]);
    }
    const at = ground.getAttribute('position');
    const box = new THREE.Box3();
    const v = new THREE.Vector3();
    return lists.filter((l) => l.length > 0).map((list) => {
      const geo = new THREE.BufferGeometry();
      for (const name of ['position', 'normal', 'color', 'aSurf']) geo.setAttribute(name, ground.getAttribute(name));
      geo.setIndex(list);
      box.makeEmpty();
      for (const i of list) box.expandByPoint(v.fromBufferAttribute(at, i));
      const ball = box.getBoundingSphere(new THREE.Sphere());
      // The overturning moves the ground by this much at most.
      ball.radius += 45;
      geo.boundingSphere = ball;
      return geo;
    });
  }

  /** The part of the ground within the break, drawn from the same vertices. */
  private plateGeometry(ground: THREE.BufferGeometry, g: HeightGrid): THREE.BufferGeometry {
    const nx = g.xs.length;
    const inside = new Uint8Array(nx * g.zs.length);
    for (let j = 0; j < g.zs.length; j++) {
      if (Math.abs(g.zs[j]) > 230) continue;
      for (let i = 0; i < nx; i++) if (Math.abs(g.xs[i]) < 260 && plateDistance(g.xs[i], g.zs[j]) < 1) inside[j * nx + i] = 1;
    }
    const all = ground.getIndex()!.array;
    const idx: number[] = [];
    for (let k = 0; k < all.length; k += 3) {
      if (inside[all[k]] || inside[all[k + 1]] || inside[all[k + 2]]) idx.push(all[k], all[k + 1], all[k + 2]);
    }
    const geo = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'color', 'aSurf']) geo.setAttribute(name, ground.getAttribute(name));
    geo.setIndex(idx);
    return geo;
  }

  private material(opts: { shared: SharedUniforms; groundMap: THREE.Texture }, plate: boolean): THREE.MeshStandardMaterial {
    const shared = opts.shared;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 });
    mat.name = plate ? 'PlateGround' : 'Terrain';
    if (plate) mat.defines = { ...mat.defines, PLATE: '' };
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, {
        uRuinMap: shared.uRuinMap,
        uRuinBounds: shared.uRuinBounds,
        uRuin: shared.uRuin,
        uUpheave: shared.uUpheave,
        uTime: shared.uTime,
        uShake: shared.uShake,
        uPlateMap: shared.uPlateMap,
        uPit: shared.uPit,
        uStruck: shared.uStruck,
        uNoiseTex: shared.uNoiseTex,
        uGroundTex: shared.uGroundTex,
        uRockTex: shared.uRockTex,
        uGroundMap: { value: opts.groundMap },
        uGroundBounds: { value: new THREE.Vector3(GROUND_MAP.minX, GROUND_MAP.minZ, GROUND_MAP.size) },
      });
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          ${GLSL_RUIN}
          ${GLSL_PLATE}
          /** The pit left where the land was lifted out: steep, broken sides and an uneven floor. */
          float pitAt(vec2 xz) {
            float d = plateAt(xz);
            if (d > 0.5) return 0.0;
            float rough = sin(xz.x * 0.11 + 1.3) * cos(xz.y * 0.13) * 2.6 + sin(xz.x * 0.043 + xz.y * 0.057) * 3.4 + sin(xz.x * 0.31 + xz.y * 0.23) * 0.9;
            return (1.0 - smoothstep(-8.0, 0.5, d)) * ${PIT_DEPTH.toFixed(1)} * 0.72 + (1.0 - smoothstep(-46.0, -6.0, d)) * ${PIT_DEPTH.toFixed(1)} * 0.28 + rough * (1.0 - smoothstep(-22.0, -5.0, d));
          }
          uniform float uStruck;
          /** The jolt running outward through the ground: height, and slope along the way out. */
          vec2 groundWave(vec2 xz) {
            float off = plateAt(xz);
            float r = off < 90.0 ? off : length(xz) - 110.0;
            float back = uStruck * 135.0 - max(r, 0.0);
            if (uStruck < 0.0 || back < 0.0 || back > 260.0) return vec2(0.0);
            float amp = 2.1 * smoothstep(0.0, 26.0, back) * exp(-back / 75.0) * exp(-max(r, 0.0) / 330.0);
            return vec2(sin(back * 0.115), -cos(back * 0.115) * 0.115) * amp;
          }
          uniform float uRuin;
          uniform float uUpheave;
          uniform float uTime;
          uniform float uShake;
          attribute vec3 aSurf;
          varying vec3 vPos;
          varying vec3 vWN;
          varying vec3 vSurf;
          varying float vAsh;
          varying float vBroken;`,
        )
        .replace(
          '#include <beginnormal_vertex>',
          `vec3 objectNormal = normal;
          vec4 rs = vec4(0.0);
          float pit = 0.0;
          float torn = 0.0;
          #ifndef PLATE
          rs = ruinSample(position.xz);
          if (uRuin > 0.0001 || uPit > 0.0001) {
            vec2 g = -normal.xz / max(normal.y, 0.05) + rs.yz * uRuin;
            if (uPit > 0.0001) {
              pit = pitAt(position.xz) * uPit;
              g -= uPit * vec2(pitAt(position.xz + vec2(1.5, 0.0)) - pitAt(position.xz - vec2(1.5, 0.0)), pitAt(position.xz + vec2(0.0, 1.5)) - pitAt(position.xz - vec2(0.0, 1.5))) / 3.0;
              torn = smoothstep(0.2, 2.5, pit);
            }
            objectNormal = normalize(vec3(-g.x, 1.0, -g.y));
          }
          vec2 jolt = groundWave(position.xz);
          objectNormal = normalize(objectNormal - vec3(position.x, 0.0, position.z) / max(length(position.xz), 1.0) * jolt.y);
          #else
          vec2 jolt = vec2(0.0);
          #endif`,
        )
        .replace(
          '#include <begin_vertex>',
          `vec3 transformed = position;
          float dome = domeShape(position.xz);
          transformed.y += rs.x * uRuin - pit + jolt.x + dome * uUpheave * ${DOME_HEIGHT.toFixed(1)};
          transformed.y += uShake * dome * 0.18 * sin(uTime * 37.0 + position.x * 0.21 + position.z * 0.17);
          vPos = vec3(position.x, position.y + rs.x * uRuin - pit, position.z);
          vWN = objectNormal;
          vSurf = vec3(aSurf.x * (1.0 - uRuin * clamp(-rs.x * 0.028, 0.0, 0.3)) * (1.0 - 0.45 * smoothstep(2.0, 24.0, pit)), aSurf.yz * (1.0 - vec2(0.0, 1.0) * uRuin * smoothstep(0.0, 0.25, rs.w)));
          vAsh = rs.w * uRuin;
          vBroken = max(clamp(length(rs.yz) * 1.1, 0.0, 1.0) * uRuin, torn);`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', FRAG_PARS)
        .replace('#include <color_fragment>', FRAG_COLOR)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = gRough;')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mat3(viewMatrix) * normalize(transpose(mat3(viewMatrix)) * normal + gdBump));');
    };
    return mat;
  }

  private buildGeometry(g: HeightGrid): THREE.BufferGeometry {
    const nx = g.xs.length;
    const nz = g.zs.length;
    const pos = new Float32Array(nx * nz * 3);
    const nor = new Float32Array(nx * nz * 3);
    const col = new Float32Array(nx * nz * 3);
    const surf = new Float32Array(nx * nz * 3);
    const at = (i: number, j: number) => g.h[Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))];
    const c = new THREE.Color();
    // How much of the sky each point sees, from the horizon in eight directions.
    const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    const reach = [2, 6, 14];
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        const x = g.xs[i];
        const z = g.zs[j];
        const y = g.h[k];
        pos[k * 3] = x;
        pos[k * 3 + 1] = y;
        pos[k * 3 + 2] = z;
        const il = Math.max(0, i - 1);
        const ir = Math.min(nx - 1, i + 1);
        const jd = Math.max(0, j - 1);
        const ju = Math.min(nz - 1, j + 1);
        const dx = (at(ir, j) - at(il, j)) / (g.xs[ir] - g.xs[il]);
        const dz = (at(i, ju) - at(i, jd)) / (g.zs[ju] - g.zs[jd]);
        const l = Math.hypot(dx, 1, dz);
        nor[k * 3] = -dx / l;
        nor[k * 3 + 1] = 1 / l;
        nor[k * 3 + 2] = -dz / l;
        groundColor(x, z, y, 1 / l, c);
        col[k * 3] = c.r;
        col[k * 3 + 1] = c.g;
        col[k * 3 + 2] = c.b;
        let open = 1;
        if (Math.abs(x) > 330 || Math.abs(z) > 330) {
          let blocked = 0;
          for (const [ax, az] of dirs) {
            let rise = 0;
            for (const s of reach) {
              const ii = Math.min(nx - 1, Math.max(0, i + ax * s));
              const jj = Math.min(nz - 1, Math.max(0, j + az * s));
              const d = Math.hypot(g.xs[ii] - x, g.zs[jj] - z);
              if (d > 0) rise = Math.max(rise, (g.h[jj * nx + ii] - y) / d);
            }
            blocked += rise / Math.sqrt(1 + rise * rise);
          }
          open = 1 - blocked / 8;
        }
        surf[k * 3] = 0.42 + 0.58 * smoothstep(0.42, 0.97, open);
        surf[k * 3 + 1] = surface.rock;
        surf[k * 3 + 2] = surface.grass;
      }
    }
    const idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
    let p = 0;
    for (let j = 0; j < nz - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = j * nx + i;
        const b = a + 1;
        const cc = a + nx;
        const d = cc + 1;
        // Triangles (a, c, b) and (b, c, d) — must match sampleGrid().
        idx[p++] = a;
        idx[p++] = cc;
        idx[p++] = b;
        idx[p++] = b;
        idx[p++] = cc;
        idx[p++] = d;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSurf', new THREE.BufferAttribute(surf, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    return geo;
  }

  private buildInfo(g: HeightGrid, px: number): THREE.DataTexture {
    const data = new Uint16Array(px * px * 4);
    const nx = g.xs.length;
    const c = new THREE.Color();
    // Walk along the axes once instead of searching the grid for every texel.
    const cells = (axis: Float64Array, from: number): Array<[number, number]> => {
      const out: Array<[number, number]> = [];
      let i = 0;
      for (let k = 0; k < px; k++) {
        const v = from + ((k + 0.5) / px) * GROUND_MAP.size;
        while (i < axis.length - 2 && axis[i + 1] <= v) i++;
        out.push([i, (v - axis[i]) / (axis[i + 1] - axis[i])]);
      }
      return out;
    };
    const cx = cells(g.xs, GROUND_MAP.minX);
    const cz = cells(g.zs, GROUND_MAP.minZ);
    for (let j = 0; j < px; j++) {
      const [jj, fz] = cz[j];
      const z = GROUND_MAP.minZ + ((j + 0.5) / px) * GROUND_MAP.size;
      for (let i = 0; i < px; i++) {
        const [ii, fx] = cx[i];
        const a = g.h[jj * nx + ii];
        const b = g.h[jj * nx + ii + 1];
        const d = g.h[(jj + 1) * nx + ii];
        const e = g.h[(jj + 1) * nx + ii + 1];
        const h = fx + fz <= 1 ? a + (b - a) * fx + (d - a) * fz : e + (d - e) * (1 - fx) + (b - e) * (1 - fz);
        const slope = Math.hypot((b - a) / (g.xs[ii + 1] - g.xs[ii]), (d - a) / (g.zs[jj + 1] - g.zs[jj]));
        groundColor(GROUND_MAP.minX + ((i + 0.5) / px) * GROUND_MAP.size, z, h, 1 / Math.sqrt(1 + slope * slope), c);
        const k = (j * px + i) * 4;
        data[k] = THREE.DataUtils.toHalfFloat(h);
        data[k + 1] = THREE.DataUtils.toHalfFloat(surface.grass * (1 - surface.rock));
        data[k + 2] = THREE.DataUtils.toHalfFloat(surface.dry);
        data[k + 3] = THREE.DataUtils.toHalfFloat(worldNoise.noise(i * 0.11, j * 0.11) * 0.5 + 0.5);
      }
    }
    const t = new THREE.DataTexture(data, px, px, THREE.RGBAFormat, THREE.HalfFloatType);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  }

  dispose(): void {
    for (const m of this.mesh.children) (m as THREE.Mesh).geometry.dispose();
    this.plate.geometry.dispose();
    for (const m of this.materials) m.dispose();
    this.info.dispose();
    this.mesh.removeFromParent();
    this.plate.removeFromParent();
  }
}

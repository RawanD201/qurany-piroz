/**
 * Instanced vegetation and rocks scattered with a seeded RNG over suitable
 * terrain, and the grass around the viewer. Instances are grouped into spatial
 * chunks so frustum culling works. Plants sway in the wind (uWind/uTime), let
 * light through their leaves, and stand browned by silt after the flood.
 * Geometry: plants/geometry.ts · foliage atlas: plants/leafTexture.ts.
 */
import {
  Color,
  DoubleSide,
  Euler,
  Group,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type DataTexture,
  type Material,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { FrameContext, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { distToSegment, mulberry32 } from '../core/math';
import { worldNoise } from '../core/noise';
import { inClearing } from './clearings';
import { landSink, sinkShare, terrainHeight, terrainNormal } from './terrainHeight';
import { ARK, ARK_SITE, BOARDING_STAGING, JUDI, RIVER, SETTLEMENT, SON_HILL, WORLD } from './layout';
import { Grass } from './plants/Grass';
import { buildPalm, buildReeds, buildRock, buildShrub, buildTree, buildTuft } from './plants/geometry';
import { createLeafTexture } from './plants/leafTexture';
import { castAsSheet } from '../gfx/shadowOffset';
import { layers } from '../controls/solid/outline';
import { PALM_BARK } from './plants/palmBark';
import { BUMP_GLSL } from '../gfx/glsl';
import { Pebbles } from '../gfx/Pebbles';

/** A palm planted by another module (the settlement's courtyards). */
export interface PalmSpot {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotY: number;
}

export interface VegetationOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  palms?: readonly PalmSpot[];
  /** The ground as it is drawn: loose stones must lie on it exactly. */
  ground?: { surface(x: number, z: number): number; stonyAt(x: number, z: number): number };
}

type Kind = 'palm' | 'tree' | 'shrub' | 'tuft' | 'rock' | 'reed';
const KINDS: readonly Kind[] = ['palm', 'tree', 'shrub', 'tuft', 'rock', 'reed'];

interface Placement extends PalmSpot {
  tilt: number;
}

const CHUNK = 260;
/** Beyond this distance (m) a patch is drawn with simpler plants. */
const FAR = 130;
/** Plants this far below the surface (m) cannot be seen from above it. */
const DROWNED = 18;

/** One kind of plant on one square of land, in two levels of detail. */
interface Patch {
  near: InstancedMesh;
  far: InstancedMesh | null;
  /** Middle and radius of the patch, its highest ground, and how much of the hills' sinking it shares. */
  x: number;
  z: number;
  r: number;
  top: number;
  share: number;
}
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

/** Shader patch shared by all plants. */
function plantShader(u: SharedUniforms, strength: number, height: number, leaves: boolean, palm = false) {
  return (shader: WebGLProgramParametersWithUniforms): void => {
    Object.assign(shader.uniforms, {
      uTime: u.uTime,
      uWind: u.uWind,
      uMudLine: u.uMudLine,
      uWetness: u.uWetness,
      uNoiseTex: u.uNoiseTex,
      uSunDir: u.uSunDir,
      uSunColor: u.uSunColor,
      uStorm: u.uStorm,
    });
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute float aLeaf;
uniform float uTime;
uniform vec2 uWind;
uniform float uMudLine;
varying float vLeaf;
varying vec3 vPlant;
varying vec3 vTrunk;
varying float vDrowned;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vLeaf = aLeaf;
vec3 vegOrigin = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
float vegH = clamp(position.y / ${height.toFixed(2)}, 0.0, 1.5);
float vegPhase = vegOrigin.x * 0.13 + vegOrigin.z * 0.17;
float vegW = length(uWind);
float vegGust = sin(uTime * (1.1 + vegW * 1.6) + vegPhase) * 0.6 + sin(uTime * 2.7 + vegPhase * 1.7) * 0.25;
vec2 vegDir = vegW > 0.001 ? uWind / vegW : vec2(1.0, 0.0);
float vegAmt = vegH * vegH * ${strength.toFixed(3)} * (0.15 + vegW * 1.4) * (0.6 + vegGust);
transformed.xz += vegDir * vegAmt;
// Leaves flutter on their own, each a little out of step.
float flutter = step(0.75, aLeaf) * (0.02 + vegW * 0.075) * ${(height / 6).toFixed(3)};
transformed += flutter * vec3(sin(uTime * 5.1 + position.x * 7.0 + vegPhase), sin(uTime * 6.3 + position.z * 6.0), cos(uTime * 4.7 + position.y * 6.0));
vDrowned = step(0.5, uMudLine) * smoothstep(uMudLine + 2.0, uMudLine - 4.0, vegOrigin.y);
transformed.y -= vDrowned * step(0.75, aLeaf) * length(position.xz) * 0.12;
vPlant = (instanceMatrix * vec4(transformed, 1.0)).xyz;
vTrunk = position;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uWetness;
uniform float uStorm;
uniform sampler2D uNoiseTex;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
varying float vLeaf;
varying vec3 vPlant;
varying vec3 vTrunk;
varying float vDrowned;
${palm ? BUMP_GLSL : ''}`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
#ifdef USE_MAP
// Distant sprigs average out to thin alpha: keep their cover.
diffuseColor.a = min(1.0, diffuseColor.a * (1.0 + 0.55 * smoothstep(40.0, 260.0, length(vViewPosition))));
diffuseColor.a = vLeaf > 0.75 ? diffuseColor.a * mix(1.0, 0.72 + 0.5 * texture2D(uNoiseTex, vPlant.xy * 0.4 + vPlant.z * 0.3).a, vDrowned) : 1.0;
#endif`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  float n = texture2D(uNoiseTex, vPlant.xz * 0.06 + vPlant.y * 0.05).r;
  diffuseColor.rgb *= 0.72 + n * 0.56;
  vec3 silted = mix(vec3(0.17, 0.125, 0.075), diffuseColor.rgb * vec3(1.1, 0.85, 0.6), 0.35 + n * 0.5);
  diffuseColor.rgb = mix(diffuseColor.rgb, silted, vDrowned * 0.8);
  diffuseColor.rgb *= mix(1.0, 0.72, uWetness);
}` + (palm ? PALM_BARK : ''),
      )
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (palm ? 'if (vLeaf < 0.2) normal = bumped(normal, -vViewPosition, palmBump);' : ''));
    if (leaves) {
      shader.fragmentShader = shader.fragmentShader
        // Cards are lit as part of the crown, whichever side faces the viewer.
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif (vLeaf > 0.25) normal = normalize(vNormal);')
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
if (vLeaf > 0.2) {
  // Light that has bounced and filtered through the crown keeps its shaded side green.
  float day = max(uSunDir.y, 0.0) * (1.0 - smoothstep(0.1, 0.7, uStorm));
  totalEmissiveRadiance += diffuseColor.rgb * (vec3(0.95, 1.1, 0.5) * uSunColor * day * 0.13 + 0.05);
}
if (vLeaf > 0.75) {
  // Sunlight coming through the leaves when looking toward the sun.
  vec3 toEye = transpose(mat3(viewMatrix)) * normalize(vViewPosition);
  float through = pow(max(dot(-toEye, uSunDir), 0.0), 3.0) * (1.0 - smoothstep(0.1, 0.6, uStorm));
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.1, 1.15, 0.5) * uSunColor * through * 0.55;
  // Lit from behind, a leaf glows with what comes through it.
  vec3 blade = normalize(cross(dFdx(vPlant), dFdy(vPlant)));
  blade *= sign(dot(blade, toEye));
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.05, 1.12, 0.5) * uSunColor * max(-dot(blade, uSunDir), 0.0) * 0.15 * (1.0 - smoothstep(0.1, 0.6, uStorm));
}`,
        );
    }
  };
}

export class Vegetation implements SceneModule {
  readonly object = new Group();
  /** World-space obstacles (tree trunks, large rocks). */
  readonly obstacles: Obstacle[] = [];
  /** Trunks, crowns, bushes and rocks as they are drawn; grass and reeds give way. */
  readonly solids: Obstacle[] = [];

  private readonly patches: Patch[] = [];
  private readonly geometries: BufferGeometry[] = [];
  private readonly materials: Material[] = [];
  private readonly leafTexture: DataTexture;
  private readonly grass: Grass | null;
  private readonly pebbles: Pebbles | null;

  constructor(opts: VegetationOptions) {
    this.object.name = 'vegetation';
    const q = opts.quality;
    const u = opts.uniforms;
    const density = q.vegetationDensity;
    const rand = mulberry32(20231);

    const counts: Record<Kind, number> = {
      palm: Math.round(260 * density),
      tree: Math.round(520 * density),
      shrub: Math.round(1000 * density),
      tuft: Math.round(1800 * density),
      rock: Math.round(620 * density),
      reed: Math.round(900 * density),
    };

    const placements: Record<Kind, Placement[]> = { palm: [], tree: [], shrub: [], tuft: [], rock: [], reed: [] };
    const normal = { x: 0, y: 1, z: 0 };

    const blocked = (x: number, z: number): boolean => {
      const r = Math.hypot(x, z);
      if (r > 790) return true;
      if (inClearing(x, z)) return true;
      const ds = Math.hypot(x - SETTLEMENT.center[0], z - SETTLEMENT.center[1]);
      // The settlement (its own module places a few courtyard palms).
      if (ds < SETTLEMENT.radius + 8) return true;
      const dr = riverDistance(x, z);
      if (dr < RIVER.halfWidth * 1.15) return true;
      // Construction terrace.
      const dx = x - ARK_SITE.center[0];
      const dz = z - ARK_SITE.center[1];
      const lx = dx * SITE_COS - dz * SITE_SIN;
      const lz = dx * SITE_SIN + dz * SITE_COS;
      if (Math.abs(lx) < ARK_SITE.terraceHalfWidth + 12 && Math.abs(lz) < ARK_SITE.terraceHalfLength + 12) return true;
      // Boarding route.
      if (distToSegment(x, z, BOARDING_STAGING[0], BOARDING_STAGING[1], ARK_SITE.center[0], ARK_SITE.center[1]) < 14) return true;
      // Ledge on the mountain.
      const L = JUDI.ledge;
      if (Math.abs(x - L.center[0]) < L.halfLength + 14 && Math.abs(z - L.center[1]) < L.halfWidth + 14) return true;
      // The son's hilltop stays bare.
      if (Math.hypot(x - SON_HILL.standPoint[0], z - SON_HILL.standPoint[1]) < 22) return true;
      return false;
    };

    /** Bare summits: nothing taller than a shrub finds soil there. */
    const onPeak = (x: number, y: number, z: number): boolean => {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        if (terrainHeight(x + Math.cos(a) * 18, z + Math.sin(a) * 18) > y + 1) return false;
      }
      return true;
    };

    /** Reeds stand in beds at the water's edge, leaving open banks between them. */
    const placeReed = (x: number, z: number): boolean => {
      const y = terrainHeight(x, z);
      if (y < WORLD.riverLevel - 0.45 || y > WORLD.riverLevel + 0.75) return false;
      if (worldNoise.noise(x * 0.021 + 7, z * 0.021) < 0.02 || inClearing(x, z)) return false;
      placements.reed.push({ x, y, z, scale: 0.75 + rand() * 0.5, rotY: rand() * Math.PI * 2, tilt: (rand() - 0.5) * 0.1 });
      return true;
    };

    const tryPlace = (kind: Kind, x: number, z: number): boolean => {
      if (kind === 'reed') return placeReed(x, z);
      if (blocked(x, z)) return false;
      const y = terrainHeight(x, z);
      terrainNormal(x, z, normal, 2);
      if (normal.y < (kind === 'rock' ? 0.55 : 0.78)) return false;
      if (y > (kind === 'rock' ? 260 : 170)) return false;
      if (y < 1.6 && kind !== 'rock') return false;
      if (kind === 'tree' && y > 40 && onPeak(x, y, z)) return false;
      const dr = riverDistance(x, z);
      const fertile = Math.exp(-Math.max(0, dr - 20) / 120) + 0.15;
      const n = worldNoise.fbm(x * 0.008 + 50, z * 0.008 - 20, 2) * 0.5 + 0.5;
      let p: number;
      if (kind === 'palm') p = fertile * 1.4 * (y < 40 ? 1 : 0.15);
      else if (kind === 'tree') p = (0.25 + n) * (y < 120 ? 0.8 : 0.3);
      else if (kind === 'shrub') p = 0.35 + n * 0.8;
      else if (kind === 'tuft') p = fertile * 1.2 + n * 0.3;
      else p = 0.25 + (1 - normal.y) * 2.5 + (y > 60 ? 0.5 : 0);
      if (rand() > p) return false;
      const scaleBase: Record<Kind, [number, number]> = {
        palm: [0.8, 1.25],
        tree: [0.75, 1.3],
        shrub: [0.7, 1.6],
        tuft: [0.7, 1.4],
        rock: [0.4, 2.6],
        reed: [1, 1],
      };
      const [s0, s1] = scaleBase[kind];
      const scale = s0 + Math.pow(rand(), kind === 'rock' ? 2.2 : 1) * (s1 - s0);
      placements[kind].push({ x, y, z, scale, rotY: rand() * Math.PI * 2, tilt: (rand() - 0.5) * (kind === 'rock' ? 0.5 : 0.08) });
      return true;
    };

    for (const kind of KINDS) {
      const want = counts[kind];
      let attempts = 0;
      while (placements[kind].length < want && attempts < want * 30) {
        attempts++;
        // Palms and tufts cluster near the river and the settlement edge.
        let x: number;
        let z: number;
        if (kind === 'reed' || ((kind === 'palm' || kind === 'tuft') && rand() < 0.6)) {
          const p = RIVER.points;
          const i = Math.floor(rand() * (p.length - 1));
          const t = rand();
          const side = rand() < 0.5 ? -1 : 1;
          const off = kind === 'reed' ? RIVER.halfWidth * (0.7 + rand() * 0.8) : RIVER.halfWidth * 1.3 + Math.pow(rand(), 1.5) * 90;
          const ax = p[i][0] + (p[i + 1][0] - p[i][0]) * t;
          const az = p[i][1] + (p[i + 1][1] - p[i][1]) * t;
          const dx = p[i + 1][0] - p[i][0];
          const dz = p[i + 1][1] - p[i][1];
          const len = Math.hypot(dx, dz) || 1;
          const loose = kind === 'reed' ? 4 : 20;
          x = ax + (-dz / len) * off * side + (rand() - 0.5) * loose;
          z = az + (dx / len) * off * side + (rand() - 0.5) * loose;
        } else if (kind === 'palm' && rand() < 0.5) {
          const a = rand() * Math.PI * 2;
          const d = 80 + rand() * 90;
          x = SETTLEMENT.center[0] + Math.cos(a) * d;
          z = SETTLEMENT.center[1] + Math.sin(a) * d;
        } else if ((kind === 'tree' || kind === 'shrub') && placements[kind].length > 12 && rand() < 0.55) {
          // Groves: grow next to one that already stands.
          const near = placements[kind === 'shrub' && rand() < 0.5 ? 'tree' : kind];
          const p = near[Math.floor(rand() * near.length)];
          const a = rand() * Math.PI * 2;
          const d = 4 + rand() * 14;
          x = p.x + Math.cos(a) * d;
          z = p.z + Math.sin(a) * d;
        } else {
          const a = rand() * Math.PI * 2;
          const d = Math.sqrt(rand()) * 780;
          x = Math.cos(a) * d;
          z = Math.sin(a) * d;
        }
        tryPlace(kind, x, z);
      }
    }

    for (const p of opts.palms ?? []) placements.palm.push({ ...p, tilt: 0 });

    // Obstacles for trunks and large rocks (courtyard palms already have theirs).
    const ownPalms = placements.palm.length - (opts.palms?.length ?? 0);
    placements.palm.forEach((p, i) => {
      if (i < ownPalms) this.obstacles.push({ kind: 'circle', space: 'world', x: p.x, z: p.z, r: 0.45 * p.scale, yMin: p.y - 1, yMax: p.y + 9 });
    });
    for (const p of placements.tree) this.obstacles.push({ kind: 'circle', space: 'world', x: p.x, z: p.z, r: 0.55 * p.scale, yMin: p.y - 1, yMax: p.y + 6 });
    for (const p of placements.rock) {
      if (p.scale > 1.1) this.obstacles.push({ kind: 'circle', space: 'world', x: p.x, z: p.z, r: 0.9 * p.scale, yMin: p.y - 1, yMax: p.y + p.scale });
    }

    // Materials. Leaves are cut out of the atlas; alpha-to-coverage smooths their edges.
    const low = q.level === 'low';
    this.leafTexture = createLeafTexture(low ? 256 : 512);
    const leafy = (strength: number, height: number, palm = false): MeshStandardMaterial => {
      const m = new MeshStandardMaterial({ vertexColors: true, map: this.leafTexture, roughness: 0.82, side: DoubleSide, alphaTest: 0.42, alphaToCoverage: !low });
      m.onBeforeCompile = plantShader(u, strength, height, true, palm && !low);
      this.materials.push(m);
      return m;
    };
    const palmMat = leafy(1.1, 9, true);
    const treeMat = leafy(0.4, 7);
    const shrubMat = leafy(0.16, 1.3);
    const tuftMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: DoubleSide });
    tuftMat.onBeforeCompile = plantShader(u, 0.3, 0.8, true);
    const reedMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: DoubleSide });
    reedMat.onBeforeCompile = plantShader(u, 0.32, 2.2, true);
    const rockMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.93 });
    rockMat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      Object.assign(shader.uniforms, { uRockTex: u.uRockTex, uWetness: u.uWetness });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRockP;\nvarying vec3 vRockN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRockP = (instanceMatrix * vec4(transformed, 1.0)).xyz;\nvRockN = normalize(mat3(instanceMatrix) * normal);');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D uRockTex;\nuniform float uWetness;\nvarying vec3 vRockP;\nvarying vec3 vRockN;\nvec3 rockBump;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
{
  vec3 an = pow(abs(normalize(vRockN)), vec3(3.0));
  an /= an.x + an.y + an.z;
  vec4 rx = texture2D(uRockTex, vRockP.zy * 0.27);
  vec4 ry = texture2D(uRockTex, vRockP.xz * 0.27);
  vec4 rz = texture2D(uRockTex, vRockP.xy * 0.27);
  vec4 r = rx * an.x + ry * an.y + rz * an.z;
  diffuseColor.rgb *= (0.45 + r.b * 1.05) * mix(0.6, 1.0, r.a) * mix(1.0, 0.62, uWetness);
  rockBump = vec3(0.0, rx.g - 0.5, rx.r - 0.5) * an.x + vec3(ry.r - 0.5, 0.0, ry.g - 0.5) * an.y + vec3(rz.r - 0.5, rz.g - 0.5, 0.0) * an.z;
}`,
        )
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(normal + mat3(viewMatrix) * rockBump * 1.3);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.5, uWetness);');
    };
    this.materials.push(tuftMat, reedMat, rockMat);

    interface Look {
      kind: Kind;
      geos: BufferGeometry[];
      /** The same plants with less detail, for the distance. */
      far?: BufferGeometry[];
      mat: MeshStandardMaterial;
      cast: boolean;
    }
    const looks: Look[] = [
      { kind: 'palm', geos: [buildPalm(low ? 13 : q.level === 'high' ? 34 : 26)], ...(low ? {} : { far: [buildPalm(14, true)] }), mat: palmMat, cast: q.shadows },
      { kind: 'tree', geos: low ? [buildTree(70, 0)] : [buildTree(150, 0), buildTree(150, 1)], ...(low ? {} : { far: [buildTree(64, 0), buildTree(64, 1)] }), mat: treeMat, cast: q.shadows },
      { kind: 'shrub', geos: [low ? buildShrub(44, 0.64) : buildShrub()], ...(low ? {} : { far: [buildShrub(40, 0.68)] }), mat: shrubMat, cast: q.shadows && q.level === 'high' },
      { kind: 'tuft', geos: [buildTuft(low ? 7 : 11)], mat: tuftMat, cast: false },
      { kind: 'reed', geos: [buildReeds(low ? 9 : 18)], ...(low ? {} : { far: [buildReeds(8)] }), mat: reedMat, cast: q.shadows && q.level === 'high' },
      { kind: 'rock', geos: [buildRock(low ? 1 : 3)], ...(low ? {} : { far: [buildRock(1)] }), mat: rockMat, cast: q.shadows },
    ];

    const m4 = new Matrix4();
    const quat = new Quaternion();
    const euler = new Euler();
    const pos = new Vector3();
    const scl = new Vector3();
    const tint = new Color();

    for (const k of looks) {
      this.geometries.push(...k.geos, ...(k.far ?? []));
      const bodies = k.geos.map((g) => (k.kind === 'tuft' || k.kind === 'reed' ? [] : layers(g)));
      // Bucket into chunks, one per variant.
      const buckets = new Map<string, Placement[]>();
      placements[k.kind].forEach((p, i) => {
        const key = `${i % k.geos.length},${Math.floor(p.x / CHUNK)},${Math.floor(p.z / CHUNK)}`;
        let b = buckets.get(key);
        if (!b) buckets.set(key, (b = []));
        b.push(p);
      });
      for (const [key, list] of buckets) {
        const variant = Number(key.split(',')[0]);
        const mesh = new InstancedMesh(k.geos[variant], k.mat, list.length);
        list.forEach((p, i) => {
          euler.set(p.tilt, p.rotY, p.tilt * 0.5);
          quat.setFromEuler(euler);
          // Sink slightly so bases never float on sloped ground.
          pos.set(p.x, p.y - (k.kind === 'rock' ? 0.28 * p.scale : 0.12), p.z);
          const v = worldNoise.noise(p.x * 0.05, p.z * 0.05) * 0.5 + 0.5;
          const squash = 0.9 + worldNoise.noise(p.x * 0.9, p.z * 0.9) * 0.14;
          scl.set(p.scale, p.scale * (k.kind === 'palm' ? 1 : squash), p.scale * (k.kind === 'rock' ? 0.75 + v * 0.5 : 1));
          m4.compose(pos, quat, scl);
          mesh.setMatrixAt(i, m4);
          const [c, s] = [Math.cos(p.rotY), Math.sin(p.rotY)];
          for (const b of bodies[variant]) {
            const [lx, lz] = [b.x * scl.x, b.z * scl.z];
            // Leaning, its upper parts are a little to the side.
            const lean = Math.abs(p.tilt) * b.top * scl.y;
            this.solids.push({ kind: 'circle', space: 'world', x: p.x + lx * c + lz * s, z: p.z - lx * s + lz * c, r: b.r * Math.max(scl.x, scl.z) + lean, yMin: pos.y + b.from * scl.y, yMax: pos.y + b.top * scl.y });
          }
          // Per-instance tint for natural variety.
          tint.setRGB(0.8 + v * 0.36, 0.84 + v * 0.24, 0.78 + (1 - v) * 0.24);
          mesh.setColorAt(i, tint);
        });
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingSphere();
        mesh.castShadow = k.cast;
        castAsSheet(mesh);
        mesh.receiveShadow = true;
        mesh.name = `veg-${k.kind}`;
        this.object.add(mesh);
        let far: InstancedMesh | null = null;
        if (k.far) {
          // Same places, same tints: only the shape is simpler.
          far = new InstancedMesh(k.far[variant], k.mat, list.length);
          far.instanceMatrix.copy(mesh.instanceMatrix);
          far.instanceMatrix.needsUpdate = true;
          far.instanceColor = mesh.instanceColor;
          far.boundingSphere = mesh.boundingSphere;
          far.castShadow = k.cast;
          castAsSheet(far);
          far.receiveShadow = true;
          far.name = `${mesh.name}-far`;
          far.visible = false;
          this.object.add(far);
        }
        const ball = mesh.boundingSphere!;
        this.patches.push({ near: mesh, far, x: ball.center.x, z: ball.center.z, r: ball.radius, top: Math.max(...list.map((p) => p.y)), share: sinkShare(ball.center.x, ball.center.z) });
      }
    }

    this.grass = q.grassCount > 0 ? new Grass(q.grassCount, u) : null;
    if (this.grass) this.object.add(this.grass.mesh);

    const ground = opts.ground;
    this.pebbles = ground
      ? new Pebbles({
          uniforms: u,
          level: q.level,
          ground: (x, z) => ground.surface(x, z),
          much: (x, z) => {
            const dx = x - ARK_SITE.center[0];
            const dz = z - ARK_SITE.center[1];
            const hull = Math.abs(dx * SITE_COS - dz * SITE_SIN) < ARK.beam / 2 + 0.5 && Math.abs(dx * SITE_SIN + dz * SITE_COS) < ARK.length / 2 + 0.5;
            // The far hills sink as the flood rises: loose stones would be left hanging.
            return hull || inClearing(x, z) || Math.hypot(x, z) > 600 || Math.hypot(x - SON_HILL.center[0], z - SON_HILL.center[1]) < 160 ? 0 : ground.stonyAt(x, z);
          },
          dark: new Color().setHex(0x5b5148),
          pale: new Color().setHex(0xb0a18c),
          finish: (m) => {
            const before = m.onBeforeCompile;
            m.onBeforeCompile = (shader, renderer) => {
              before.call(m, shader, renderer);
              shader.uniforms.uWetness = u.uWetness;
              shader.fragmentShader = shader.fragmentShader.replace('uniform sampler2D uNoiseTex;', 'uniform sampler2D uNoiseTex;\nuniform float uWetness;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\ndiffuseColor.rgb *= mix(1.0, 0.55, uWetness);\nroughnessFactor = mix(roughnessFactor, 0.4, uWetness);');
            };
          },
        })
      : null;
    if (this.pebbles) this.object.add(this.pebbles.object);
  }

  update(ctx: FrameContext): void {
    // Animation is entirely in the vertex shaders.
    this.grass?.update(ctx);
    this.pebbles?.update(ctx.camera.position);
    const cam = ctx.camera.position;
    const sink = landSink(ctx.env);
    for (const p of this.patches) {
      const down = sink * p.share;
      p.near.position.y = -down;
      if (p.far) p.far.position.y = -down;
      const seen = ctx.env.waterLevel < p.top - down + DROWNED || cam.y < ctx.env.waterLevel;
      const d = Math.hypot(cam.x - p.x, cam.z - p.z) - p.r;
      // A little slack, so that a patch on the edge does not flicker between the two.
      const distant = !!p.far && d > (p.near.visible ? FAR + 12 : FAR);
      p.near.visible = seen && !distant;
      if (p.far) p.far.visible = seen && distant;
    }
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.leafTexture.dispose();
    this.grass?.dispose();
    this.pebbles?.dispose();
    this.geometries.length = 0;
    this.materials.length = 0;
    this.patches.length = 0;
    this.object.clear();
  }
}

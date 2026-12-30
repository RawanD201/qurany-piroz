/**
 * The camps (all layouts, tent forms and numbers are RECONSTRUCTION):
 *   - the believers' camp between Mount Sal' and the trench (env.camp), with
 *     a few fires, and guard fires along the bank (env.guards),
 *   - the confederate camps on the plain: the Quraysh and their allies on the
 *     lower, western side; Ghatafan and their allies on the upper, eastern side
 *     (env.camps), with horses, camels, banners, cooking fires and pots.
 *
 * The great wind (Quran 33:9) is shown only through its effects, following the
 * reports (Ibn Ishaq; Sahih Muslim 1788): tents shake and are blown down
 * (env.collapse), pots tip over, fires go out (env.fireOut), animals are
 * restless. Then the tents are struck and the camps empty (env.withdraw),
 * leaving ash and trampled ground (env.remains). No fighting is shown.
 *
 * Tent pitching, flapping, falling and striking happen in the vertex shader
 * from per-instance thresholds, so every state is a pure function of the env.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3,
  UniformsLib,
  UniformsUtils,
  type IUniform,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { turned } from './turned';
import type { EnvState, FrameContext, Interactable, Obstacle, QualityProfile, SceneModule } from '../core/types';
import type { Shape } from '../controls/solid/bodies';
import { spread, type Place } from '../controls/solid/crowd';
import { Solids } from '../controls/solid/solids';
import { createEnv } from '../core/env';
import type { SharedUniforms } from '../core/uniforms';
import { mulberry32, smoothstep } from '../core/math';
import { BELIEVERS_CAMP, GHATAFAN_CAMP, PATHS, QURAYSH_CAMP, RAMPS, SAL, TRENCH, isDug, trenchZ } from './layout';
import { bedEdge, harraMask, hillAt, terrainHeight } from './terrainHeight';
import { buildCamel, buildHorse } from './animals';
import { patchSurface } from './shaders';
import { tint } from './geo';

export interface CampsOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

type XZ = [number, number];

/** Tents by kind: width, length and height at scale 1 (m). */
type Size = readonly [w: number, l: number, h: number];
const OWN_SIZES: readonly Size[] = [[2.4, 3.0, 1.7], [2.2, 2.8, 1.6], [2.6, 3.2, 1.8]];
const QURAYSH_SIZES: readonly Size[] = [[3.0, 3.8, 2.1], [3.2, 4.2, 2.2], [2.8, 3.6, 2.0]];
const PAVILION: readonly [r: number, h: number] = [3.2, 3.4];
const BLACK_TENT: Size = [3.6, 6.4, 1.8];

/** The room a tethered horse and a camel take up, standing or lying down: circles along the body. */
const HORSE: Shape = [[-0.75, 0.42], [0, 0.46], [0.7, 0.42], [1.3, 0.36]];
const CAMEL: Shape = [[-0.8, 0.46], [0, 0.5], [0.8, 0.44], [1.5, 0.34]];

// ---------------------------------------------------------------------------
// Geometry helpers (every part carries a colour and a "cloth" weight)
// ---------------------------------------------------------------------------

function part(g: BufferGeometry, hex: number | Color, cloth: number): BufferGeometry {
  if (g.getAttribute('uv')) g.deleteAttribute('uv');
  const ng = g.index ? g.toNonIndexed() : g;
  if (ng !== g) g.dispose();
  const c = typeof hex === 'number' ? new Color().setHex(hex) : hex;
  const n = ng.getAttribute('position').count;
  const col = new Float32Array(n * 3);
  const cl = new Float32Array(n).fill(cloth);
  for (let i = 0; i < n; i++) {
    col[i * 3] = c.r;
    col[i * 3 + 1] = c.g;
    col[i * 3 + 2] = c.b;
  }
  ng.setAttribute('color', new BufferAttribute(col, 3));
  ng.setAttribute('aCloth', new BufferAttribute(cl, 1));
  if (!ng.getAttribute('normal')) ng.computeVertexNormals();
  return ng;
}

function tri(points: number[][]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(points.flat()), 3));
  g.computeVertexNormals();
  return g;
}

function pole(x: number, y0: number, y1: number, z: number, r: number, hex: number): BufferGeometry {
  const g = new CylinderGeometry(r, r, y1 - y0, 5);
  g.translate(x, (y0 + y1) / 2, z);
  return part(g, hex, 0);
}

function merge(parts: BufferGeometry[]): BufferGeometry {
  const g = mergeGeometries(parts)!;
  for (const p of parts) p.dispose();
  g.computeBoundingSphere();
  return g;
}

/** An A-frame tent of woven cloth (local +Z along the ridge). */
function ridgeTent(cloth: number, w: number, l: number, h: number): BufferGeometry {
  const hw = w / 2;
  const hl = l / 2;
  const parts: BufferGeometry[] = [];
  // Two roof slopes, split along the length so they can ripple.
  const n = 4;
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const z0 = -hl + (i / n) * l;
      const z1 = -hl + ((i + 1) / n) * l;
      const pts = [
        [0, h, z0], [s * hw, 0, z0], [0, h, z1],
        [0, h, z1], [s * hw, 0, z0], [s * hw, 0, z1],
      ];
      if (s < 0) for (let k = 0; k < pts.length; k += 3) [pts[k + 1], pts[k + 2]] = [pts[k + 2], pts[k + 1]];
      parts.push(part(tri(pts), tint(cloth, s > 0 ? 1 : 0.86), 1));
    }
  }
  // Back wall; the front is left open with its flaps tied back.
  parts.push(part(tri([[-hw, 0, -hl], [0, h, -hl], [hw, 0, -hl]]), tint(cloth, 0.78), 1));
  parts.push(part(tri([[0, h, hl], [-hw * 0.55, h * 0.45, hl + 0.25], [-hw, 0, hl]]), tint(cloth, 0.8), 1));
  parts.push(part(tri([[0, h, hl], [hw, 0, hl], [hw * 0.55, h * 0.45, hl + 0.25]]), tint(cloth, 0.8), 1));
  parts.push(pole(0, 0, h + 0.15, hl, 0.04, 0x5a4330));
  parts.push(pole(0, 0, h + 0.15, -hl, 0.04, 0x5a4330));
  return merge(parts);
}

/** A low, wide tent of black goat hair on several poles, its long front side open. */
function blackTent(w: number, l: number, h: number): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const cols = 6;
  const rows = 3;
  const roof: number[][] = [];
  const sag = (u: number, v: number) => h * (0.82 + 0.18 * Math.abs(Math.cos(u * Math.PI * 2))) - v * 0.25;
  const P = (i: number, j: number) => {
    const u = i / cols;
    const v = j / rows;
    return [(u - 0.5) * l, sag(u, v), (v - 0.5) * w];
  };
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const a = P(i, j);
      const b = P(i + 1, j);
      const c = P(i, j + 1);
      const d = P(i + 1, j + 1);
      roof.push(a, c, b, b, c, d);
    }
  }
  parts.push(part(tri(roof), 0x2b2522, 1));
  // Back wall hanging to the ground.
  const back: number[][] = [];
  for (let i = 0; i < cols; i++) {
    const a = P(i, rows);
    const b = P(i + 1, rows);
    back.push([a[0], 0, a[2]], a, [b[0], 0, b[2]], [b[0], 0, b[2]], a, b);
  }
  parts.push(part(tri(back), 0x241f1c, 1));
  // Side walls.
  for (const s of [0, cols]) {
    const side: number[][] = [];
    for (let j = 0; j < rows; j++) {
      const a = P(s, j);
      const b = P(s, j + 1);
      side.push([a[0], 0, a[2]], [b[0], 0, b[2]], a, a, [b[0], 0, b[2]], b);
    }
    parts.push(part(tri(side), 0x26211e, 1));
  }
  for (let i = 0; i <= cols; i += 2) parts.push(pole((i / cols - 0.5) * l, 0, sag(i / cols, 0.5) + 0.05, 0, 0.045, 0x4a3828));
  return merge(parts);
}

/** A round pavilion (qubba) of pale leather or cloth. */
function pavilion(hex: number, r: number, h: number): BufferGeometry {
  const prof: Array<[number, number]> = [[0.01, h], [r * 0.25, h * 0.92], [r * 0.85, h * 0.62], [r, h * 0.55], [r, 0.0]];
  const g = turned(prof, 14);
  const parts = [part(g, hex, 1), pole(0, h, h + 0.6, 0, 0.035, 0x5a4330)];
  return merge(parts);
}

/** A banner on a tall pole (the cloth flutters). */
function banner(hex: number): BufferGeometry {
  const cloth = new PlaneGeometry(1.4, 0.9, 6, 2);
  cloth.translate(0.72, 4.1, 0);
  const parts = [part(cloth, hex, 1), pole(0, 0, 4.7, 0, 0.04, 0x4f3b2a)];
  return merge(parts);
}

/** A cooking pot on three stones (tips over in the storm). */
function potGeo(): BufferGeometry {
  const prof: Array<[number, number]> = [[0.01, 0.12], [0.22, 0.14], [0.3, 0.3], [0.26, 0.5], [0.2, 0.55]];
  const parts = [part(turned(prof, 10), 0x2f2a26, 0.15)];
  for (let i = 0; i < 3; i++) {
    const s = new CylinderGeometry(0.11, 0.14, 0.18, 5);
    const a = (i / 3) * Math.PI * 2;
    s.translate(Math.cos(a) * 0.3, 0.09, Math.sin(a) * 0.3);
    parts.push(part(s, 0x5d5751, 0));
  }
  return merge(parts);
}

// ---------------------------------------------------------------------------
// Shaders
// ---------------------------------------------------------------------------

/** Per-material uniforms: pitched, blown down and struck (0..1). */
interface TentUniforms {
  uPitch: IUniform<number>;
  uFall: IUniform<number>;
  uStrike: IUniform<number>;
  uGust: IUniform<number>;
}

const TENT_HEADER = /* glsl */ `
attribute vec4 aTent;   // pitch threshold, fall threshold, strike threshold, seed
attribute float aYaw;
attribute float aCloth;
uniform float uPitch;
uniform float uFall;
uniform float uStrike;
uniform float uGust;
`;

const TENT_BODY = /* glsl */ `
{
  float btUp = smoothstep(aTent.x, aTent.x + 0.06, uPitch) * (1.0 - smoothstep(aTent.z, aTent.z + 0.05, uStrike));
  float btFall = smoothstep(aTent.y, aTent.y + 0.09, uFall);
  vec2 btW = length(uWind) > 0.001 ? normalize(uWind) : vec2(-1.0, 0.0);
  float cy = cos(aYaw);
  float sy = sin(aYaw);
  vec2 btD = vec2(btW.x * cy - btW.y * sy, btW.x * sy + btW.y * cy);
  float hgt = max(transformed.y, 0.0);
  // Cloth shakes with the storm (and flutters a little in any wind).
  float wob = sin(uTime * 11.0 + aTent.w * 40.0 + transformed.x * 3.1 + transformed.z * 2.3);
  float wob2 = sin(uTime * 17.0 + aTent.w * 23.0 + transformed.z * 4.0);
  float fl = aCloth * (1.0 - btFall * 0.6) * hgt * (uGust * (0.07 + 0.06 * wob) + 0.012 * wob2 * length(uWind));
  transformed.xz += btD * fl * 1.4 + vec2(wob2, wob) * fl * 0.6;
  // Blown down: the tent leans over downwind, sags and crumples.
  float ang = btFall * (0.85 + 0.3 * fract(aTent.w * 7.31));
  transformed.xz += btD * hgt * sin(ang) * 0.85;
  float crumple = 1.0 - btFall * (0.3 + 0.12 * sin(transformed.x * 2.7 + transformed.z * 1.9 + aTent.w * 9.0));
  transformed.y = hgt * cos(ang) * crumple + min(transformed.y, 0.0);
  // Not yet pitched / struck: packed away (grows quickly when pitched).
  transformed *= btUp;
}
`;

const FLAME_VERT = /* glsl */ `
attribute vec4 aFire;   // lit threshold, out threshold, strike threshold, seed
attribute float aSize;
uniform float uTime;
uniform float uLit;
uniform float uOut;
uniform float uStrike;
uniform vec2 uWind;
uniform float uGust;
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
void main() {
  vec3 center = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  float lit = smoothstep(aFire.x, aFire.x + 0.1, uLit) * (1.0 - smoothstep(aFire.y, aFire.y + 0.06, uOut)) * (1.0 - smoothstep(aFire.z, aFire.z + 0.05, uStrike));
  float flick = 0.85 + 0.15 * sin(uTime * (9.0 + aFire.w * 5.0) + aFire.w * 30.0) + uGust * 0.2 * sin(uTime * 23.0 + aFire.w * 11.0);
  float size = aSize * lit * flick;
  vec4 mv = viewMatrix * vec4(center, 1.0);
  vec2 q = position.xy;
  // Lean with the wind (in view space, approximately).
  vec3 wv = (viewMatrix * vec4(uWind.x, 0.0, uWind.y, 0.0)).xyz;
  mv.xy += vec2(q.x * size * 0.6, (q.y + 0.5) * size * 1.3);
  mv.xy += wv.xy * (q.y + 0.5) * size * (0.35 + uGust * 0.8);
  gl_Position = projectionMatrix * mv;
  vUv = q;
  vAlpha = lit;
  vSeed = aFire.w;
}
`;

const FLAME_FRAG = /* glsl */ `
uniform float uTime;
uniform float uNight;
varying vec2 vUv;
varying float vAlpha;
varying float vSeed;
void main() {
  vec2 p = vUv;
  float y = p.y + 0.5;
  float w = 0.5 * (1.0 - y) * (0.8 + 0.2 * sin(y * 9.0 - uTime * 12.0 + vSeed * 20.0));
  float shape = smoothstep(w, w * 0.4, abs(p.x)) * smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(0.65, 1.0, y));
  vec3 hot = vec3(1.0, 0.86, 0.45);
  vec3 warm = vec3(1.0, 0.42, 0.1);
  vec3 col = mix(hot, warm, smoothstep(0.1, 0.8, y + abs(p.x)));
  float a = shape * vAlpha * (0.55 + 0.45 * uNight);
  if (a < 0.01) discard;
  gl_FragColor = vec4(col * a * 1.6, a);
}
`;

const GLOW_VERT = /* glsl */ `
attribute vec4 aFire;
attribute float aSize;
uniform float uLit;
uniform float uOut;
uniform float uStrike;
uniform float uTime;
varying vec2 vUv;
varying float vAlpha;
void main() {
  float lit = smoothstep(aFire.x, aFire.x + 0.1, uLit) * (1.0 - smoothstep(aFire.y, aFire.y + 0.06, uOut)) * (1.0 - smoothstep(aFire.z, aFire.z + 0.05, uStrike));
  vec3 p = position * aSize * 6.0;
  vec4 w = instanceMatrix * vec4(p.x, 0.06, p.y, 1.0);
  gl_Position = projectionMatrix * viewMatrix * w;
  vUv = position.xy;
  vAlpha = lit * (0.9 + 0.1 * sin(uTime * 7.0 + aFire.w * 13.0));
}
`;

const GLOW_FRAG = /* glsl */ `
uniform float uNight;
varying vec2 vUv;
varying float vAlpha;
void main() {
  float r = length(vUv) * 2.0;
  float a = exp(-r * r * 4.0) * vAlpha * uNight * 0.55;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vec3(1.0, 0.55, 0.22) * a, a);
}
`;

/** A soft glow billboard that keeps a minimum size on screen, so far camp fires read at night. */
const HALO_VERT = /* glsl */ `
attribute vec4 aFire;
attribute float aSize;
uniform float uLit;
uniform float uOut;
uniform float uStrike;
uniform float uTime;
varying vec2 vUv;
varying float vAlpha;
void main() {
  vec3 center = (instanceMatrix * vec4(0.0, 0.9, 0.0, 1.0)).xyz;
  float lit = smoothstep(aFire.x, aFire.x + 0.1, uLit) * (1.0 - smoothstep(aFire.y, aFire.y + 0.06, uOut)) * (1.0 - smoothstep(aFire.z, aFire.z + 0.05, uStrike));
  vec4 mv = viewMatrix * vec4(center, 1.0);
  float dist = max(-mv.z, 1.0);
  float size = max(aSize * 2.4, dist * 0.011);
  mv.xy += position.xy * size;
  gl_Position = projectionMatrix * mv;
  vUv = position.xy;
  vAlpha = lit * (0.85 + 0.15 * sin(uTime * 6.0 + aFire.w * 17.0)) * smoothstep(8.0, 40.0, dist);
}
`;

const HALO_FRAG = /* glsl */ `
uniform float uNight;
varying vec2 vUv;
varying float vAlpha;
void main() {
  float r = length(vUv) * 2.0;
  float a = (exp(-r * r * 5.0) * 0.8 + exp(-r * r * 40.0) * 0.6) * vAlpha * uNight;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vec3(1.0, 0.62, 0.28) * a, a);
}
`;

const PATCH_VERT = /* glsl */ `
attribute float aKind;
varying vec2 vUv;
varying float vKind;
#include <fog_pars_vertex>
void main() {
  vec4 mvPosition = viewMatrix * modelMatrix * instanceMatrix * vec4(position.x, 0.0, position.y, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  vUv = position.xy;
  vKind = aKind;
  #include <fog_vertex>
}
`;

const PATCH_FRAG = /* glsl */ `
uniform float uOpacity;
varying vec2 vUv;
varying float vKind;
#include <fog_pars_fragment>
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  float r = length(vUv) * 2.0;
  float n = h21(floor(vUv * 18.0)) * 0.25;
  float a = smoothstep(1.0, 0.35, r + n) * uOpacity;
  if (a < 0.004) discard;
  // Ash (dark grey) where fires burned; trampled, scuffed earth where tents stood.
  vec3 col = mix(pow(vec3(0.42, 0.36, 0.3), vec3(2.2)), pow(vec3(0.12, 0.11, 0.1), vec3(2.2)), vKind);
  gl_FragColor = vec4(col, a * mix(0.55, 0.9, vKind));
  // These are screen colours: made linear, so that both ways of drawing show them alike.
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(2.2));
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

// ---------------------------------------------------------------------------
// Placement
// ---------------------------------------------------------------------------

interface Item {
  x: number;
  z: number;
  yaw: number;
  s: number;
  /** pitch, fall, strike thresholds and a seed. */
  th: [number, number, number, number];
  r: number;
}

function nearPath(x: number, z: number, clear: number): boolean {
  for (const p of PATHS) {
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, az] = p[i];
      const [bx, bz] = p[i + 1];
      const abx = bx - ax;
      const abz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / (abx * abx + abz * abz)));
      if (Math.hypot(x - (ax + abx * t), z - (az + abz * t)) < clear) return true;
    }
  }
  return false;
}

export class Camps implements SceneModule {
  readonly object = new Group();
  readonly interactables: Interactable[] = [];
  /** Fire positions of the confederate camps (smoke and embers in Effects). */
  readonly enemyFires: Vector3[] = [];
  /** Fire positions on the believers' side (smoke in Effects). */
  readonly ownFires: Vector3[] = [];
  /** Tents, fires, banners and animals, each while it is there. */
  readonly obstacles: Obstacle[] = [];
  private readonly solids: Solids;
  /** The state of the story, for what stands there only at times. */
  private env: Readonly<EnvState> = createEnv();
  private readonly enemyTents: Item[] = [];
  private readonly geometries: BufferGeometry[] = [];
  private readonly meshes: InstancedMesh[] = [];
  private readonly tentMats: Array<{ mat: MeshStandardMaterial; u: TentUniforms; side: 'own' | 'enemy' }> = [];
  private readonly fireMats: Array<{ flame: ShaderMaterial; glow: ShaderMaterial; halo: ShaderMaterial; side: 'own' | 'enemy' | 'guard' }> = [];
  private readonly animalMat: MeshStandardMaterial;
  private readonly hearthMat: MeshStandardMaterial;
  private readonly rotY = new Matrix4();
  private readonly animals: Array<{ mesh: InstancedMesh; list: readonly Item[]; base: Matrix4[] }> = [];
  private readonly remainsMat: ShaderMaterial;
  private ash: InstancedMesh | null = null;
  private readonly proxyMat = new MeshBasicMaterial({ visible: false });
  private readonly m4 = new Matrix4();
  private readonly q4 = new Quaternion();
  private readonly v3 = new Vector3();
  private readonly s3 = new Vector3();
  private readonly up = new Vector3(0, 1, 0);

  constructor(opts: CampsOptions) {
    this.object.name = 'camps';
    const q = opts.quality;
    const U = opts.uniforms;
    const rand = mulberry32(6271);
    const dens = q.crowdDensity;

    // ---- Materials -------------------------------------------------------------
    const tentMaterial = (side: 'own' | 'enemy'): MeshStandardMaterial => {
      const u: TentUniforms = { uPitch: { value: 0 }, uFall: { value: 0 }, uStrike: { value: 0 }, uGust: { value: 0 } };
      const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0, side: DoubleSide });
      patchSurface(mat, {
        uniforms: U,
        key: `bt-tent-${side}`,
        functions: '',
        albedo: 'thAlbedo = vec3(0.86 + 0.22 * bt_vnoise(vThWorld * vec3(2.0, 6.0, 2.0)));',
        bumpScale: 0,
        detailOctaves: 1,
        vertexHeader: TENT_HEADER,
        vertexBody: TENT_BODY,
        dustAmount: 0.45,
      });
      const prev = mat.onBeforeCompile;
      mat.onBeforeCompile = (shader, renderer) => {
        prev.call(mat, shader, renderer);
        Object.assign(shader.uniforms, u);
      };
      this.tentMats.push({ mat, u, side });
      return mat;
    };
    const ownMat = tentMaterial('own');
    const enemyMat = tentMaterial('enemy');

    this.animalMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
    this.hearthMat = new MeshStandardMaterial({ color: new Color().setHex(0x6e665d), roughness: 0.95, metalness: 0, side: DoubleSide });
    this.remainsMat = new ShaderMaterial({
      vertexShader: PATCH_VERT,
      fragmentShader: PATCH_FRAG,
      uniforms: UniformsUtils.merge([UniformsLib.fog, { uOpacity: { value: 0 } }]),
      transparent: true,
      depthWrite: false,
      fog: true,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
    });

    // ---- The believers' camp --------------------------------------------------------
    const own: Item[] = [];
    const C = BELIEVERS_CAMP;
    const target = Math.round(52 * (0.5 + 0.5 * dens));
    for (let i = 0; i < 3000 && own.length < target; i++) {
      const x = C.center[0] + (rand() * 2 - 1) * C.halfX;
      const z = C.center[1] + (rand() * 2 - 1) * C.halfZ;
      if (z < trenchZ(x) + TRENCH.bankOut + 6) continue;
      if (hillAt(x, z) > 0.1) continue;
      if (nearPath(x, z, 5)) continue;
      if (RAMPS.some((r) => Math.abs(x - r.x) < 14 && z < trenchZ(x) + 30)) continue;
      if (own.some((t) => Math.hypot(t.x - x, t.z - z) < 7)) continue;
      const s = 0.85 + rand() * 0.3;
      own.push({ x, z, yaw: Math.PI + (rand() - 0.5) * 0.6, s, th: [rand() * 0.8, 2, 2, rand()], r: 1.6 * s });
    }
    const ownTypes = [0xcdbfa6, 0xb9a888, 0x9c8d74].map((cloth, k) => ridgeTent(cloth, ...OWN_SIZES[k]));
    own.forEach((t, i) => this.pitched(t, OWN_SIZES[i % 3], 'own'));
    ownTypes.forEach((g, k) => this.addTents(g, ownMat, own.filter((_, i) => i % ownTypes.length === k), q.shadows));
    // Fires in the camp and guard fires along the bank.
    const ownFires: Item[] = [];
    for (let i = 0; i < 7; i++) {
      const t = own[Math.floor((i / 7) * own.length)];
      if (t) ownFires.push({ x: t.x + 4, z: t.z - 3, yaw: 0, s: 0.75, th: [rand() * 0.5, 2, 2, rand()], r: 0.5 });
    }
    const guardFires: Item[] = [];
    for (let x = TRENCH.x0 + 50; x < TRENCH.x1 - 40; x += 75 + rand() * 30) {
      if (!isDug(x, 20)) continue;
      const z = trenchZ(x) + TRENCH.bankOut + 4;
      guardFires.push({ x, z, yaw: 0, s: 0.65, th: [rand() * 0.6, 2, 2, rand()], r: 0.5 });
    }
    this.apart([...ownFires, ...guardFires], [[0, 0.8]]);
    for (const f of ownFires) this.hearth(f, () => this.env.camp > 0.1);
    for (const f of guardFires) this.hearth(f, () => this.env.guards > 0.1);
    this.addFires(ownFires, U, 'own');
    this.addFires(guardFires, U, 'guard');
    for (const f of [...ownFires, ...guardFires]) this.ownFires.push(new Vector3(f.x, terrainHeight(f.x, f.z), f.z));

    // ---- The confederate camps ---------------------------------------------------------
    const enemyTents = (camp: { center: readonly [number, number]; radius: number }, n: number, minGap: number, scale: [number, number]): Item[] => {
      const out: Item[] = [];
      for (let i = 0; i < n * 60 && out.length < n; i++) {
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * camp.radius;
        const x = camp.center[0] + Math.cos(a) * r;
        const z = camp.center[1] + Math.sin(a) * r * 0.8;
        if (harraMask(x, z) > 0.05 || bedEdge(x, z) < 14) continue;
        if (out.some((t) => Math.hypot(t.x - x, t.z - z) < minGap)) continue;
        const s = scale[0] + rand() * (scale[1] - scale[0]);
        // Tents nearer the camp's edge are pitched later (the columns keep arriving) and fall first.
        const edge = r / camp.radius;
        out.push({
          x,
          z,
          yaw: Math.atan2(camp.center[0] - x, camp.center[1] - z) + (rand() - 0.5) * 0.9,
          s,
          th: [Math.min(0.85, edge * 0.55 + rand() * 0.3), 0.05 + rand() * 0.8, rand() * 0.85, rand()],
          r: 1.9 * s,
        });
      }
      return out;
    };
    const quraysh = enemyTents(QURAYSH_CAMP, Math.round(72 * (0.55 + 0.45 * dens)), 9, [1.05, 1.5]);
    const ghatafan = enemyTents(GHATAFAN_CAMP, Math.round(58 * (0.55 + 0.45 * dens)), 10, [0.9, 1.3]);
    this.enemyTents.push(...quraysh, ...ghatafan);
    const qTypes = [0xd8c8a8, 0xb6977a, 0x8e6a55].map((cloth, k) => ridgeTent(cloth, ...QURAYSH_SIZES[k]));
    const pav = quraysh.splice(0, 4);
    quraysh.forEach((t, i) => this.pitched(t, QURAYSH_SIZES[i % 3], 'enemy'));
    for (const t of pav) this.pitched(t, [PAVILION[0] * 2, PAVILION[0] * 2, PAVILION[1]], 'enemy', true);
    for (const t of ghatafan) this.pitched(t, [BLACK_TENT[1], BLACK_TENT[0], BLACK_TENT[2]], 'enemy');
    qTypes.forEach((g, k) => this.addTents(g, enemyMat, quraysh.filter((_, i) => i % qTypes.length === k), q.shadows));
    this.addTents(pavilion(0xc9a985, ...PAVILION), enemyMat, pav, q.shadows);
    this.addTents(blackTent(...BLACK_TENT), enemyMat, ghatafan, q.shadows);
    // Banners near the middle of each camp.
    const banners: Item[] = [];
    for (const [camp, n] of [[QURAYSH_CAMP, 6], [GHATAFAN_CAMP, 3]] as const) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rand();
        const r = 18 + rand() * 35;
        banners.push({ x: camp.center[0] + Math.cos(a) * r, z: camp.center[1] + Math.sin(a) * r, yaw: rand() * 6.28, s: 1, th: [0.2 + rand() * 0.4, rand() * 0.6, 0.1 + rand() * 0.5, rand()], r: 0.2 });
      }
    }
    this.apart(banners, [[0, 0.5]]);
    for (const b of banners) {
      const y = terrainHeight(b.x, b.z);
      const when = () => this.pitchedNow(b);
      this.obstacles.push(
        { kind: 'circle', x: b.x, z: b.z, r: 0.08, top: y + 4.7, when },
        { kind: 'circle', x: b.x, z: b.z, r: 1.5, from: y + 3.5, top: y + 4.7, when },
      );
    }
    this.addTents(banner(0x7a2a1e), enemyMat, banners.filter((_, i) => i % 2 === 0), false);
    this.addTents(banner(0x2d2a26), enemyMat, banners.filter((_, i) => i % 2 === 1), false);
    // Cooking fires and pots.
    const fires: Item[] = [];
    const pots: Item[] = [];
    for (const [camp, n] of [[QURAYSH_CAMP, 24], [GHATAFAN_CAMP, 19]] as const) {
      for (let i = 0; i < n * 30 && fires.filter((f) => Math.hypot(f.x - camp.center[0], f.z - camp.center[1]) < camp.radius * 1.2).length < n; i++) {
        const a = rand() * Math.PI * 2;
        const r = Math.sqrt(rand()) * camp.radius * 0.95;
        const x = camp.center[0] + Math.cos(a) * r;
        const z = camp.center[1] + Math.sin(a) * r * 0.8;
        if (this.enemyTents.some((t) => Math.hypot(t.x - x, t.z - z) < 5)) continue;
        if (fires.some((f) => Math.hypot(f.x - x, f.z - z) < 14)) continue;
        const th: [number, number, number, number] = [rand() * 0.7, 0.05 + rand() * 0.85, rand() * 0.6, rand()];
        fires.push({ x, z, yaw: 0, s: 1, th, r: 0.6 });
        pots.push({ x: x + 0.1, z: z + 0.05, yaw: rand() * 6.28, s: 1, th: [th[0], 0.1 + rand() * 0.6, th[2], rand()], r: 0.4 });
      }
    }
    this.apart(fires, [[0, 0.95]]);
    fires.forEach((f, i) => {
      [pots[i].x, pots[i].z] = [f.x + 0.1, f.z + 0.05];
      this.hearth(f, () => this.env.camps > 0.1 && this.env.withdraw < 0.7);
    });
    this.addFires(fires, U, 'enemy');
    for (const f of fires) this.enemyFires.push(new Vector3(f.x, terrainHeight(f.x, f.z), f.z));
    this.addTents(potGeo(), enemyMat, pots, false);

    // ---- Animals --------------------------------------------------------------------
    const horseCoats = [0x5a3b28, 0x7a5236, 0x3b2a20, 0x8f7158, 0x6e5a4a];
    const camelCoat = [0xb08d63, 0xa2804f, 0xc09c72];
    const lines = (camp: { center: readonly [number, number]; radius: number }, n: number, off: XZ, yaw: number): Item[] => {
      const out: Item[] = [];
      for (let i = 0; i < n; i++) {
        const row = Math.floor(i / 12);
        const col = i % 12;
        const c = Math.cos(yaw);
        const s = Math.sin(yaw);
        const lx = (col - 5.5) * 2.1;
        const lz = row * 5.5;
        const x = camp.center[0] + off[0] + lx * c + lz * s;
        const z = camp.center[1] + off[1] - lx * s + lz * c;
        out.push({ x, z, yaw: yaw + (rand() - 0.5) * 0.3, s: 0.95 + rand() * 0.1, th: [Math.min(0.9, 0.3 + rand() * 0.5), 0, 0.15 + rand() * 0.7, rand()], r: 1.0 });
      }
      return out;
    };
    const scatter = (camp: { center: readonly [number, number]; radius: number }, n: number, inner: number): Item[] => {
      const out: Item[] = [];
      for (let i = 0; i < n * 40 && out.length < n; i++) {
        const a = rand() * Math.PI * 2;
        const r = camp.radius * (inner + rand() * (1.25 - inner));
        const x = camp.center[0] + Math.cos(a) * r;
        const z = camp.center[1] + Math.sin(a) * r * 0.85;
        if (harraMask(x, z) > 0.05 || bedEdge(x, z) < 14) continue;
        if (this.enemyTents.some((t) => Math.hypot(t.x - x, t.z - z) < 5)) continue;
        if (out.some((t) => Math.hypot(t.x - x, t.z - z) < 3.2)) continue;
        out.push({ x, z, yaw: rand() * 6.28, s: 0.9 + rand() * 0.2, th: [Math.min(0.9, 0.2 + rand() * 0.6), 0, 0.1 + rand() * 0.8, rand()], r: 1.2 });
      }
      return out;
    };
    const horses = [...lines(QURAYSH_CAMP, Math.round(36 * dens), [40, -95], 0.3), ...lines(GHATAFAN_CAMP, Math.round(24 * dens), [-60, -80], -0.4)];
    const kneel = [...scatter(QURAYSH_CAMP, Math.round(40 * dens), 0.85), ...scatter(GHATAFAN_CAMP, Math.round(48 * dens), 0.8)];
    const stand = [...scatter(QURAYSH_CAMP, Math.round(10 * dens), 1.0), ...scatter(GHATAFAN_CAMP, Math.round(12 * dens), 1.0)];
    this.apart(horses, HORSE);
    for (const a of horses) this.animal(a, HORSE, 2.15);
    this.apart([...kneel, ...stand], CAMEL);
    for (const a of kneel) this.animal(a, CAMEL, 1.6);
    for (const a of stand) this.animal(a, CAMEL, 2.5);
    horseCoats.forEach((coat, k) => this.addAnimals(buildHorse(coat), horses.filter((_, i) => i % horseCoats.length === k), q.shadows));
    camelCoat.forEach((coat, k) => {
      this.addAnimals(buildCamel(coat, true), kneel.filter((_, i) => i % camelCoat.length === k), q.shadows);
      this.addAnimals(buildCamel(coat, false), stand.filter((_, i) => i % camelCoat.length === k), q.shadows);
    });

    this.solids = new Solids(terrainHeight, this.obstacles);

    // ---- Remains: ash and trampled patches -------------------------------------------
    const patchGeo = new PlaneGeometry(1, 1);
    const kinds = new InstancedBufferAttribute(new Float32Array(fires.length + this.enemyTents.length), 1);
    patchGeo.setAttribute('aKind', kinds);
    this.geometries.push(patchGeo);
    const ash = new InstancedMesh(patchGeo, this.remainsMat, fires.length + this.enemyTents.length);
    let ai = 0;
    for (const f of fires) {
      this.m4.compose(this.v3.set(f.x, terrainHeight(f.x, f.z) + 0.03, f.z), this.q4.identity(), this.s3.set(3.4, 1, 3.4));
      kinds.setX(ai, 1);
      ash.setMatrixAt(ai++, this.m4);
    }
    for (const t of this.enemyTents) {
      this.m4.compose(this.v3.set(t.x, terrainHeight(t.x, t.z) + 0.02, t.z), this.q4.setFromAxisAngle(this.up, t.yaw), this.s3.set(t.s * 3.6, 1, t.s * 4.6));
      kinds.setX(ai, 0);
      ash.setMatrixAt(ai++, this.m4);
    }
    ash.count = ai;
    ash.renderOrder = 1;
    ash.frustumCulled = false;
    this.ash = ash;
    this.meshes.push(ash);
    this.object.add(ash);

    // ---- Pick proxies ----------------------------------------------------------------
    const cyl = new CylinderGeometry(1, 1, 1, 12);
    this.geometries.push(cyl);
    const proxy = (x: number, z: number, r: number, h: number): Mesh => {
      const p = new Mesh(cyl, this.proxyMat);
      p.position.set(x, terrainHeight(x, z) + h / 2, z);
      p.scale.set(r, h, r * 0.85);
      p.updateMatrixWorld();
      this.object.add(p);
      return p;
    };
    const ownProxy = new Mesh(cyl, this.proxyMat);
    ownProxy.position.set(C.center[0], terrainHeight(C.center[0], C.center[1]) + 1.5, C.center[1]);
    ownProxy.scale.set(C.halfX, 3, C.halfZ);
    ownProxy.updateMatrixWorld();
    this.object.add(ownProxy);
    this.interactables.push(
      {
        id: 'believers-camp',
        targets: [ownProxy],
        maxDistance: 320,
        isAvailable: (env) => env.camp > 0.4,
        anchor: (out) => {
          out.set(C.center[0] + 20, terrainHeight(C.center[0] + 20, C.center[1]) + 5, C.center[1]);
          return true;
        },
      },
      {
        id: 'mount-sal',
        targets: [proxy(SAL.center[0], SAL.center[1], SAL.rx * 0.75, SAL.height)],
        maxDistance: 900,
        isAvailable: () => true,
        anchor: (out) => {
          out.set(SAL.center[0], terrainHeight(SAL.center[0], SAL.center[1]) + 12, SAL.center[1]);
          return true;
        },
      },
      {
        id: 'quraysh-camp',
        targets: [proxy(QURAYSH_CAMP.center[0], QURAYSH_CAMP.center[1], QURAYSH_CAMP.radius, 5)],
        maxDistance: 900,
        isAvailable: (env) => env.camps > 0.3 || env.remains > 0.3,
        anchor: (out) => {
          out.set(QURAYSH_CAMP.center[0], terrainHeight(QURAYSH_CAMP.center[0], QURAYSH_CAMP.center[1]) + 9, QURAYSH_CAMP.center[1]);
          return true;
        },
      },
      {
        id: 'ghatafan-camp',
        targets: [proxy(GHATAFAN_CAMP.center[0], GHATAFAN_CAMP.center[1], GHATAFAN_CAMP.radius, 5)],
        maxDistance: 900,
        isAvailable: (env) => env.camps > 0.3 || env.remains > 0.3,
        anchor: (out) => {
          out.set(GHATAFAN_CAMP.center[0], terrainHeight(GHATAFAN_CAMP.center[0], GHATAFAN_CAMP.center[1]) + 9, GHATAFAN_CAMP.center[1]);
          return true;
        },
      },
    );
  }

  /** Moves things that would stand in a tent, a fire or one another a little aside. */
  private apart(list: readonly Item[], shape: Shape): void {
    // Whatever will ever stand there counts, also what is not there yet.
    const all = new Solids(terrainHeight, this.obstacles.map((o) => ({ ...o, when: undefined })));
    const places = list.map((p): Place => ({ at: [p.x, p.z], yaw: p.yaw, askew: 0, shape }));
    spread(places, all);
    list.forEach((p, i) => ([p.x, p.z] = places[i].at));
  }

  /** Whether the shader shows a confederate tent or banner standing. */
  private pitchedNow(t: Item): boolean {
    const { env } = this;
    return env.camps > t.th[0] + 0.01 && env.withdraw < t.th[2] + 0.04 && env.collapse < t.th[1] + 0.05;
  }

  /** A tent as an obstacle, standing or blown down. */
  private pitched(t: Item, [w, l, h]: Size, side: 'own' | 'enemy', round = false): void {
    const y = terrainHeight(t.x, t.z);
    const [halfX, halfZ] = [(w / 2) * t.s + 0.08, (l / 2 + (round ? 0 : 0.25)) * t.s + 0.05];
    const at = (more: number, top: number, when: () => boolean): Obstacle =>
      round
        ? { kind: 'circle', x: t.x, z: t.z, r: halfX + more, top: y + top, when }
        : { kind: 'box', x: t.x, z: t.z, halfX: halfX + more, halfZ: halfZ + more, yaw: t.yaw, top: y + top, when };
    if (side === 'own') {
      this.obstacles.push(at(0, h * t.s + 0.2, () => this.env.camp > t.th[0] + 0.01));
      return;
    }
    this.obstacles.push(
      at(0.12, h * t.s + (round ? 0.7 : 0.25), () => this.pitchedNow(t)),
      // Blown down it is a heap of cloth, leaning a little out on one side.
      at(0.3 * t.s, h * t.s * 0.62, () => this.env.camps > t.th[0] + 0.01 && this.env.withdraw < t.th[2] + 0.04 && this.env.collapse >= t.th[1] + 0.05),
    );
  }

  private hearth(f: Item, when: () => boolean): void {
    this.obstacles.push({ kind: 'circle', x: f.x, z: f.z, r: 0.72, top: terrainHeight(f.x, f.z) + 0.6, when });
  }

  private animal(a: Item, shape: Shape, high: number): void {
    const top = terrainHeight(a.x, a.z) + high * a.s;
    const when = () => this.env.camps > a.th[0] && this.env.withdraw < a.th[2];
    for (const [ahead, r] of shape) this.obstacles.push({ kind: 'circle', x: a.x + Math.sin(a.yaw) * ahead * a.s, z: a.z + Math.cos(a.yaw) * ahead * a.s, r: r * a.s, top, when });
  }

  private addTents(geo: BufferGeometry, mat: MeshStandardMaterial, list: readonly Item[], shadows: boolean): void {
    if (!list.length) {
      geo.dispose();
      return;
    }
    const th = new InstancedBufferAttribute(new Float32Array(list.length * 4), 4);
    const yaw = new InstancedBufferAttribute(new Float32Array(list.length), 1);
    const mesh = new InstancedMesh(geo, mat, list.length);
    list.forEach((t, i) => {
      this.m4.compose(this.v3.set(t.x, terrainHeight(t.x, t.z) - 0.03, t.z), this.q4.setFromAxisAngle(this.up, t.yaw), this.s3.setScalar(t.s));
      mesh.setMatrixAt(i, this.m4);
      th.setXYZW(i, t.th[0], t.th[1], t.th[2], t.th[3]);
      yaw.setX(i, t.yaw);
    });
    geo.setAttribute('aTent', th);
    geo.setAttribute('aYaw', yaw);
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    mesh.frustumCulled = false;
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    this.geometries.push(geo);
    this.meshes.push(mesh);
    this.object.add(mesh);
  }

  private addFires(list: readonly Item[], U: SharedUniforms, side: 'own' | 'enemy' | 'guard'): void {
    if (!list.length) return;
    const quad = new PlaneGeometry(1, 1);
    const disc = new PlaneGeometry(1, 1);
    const fire = new InstancedBufferAttribute(new Float32Array(list.length * 4), 4);
    const size = new InstancedBufferAttribute(new Float32Array(list.length), 1);
    list.forEach((f, i) => {
      fire.setXYZW(i, f.th[0], f.th[1], f.th[2], f.th[3]);
      size.setX(i, f.s);
    });
    for (const g of [quad, disc]) {
      g.setAttribute('aFire', fire);
      g.setAttribute('aSize', size);
      this.geometries.push(g);
    }
    const common = { uLit: { value: 0 }, uOut: { value: 0 }, uStrike: { value: 0 }, uGust: { value: 0 } };
    const flame = new ShaderMaterial({
      vertexShader: FLAME_VERT,
      fragmentShader: FLAME_FRAG,
      uniforms: { ...common, uTime: U.uTime, uWind: U.uWind, uNight: U.uNight },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const glow = new ShaderMaterial({
      vertexShader: GLOW_VERT,
      fragmentShader: GLOW_FRAG,
      uniforms: { uLit: common.uLit, uOut: common.uOut, uStrike: common.uStrike, uTime: U.uTime, uNight: U.uNight },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const halo = new ShaderMaterial({
      vertexShader: HALO_VERT,
      fragmentShader: HALO_FRAG,
      uniforms: { uLit: common.uLit, uOut: common.uOut, uStrike: common.uStrike, uTime: U.uTime, uNight: U.uNight },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    this.fireMats.push({ flame, glow, halo, side });
    const flames = new InstancedMesh(quad, flame, list.length);
    const glows = new InstancedMesh(disc, glow, list.length);
    const halos = new InstancedMesh(quad, halo, list.length);
    list.forEach((f, i) => {
      const y = terrainHeight(f.x, f.z);
      this.m4.makeTranslation(f.x, y + 0.05, f.z);
      flames.setMatrixAt(i, this.m4);
      glows.setMatrixAt(i, this.m4);
      halos.setMatrixAt(i, this.m4);
    });
    for (const m of [flames, glows, halos]) {
      m.frustumCulled = false;
      m.renderOrder = 5;
      this.meshes.push(m);
      this.object.add(m);
    }
    // A ring of hearth stones under each fire.
    // A low ring of hearth stones (open in the middle where the fire burns).
    const stones = new InstancedMesh(new CylinderGeometry(0.62, 0.7, 0.14, 9, 1, true), this.hearthMat, list.length);
    this.geometries.push(stones.geometry);
    list.forEach((f, i) => {
      this.m4.makeTranslation(f.x, terrainHeight(f.x, f.z) + 0.04, f.z);
      stones.setMatrixAt(i, this.m4);
    });
    this.meshes.push(stones);
    this.object.add(stones);
  }

  private addAnimals(geo: BufferGeometry, list: readonly Item[], shadows: boolean): void {
    if (!list.length) {
      geo.dispose();
      return;
    }
    const mesh = new InstancedMesh(geo, this.animalMat, list.length);
    const base: Matrix4[] = [];
    list.forEach((a, i) => {
      const m = new Matrix4().compose(new Vector3(a.x, terrainHeight(a.x, a.z), a.z), new Quaternion().setFromAxisAngle(this.up, a.yaw), new Vector3().setScalar(a.s));
      base.push(m);
      mesh.setMatrixAt(i, m);
    });
    mesh.frustumCulled = false;
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    this.geometries.push(geo);
    this.meshes.push(mesh);
    this.animals.push({ mesh, list, base });
    this.object.add(mesh);
  }

  /** Collision with whatever stands in the camps at that moment of the story. */
  blocked(x: number, z: number, r: number, env: Readonly<EnvState>): boolean {
    this.env = env;
    return this.solids.hit(x, z, r);
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    this.env = env;
    const gust = env.wind;
    for (const { u, side } of this.tentMats) {
      if (side === 'own') {
        u.uPitch.value = env.camp;
        u.uFall.value = 0;
        u.uStrike.value = 0;
        // The believers' side is sheltered by the hill in this reconstruction: lighter shaking.
        u.uGust.value = gust * 0.3;
      } else {
        u.uPitch.value = env.camps;
        u.uFall.value = env.collapse;
        u.uStrike.value = env.withdraw;
        u.uGust.value = gust;
      }
    }
    for (const { flame, glow, halo, side } of this.fireMats) {
      const lit = side === 'enemy' ? env.fires * smoothstep(0.1, 0.4, env.camps) : side === 'own' ? env.fires * env.camp : env.fires * env.guards;
      for (const m of [flame, glow, halo]) {
        m.uniforms.uLit.value = lit;
        m.uniforms.uOut.value = side === 'enemy' ? env.fireOut : 0;
        m.uniforms.uStrike.value = side === 'enemy' ? env.withdraw : 0;
      }
      flame.uniforms.uGust.value = side === 'enemy' ? gust : gust * 0.3;
    }
    // Animals: arrive with the camps, are restless in the storm, leave with the columns.
    const t = ctx.time;
    for (const grp of this.animals) {
      grp.list.forEach((a, i) => {
        const here = env.camps > a.th[0] && env.withdraw < a.th[2];
        if (!here) {
          this.m4.makeScale(0, 0, 0);
          grp.mesh.setMatrixAt(i, this.m4);
          return;
        }
        if (gust > 0.05) {
          const jitter = Math.sin(t * (2.5 + a.th[3] * 2) + a.th[3] * 40) * 0.25 * gust;
          this.m4.copy(grp.base[i]).multiply(this.rotY.makeRotationY(jitter));
          grp.mesh.setMatrixAt(i, this.m4);
        } else {
          grp.mesh.setMatrixAt(i, grp.base[i]);
        }
      });
      grp.mesh.instanceMatrix.needsUpdate = true;
    }
    this.remainsMat.uniforms.uOpacity.value = env.remains;
    if (this.ash) this.ash.visible = env.remains > 0.01;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.meshes) m.dispose();
    for (const { mat } of this.tentMats) mat.dispose();
    for (const { flame, glow, halo } of this.fireMats) {
      flame.dispose();
      glow.dispose();
      halo.dispose();
    }
    this.animalMat.dispose();
    this.hearthMat.dispose();
    this.remainsMat.dispose();
    this.proxyMat.dispose();
    this.object.clear();
  }
}

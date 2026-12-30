/**
 * Instanced plants: date palms, olive and terebinth trees, umbrella acacias,
 * sycamore figs, pomegranates, desert shrubs, grass tufts, reeds, vines and
 * grain clumps. Crowns sway in the shared wind. Grain responds to per-material
 * growth/ripeness uniforms (the fields of chapter 8) and dream glow.
 * (Palm, acacia, shrub and tuft builders adapted from the Thamud project.)
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import type { SharedUniforms } from '../../core/uniforms';
import { mulberry32 } from '../../core/math';
import type { Obstacle } from '../../controls/solid/solids';
import { GeoBuilder, tint } from './geo';
import { perPoint, smoothNormals } from '../../gfx/whole';

const SWAY = /* glsl */ `
#ifdef USE_INSTANCING
vec2 jjBase = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
#else
vec2 jjBase = vec2(0.0);
#endif
float jjHt = max(transformed.y, 0.0);
float jjK = jjHt * jjHt * SWAY_STIFF;
float jjPh = uTime * 1.3 + jjBase.x * 0.07 + jjBase.y * 0.05;
transformed.x += jjK * (0.6 * uWind.x + 0.25 * sin(jjPh) * length(uWind));
transformed.z += jjK * (0.6 * uWind.y + 0.25 * cos(jjPh * 0.8) * length(uWind));
`;

function frond(builder: GeoBuilder, len: number, droop: number, yaw: number, pitch: number, top: number, color: Color, ox = 0): void {
  const segs = 7;
  const pos: number[] = [];
  const dir = new Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const side = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const pts: Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = pitch - droop * t * t;
    pts.push(new Vector3(ox, top, 0).addScaledVector(dir, Math.cos(a) * len * t).add(new Vector3(0, Math.sin(a) * len * t, 0)));
  }
  for (let i = 0; i < segs; i++) {
    const t0 = i / segs;
    const t1 = (i + 1) / segs;
    const w0 = 0.55 * Math.sin(Math.PI * Math.min(1, t0 * 1.1 + 0.08));
    const w1 = 0.55 * Math.sin(Math.PI * Math.min(1, t1 * 1.1 + 0.08));
    const p0 = pts[i];
    const p1 = pts[i + 1];
    for (const s of [-1, 1]) {
      const e0 = p0.clone().addScaledVector(side, s * w0).add(new Vector3(0, w0 * 0.25, 0));
      const e1 = p1.clone().addScaledVector(side, s * w1).add(new Vector3(0, w1 * 0.25, 0));
      pos.push(p0.x, p0.y, p0.z, e0.x, e0.y, e0.z, p1.x, p1.y, p1.z);
      pos.push(p1.x, p1.y, p1.z, e0.x, e0.y, e0.z, e1.x, e1.y, e1.z);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  builder.add(g, color);
}

/** What a plant takes up, trunk and crown: a pile of discs, each as wide as whatever is at its height. */
function layers(g: BufferGeometry): Obstacle[] {
  const p = g.getAttribute('position');
  const H = 0.4;
  const wide: Array<[number, number, number, number]> = [];
  for (let i = 0; i < p.count; i += 3) {
    const ys = [p.getY(i), p.getY(i + 1), p.getY(i + 2)];
    for (let k = Math.max(0, Math.floor(Math.min(...ys) / H)); k <= Math.max(...ys) / H; k++) {
      const w = (wide[k] ??= [Infinity, -Infinity, Infinity, -Infinity]);
      for (let j = i; j < i + 3; j++) {
        w[0] = Math.min(w[0], p.getX(j));
        w[1] = Math.max(w[1], p.getX(j));
        w[2] = Math.min(w[2], p.getZ(j));
        w[3] = Math.max(w[3], p.getZ(j));
      }
    }
  }
  const out: Array<{ kind: 'circle'; x: number; z: number; r: number; from: number; top: number }> = [];
  wide.forEach(([x0, x1, z0, z1], k) => {
    const o = { kind: 'circle' as const, x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: Math.max(x1 - x0, z1 - z0) / 2, from: k * H, top: (k + 1) * H };
    const under = out[out.length - 1];
    if (under && under.top === o.from && Math.abs(under.r - o.r) < 0.25 * o.r && Math.hypot(under.x - o.x, under.z - o.z) < 0.3) {
      under.top = o.top;
      under.r = Math.max(under.r, o.r);
    } else out.push(o);
  });
  return out;
}

/** The finished plant, named for what it is. Grass and reeds give way, the others are solid. */
function named(b: GeoBuilder, name: string): BufferGeometry {
  const g = b.build()!;
  g.name = name;
  g.userData.solids = name === 'tuft' || name === 'reeds' ? [] : layers(g);
  return g;
}

function lumpy(r: number, detail: number, rand: () => number, sx: number, sy: number, sz: number): BufferGeometry {
  const g = new IcosahedronGeometry(r, detail);
  const p = g.getAttribute('position');
  const rough = perPoint(g, rand);
  for (let k = 0; k < p.count; k++) {
    const j = 0.8 + rough(k) * 0.4;
    p.setXYZ(k, p.getX(k) * j * sx, p.getY(k) * j * sy, p.getZ(k) * j * sz);
  }
  smoothNormals(g);
  return g;
}

export function buildPalm(seed: number, height = 8): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  const segs = 10;
  let x = 0;
  const lean = 0.03 + rand() * 0.04;
  for (let i = 0; i < segs; i++) {
    const y = (i + 0.5) * (height / segs);
    const r = 0.23 - (i / segs) * 0.06;
    x += lean * (height / segs) * (i / segs);
    b.cylinder(x, y, 0, r * 0.96, r, height / segs + 0.02, 7, tint(i % 2 ? 0x6e5a44 : 0x5d4b39, 0.95 + rand() * 0.1));
  }
  const green = [0x5d7536, 0x6b8340, 0x536b30];
  const n = 15;
  for (let i = 0; i < n; i++) {
    frond(b, 3.4 + rand() * 0.8, 1.4 + rand() * 0.6, (i / n) * Math.PI * 2 + rand() * 0.3, 0.45 + rand() * 0.55, height + 0.1, tint(green[i % 3], 0.9 + rand() * 0.2), x);
  }
  for (let i = 0; i < 4; i++) frond(b, 2.6, 0.6, rand() * 6.28, -1.0 - rand() * 0.3, height - 0.2, tint(0x8a6d45, 0.9 + rand() * 0.2), x);
  for (let i = 0; i < 3; i++) {
    const a = rand() * 6.28;
    const g = new IcosahedronGeometry(0.26, 1);
    g.scale(1, 1.5, 1);
    g.translate(x + Math.cos(a) * 0.42, height - 0.75, Math.sin(a) * 0.42);
    b.add(g, tint(i % 2 ? 0xb5672c : 0x9c4f22));
  }
  b.cylinder(x, height + 0.05, 0, 0.25, 0.2, 0.5, 7, 0x6b5a3a);
  return named(b, 'palm');
}

export function buildAcacia(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  const trunk = 0x4f3d2c;
  b.cylinder(0, 0.9, 0, 0.14, 0.2, 1.8, 6, trunk);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + rand();
    b.cylinder(Math.cos(a) * 0.55, 2.3, Math.sin(a) * 0.55, 0.06, 0.11, 1.5, 5, trunk, a, 0, 0.55);
  }
  for (let i = 0; i < 9; i++) {
    const a = rand() * 6.28;
    const r = Math.sqrt(rand()) * 2.0;
    const g = lumpy(1, 1, rand, 1.0 + rand() * 0.6, 0.38 + rand() * 0.2, 0.9 + rand() * 0.6);
    g.translate(Math.cos(a) * r, 2.85 + rand() * 0.55 - r * 0.08, Math.sin(a) * r);
    b.add(g, tint([0x5c6834, 0x67733b, 0x535f2e][i % 3], 0.85 + rand() * 0.3));
  }
  return named(b, 'acacia');
}

/** Olive / terebinth: a short gnarled trunk splitting into limbs, grey-green clumped crown. */
export function buildOlive(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  const bark = 0x5a4e40;
  b.cylinder(0, 0.6, 0, 0.22, 0.32, 1.2, 7, bark, 0, 0.08, 0.05);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + rand() * 0.8;
    b.cylinder(Math.cos(a) * 0.35, 1.6, Math.sin(a) * 0.35, 0.08, 0.15, 1.4, 6, bark, a, 0, 0.5 + rand() * 0.3);
  }
  const greens = [0x6b7350, 0x7a805c, 0x5f6848, 0x858a66];
  for (let i = 0; i < 12; i++) {
    const a = rand() * 6.28;
    const r = 0.4 + Math.sqrt(rand()) * 1.7;
    const g = lumpy(0.9 + rand() * 0.4, 1, rand, 1.1, 0.7, 1.1);
    g.translate(Math.cos(a) * r, 2.3 + rand() * 1.1, Math.sin(a) * r);
    b.add(g, tint(greens[i % 4], 0.85 + rand() * 0.3));
  }
  return named(b, 'olive');
}

/** Sycamore fig: a broad, dense, rounded crown on a thick trunk (Egyptian gardens). */
export function buildSycamore(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  const bark = 0x6a5c48;
  b.cylinder(0, 1.2, 0, 0.32, 0.45, 2.4, 8, bark);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + rand();
    b.cylinder(Math.cos(a) * 0.6, 2.9, Math.sin(a) * 0.6, 0.1, 0.2, 1.8, 6, bark, a, 0, 0.6);
  }
  const greens = [0x4f6a32, 0x5a7838, 0x46602c, 0x62803e];
  for (let i = 0; i < 16; i++) {
    const a = rand() * 6.28;
    const r = Math.sqrt(rand()) * 3.0;
    const g = lumpy(1.3 + rand() * 0.5, 1, rand, 1.1, 0.75, 1.1);
    g.translate(Math.cos(a) * r, 3.8 + rand() * 1.6 - r * 0.15, Math.sin(a) * r);
    b.add(g, tint(greens[i % 4], 0.85 + rand() * 0.3));
  }
  return named(b, 'sycamore');
}

/** Pomegranate: a small multi-stemmed tree with red fruit. */
export function buildPomegranate(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + rand();
    b.cylinder(Math.cos(a) * 0.15, 0.7, Math.sin(a) * 0.15, 0.04, 0.07, 1.4, 5, 0x5a4636, a, 0, 0.25);
  }
  for (let i = 0; i < 9; i++) {
    const a = rand() * 6.28;
    const r = Math.sqrt(rand()) * 0.9;
    const g = lumpy(0.45 + rand() * 0.2, 1, rand, 1, 0.85, 1);
    g.translate(Math.cos(a) * r, 1.6 + rand() * 0.6, Math.sin(a) * r);
    b.add(g, tint([0x4f6f30, 0x5b7a36, 0x45632a][i % 3], 0.9 + rand() * 0.2));
  }
  for (let i = 0; i < 7; i++) {
    const a = rand() * 6.28;
    const r = 0.5 + rand() * 0.5;
    const g = new IcosahedronGeometry(0.07, 1);
    g.translate(Math.cos(a) * r, 1.3 + rand() * 0.8, Math.sin(a) * r);
    b.add(g, tint(0xa3282a, 0.9 + rand() * 0.2));
  }
  return named(b, 'pomegranate');
}

export function buildShrub(seed: number, colors = [0x8c8c5e, 0x7a7d50, 0x9a9268, 0x84874f]): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  const n = 7;
  for (let i = 0; i < n; i++) {
    const g = lumpy(0.22 + rand() * 0.16, 0, rand, 1, 0.7, 1);
    const a = (i / n) * Math.PI * 2 + rand();
    const r = 0.15 + rand() * 0.35;
    g.translate(Math.cos(a) * r, 0.18 + rand() * 0.28, Math.sin(a) * r);
    b.add(g, tint(colors[i % colors.length], 0.9 + rand() * 0.3));
  }
  for (let i = 0; i < 5; i++) {
    const a = rand() * 6.28;
    b.cylinder(Math.cos(a) * 0.25, 0.3, Math.sin(a) * 0.25, 0.006, 0.014, 0.6, 3, 0x5d4e3c, a, 0.5 + rand() * 0.4, 0.2);
  }
  return named(b, 'shrub');
}

export function buildTuft(seed: number, tall: number, color: number, blades = 7): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  for (let i = 0; i < blades; i++) {
    const a = rand() * 6.28;
    b.cylinder(Math.cos(a) * 0.08, tall / 2, Math.sin(a) * 0.08, 0.004, 0.03, tall * (0.7 + rand() * 0.5), 3, tint(color, 0.85 + rand() * 0.3), a, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5);
  }
  return named(b, 'tuft');
}

/** Papyrus/reeds: tall stems with tufted heads. */
export function buildReeds(seed: number): BufferGeometry {
  const rand = mulberry32(seed);
  const b = new GeoBuilder();
  for (let i = 0; i < 9; i++) {
    const a = rand() * 6.28;
    const r = rand() * 0.35;
    const h = 1.6 + rand() * 1.2;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const tilt = (rand() - 0.5) * 0.25;
    b.cylinder(x, h / 2, z, 0.012, 0.02, h, 3, tint(0x6f7f3c, 0.9 + rand() * 0.2), a, tilt, tilt * 0.5);
    const head = new IcosahedronGeometry(0.16, 0);
    head.scale(1.2, 0.6, 1.2);
    head.translate(x + Math.sin(tilt) * h * 0.5, h, z);
    b.add(head, tint(0x7d8a45, 0.9 + rand() * 0.2));
  }
  return named(b, 'reeds');
}

/**
 * A clump of grain stalks (~0.3 m across) with ears. Vertices carry `aEar`
 * (1 on ears) so the shader can colour green/golden/dry and droop the ears.
 */
export function buildGrain(seed: number, stalks = 9, height = 1.0): BufferGeometry {
  const rand = mulberry32(seed);
  const parts: BufferGeometry[] = [];
  const b = new GeoBuilder();
  for (let i = 0; i < stalks; i++) {
    const a = rand() * 6.28;
    const r = Math.sqrt(rand()) * 0.15;
    const h = height * (0.8 + rand() * 0.35);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const tilt = (rand() - 0.5) * 0.2;
    b.cylinder(x, h / 2, z, 0.006, 0.01, h, 3, 0x6f8a3a, a, tilt, tilt * 0.4);
    const g = b.build()!;
    const n = g.getAttribute('position').count;
    g.setAttribute('aEar', new BufferAttribute(new Float32Array(n), 1));
    parts.push(g);
    const ear = new IcosahedronGeometry(0.03, 1);
    ear.scale(0.8, 2.6, 0.8);
    ear.translate(x + Math.sin(tilt) * h * 0.5, h + 0.06, z);
    b.add(ear, 0x86a043);
    const eg = b.build()!;
    eg.setAttribute('aEar', new BufferAttribute(new Float32Array(eg.getAttribute('position').count).fill(1), 1));
    parts.push(eg);
  }
  // Merge manually (GeoBuilder dropped the extra attribute when merging).
  let total = 0;
  for (const p of parts) total += p.getAttribute('position').count;
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  const colr = new Float32Array(total * 3);
  const ear = new Float32Array(total);
  let o = 0;
  for (const p of parts) {
    const n = p.getAttribute('position').count;
    if (!p.getAttribute('normal')) p.computeVertexNormals();
    pos.set(p.getAttribute('position').array as Float32Array, o * 3);
    nor.set(p.getAttribute('normal').array as Float32Array, o * 3);
    colr.set(p.getAttribute('color').array as Float32Array, o * 3);
    ear.set(p.getAttribute('aEar').array as Float32Array, o);
    o += n;
    p.dispose();
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('normal', new BufferAttribute(nor, 3));
  g.setAttribute('color', new BufferAttribute(colr, 3));
  g.setAttribute('aEar', new BufferAttribute(ear, 1));
  g.computeBoundingSphere();
  g.name = 'grain';
  return g;
}

// ---------------------------------------------------------------------------
// Instanced sets
// ---------------------------------------------------------------------------

export interface Placement {
  x: number;
  y: number;
  z: number;
  yaw: number;
  s: number;
}

const tmpM = new Matrix4();
const tmpQ = new Quaternion();
const tmpP = new Vector3();
const tmpS = new Vector3();
const UP = new Vector3(0, 1, 0);

export interface PlantMaterialOptions {
  uniforms: SharedUniforms;
  stiffness: number;
  key: string;
  doubleSide?: boolean;
  /** Optional growth (0..1): plants scale up from a sapling as it rises. */
  growth?: { value: number };
}

export function createPlantMaterial(o: PlantMaterialOptions): MeshStandardMaterial {
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0 });
  if (o.doubleSide) mat.side = DoubleSide;
  mat.customProgramCacheKey = () => `jj-plant-${o.key}${o.growth ? '-grow' : ''}`;
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uTime = o.uniforms.uTime;
    shader.uniforms.uWind = o.uniforms.uWind;
    if (o.growth) shader.uniforms.uGrowth = o.growth;
    shader.defines = { ...(shader.defines ?? {}), SWAY_STIFF: o.stiffness.toFixed(5) };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uTime;\nuniform vec2 uWind;${o.growth ? '\nuniform float uGrowth;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.growth ? 'transformed *= mix(0.3, 1.0, uGrowth);' : ''}\n${SWAY}`);
  };
  return mat;
}

/** One instanced mesh of a plant geometry placed at the given points. */
export function plantSet(geo: BufferGeometry, mat: MeshStandardMaterial, places: readonly Placement[], shadows: boolean): InstancedMesh {
  const mesh = new InstancedMesh(geo, mat, Math.max(1, places.length));
  places.forEach((p, i) => {
    tmpQ.setFromAxisAngle(UP, p.yaw);
    tmpM.compose(tmpP.set(p.x, p.y, p.z), tmpQ, tmpS.set(p.s, p.s, p.s));
    mesh.setMatrixAt(i, tmpM);
  });
  mesh.count = places.length;
  mesh.name = geo.name;
  mesh.castShadow = shadows;
  mesh.receiveShadow = shadows;
  mesh.computeBoundingSphere();
  return mesh;
}

/** Uniforms of a grain field material. */
export interface GrainUniforms {
  /** 0 bare, 1 full height. */
  uGrow: { value: number };
  /** 0 green, 1 golden ripe. */
  uRipe: { value: number };
  /** 0 healthy, 1 withered and dry. */
  uDry: { value: number };
  /** 0..1 dream glow. */
  uGlow: { value: number };
}

export function createGrainMaterial(U: SharedUniforms, glowColor = 0xffe6a0): { mat: MeshStandardMaterial; u: GrainUniforms } {
  const u: GrainUniforms = { uGrow: { value: 1 }, uRipe: { value: 0 }, uDry: { value: 0 }, uGlow: { value: 0 } };
  const glow = new Color().setHex(glowColor);
  const mat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 });
  mat.customProgramCacheKey = () => 'jj-grain';
  mat.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, u);
    shader.uniforms.uTime = U.uTime;
    shader.uniforms.uWind = U.uWind;
    shader.uniforms.uGlowColor = { value: glow };
    shader.defines = { ...(shader.defines ?? {}), SWAY_STIFF: '0.08' };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;\nuniform vec2 uWind;\nuniform float uGrow;\nuniform float uDry;\nattribute float aEar;\nvarying float vEar;\nvarying float vH;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vEar = aEar;
vH = transformed.y;
transformed.y *= mix(0.12, 1.0, uGrow);
// Dry ears droop and the stalks lean.
transformed.x += uDry * transformed.y * transformed.y * 0.25;
${SWAY}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uRipe;\nuniform float uDry;\nuniform float uGlow;\nuniform vec3 uGlowColor;\nvarying float vEar;\nvarying float vH;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
vec3 jjGreen = mix(vec3(0.16, 0.26, 0.06), vec3(0.24, 0.38, 0.09), vEar);
vec3 jjGold = mix(vec3(0.55, 0.42, 0.16), vec3(0.75, 0.56, 0.2), vEar);
vec3 jjDryC = mix(vec3(0.38, 0.3, 0.2), vec3(0.45, 0.36, 0.24), vEar);
diffuseColor.rgb = mix(mix(jjGreen, jjGold, uRipe), jjDryC, uDry) * (0.75 + 0.35 * clamp(vH, 0.0, 1.0));`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGlowColor * uGlow * (0.15 + 0.5 * vEar);');
  };
  return { mat, u };
}

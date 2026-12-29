/**
 * Particles and lights, all procedural:
 *   - dust: kicked up by the columns on the march, over the field during the
 *     encounter (which it deliberately veils — no detail is shown), and behind
 *     the Meccan force as it withdraws over the dune,
 *   - rain streaks around the viewer (8:11 "sent down water from the sky"),
 *   - the camp fires (flames and a glow on the ground),
 *   - the SYMBOLIC light that marks the Prophet's presence (a soft, vertical
 *     glow without any human form or features — an artistic convention, not a
 *     depiction and not a claim that he gave off light),
 *   - the SYMBOLIC light from above over the believers for the help promised in
 *     8:9 and 8:12 (pale shafts and slowly falling motes). The angels belong to
 *     the unseen and are not depicted; the UI labels this as a symbol.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LineSegments,
  Mesh,
  NormalBlending,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from 'three';
import type { EnvState, FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { clamp01, mulberry32, smoothstep } from '../core/math';
import { COLUMNS, FAR_CAMP, FIELD, FIRES, LINES, MECCA_ROAD, MEDINA_ROAD, ROUT_ROUTE, SHELTER, columnHead } from './layout';
import { terrainHeight } from './terrainHeight';

export interface EffectsOptions {
  quality: QualityProfile;
  uniforms: SharedUniforms;
  /** Where the symbolic light travels with the believers' column (returns false when the column is not out). */
  columnLight: (env: Readonly<EnvState>, out: Vector3) => boolean;
}

// ---------------------------------------------------------------------------
// Shaders
// ---------------------------------------------------------------------------

/** Camera-facing quads; per instance: centre, size (w, h), colour and alpha, shape. */
const SPRITE_VERT = /* glsl */ `
attribute vec3 aPos;
attribute vec2 aSize;
attribute vec4 aColor;
attribute float aShape;
varying vec2 vUv;
varying vec4 vColor;
varying float vShape;
uniform float uTime;
void main() {
  vec4 mv = viewMatrix * vec4(aPos, 1.0);
  vec2 q = position.xy;
  if (aShape > 1.5) {
    // Tall soft light: keep it upright on screen (cylindrical billboard).
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 right = normalize(vec3(camRight.x, 0.0, camRight.z) + 1e-5);
    vec3 world = aPos + right * q.x * aSize.x + vec3(0.0, q.y * aSize.y, 0.0);
    mv = viewMatrix * vec4(world, 1.0);
  } else {
    mv.xy += q * aSize;
  }
  gl_Position = projectionMatrix * mv;
  vUv = q;
  vColor = aColor;
  vShape = aShape;
}
`;

const SPRITE_FRAG = /* glsl */ `
varying vec2 vUv;
varying vec4 vColor;
varying float vShape;
uniform float uTime;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec2 p = vUv * 2.0;
  float a;
  if (vShape < 0.5) {
    // Round soft glow / dust puff.
    float r = length(p);
    a = exp(-r * r * 3.2);
  } else if (vShape < 1.5) {
    // Flame: teardrop, flickering.
    float y = p.y * 0.5 + 0.5;
    float w = mix(0.75, 0.05, y) * (0.85 + 0.15 * sin(uTime * 13.0 + y * 9.0));
    float x = p.x + 0.12 * sin(uTime * 9.0 + y * 7.0) * y;
    a = (1.0 - smoothstep(w * 0.5, w, abs(x))) * smoothstep(0.0, 0.15, y) * (1.0 - smoothstep(0.55, 1.0, y));
  } else if (vShape < 2.5) {
    // Tall soft light: a vertical glow, brightest low in its middle, without any form.
    float x = p.x;
    float y = p.y * 0.5 + 0.5;
    a = exp(-x * x * 5.0) * smoothstep(0.0, 0.25, y) * (1.0 - smoothstep(0.45, 1.0, y));
  } else {
    // Dust with ragged edges.
    float r = length(p);
    float n = vn(vUv * 3.0 + vColor.rg * 17.0 + uTime * 0.05);
    a = (1.0 - smoothstep(0.35, 1.0, r + (n - 0.5) * 0.5)) * 0.85;
  }
  a *= vColor.a;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vColor.rgb, a);
  // These are screen colours: made linear, so that both ways of drawing show them alike.
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(2.2));
  #include <colorspace_fragment>
}
`;

/** Shafts of soft light, vertical, turning about Y to face the camera; fade at top and bottom. */
const SHAFT_VERT = /* glsl */ `
attribute vec3 aPos;
attribute vec3 aParams; // width, height, phase
varying vec2 vUv;
varying float vPhase;
void main() {
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 right = normalize(vec3(camRight.x, 0.0, camRight.z) + 1e-5);
  vec3 world = aPos + right * position.x * aParams.x + vec3(0.0, (position.y + 0.5) * aParams.y, 0.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  vUv = vec2(position.x * 2.0, position.y + 0.5);
  vPhase = aParams.z;
}
`;

const SHAFT_FRAG = /* glsl */ `
varying vec2 vUv;
varying float vPhase;
uniform float uTime;
uniform float uAlpha;
uniform vec3 uColor;
void main() {
  float x = vUv.x;
  float y = vUv.y;
  float a = exp(-x * x * 3.0) * smoothstep(0.0, 0.18, y) * (1.0 - smoothstep(0.55, 1.0, y));
  a *= 0.75 + 0.25 * sin(uTime * 0.6 + vPhase + y * 4.0);
  a *= uAlpha;
  a = min(a, 0.22);
  if (a < 0.002) discard;
  gl_FragColor = vec4(uColor, a);
  // These are screen colours: made linear, so that both ways of drawing show them alike.
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(2.2));
  #include <colorspace_fragment>
}
`;

/** Rain streaks that stay put in the world while the viewer moves (wrapped around the camera). */
const RAIN_VERT = /* glsl */ `
attribute vec3 aSeed;
attribute float aEnd;
uniform float uTime;
uniform vec2 uWind;
varying float vEnd;
const float W = 46.0;
const float H = 26.0;
void main() {
  vec3 c = cameraPosition;
  float x = c.x + mod(aSeed.x * W - c.x, W) - W * 0.5;
  float z = c.z + mod(aSeed.y * W - c.z, W) - W * 0.5;
  float y = c.y + mod(aSeed.z * H - uTime * 9.0 - c.y, H) - H * 0.5;
  float len = 0.55;
  vec3 p = vec3(x + aEnd * uWind.x * 0.25, y + aEnd * len, z + aEnd * uWind.y * 0.25);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  vEnd = aEnd;
}
`;

const RAIN_FRAG = /* glsl */ `
uniform float uRain;
uniform vec3 uColor;
varying float vEnd;
void main() {
  gl_FragColor = vec4(uColor, uRain * (0.15 + 0.35 * vEnd));
  // These are screen colours: made linear, so that both ways of drawing show them alike.
  gl_FragColor.rgb = pow(max(gl_FragColor.rgb, vec3(0.0)), vec3(2.2));
  #include <colorspace_fragment>
}
`;

// ---------------------------------------------------------------------------

interface SpriteSet {
  mesh: Mesh;
  pos: InstancedBufferAttribute;
  size: InstancedBufferAttribute;
  color: InstancedBufferAttribute;
  shape: InstancedBufferAttribute;
  count: number;
}

const DUST_TAN = new Color(0.78, 0.66, 0.5);

export class Effects implements SceneModule {
  readonly object = new Group();
  private readonly materials: ShaderMaterial[] = [];
  private readonly geometries: BufferGeometry[] = [];
  private readonly dust: SpriteSet;
  private readonly glows: SpriteSet;
  private readonly dustSeeds: Float32Array;
  private readonly moteSeeds: Float32Array;
  private readonly shaftMat: ShaderMaterial;
  private readonly shafts: Mesh;
  private readonly shaftPos: InstancedBufferAttribute;
  private readonly rainMat: ShaderMaterial;
  private readonly rain: LineSegments;
  private readonly u: SharedUniforms;
  private readonly columnLight: EffectsOptions['columnLight'];
  private readonly dustColor = new Color();
  private readonly lightPos = new Vector3();
  private readonly tmp = new Vector3();
  private readonly xz: [number, number] = [0, 0];
  private readonly nDust: number;
  private readonly nMotes: number;
  /** Strength of the symbolic lights this frame (for audio and UI). */
  lightLevel = 0;
  supportLevel = 0;

  constructor(opts: EffectsOptions) {
    this.object.name = 'effects';
    this.u = opts.uniforms;
    this.columnLight = opts.columnLight;
    const q = opts.quality;
    const rand = mulberry32(88);

    // Dust (normal blending).
    this.nDust = q.dustCount;
    this.dust = this.spriteSet(this.nDust, false);
    this.dustSeeds = new Float32Array(this.nDust * 4);
    for (let i = 0; i < this.dustSeeds.length; i++) this.dustSeeds[i] = rand();
    for (let i = 0; i < this.nDust; i++) this.dust.shape.setX(i, 3);

    // Glows (additive): fires (flame + ground glow each), the light and its ground glow, motes.
    this.nMotes = q.level === 'low' ? 60 : 140;
    const nGlow = FIRES.length * 2 + 3 + this.nMotes;
    this.glows = this.spriteSet(nGlow, true);
    this.moteSeeds = new Float32Array(this.nMotes * 3);
    for (let i = 0; i < this.moteSeeds.length; i++) this.moteSeeds[i] = rand();

    // Shafts of light over the believers' lines.
    const shaftGeo = new InstancedBufferGeometry();
    const plane = new PlaneGeometry(1, 1);
    shaftGeo.index = plane.index;
    shaftGeo.setAttribute('position', plane.getAttribute('position'));
    const nShafts = 7;
    this.shaftPos = new InstancedBufferAttribute(new Float32Array(nShafts * 3), 3);
    this.shaftPos.setUsage(DynamicDrawUsage);
    const params = new InstancedBufferAttribute(new Float32Array(nShafts * 3), 3);
    for (let i = 0; i < nShafts; i++) params.setXYZ(i, 14 + rand() * 8, 80 + rand() * 30, rand() * 6.28);
    shaftGeo.setAttribute('aPos', this.shaftPos);
    shaftGeo.setAttribute('aParams', params);
    shaftGeo.instanceCount = nShafts;
    this.geometries.push(shaftGeo, plane);
    this.shaftMat = new ShaderMaterial({
      vertexShader: SHAFT_VERT,
      fragmentShader: SHAFT_FRAG,
      uniforms: { uTime: this.u.uTime, uAlpha: { value: 0 }, uColor: { value: new Color(1.0, 0.93, 0.78) } },
      transparent: true,
      depthWrite: false,
      // Normal blending keeps overlapping shafts from adding up to a glare.
      blending: NormalBlending,
      fog: false,
    });
    this.materials.push(this.shaftMat);
    this.shafts = new Mesh(shaftGeo, this.shaftMat);
    this.shafts.frustumCulled = false;
    this.shafts.renderOrder = 6;
    this.shafts.visible = false;
    this.object.add(this.shafts);

    // Rain.
    const nRain = q.rainCount;
    const rainGeo = new BufferGeometry();
    const seeds = new Float32Array(nRain * 2 * 3);
    const ends = new Float32Array(nRain * 2);
    for (let i = 0; i < nRain; i++) {
      const a = rand();
      const b = rand();
      const c = rand();
      seeds.set([a, b, c, a, b, c], i * 6);
      ends[i * 2] = 0;
      ends[i * 2 + 1] = 1;
    }
    rainGeo.setAttribute('position', new BufferAttribute(new Float32Array(nRain * 2 * 3), 3));
    rainGeo.setAttribute('aSeed', new BufferAttribute(seeds, 3));
    rainGeo.setAttribute('aEnd', new BufferAttribute(ends, 1));
    this.geometries.push(rainGeo);
    this.rainMat = new ShaderMaterial({
      vertexShader: RAIN_VERT,
      fragmentShader: RAIN_FRAG,
      uniforms: { uTime: this.u.uTime, uWind: this.u.uWind, uRain: { value: 0 }, uColor: { value: new Color(0.72, 0.76, 0.8) } },
      transparent: true,
      depthWrite: false,
    });
    this.materials.push(this.rainMat);
    this.rain = new LineSegments(rainGeo, this.rainMat);
    this.rain.frustumCulled = false;
    this.rain.visible = false;
    this.object.add(this.rain);
  }

  private spriteSet(count: number, additive: boolean): SpriteSet {
    const plane = new PlaneGeometry(1, 1);
    const g = new InstancedBufferGeometry();
    g.index = plane.index;
    g.setAttribute('position', plane.getAttribute('position'));
    const pos = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
    const size = new InstancedBufferAttribute(new Float32Array(count * 2), 2);
    const color = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    const shape = new InstancedBufferAttribute(new Float32Array(count), 1);
    for (const a of [pos, size, color, shape]) a.setUsage(DynamicDrawUsage);
    g.setAttribute('aPos', pos);
    g.setAttribute('aSize', size);
    g.setAttribute('aColor', color);
    g.setAttribute('aShape', shape);
    g.instanceCount = count;
    const mat = new ShaderMaterial({
      vertexShader: SPRITE_VERT,
      fragmentShader: SPRITE_FRAG,
      uniforms: { uTime: this.u.uTime },
      transparent: true,
      depthWrite: false,
      blending: additive ? AdditiveBlending : NormalBlending,
    });
    this.geometries.push(g, plane);
    this.materials.push(mat);
    const mesh = new Mesh(g, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = additive ? 5 : 4;
    this.object.add(mesh);
    return { mesh, pos, size, color, shape, count };
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const t = ctx.time;
    const U = this.u;
    const night = U.uNight.value;
    const day = U.uDaylight.value;

    // ---- Dust ------------------------------------------------------------------
    // Lit by the sun and the sky; darker at night.
    this.dustColor.copy(DUST_TAN).multiply(this.tmpColor.copy(U.uSunColor.value).multiplyScalar(0.55).add(this.tmpColor2.copy(U.uSkyHorizon.value).multiplyScalar(0.65)));
    const dry = 1 - 0.7 * env.wet;
    const fieldDust = clamp01(env.clash * 0.95 + env.advance * 0.25 * (1 - env.rout) + env.dust * 0.4) * dry;
    const routDust = clamp01(env.rout * 4) * (1 - smoothstep(0.75, 1, env.rout)) * dry;
    const marchB = smoothstep(0.01, 0.06, env.march) * (1 - smoothstep(0.93, 1, env.march)) * 0.45 * dry;
    const marchQ = smoothstep(0.01, 0.06, env.qMarch) * (1 - smoothstep(0.93, 1, env.qMarch)) * 0.7 * dry;
    const n = this.nDust;
    const nField = Math.floor(n * 0.55);
    const nRout = Math.floor(n * 0.15);
    const nB = Math.floor(n * 0.15);
    const S = this.dustSeeds;
    const D = this.dust;
    const rlen = ROUT_ROUTE.length;
    for (let i = 0; i < n; i++) {
      const r1 = S[i * 4];
      const r2 = S[i * 4 + 1];
      const r3 = S[i * 4 + 2];
      const r4 = S[i * 4 + 3];
      const rate = 0.05 + r4 * 0.06;
      const ph = (t * rate + r1) % 1;
      let cx: number;
      let cz: number;
      let sx: number;
      let sz: number;
      let k: number;
      let height: number;
      let size: number;
      if (i < nField) {
        cx = FIELD.center[0];
        cz = FIELD.center[1] + (1 - env.advance) * 20;
        sx = FIELD.halfX * (0.8 + env.clash * 0.4);
        sz = FIELD.halfZ * (1 + env.clash);
        k = fieldDust;
        height = 4 + 12 * env.clash;
        size = 7 + r3 * 9;
      } else if (i < nField + nRout) {
        const d = Math.min(rlen, env.rout * 420 + 40) - r3 * 120;
        ROUT_ROUTE.at(Math.max(0, d), this.xz);
        cx = this.xz[0];
        cz = this.xz[1];
        sx = 40;
        sz = 30;
        k = routDust;
        height = 8;
        size = 6 + r3 * 8;
      } else if (i < nField + nRout + nB) {
        const len = MEDINA_ROAD.length;
        const C = COLUMNS.believers;
        const d = columnHead(MEDINA_ROAD, C.approach, 60 * C.gap, C.tail, env.march) - 10 - r3 * 110;
        MEDINA_ROAD.at(Math.max(0, Math.min(len, d)), this.xz);
        cx = this.xz[0];
        cz = this.xz[1];
        sx = 6;
        sz = 6;
        k = d > 0 && d < len + 20 ? marchB : 0;
        height = 3;
        size = 3 + r3 * 4;
      } else {
        const len = MECCA_ROAD.length;
        const C = COLUMNS.quraysh;
        const d = columnHead(MECCA_ROAD, C.approach, 120 * C.gap, C.tail, env.qMarch) - 10 - r3 * 180;
        MECCA_ROAD.at(Math.max(0, Math.min(len, d)), this.xz);
        cx = this.xz[0];
        cz = this.xz[1];
        sx = 9;
        sz = 9;
        k = d > 0 && d < len + 20 ? marchQ : 0;
        height = 4;
        size = 4 + r3 * 5;
      }
      const a = k * Math.sin(Math.PI * ph);
      if (a < 0.004) {
        D.color.setW(i, 0);
        D.size.setXY(i, 0, 0);
        continue;
      }
      const wx = U.uWind.value.x * ph * 14;
      const wz = U.uWind.value.y * ph * 14;
      const x = cx + (r2 - 0.5) * 2 * sx + wx;
      const z = cz + (r3 - 0.5) * 2 * sz + wz;
      const y = terrainHeight(x, z) + 0.8 + ph * height * 0.6 + size * 0.25;
      const s = size * (0.55 + ph * 0.8);
      D.pos.setXYZ(i, x, y, z);
      D.size.setXY(i, s, s);
      D.color.setXYZW(i, this.dustColor.r, this.dustColor.g, this.dustColor.b, a * 0.42);
    }
    D.pos.needsUpdate = true;
    D.size.needsUpdate = true;
    D.color.needsUpdate = true;
    D.shape.needsUpdate = true;

    // ---- Glows: fires, the symbolic light, motes ------------------------------------
    const G = this.glows;
    let g = 0;
    const fire = smoothstep(0, 1, env.fires) * (1 - 0.5 * env.rain);
    const fireVis = fire * (0.35 + 0.65 * night);
    for (const f of FIRES) {
      const side = f.side === 0 ? (env.camp > 0.6 ? 1 : 0) * (1 - env.ranks) * (1 - env.rest * 0.5) : env.qCamp > 0.6 ? 1 : 0;
      const k = fireVis * side;
      const y = terrainHeight(f.x, f.z);
      const flick = 0.85 + 0.15 * Math.sin(t * 7 + f.x) * Math.sin(t * 5.3 + f.z);
      G.pos.setXYZ(g, f.x, y + 0.55, f.z);
      G.size.setXY(g, 0.7, 1.3);
      G.color.setXYZW(g, 1.0, 0.55, 0.2, k * flick * 1.4);
      G.shape.setX(g, 1);
      g++;
      G.pos.setXYZ(g, f.x, y + 0.6, f.z);
      G.size.setXY(g, 5, 5);
      G.color.setXYZW(g, 1.0, 0.5, 0.2, k * flick * 0.28 * night);
      G.shape.setX(g, 0);
      g++;
    }

    // The glow of the Meccan camp's fires on the night air, seen above the dune from the near side.
    {
      const k = smoothstep(0, 1, env.fires) * (env.qCamp > 0.6 ? 1 : 0) * night * (1 - 0.35 * env.rain);
      G.pos.setXYZ(g, FAR_CAMP.center[0], terrainHeight(FAR_CAMP.center[0], FAR_CAMP.center[1]) + 14, FAR_CAMP.center[1]);
      G.size.setXY(g, 170, 60);
      G.color.setXYZW(g, 1.0, 0.48, 0.2, k * 0.3);
      G.shape.setX(g, 0);
      g++;
    }

    // The symbolic light: travels with the believers, then rests at the shelter.
    const light = clamp01(env.light);
    let lx: number;
    let ly: number;
    let lz: number;
    const onRoad = env.march < 0.995 && this.columnLight(env, this.tmp);
    if (onRoad) {
      lx = this.tmp.x;
      ly = this.tmp.y;
      lz = this.tmp.z;
    } else {
      lx = SHELTER.center[0];
      lz = SHELTER.center[1] + 0.4;
      ly = terrainHeight(lx, lz);
    }
    this.lightPos.set(lx, ly, lz);
    const breathe = ctx.reducedMotion ? 1 : 0.9 + 0.1 * Math.sin(t * 0.9);
    this.lightLevel = light;
    const lightK = light * breathe * (0.55 + 0.45 * (1 - day * 0.6));
    G.pos.setXYZ(g, lx, ly + 1.15, lz);
    G.size.setXY(g, 0.95, 2.6);
    G.color.setXYZW(g, 1.0, 0.95, 0.82, lightK * 1.1);
    G.shape.setX(g, 2);
    g++;
    G.pos.setXYZ(g, lx, ly + 0.9, lz);
    G.size.setXY(g, 5.5, 5.5);
    G.color.setXYZW(g, 1.0, 0.92, 0.75, lightK * 0.28);
    G.shape.setX(g, 0);
    g++;

    // Support: shafts and slowly falling motes over the believers' lines.
    const sup = clamp01(env.support);
    this.supportLevel = sup;
    const L = LINES.near;
    const lineZ = L.center[1] + (L.advanceTo - L.center[1]) * smoothstep(0, 1, env.advance) - 2;
    const lineY = terrainHeight(L.center[0], lineZ);
    this.shafts.visible = sup > 0.005;
    if (this.shafts.visible) {
      for (let i = 0; i < 7; i++) {
        const x = L.center[0] + (i - 3) * 15 + Math.sin(i * 2.3) * 4;
        this.shaftPos.setXYZ(i, x, lineY - 4, lineZ - 6 + Math.cos(i * 1.7) * 14);
      }
      this.shaftPos.needsUpdate = true;
      this.shaftMat.uniforms.uAlpha.value = sup * (0.16 + 0.06 * day);
    }
    const M = this.moteSeeds;
    for (let i = 0; i < this.nMotes; i++) {
      const r1 = M[i * 3];
      const r2 = M[i * 3 + 1];
      const r3 = M[i * 3 + 2];
      const H = 60;
      const fall = ctx.reducedMotion ? 0.4 : 1.6;
      const y = lineY + H - ((t * fall * (0.6 + r3) + r1 * H) % H);
      const x = L.center[0] + (r2 - 0.5) * 100 + Math.sin(t * 0.3 + r1 * 20) * 1.5;
      const z = lineZ + (r3 - 0.5) * 14;
      const fadeY = smoothstep(lineY + 1, lineY + 8, y) * (1 - smoothstep(lineY + 40, lineY + H, y));
      G.pos.setXYZ(g, x, y, z);
      G.size.setXY(g, 0.35, 0.35);
      G.color.setXYZW(g, 1.0, 0.94, 0.8, sup * fadeY * 0.8);
      G.shape.setX(g, 0);
      g++;
    }
    G.pos.needsUpdate = true;
    G.size.needsUpdate = true;
    G.color.needsUpdate = true;
    G.shape.needsUpdate = true;

    // ---- Rain ---------------------------------------------------------------------
    const rain = clamp01(env.rain);
    this.rain.visible = rain > 0.01;
    this.rainMat.uniforms.uRain.value = rain * (0.5 + 0.5 * day + 0.25 * night);
  }

  /** Where the symbolic light is this frame (for the camera and markers). */
  get light(): Readonly<Vector3> {
    return this.lightPos;
  }

  private readonly tmpColor = new Color();
  private readonly tmpColor2 = new Color();

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.object.clear();
  }
}

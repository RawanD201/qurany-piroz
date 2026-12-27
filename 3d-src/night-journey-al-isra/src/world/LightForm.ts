/**
 * The symbolic light — an artistic choice of this experience, not a depiction.
 *
 * Standing on the ground it is a soft, upright glow with no face, no limbs and no
 * bodily outline; while travelling it becomes a point of light. (Settings can show
 * only the point of light at all times.) The Quran's verse 17:1 does not describe
 * the Prophet as light; see docs/CONTENT-POLICY.md.
 *
 * Parts:
 *   form    one camera-facing quad: upright (cylindrical billboard) when standing,
 *           round when travelling; a minimum on-screen size keeps it visible far away
 *   halo    a large, faint glow around it
 *   trail   a camera-facing ribbon along the journey path that dies away behind the
 *           light, with a thread of it left to show the way it came
 *   motes   specks of light that drift about it while it stands, and that it leaves
 *           behind along its path
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  Vector3,
  type IUniform,
} from 'three';
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import { clamp01, mulberry32, smoothstep } from '../core/math';
import { ASCENT_HEIGHT, JOURNEY } from './journeyPath';
import { LANDING, PLATFORM, platformToWorld } from './layout';
import { terrainHeight } from './terrainHeight';

/** Light added to the picture: colour first, then how much of it. */
const OUT = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

const FORM_VERT = /* glsl */ `
uniform vec3 uCenter;
uniform float uUpright;
uniform float uMinScreen;
uniform float uScale;
varying vec2 vUv;
varying float vSizeFade;
void main() {
  vec4 mvc = viewMatrix * vec4(uCenter, 1.0);
  float dist = max(-mvc.z, 0.1);
  vec3 upView = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  vec3 up = normalize(mix(vec3(0.0, 1.0, 0.0), upView, uUpright));
  vec3 right = normalize(cross(up, vec3(0.0, 0.0, 1.0)));
  if (length(cross(up, vec3(0.0, 0.0, 1.0))) < 1e-3) right = vec3(1.0, 0.0, 0.0);
  float orb = max(5.2 * uScale, dist * uMinScreen);
  float w = mix(orb, 2.7 * uScale, uUpright);
  float h = mix(orb, 3.3 * uScale, uUpright);
  vSizeFade = clamp((5.2 * uScale) / orb, 0.62, 1.0);
  vec3 p = mvc.xyz + right * position.x * w + up * (position.y + 0.1 * uUpright) * h;
  gl_Position = projectionMatrix * vec4(p, 1.0);
  vUv = position.xy * 2.0;
}
`;

const FORM_FRAG = /* glsl */ `
uniform sampler2D uNoiseTex;
uniform float uUpright;
uniform float uVisible;
uniform float uTime;
varying vec2 vUv;
varying float vSizeFade;
void main() {
  vec2 p = vUv;
  float y = p.y;
  float rise = texture2D(uNoiseTex, vec2(p.x * 0.09 + 0.3, y * 0.07 - uTime * 0.021)).r;
  float fine = texture2D(uNoiseTex, vec2(p.x * 0.22, y * 0.12 - uTime * 0.05)).g;
  // Upright: a veil of light, fullest in the middle, gone at both ends — no head, no limbs.
  float ends = pow(clamp(1.0 - y * y, 0.0, 1.0), 1.6);
  float x = p.x + (rise - 0.5) * 0.16 * (0.4 + abs(y));
  float veil = exp(-x * x * 7.5) * ends;
  float inner = exp(-x * x * 46.0) * ends * ends;
  float upright = (veil * (0.3 + 0.3 * rise) + inner * (0.75 + 0.5 * fine)) * (1.0 - smoothstep(0.78, 1.0, abs(p.x)));
  // Travelling: a round point of light.
  float r = length(p);
  float orb = (exp(-r * r * 60.0) * 2.6 + exp(-r * 7.5) * 0.75) * (1.0 - smoothstep(0.75, 1.0, r));
  float a = mix(orb, upright, uUpright) * uVisible * mix(vSizeFade, 1.0, uUpright);
  if (a < 0.002) discard;
  float hot = clamp(mix(orb * 0.5, inner, uUpright), 0.0, 1.0);
  gl_FragColor = vec4(mix(vec3(1.0, 0.8, 0.52), vec3(1.0, 0.95, 0.86), hot) * (1.0 + hot * 1.1), 1.0);
  ${OUT}
  gl_FragColor.rgb *= a;
}
`;

const HALO_VERT = /* glsl */ `
uniform vec3 uCenter;
uniform float uSize;
uniform float uMinScreen;
varying vec2 vUv;
varying float vFade;
void main() {
  vec4 mvc = viewMatrix * vec4(uCenter, 1.0);
  float dist = max(-mvc.z, 0.1);
  float size = max(uSize, dist * uMinScreen);
  vFade = clamp(uSize / size, 0.55, 1.0);
  gl_Position = projectionMatrix * vec4(mvc.xyz + vec3(position.xy * size, 0.0), 1.0);
  vUv = position.xy * 2.0;
}
`;

const HALO_FRAG = /* glsl */ `
uniform float uIntensity;
varying vec2 vUv;
varying float vFade;
void main() {
  float r = length(vUv);
  float a = (exp(-r * 4.6) * 0.42 + exp(-r * 13.0) * 0.8) * (1.0 - smoothstep(0.6, 1.0, r)) * uIntensity * vFade;
  if (a < 0.0015) discard;
  gl_FragColor = vec4(1.0, 0.83, 0.57, 1.0);
  ${OUT}
  gl_FragColor.rgb *= a;
}
`;

const TRAIL_VERT = /* glsl */ `
attribute vec3 aTangent;
attribute float aU;
attribute float aSide;
attribute float aLift;
uniform float uHead;
uniform float uTotal;
varying float vU;
varying float vSide;
varying float vLift;
varying float vClear;
void main() {
  vec3 toCam = cameraPosition - position;
  float dist = length(toCam);
  vec3 side = cross(aTangent, toCam / max(dist, 1e-3));
  float sl = length(side);
  side = sl > 1e-4 ? side / sl : vec3(1.0, 0.0, 0.0);
  // Widest just behind the light, drawn out to a thread.
  float behind = abs(uHead - aU) * uTotal;
  float w = max(0.6 + 3.6 * exp(-behind / 150.0) * smoothstep(0.0, 26.0, behind), dist * 0.0021);
  gl_Position = projectionMatrix * viewMatrix * vec4(position + side * aSide * w, 1.0);
  vU = aU;
  vSide = aSide;
  vLift = aLift;
  // It never crosses the lens.
  vClear = smoothstep(25.0, 190.0, dist);
}
`;

const TRAIL_FRAG = /* glsl */ `
uniform sampler2D uNoiseTex;
uniform float uHead;
uniform float uAnchor;
uniform float uTrail;
uniform float uTotal;
uniform float uTime;
varying float vU;
varying float vSide;
varying float vLift;
varying float vClear;
void main() {
  if (vU < min(uAnchor, uHead) || vU > max(uAnchor, uHead)) discard;
  float s = vU * uTotal;
  float behind = abs(uHead - vU) * uTotal;
  float body = 0.32 * exp(-behind / 120.0) + 0.16 * exp(-behind / 900.0) + 0.04;
  float edge = 1.0 - abs(vSide);
  edge *= edge;
  edge *= edge * 1.4;
  float wisp = texture2D(uNoiseTex, vec2(s * 0.0011 - uTime * 0.004, vSide * 0.04 + 0.5)).r;
  // Quieter where the path stands close to the ground: no pillar at either end.
  float a = uTrail * body * edge * (0.45 + 1.1 * wisp) * vLift * vClear;
  if (a < 0.0015) discard;
  gl_FragColor = vec4(mix(vec3(1.0, 0.72, 0.4), vec3(1.0, 0.9, 0.7), exp(-behind / 220.0)), 1.0);
  ${OUT}
  gl_FragColor.rgb *= a;
}
`;

/** Specks left behind along the path: born where the light passes, drifting off, going out. */
const SHED_VERT = /* glsl */ `
attribute float aU;
attribute vec4 aDrift;
uniform float uHead;
uniform float uDir;
uniform float uTrail;
uniform float uTotal;
uniform float uLife;
uniform float uTime;
uniform float uPixel;
varying float vA;
void main() {
  float age = (uHead - aU) * uDir * uTotal / uLife;
  float on = step(0.0, age) * step(age, 1.0);
  vec3 p = position + aDrift.xyz * (0.6 + 13.0 * age) + vec3(sin(uTime * 0.6 + aDrift.w * 40.0), sin(uTime * 0.5 + aDrift.w * 71.0) - age * 5.0, cos(uTime * 0.55 + aDrift.w * 23.0)) * age * 1.6;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  float dist = max(-mv.z, 0.1);
  float size = (0.1 + 0.2 * aDrift.w) * uPixel / dist;
  float px = max(size, 1.6);
  float twinkle = 0.55 + 0.45 * sin(uTime * (1.2 + aDrift.w * 2.6) + aDrift.w * 91.0);
  vA = on * uTrail * twinkle * pow(1.0 - age, 1.7) * smoothstep(0.0, 0.015, age) * min(1.0, size / px * 1.3) * (1.0 - smoothstep(500.0, 1500.0, dist));
  gl_PointSize = min(px, 26.0) * 2.0;
  gl_Position = vA > 0.002 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0);
}
`;

/** Specks that rise slowly around the light where it stands. */
const DRIFT_VERT = /* glsl */ `
attribute vec4 aSeed;
uniform vec3 uCenter;
uniform float uAmount;
uniform float uTime;
uniform float uPixel;
varying float vA;
void main() {
  float life = fract(aSeed.w + uTime * (0.035 + aSeed.z * 0.03));
  float turn = aSeed.x * 6.2832 + uTime * (0.08 + 0.1 * aSeed.y) * (aSeed.z > 0.5 ? 1.0 : -1.0);
  float r = 0.5 + aSeed.y * 3.2 + life * 0.9;
  vec3 p = uCenter + vec3(cos(turn) * r, -0.95 + life * (2.2 + 2.6 * aSeed.z), sin(turn) * r);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  float dist = max(-mv.z, 0.1);
  float size = (0.018 + 0.03 * aSeed.z) * uPixel / dist;
  float px = max(size, 1.4);
  vA = uAmount * smoothstep(0.0, 0.18, life) * (1.0 - smoothstep(0.55, 1.0, life)) * (0.6 + 0.4 * sin(uTime * (1.5 + aSeed.x * 2.0) + aSeed.w * 60.0)) * min(1.0, size / px * 1.6);
  gl_PointSize = min(px, 14.0) * 2.0;
  gl_Position = vA > 0.002 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0);
}
`;

const SPECK_FRAG = /* glsl */ `
varying float vA;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = (exp(-r * r * 14.0) + 0.16 * exp(-r * 4.0) * (1.0 - r)) * vA;
  if (a < 0.003) discard;
  gl_FragColor = vec4(vec3(1.0, 0.82, 0.55) * 1.5, 1.0);
  ${OUT}
  gl_FragColor.rgb *= a;
}
`;

const COMMON = { transparent: true, depthWrite: false, blending: AdditiveBlending };
/** How long a speck glows, in metres travelled since it was left. */
const SHED_LIFE = 620;

export class LightForm implements SceneModule {
  readonly object = new Group();
  private readonly mats: ShaderMaterial[] = [];
  private readonly geos: BufferGeometry[] = [];
  private readonly form: Mesh<BufferGeometry, ShaderMaterial>;
  private readonly halo: Mesh<BufferGeometry, ShaderMaterial>;
  private readonly trail: Mesh<BufferGeometry, ShaderMaterial>;
  private readonly shed: Points<BufferGeometry, ShaderMaterial>;
  private readonly rising: Points<BufferGeometry, ShaderMaterial>;
  private readonly drift: Points<BufferGeometry, ShaderMaterial>;
  private readonly time: IUniform<number> = { value: 0 };
  private readonly pixel: IUniform<number> = { value: 900 };

  constructor(opts: { quality: QualityProfile; noise: IUniform }) {
    this.object.name = 'light';
    const { noise } = opts;
    const many = opts.quality.level === 'high' ? 1 : opts.quality.level === 'medium' ? 0.6 : 0.3;
    const quad = this.keep(new PlaneGeometry(1, 1));

    this.form = new Mesh(quad, this.material(FORM_VERT, FORM_FRAG, {
      uNoiseTex: noise, uCenter: { value: new Vector3() }, uUpright: { value: 1 }, uVisible: { value: 0 }, uMinScreen: { value: 0.02 }, uScale: { value: 1 }, uTime: this.time,
    }));
    this.halo = new Mesh(quad, this.material(HALO_VERT, HALO_FRAG, {
      uCenter: { value: new Vector3() }, uSize: { value: 10 }, uMinScreen: { value: 0.13 }, uIntensity: { value: 0 },
    }));
    this.trail = new Mesh(this.keep(trailGeometry()), this.material(TRAIL_VERT, TRAIL_FRAG, {
      uNoiseTex: noise, uHead: { value: 0 }, uAnchor: { value: 0 }, uTrail: { value: 0 }, uTotal: { value: JOURNEY.totalLength }, uTime: this.time,
    }));
    this.trail.material.side = DoubleSide;

    const shedUniforms = (total: number, life: number): Record<string, IUniform> => ({
      uHead: { value: 0 }, uDir: { value: 1 }, uTrail: { value: 0 }, uTotal: { value: total }, uLife: { value: life }, uTime: this.time, uPixel: this.pixel,
    });
    this.shed = new Points(
      this.keep(shedGeometry(Math.round(5200 * many), 11, (u, out) => JOURNEY.pointAt(u, out))),
      this.material(SHED_VERT, SPECK_FRAG, shedUniforms(JOURNEY.totalLength, SHED_LIFE)),
    );
    const [lx, lz] = platformToWorld(LANDING.u, LANDING.v);
    this.rising = new Points(
      this.keep(shedGeometry(Math.round(900 * many), 12, (u, out) => out.set(lx, PLATFORM.y + 1 + u * ASCENT_HEIGHT, lz))),
      this.material(SHED_VERT, SPECK_FRAG, shedUniforms(ASCENT_HEIGHT, 420)),
    );

    const rng = mulberry32(13);
    const n = Math.round(90 * many) + 10;
    const seed = new Float32Array(n * 4);
    for (let i = 0; i < seed.length; i++) seed[i] = rng();
    const dg = this.keep(new BufferGeometry());
    dg.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3));
    dg.setAttribute('aSeed', new BufferAttribute(seed, 4));
    this.drift = new Points(dg, this.material(DRIFT_VERT, SPECK_FRAG, { uCenter: { value: new Vector3() }, uAmount: { value: 0 }, uTime: this.time, uPixel: this.pixel }));

    [this.trail, this.shed, this.rising, this.drift, this.halo, this.form].forEach((m, i) => {
      m.frustumCulled = false;
      m.renderOrder = 10 + i;
      this.object.add(m);
    });
  }

  private keep<T extends BufferGeometry>(g: T): T {
    this.geos.push(g);
    return g;
  }

  private material(vertexShader: string, fragmentShader: string, uniforms: Record<string, IUniform>): ShaderMaterial {
    const m = new ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...COMMON });
    this.mats.push(m);
    return m;
  }

  update(ctx: FrameContext): void {
    const L = ctx.light;
    const env = ctx.env;
    const figure = ctx.lightFigure;
    const upright = figure ? L.upright : 0;
    this.time.value = ctx.reducedMotion ? 0 : ctx.time;
    // Pixels covered by one metre at one metre's distance.
    this.pixel.value = (Math.min(window.innerHeight, 1440) * Math.min(1.5, window.devicePixelRatio || 1)) / (2 * Math.tan((ctx.camera.fov * Math.PI) / 360));

    const fu = this.form.material.uniforms;
    (fu.uCenter.value as Vector3).copy(L.position);
    fu.uUpright.value = upright;
    fu.uVisible.value = L.visible;
    fu.uScale.value = figure ? 1 : 0.6;
    fu.uMinScreen.value = figure ? 0.046 : 0.034;
    this.form.visible = L.visible > 0.002;

    const hu = this.halo.material.uniforms;
    (hu.uCenter.value as Vector3).copy(L.position);
    hu.uSize.value = 9 + 9 * (1 - upright) + 4 * env.glow;
    hu.uIntensity.value = L.visible * (0.07 + 0.09 * env.glow + 0.2 * (1 - upright));
    this.halo.visible = L.visible > 0.002;

    const back = env.trailAnchor > 0.5;
    const anchor = back ? 1 : 0;
    const strength = clamp01(env.trail);
    const under = Math.abs(env.lightPath - anchor) > 1e-4;
    const tu = this.trail.material.uniforms;
    tu.uHead.value = env.lightPath;
    tu.uAnchor.value = anchor;
    tu.uTrail.value = strength;
    this.trail.visible = strength > 0.002 && under;

    const su = this.shed.material.uniforms;
    su.uHead.value = env.lightPath;
    su.uDir.value = back ? -1 : 1;
    su.uTrail.value = strength * L.visible;
    this.shed.visible = this.trail.visible;

    const ru = this.rising.material.uniforms;
    ru.uHead.value = (L.position.y - PLATFORM.y - 1) / ASCENT_HEIGHT;
    ru.uTrail.value = env.light * smoothstep(0, 0.03, env.ascend) * (1 - smoothstep(0.55, 0.95, env.ascend));
    this.rising.visible = ru.uTrail.value > 0.002;

    const du = this.drift.material.uniforms;
    (du.uCenter.value as Vector3).copy(L.position);
    du.uAmount.value = L.visible * L.upright * (0.35 + 0.65 * env.glow) * (figure ? 1 : 0.5);
    this.drift.visible = du.uAmount.value > 0.01;
  }

  dispose(): void {
    for (const g of this.geos) g.dispose();
    for (const m of this.mats) m.dispose();
    this.object.clear();
  }
}

/** Specks strewn along a way, each with the direction it drifts off in and a number of its own. */
function shedGeometry(n: number, seed: number, at: (u: number, out: Vector3) => Vector3): BufferGeometry {
  const rng = mulberry32(seed);
  const pos = new Float32Array(n * 3);
  const u = new Float32Array(n);
  const drift = new Float32Array(n * 4);
  const p = new Vector3();
  const d = new Vector3();
  for (let i = 0; i < n; i++) {
    u[i] = (i + rng()) / n;
    at(u[i], p).toArray(pos, i * 3);
    d.set(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize().multiplyScalar(0.25 + rng() * 0.75).toArray(drift, i * 4);
    drift[i * 4 + 3] = rng();
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('aU', new BufferAttribute(u, 1));
  g.setAttribute('aDrift', new BufferAttribute(drift, 4));
  return g;
}

/** A ribbon along the dense samples of the path. */
function trailGeometry(): BufferGeometry {
  const n = JOURNEY.count;
  const pos = new Float32Array(n * 6);
  const tan = new Float32Array(n * 6);
  const uu = new Float32Array(n * 2);
  const side = new Float32Array(n * 2);
  const lift = new Float32Array(n * 2);
  const S = JOURNEY.samples;
  const p = new Vector3();
  const t = new Vector3();
  for (let i = 0; i < n; i++) {
    p.fromArray(S, i * 3);
    t.fromArray(S, Math.min(n - 1, i + 1) * 3).sub(new Vector3().fromArray(S, Math.max(0, i - 1) * 3)).normalize();
    const high = smoothstep(4, 110, p.y - terrainHeight(p.x, p.z));
    for (let k = 0; k < 2; k++) {
      const o = i * 2 + k;
      p.toArray(pos, o * 3);
      t.toArray(tan, o * 3);
      uu[o] = JOURNEY.uAt(i);
      side[o] = k === 0 ? -1 : 1;
      lift[o] = high;
    }
  }
  const index: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = i * 2;
    index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('aTangent', new BufferAttribute(tan, 3));
  g.setAttribute('aU', new BufferAttribute(uu, 1));
  g.setAttribute('aSide', new BufferAttribute(side, 1));
  g.setAttribute('aLift', new BufferAttribute(lift, 1));
  g.setIndex(index);
  return g;
}

/**
 * HDR rendering pipeline (medium and high quality): the scene is drawn into a
 * multisampled half-float target, then ambient occlusion, bloom, sun shafts,
 * tone mapping, a restrained colour grade, vignette and dithering are applied in
 * one composite pass. Low quality bypasses all of this and renders directly.
 */
import {
  ClampToEdgeWrapping,
  Color,
  DepthTexture,
  HalfFloatType,
  LinearFilter,
  NearestFilter,
  NoBlending,
  RGBAFormat,
  RedFormat,
  ShaderMaterial,
  UnsignedByteType,
  UnsignedIntType,
  Vector2,
  Vector3,
  WebGLRenderTarget,
  type PerspectiveCamera,
  type Scene,
  type WebGLRenderer,
} from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { clamp01, smoothstep } from '../core/math';
import type { QualityProfile } from '../core/types';

export interface PostFrame {
  exposure: number;
  /** 0..1 storm strength: cools and slightly desaturates the picture. */
  storm: number;
  /** 0..1 how far inside the ark the viewer is. */
  interior: number;
  /** World direction toward the sun and its (storm-dimmed) colour. */
  sunDir: Vector3;
  sunColor: Color;
}

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const DEPTH_GLSL = /* glsl */ `
uniform sampler2D tDepth;
uniform vec2 uNearFar;
uniform vec2 uTan;
float viewZ(vec2 uv) {
  float d = texture2D(tDepth, uv).r;
  return uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x));
}
`;

/** Scalable ambient obscurance: contact shadows under walls, stones, beams and feet. */
const AO_FRAG = /* glsl */ `
varying vec2 vUv;
uniform vec2 uTexel;
${DEPTH_GLSL}
vec3 viewPos(vec2 uv) {
  float z = viewZ(uv);
  return vec3((uv * 2.0 - 1.0) * uTan * z, z);
}
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec3 P = viewPos(vUv);
  float fade = 1.0 - smoothstep(90.0, 260.0, P.z);
  if (fade <= 0.0) { gl_FragColor = vec4(1.0); return; }
  vec3 r = viewPos(vUv + vec2(uTexel.x, 0.0)) - P;
  vec3 l = P - viewPos(vUv - vec2(uTexel.x, 0.0));
  vec3 t = viewPos(vUv + vec2(0.0, uTexel.y)) - P;
  vec3 b = P - viewPos(vUv - vec2(0.0, uTexel.y));
  vec3 dx = abs(r.z) < abs(l.z) ? r : l;
  vec3 dy = abs(t.z) < abs(b.z) ? t : b;
  vec3 N = normalize(cross(dy, dx));
  if (N.z > 0.0) N = -N;
  // Two reaches by turns: a hand's breadth, where things touch, and a stride, for corners and eaves.
  float ang = ign(gl_FragCoord.xy) * 6.2831853;
  float aspect = uTan.x / uTan.y;
  vec2 sum = vec2(0.0), seen = vec2(0.001);
  for (int i = 0; i < AO_SAMPLES; i++) {
    float a = (float(i) + 0.5) / float(AO_SAMPLES);
    float far = mod(float(i), 2.0);
    float R = far > 0.5 ? 1.5 + P.z * 0.012 : 0.38 + P.z * 0.007;
    float rad = min(R / (P.z * uTan.y) * 0.5, far > 0.5 ? 0.2 : 0.12);
    float th = ang + a * 6.2831853 * 3.0;
    vec2 at = vUv + vec2(cos(th) / aspect, sin(th)) * (0.12 + 0.88 * a) * rad;
    // What lies outside the picture is not known: it is left out, not guessed.
    if (at.x < 0.0 || at.y < 0.0 || at.x > 1.0 || at.y > 1.0) continue;
    vec3 v = viewPos(at) - P;
    float vv = dot(v, v);
    float vn = dot(v, N) - P.z * 0.0014 - 0.006;
    float w = max(R * R - vv, 0.0) / (R * R);
    float shut = w * w * max(vn / sqrt(vv + 0.004 + 0.016 * far), 0.0);
    sum += shut * vec2(1.0 - far, far);
    seen += vec2(1.0 - far, far);
  }
  sum /= seen;
  float ao = (1.0 - min(sum.x * 1.5, 0.75)) * (1.0 - min(sum.y * 2.2, 0.85));
  gl_FragColor = vec4(mix(1.0, clamp(ao, 0.0, 1.0), fade));
}
`;

const AO_BLUR_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tAo;
uniform vec2 uTexel;
${DEPTH_GLSL}
void main() {
  float z = viewZ(vUv);
  float sum = 0.0;
  float ws = 0.0;
  for (int y = -2; y <= 1; y++) {
    for (int x = -2; x <= 1; x++) {
      vec2 o = (vec2(float(x), float(y)) + 0.5) * uTexel;
      float w = 1.0 / (0.02 + abs(viewZ(vUv + o) - z) / z * 12.0);
      sum += texture2D(tAo, vUv + o).r * w;
      ws += w;
    }
  }
  gl_FragColor = vec4(sum / ws);
}
`;

/** First bloom step: keep only what is brighter than the scene should be. */
const BRIGHT_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tMap;
uniform vec2 uTexel;
uniform float uThreshold;
vec3 tap(vec2 o) { return min(texture2D(tMap, vUv + o * uTexel).rgb, vec3(24.0)); }
void main() {
  vec3 a = tap(vec2(-1.0, -1.0));
  vec3 b = tap(vec2(1.0, -1.0));
  vec3 c = tap(vec2(-1.0, 1.0));
  vec3 d = tap(vec2(1.0, 1.0));
  // Weighted by brightness so single glints do not flicker.
  vec4 w = 1.0 / (1.0 + vec4(max(a.r, max(a.g, a.b)), max(b.r, max(b.g, b.b)), max(c.r, max(c.g, c.b)), max(d.r, max(d.g, d.b))));
  vec3 s = (a * w.x + b * w.y + c * w.z + d * w.w) / dot(w, vec4(1.0));
  float l = max(s.r, max(s.g, s.b));
  float k = max(l - uThreshold, 0.0);
  gl_FragColor = vec4(s * (k / (k + 0.6)) * step(0.0001, l), 1.0);
}
`;

const DOWN_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tMap;
uniform vec2 uTexel;
void main() {
  vec3 s = texture2D(tMap, vUv).rgb * 4.0;
  s += texture2D(tMap, vUv + vec2(-1.0, -1.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(1.0, -1.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(-1.0, 1.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(1.0, 1.0) * uTexel).rgb;
  gl_FragColor = vec4(s / 8.0, 1.0);
}
`;

const UP_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tMap;
uniform sampler2D tFine;
uniform vec2 uTexel;
void main() {
  vec3 s = vec3(0.0);
  s += texture2D(tMap, vUv + vec2(-1.0, 0.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(1.0, 0.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(0.0, -1.0) * uTexel).rgb;
  s += texture2D(tMap, vUv + vec2(0.0, 1.0) * uTexel).rgb;
  s += (texture2D(tMap, vUv + vec2(-0.5, -0.5) * uTexel).rgb + texture2D(tMap, vUv + vec2(0.5, 0.5) * uTexel).rgb) * 2.0;
  gl_FragColor = vec4(texture2D(tFine, vUv).rgb + s / 8.0 * 0.85, 1.0);
}
`;

const COMPOSITE_FRAG = /* glsl */ `
varying vec2 vUv;
uniform sampler2D tMap;
uniform sampler2D tBloom;
uniform float uExposure;
uniform float uBloom;
uniform float uStormGrade;
uniform float uInterior;
uniform float uAspect;
uniform vec2 uSunUv;
uniform vec3 uShaft;
#ifdef USE_AO
uniform sampler2D tAo;
#endif

// ACES filmic (Stephen Hill's fit), identical to three's ACESFilmicToneMapping.
vec3 fit(vec3 v) { return (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081); }
vec3 aces(vec3 c) {
  const mat3 I = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777));
  const mat3 O = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
  return clamp(O * fit(I * (c / 0.6)), 0.0, 1.0);
}
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

uniform vec2 uPixel;
float lumaAt(vec2 uv) { vec3 v = texture2D(tMap, uv).rgb; return min(dot(v, vec3(0.2126, 0.7152, 0.0722)), 4.0); }

void main() {
  vec3 c = texture2D(tMap, vUv).rgb;
  // Crispness: bring out what differs from its neighbours, gently and without halos.
  {
    float here = min(dot(c, vec3(0.2126, 0.7152, 0.0722)), 4.0);
    float around = 0.25 * (lumaAt(vUv + vec2(uPixel.x, 0.0)) + lumaAt(vUv - vec2(uPixel.x, 0.0)) + lumaAt(vUv + vec2(0.0, uPixel.y)) + lumaAt(vUv - vec2(0.0, uPixel.y)));
    c *= 1.0 + clamp((here - around) / (here + around + 0.02) * 0.9, -0.16, 0.16);
  }
#ifdef USE_AO
  float ao = texture2D(tAo, vUv).r;
  // Corners keep the sky's light out, not the sun's: bright places hardly darken. Light that comes off the ground is warm.
  float sunlit = smoothstep(0.35, 1.1, dot(c, vec3(0.2126, 0.7152, 0.0722)) * uExposure);
  c *= mix(vec3(1.0), mix(vec3(0.17, 0.135, 0.11), vec3(1.0), ao), mix(0.94, 0.5, sunlit));
#endif
  c += texture2D(tBloom, vUv).rgb * uBloom;
#ifdef USE_SHAFTS
  if (uShaft.r > 0.001) {
    vec2 d = (uSunUv - vUv) * 0.75 / 14.0;
    vec2 p = vUv + d * ign(gl_FragCoord.xy);
    float s = 0.0;
    float w = 1.0;
    for (int i = 0; i < 14; i++) {
      vec3 b = texture2D(tBloom, p).rgb;
      // Only what outshines the open sky, or the whole picture would drown in a white veil.
      s += min(max(max(b.r, b.g) - 0.6, 0.0), 1.6) * w;
      p += d;
      w *= 0.9;
    }
    c += uShaft * s * 0.03;
  }
#endif
  c = aces(c * uExposure);

  // Grade: a touch of contrast and warmth in fair weather, cooler and quieter in the storm.
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, mix(1.1, 0.94, uStormGrade));
  c = mix(c, c * c * (3.0 - 2.0 * c), mix(0.16, 0.1, uStormGrade));
  vec3 shadowTint = mix(vec3(0.985, 0.995, 1.02), vec3(0.955, 1.0, 1.035), uStormGrade);
  vec3 lightTint = mix(vec3(1.02, 1.005, 0.975), vec3(0.99, 1.0, 1.01), uStormGrade);
  c *= mix(mix(shadowTint, lightTint, smoothstep(0.1, 0.75, l)), vec3(1.0), uInterior);

  vec2 q = (vUv - 0.5) * vec2(mix(1.0, uAspect, 0.35), 1.0);
  c *= 1.0 - smoothstep(0.25, 1.05, length(q)) * 0.42;

  c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  c += (ign(gl_FragCoord.xy) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}
`;

const LEVELS = 5;

export class PostFX {
  private readonly scene: WebGLRenderTarget;
  private ao: WebGLRenderTarget | null = null;
  private aoBlur: WebGLRenderTarget | null = null;
  private readonly down: WebGLRenderTarget[] = [];
  private readonly up: WebGLRenderTarget[] = [];
  private readonly quad = new FullScreenQuad();
  private readonly aoMat: ShaderMaterial;
  private readonly aoBlurMat: ShaderMaterial;
  private readonly brightMat: ShaderMaterial;
  private readonly downMat: ShaderMaterial;
  private readonly upMat: ShaderMaterial;
  private readonly compositeMat: ShaderMaterial;
  private readonly size = new Vector2();
  private readonly sun = new Vector3();
  private width = 0;
  private height = 0;

  /** True when this device can render the scene into a half-float target. */
  static supported(renderer: WebGLRenderer): boolean {
    return renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  }

  constructor(private readonly renderer: WebGLRenderer, quality: QualityProfile) {
    const full = quality.level === 'high';
    this.scene = new WebGLRenderTarget(4, 4, {
      type: HalfFloatType,
      format: RGBAFormat,
      minFilter: LinearFilter,
      magFilter: LinearFilter,
      samples: 4,
      depthBuffer: true,
      stencilBuffer: false,
    });
    this.scene.depthTexture = new DepthTexture(4, 4, UnsignedIntType);
    this.scene.depthTexture.minFilter = NearestFilter;
    this.scene.depthTexture.magFilter = NearestFilter;

    const colour = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping, depthBuffer: false } as const;
    for (let i = 0; i < LEVELS; i++) this.down.push(new WebGLRenderTarget(4, 4, colour));
    for (let i = 0; i < LEVELS - 1; i++) this.up.push(new WebGLRenderTarget(4, 4, colour));
    const single = { type: UnsignedByteType, format: RedFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false } as const;
    this.ao = new WebGLRenderTarget(4, 4, single);
    this.aoBlur = new WebGLRenderTarget(4, 4, single);

    const make = (fragmentShader: string, uniforms: Record<string, { value: unknown }>, defines: Record<string, string | number> = {}): ShaderMaterial =>
      new ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false });
    const nearFar = { value: new Vector2(0.3, 5000) };
    const tan = { value: new Vector2(1, 1) };
    const depth = { value: this.scene.depthTexture };
    const halfTexel = { value: new Vector2() };
    this.aoMat = make(AO_FRAG, { tDepth: depth, uNearFar: nearFar, uTan: tan, uTexel: halfTexel }, { AO_SAMPLES: full ? 14 : 8 });
    this.aoBlurMat = make(AO_BLUR_FRAG, { tDepth: depth, uNearFar: nearFar, uTan: tan, uTexel: halfTexel, tAo: { value: this.ao.texture } });
    this.brightMat = make(BRIGHT_FRAG, { tMap: { value: this.scene.texture }, uTexel: { value: new Vector2() }, uThreshold: { value: 0.95 } });
    this.downMat = make(DOWN_FRAG, { tMap: { value: null }, uTexel: { value: new Vector2() } });
    this.upMat = make(UP_FRAG, { tMap: { value: null }, tFine: { value: null }, uTexel: { value: new Vector2() } });
    const defines: Record<string, string> = { USE_AO: '' };
    if (full) defines.USE_SHAFTS = '';
    this.compositeMat = make(COMPOSITE_FRAG, {
      uPixel: { value: new Vector2(1, 1) },
      tMap: { value: this.scene.texture },
      tBloom: { value: this.up[0].texture },
      tAo: { value: this.aoBlur.texture },
      uExposure: { value: 1 },
      uBloom: { value: 0.3 },
      uStormGrade: { value: 0 },
      uInterior: { value: 0 },
      uAspect: { value: 1 },
      uSunUv: { value: new Vector2() },
      uShaft: { value: new Color(0, 0, 0) },
    }, defines);
  }

  /** The target the scene is drawn into (needed to compile shaders for it up front). */
  get target(): WebGLRenderTarget {
    return this.scene;
  }

  private resize(): void {
    this.renderer.getDrawingBufferSize(this.size);
    const w = Math.max(8, Math.floor(this.size.x));
    const h = Math.max(8, Math.floor(this.size.y));
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.scene.setSize(w, h);
    const hw = Math.ceil(w / 2);
    const hh = Math.ceil(h / 2);
    this.ao?.setSize(hw, hh);
    this.aoBlur?.setSize(hw, hh);
    (this.aoMat.uniforms.uTexel.value as Vector2).set(1 / hw, 1 / hh);
    for (let i = 0; i < LEVELS; i++) this.down[i].setSize(Math.max(2, hw >> i), Math.max(2, hh >> i));
    for (let i = 0; i < LEVELS - 1; i++) this.up[i].setSize(Math.max(2, hw >> i), Math.max(2, hh >> i));
  }

  private pass(mat: ShaderMaterial, target: WebGLRenderTarget | null): void {
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.quad.render(this.renderer);
  }

  render(scene: Scene, camera: PerspectiveCamera, f: PostFrame): void {
    this.resize();
    const r = this.renderer;
    r.setRenderTarget(this.scene);
    r.render(scene, camera);
    // The render statistics of the scene itself are the useful ones.
    const autoReset = r.info.autoReset;
    r.info.autoReset = false;

    const tanY = Math.tan((camera.fov * Math.PI) / 360) / camera.zoom;
    (this.aoMat.uniforms.uTan.value as Vector2).set(tanY * camera.aspect, tanY);
    (this.aoMat.uniforms.uNearFar.value as Vector2).set(camera.near, camera.far);
    if (this.ao && this.aoBlur) {
      this.pass(this.aoMat, this.ao);
      this.pass(this.aoBlurMat, this.aoBlur);
    }

    (this.brightMat.uniforms.uTexel.value as Vector2).set(1 / this.width, 1 / this.height);
    this.pass(this.brightMat, this.down[0]);
    for (let i = 1; i < LEVELS; i++) {
      const src = this.down[i - 1];
      this.downMat.uniforms.tMap.value = src.texture;
      (this.downMat.uniforms.uTexel.value as Vector2).set(1 / src.width, 1 / src.height);
      this.pass(this.downMat, this.down[i]);
    }
    for (let i = LEVELS - 2; i >= 0; i--) {
      const src = i === LEVELS - 2 ? this.down[LEVELS - 1] : this.up[i + 1];
      this.upMat.uniforms.tMap.value = src.texture;
      this.upMat.uniforms.tFine.value = this.down[i].texture;
      (this.upMat.uniforms.uTexel.value as Vector2).set(1 / src.width, 1 / src.height);
      this.pass(this.upMat, this.up[i]);
    }

    const c = this.compositeMat.uniforms;
    (c.uPixel.value as Vector2).set(1 / this.width, 1 / this.height);
    c.uExposure.value = f.exposure;
    c.uStormGrade.value = clamp01(f.storm);
    c.uInterior.value = f.interior;
    c.uAspect.value = this.width / this.height;
    c.uBloom.value = 0.22 + f.interior * 0.12;
    // Shafts only when the sun is in front of the viewer and the sky is open.
    this.sun.copy(f.sunDir).multiplyScalar(1000).add(camera.position).project(camera);
    const front = this.sun.z < 1 && f.sunDir.y > 0 ? 1 : 0;
    const edge = 1 - smoothstep(0.9, 1.7, Math.max(Math.abs(this.sun.x), Math.abs(this.sun.y)));
    (c.uSunUv.value as Vector2).set(this.sun.x * 0.5 + 0.5, this.sun.y * 0.5 + 0.5);
    (c.uShaft.value as Color).copy(f.sunColor).multiplyScalar(front * edge * (1 - smoothstep(0.3, 0.8, f.storm)) * (1 - f.interior));
    this.pass(this.compositeMat, null);
    r.info.autoReset = autoReset;
  }

  dispose(): void {
    this.scene.depthTexture?.dispose();
    this.scene.dispose();
    this.ao?.dispose();
    this.aoBlur?.dispose();
    for (const t of [...this.down, ...this.up]) t.dispose();
    for (const m of [this.aoMat, this.aoBlurMat, this.brightMat, this.downMat, this.upMat, this.compositeMat]) m.dispose();
    this.quad.dispose();
  }
}

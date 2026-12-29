/**
 * HDR rendering pipeline (medium and high quality): the scene is drawn into a
 * multisampled half-float target, then ambient occlusion, bloom, sun shafts,
 * tone mapping, a restrained colour grade, vignette and dithering are applied in
 * one composite pass. Low quality bypasses all of this and renders directly.
 * The mood of the light (bright day, dim night) is read from the scene's own sun.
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
  type DirectionalLight,
  type PerspectiveCamera,
  type Scene,
  type WebGLRenderer,
} from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const smoothstep = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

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
  float R = 1.7 + P.z * 0.012;
  float rad = min(R / (P.z * uTan.y) * 0.5, 0.22);
  float ang = ign(gl_FragCoord.xy) * 6.2831853;
  float aspect = uTan.x / uTan.y;
  float sum = 0.0;
  for (int i = 0; i < AO_SAMPLES; i++) {
    float a = (float(i) + 0.5) / float(AO_SAMPLES);
    float th = ang + a * 6.2831853 * 3.0;
    vec2 o = vec2(cos(th) / aspect, sin(th)) * a * rad;
    vec3 v = viewPos(vUv + o) - P;
    float vv = dot(v, v);
    float vn = dot(v, N) - P.z * 0.0016 - 0.01;
    float w = max(R * R - vv, 0.0) / (R * R);
    sum += w * w * max(vn / sqrt(vv + 0.02), 0.0);
  }
  float ao = 1.0 - sum * 2.6 / float(AO_SAMPLES);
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
vec3 tap(vec2 o) { return min(texture2D(tMap, vUv + o * uTexel).rgb, vec3(9.0)); }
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
uniform float uCool;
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
  c *= mix(vec3(1.0), mix(vec3(0.16, 0.13, 0.12), vec3(1.0), ao), 0.92);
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
      s += min(max(b.r, b.g), 2.0) * w;
      p += d;
      w *= 0.9;
    }
    c += uShaft * s * 0.011;
  }
#endif
  c = aces(c * uExposure);

  // A little fill light: what lies in shade under an open sky is never black.
  {
    float dim = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c *= 1.0 + mix(0.75, 0.45, uCool) * exp(-dim * 11.0);
  }

  // Grade: a touch of contrast and warmth in fair weather, cooler and quieter at night.
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, mix(1.1, 0.94, uCool));
  c = mix(c, c * c * (3.0 - 2.0 * c), mix(0.16, 0.1, uCool));
  vec3 shadowTint = mix(vec3(0.985, 0.995, 1.02), vec3(0.955, 1.0, 1.035), uCool);
  vec3 lightTint = mix(vec3(1.02, 1.005, 0.975), vec3(0.99, 1.0, 1.01), uCool);
  c *= mix(shadowTint, lightTint, smoothstep(0.1, 0.75, l));

  vec2 q = (vUv - 0.5) * vec2(mix(1.0, uAspect, 0.35), 1.0);
  c *= 1.0 - smoothstep(0.25, 1.05, length(q)) * 0.24;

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
  private readonly sunDir = new Vector3();
  private readonly origin = new Vector3();
  private lights: DirectionalLight[] = [];
  private lookAgain = 0;
  private cool = 0.5;
  private width = 0;
  private height = 0;

  /** True when this device can render the scene into a half-float target. */
  static supported(renderer: WebGLRenderer): boolean {
    return renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  }

  constructor(private readonly renderer: WebGLRenderer, full: boolean) {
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
    this.aoMat = make(AO_FRAG, { tDepth: depth, uNearFar: nearFar, uTan: tan, uTexel: halfTexel }, { AO_SAMPLES: full ? 11 : 7 });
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
      uCool: { value: 0 },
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

  /** The light that throws the day's shadows, or null where the sky is out of reach. */
  private findSun(scene: Scene): DirectionalLight | null {
    if (this.lookAgain-- <= 0) {
      this.lookAgain = 90;
      this.lights = [];
      scene.traverse((o) => {
        if ((o as DirectionalLight).isDirectionalLight) this.lights.push(o as DirectionalLight);
      });
    }
    let best: DirectionalLight | null = null;
    for (const l of this.lights) if (l.visible && l.intensity > (best?.intensity ?? 0)) best = l;
    return best;
  }

  render(scene: Scene, camera: PerspectiveCamera): void {
    this.resize();
    const r = this.renderer;
    const exposure = r.toneMappingExposure;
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
    this.brightMat.uniforms.uThreshold.value = 1.05 / Math.max(exposure, 0.2);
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
    const sun = this.findSun(scene);
    const light = sun ? sun.intensity * (sun.color.r * 0.2126 + sun.color.g * 0.7152 + sun.color.b * 0.0722) : 0;
    const cool = sun ? 1 - smoothstep(0.3, 1.5, light) : 0.5;
    this.cool += (cool - this.cool) * 0.06;
    (c.uPixel.value as Vector2).set(1 / this.width, 1 / this.height);
    c.uExposure.value = exposure;
    c.uCool.value = this.cool;
    c.uAspect.value = this.width / this.height;
    c.uBloom.value = 0.1 + this.cool * 0.16;
    // Shafts only when the sun is in front of the viewer.
    const shaft = c.uShaft.value as Color;
    shaft.setRGB(0, 0, 0);
    if (sun) {
      this.sunDir.setFromMatrixPosition(sun.matrixWorld).sub(this.origin.setFromMatrixPosition(sun.target.matrixWorld)).normalize();
      this.sun.copy(this.sunDir).multiplyScalar(1000).add(camera.position).project(camera);
      const front = this.sun.z < 1 && this.sunDir.y > 0 ? 1 : 0;
      const edge = 1 - smoothstep(0.9, 1.7, Math.max(Math.abs(this.sun.x), Math.abs(this.sun.y)));
      (c.uSunUv.value as Vector2).set(this.sun.x * 0.5 + 0.5, this.sun.y * 0.5 + 0.5);
      shaft.copy(sun.color).multiplyScalar(Math.min(sun.intensity, 3) * front * edge * (1 - this.cool));
    }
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

/**
 * Draws the simulation: through the pipeline above on the medium and high levels,
 * straight to the screen on the low one and where the device cannot do more.
 */
export class Picture {
  private post: PostFX | null = null;
  private level = '';

  constructor(private readonly renderer: WebGLRenderer) {}

  /** Makes the pipeline of this level ready and has the renderer point at its target, to compile for. */
  ready(level: string): void {
    this.use(level);
    this.renderer.setRenderTarget(this.post?.target ?? null);
  }

  private use(level: string): void {
    if (level === this.level) return;
    this.level = level;
    this.post?.dispose();
    this.post = level !== 'low' && PostFX.supported(this.renderer) ? new PostFX(this.renderer, level === 'high') : null;
  }

  render(scene: Scene, camera: PerspectiveCamera, level: string): void {
    this.use(level);
    if (this.post) this.post.render(scene, camera);
    else {
      this.renderer.setRenderTarget(null);
      this.renderer.render(scene, camera);
    }
  }

  dispose(): void {
    this.post?.dispose();
    this.post = null;
    this.level = '';
  }
}

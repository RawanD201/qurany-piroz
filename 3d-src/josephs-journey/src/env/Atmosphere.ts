/**
 * Sky, light and fog for every stage.
 *
 *   - Sky dome: day/dusk/night gradient, sun disc and glow, sparse high cloud,
 *     stars and a moon at night, and a deep indigo "dream" tint (env.dream).
 *   - Time-lapse: env.cycle (days, continuous) drives the sun when
 *     env.cycleMix > 0 — days and nights passing on the road, in the house and
 *     in the prison.
 *   - One directional light (sun by day, moon by night) with shadows framed on
 *     the active stage (or following the camera on large stages), a hemisphere
 *     light, and a warm ambient for lamp-lit interiors.
 * Writes the shared atmosphere uniforms every frame (core/uniforms.ts).
 */
import {
  AmbientLight,
  BackSide,
  Color,
  DirectionalLight,
  FogExp2,
  Group,
  HemisphereLight,
  Mesh,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type Scene,
} from 'three';
import type { FrameContext, QualityProfile, StageLighting } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { DEG, clamp01, damp, lerp, smoothstep } from '../core/math';
import { fitShadowOffset } from '../gfx/shadowOffset';

export interface AtmosphereOptions {
  scene: Scene;
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const lin = (hex: number): Color => new Color().setHex(hex);

const SKY = {
  clearZenith: lin(0x3f73b5),
  clearHorizon: lin(0xd2d6d2),
  duskZenith: lin(0x34436f),
  duskHorizon: lin(0xe8a063),
  nightZenith: lin(0x050913),
  nightHorizon: lin(0x161d2c),
  dreamZenith: lin(0x0d0a2a),
  dreamHorizon: lin(0x3a2c5c),
  sunNoon: lin(0xfff1dc),
  sunLow: lin(0xffa860),
  moon: lin(0x93a6c8),
  groundBounce: lin(0x8f735a),
  lamp: lin(0xffb070),
};

const MOON_DIR = new Vector3(Math.sin(150 * DEG) * Math.cos(52 * DEG), Math.sin(52 * DEG), -Math.cos(150 * DEG) * Math.cos(52 * DEG)).normalize();

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uRealSun;
uniform vec3 uSunColor;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uMoonDir;
uniform float uNight;
uniform float uDream;
uniform float uHaze;
uniform float uTime;
uniform vec2 uWind;
varying vec3 vDir;
float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0; float a = 0.5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
void main() {
  vec3 dir = normalize(vDir);
  float up = clamp(dir.y, -1.0, 1.0);
  float g = pow(clamp(up, 0.0, 1.0), 0.5);
  vec3 col = mix(uSkyHorizon, uSkyZenith, g);
  col = mix(col, uSkyHorizon * 0.7, smoothstep(0.0, -0.3, up));

  float sd = max(dot(dir, uRealSun), 0.0);
  float sunVis = (1.0 - uNight) * (1.0 - uDream);
  col += uSunColor * (pow(sd, 10.0) * 0.22 + pow(sd, 300.0) * 0.8) * sunVis;
  col += uSunColor * smoothstep(0.99955, 0.99975, sd) * 8.0 * sunVis;

  float starK = max(uNight, uDream);
  if (starK > 0.01 && up > 0.0) {
    vec2 sp = dir.xz / (up + 0.25) * 140.0;
    vec2 cell = floor(sp);
    float star = step(0.9962, h21(cell)) * smoothstep(0.35, 0.0, length(fract(sp) - 0.5));
    float tw = 0.7 + 0.3 * sin(uTime * 2.0 + h21(cell + 3.1) * 30.0);
    col += vec3(0.85, 0.9, 1.0) * star * tw * starK * smoothstep(0.0, 0.25, up) * (1.3 + uDream * 0.8);
    // A faint band of the galaxy.
    float band = exp(-pow(dot(dir, normalize(vec3(0.5, 0.2, -0.84))) * 3.2, 2.0)) * fbm(dir.xz * 6.0 + 2.0);
    col += vec3(0.5, 0.55, 0.75) * band * starK * 0.07;
    float md = dot(dir, uMoonDir);
    col += vec3(0.85, 0.88, 0.95) * smoothstep(0.99935, 0.9996, md) * uNight * (1.0 - uDream) * 1.6;
    col += vec3(0.25, 0.3, 0.42) * pow(max(md, 0.0), 40.0) * uNight * 0.3 * (1.0 - uDream);
  }

  if (up > 0.0) {
    vec2 p = dir.xz / (up + 0.1);
    vec2 drift = uWind * uTime * 0.01 + vec2(uTime * 0.002, 0.0);
    float n = fbm(p * 0.9 + drift);
    float wisps = smoothstep(0.62, 0.85, n) * (1.0 - uDream);
    vec3 lit = mix(vec3(1.0), uSunColor, 0.4) * (0.7 + 0.5 * pow(sd, 4.0)) * (1.0 - uNight * 0.9);
    col = mix(col, lit, wisps * 0.32 * smoothstep(0.0, 0.2, up));
    // Dream: slow violet veils.
    float veil = smoothstep(0.45, 0.85, fbm(p * 0.5 + uTime * 0.01)) * uDream;
    col += vec3(0.16, 0.1, 0.3) * veil * 0.5 * smoothstep(0.0, 0.3, up);
  }

  col = mix(col, uSkyHorizon, uHaze * (1.0 - smoothstep(0.0, 0.3, abs(up))));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

const INDOOR: StageLighting = { sky: true, daylight: 1, interiorAmbient: 0, fog: 1, shadowRadius: 80, shadowCenter: [0, 0, 0] };

export class Atmosphere {
  readonly object = new Group();
  readonly sun = new DirectionalLight(0xffffff, 3);
  exposure = 1;
  /** Direction toward the sun (real, not the moon) this frame. */
  readonly realSun = new Vector3();

  private readonly scene: Scene;
  private readonly u: SharedUniforms;
  private readonly hemi = new HemisphereLight(0xffffff, 0x8f6c4a, 1);
  private readonly ambient = new AmbientLight(0xffb070, 0);
  private readonly fog = new FogExp2(0xcdd6d8, 0.0005);
  private readonly sky: Mesh;
  private readonly skyMat: ShaderMaterial;
  private readonly lightDir = new Vector3();
  private readonly tmpColor = new Color();
  private readonly tmpColor2 = new Color();
  private readonly sunCol = new Color();
  private readonly moonCol = new Color();
  private readonly fogCol = new Color();
  private lighting: StageLighting = INDOOR;
  private follow = false;
  private readonly shadows: boolean;

  constructor(opts: AtmosphereOptions) {
    this.scene = opts.scene;
    this.u = opts.uniforms;
    this.object.name = 'atmosphere';
    this.shadows = opts.quality.shadows;
    this.sun.castShadow = opts.quality.shadows;
    if (opts.quality.shadows) {
      const s = this.sun.shadow;
      s.mapSize.set(opts.quality.shadowMapSize, opts.quality.shadowMapSize);
      s.camera.near = 5;
      s.camera.far = 900;
    }
    this.object.add(this.sun, this.sun.target, this.hemi, this.ambient);
    this.skyMat = new ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: {
        uSunColor: this.u.uSunColor,
        uSkyZenith: this.u.uSkyZenith,
        uSkyHorizon: this.u.uSkyHorizon,
        uTime: this.u.uTime,
        uWind: this.u.uWind,
        uRealSun: { value: this.realSun },
        uMoonDir: { value: MOON_DIR },
        uNight: { value: 0 },
        uDream: this.u.uDream,
        uHaze: { value: 0 },
      },
      side: BackSide,
      depthWrite: false,
    });
    this.sky = new Mesh(new SphereGeometry(1000, 32, 16), this.skyMat);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.object.add(this.sky);
    this.scene.fog = this.fog;
  }

  /** Light preset of the active stage. Large stages (`follow`) frame shadows around the camera. */
  setStage(lighting: StageLighting, follow: boolean): void {
    this.lighting = lighting;
    this.follow = follow;
    this.sky.visible = lighting.sky;
    if (this.shadows) {
      const s = this.sun.shadow.camera;
      const r = lighting.shadowRadius;
      s.left = -r;
      s.right = r;
      s.top = r;
      s.bottom = -r;
      s.updateProjectionMatrix();
    }
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const U = this.u;
    const L = this.lighting;
    // Sun position: keyed directly, or from the time-lapse day counter.
    let el = env.sunElevation;
    let azd = env.sunAzimuth;
    if (env.cycleMix > 0.001) {
      const f = env.cycle - Math.floor(env.cycle);
      // A day: sunrise at f = 0.25 in the east, noon at 0.5, sunset at 0.75 in the west.
      // Nights in a time-lapse stay at deep twilight so the scene remains legible.
      const cEl = Math.max(-7, Math.sin((f - 0.25) * Math.PI * 2) * 62);
      const cAz = 90 + f * 360 - 90;
      el = lerp(el, cEl, env.cycleMix);
      azd = lerp(azd, cAz, env.cycleMix);
    }
    const az = azd * DEG;
    const ce = Math.cos(el * DEG);
    this.realSun.set(Math.sin(az) * ce, Math.sin(el * DEG), -Math.cos(az) * ce).normalize();

    const dream = clamp01(env.dream);
    U.uDream.value = dream;
    const day = smoothstep(-6, 12, el) * (1 - dream * 0.9);
    const night = Math.max(1 - smoothstep(-9, -2, el), dream * 0.85);
    const dusk = smoothstep(25, 2, el) * smoothstep(-8, 2, el) * (1 - dream);

    const zen = this.tmpColor.copy(SKY.clearZenith).lerp(SKY.duskZenith, dusk).lerp(SKY.nightZenith, 1 - smoothstep(-9, -2, el)).lerp(SKY.dreamZenith, dream);
    const hor = this.tmpColor2.copy(SKY.clearHorizon).lerp(SKY.duskHorizon, dusk).lerp(SKY.nightHorizon, 1 - smoothstep(-9, -2, el)).lerp(SKY.dreamHorizon, dream);
    U.uSkyZenith.value.copy(zen);
    U.uSkyHorizon.value.copy(hor);
    this.skyMat.uniforms.uNight.value = night;
    this.skyMat.uniforms.uHaze.value = clamp01(env.haze);

    const sunK = smoothstep(-3, 8, el) * (1 - dream * 0.8);
    this.lightDir.copy(MOON_DIR).lerp(this.realSun, smoothstep(-3, 8, el)).normalize();
    if (this.lightDir.y < 0.06) this.lightDir.y = 0.06;
    this.lightDir.normalize();
    U.uSunDir.value.copy(this.lightDir);
    const sunCol = this.sunCol.copy(SKY.sunNoon).lerp(SKY.sunLow, smoothstep(30, 3, el));
    sunCol.multiplyScalar(sunK);
    sunCol.add(this.moonCol.copy(SKY.moon).multiplyScalar((1 - sunK) * (0.12 + dream * 0.2)));
    U.uSunColor.value.copy(sunCol);
    this.sun.color.copy(sunCol);
    this.sun.intensity = 3.0 * (0.25 + 0.75 * L.daylight);
    this.hemi.color.copy(hor).lerp(zen, 0.4);
    this.hemi.groundColor.copy(SKY.groundBounce).multiplyScalar(0.35 + 0.65 * day);
    this.hemi.intensity = (0.08 + 0.95 * day + dream * 0.55) * (0.35 + 0.65 * L.daylight);
    // Lamp-lit interiors: a warm fill that grows as daylight fades.
    this.ambient.color.copy(SKY.lamp);
    this.ambient.intensity = L.interiorAmbient * env.lamps * (0.35 + 0.65 * (1 - day));

    U.uDaylight.value = clamp01(day);
    U.uNight.value = night;

    // Shadow frustum: fixed on the stage, or around the camera on large stages.
    const cam = ctx.camera.position;
    const c = L.shadowCenter;
    const cx = this.follow ? cam.x : c[0];
    const cz = this.follow ? cam.z : c[2];
    const tex = (L.shadowRadius * 2) / Math.max(256, this.sun.shadow.mapSize.x);
    const tx = Math.round(cx / tex) * tex;
    const tz = Math.round(cz / tex) * tex;
    const ty = this.follow ? cam.y - 4 : c[1];
    this.sun.target.position.set(tx, ty, tz);
    this.sun.position.set(tx, ty, tz).addScaledVector(this.lightDir, 400);
    this.sun.target.updateMatrixWorld();
    fitShadowOffset(this.sun.shadow);

    const fogCol = this.fogCol.copy(hor).multiplyScalar(0.85 + 0.15 * day);
    U.uFogColor.value.copy(fogCol);
    this.fog.color.copy(fogCol);
    const density = (0.0006 + env.haze * 0.0028 + env.mist * 0.006 + dream * 0.002) * L.fog;
    this.fog.density = damp(this.fog.density, density, 3, ctx.dt > 0 ? ctx.dt : 1);

    const t = ctx.time;
    const strength = 0.2 + 0.12 * Math.sin(t * 0.13) + 0.06 * Math.sin(t * 0.41);
    U.uWind.value.set(Math.cos(0.6) * strength, Math.sin(0.6) * strength);

    this.exposure = (1 + night * 0.4) * (1 + (1 - L.daylight) * 0.25);
    this.sky.position.copy(cam);
  }

  dispose(): void {
    this.sky.geometry.dispose();
    this.skyMat.dispose();
    this.sun.dispose();
    this.hemi.dispose();
    this.ambient.dispose();
    if (this.scene.fog === this.fog) this.scene.fog = null;
    this.object.clear();
  }
}

/**
 * Sky, light, fog and wind.
 *
 *   - Sky dome: desert gradient, sun disc and glow, sparse high cloud, stars
 *     and a moon at night, and the rain clouds (env.cloud): a low, grey,
 *     moving overcast that hides the sun, stars and moon.
 *   - One directional light (sun by day, moon by night) with shadows that follow
 *     the camera, plus a hemisphere light for sky and sand bounce.
 *   - Fog thickens with haze, dust and rain; the wind freshens under the clouds.
 * Writes the shared atmosphere uniforms every frame (core/uniforms.ts).
 */
import {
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
import type { FrameContext, QualityProfile, SceneModule } from '../core/types';
import type { SharedUniforms } from '../core/uniforms';
import { DEG, clamp01, damp, smoothstep } from '../core/math';
import { fitShadowOffset } from '../gfx/shadowOffset';

export interface AtmosphereOptions {
  scene: Scene;
  quality: QualityProfile;
  uniforms: SharedUniforms;
}

const lin = (hex: number): Color => new Color().setHex(hex);

const SKY = {
  clearZenith: lin(0x4a7bb8),
  clearHorizon: lin(0xcdd6d8),
  duskZenith: lin(0x3a4a78),
  duskHorizon: lin(0xe9a76a),
  nightZenith: lin(0x060a15),
  nightHorizon: lin(0x18202f),
  cloudZenith: lin(0x59606a),
  cloudHorizon: lin(0x8d8e8c),
  cloudNightZenith: lin(0x0a0c10),
  cloudNightHorizon: lin(0x15171b),
  sunNoon: lin(0xfff1dc),
  sunLow: lin(0xffad6a),
  moon: lin(0x93a6c8),
  groundBounce: lin(0x8f6c4a),
};

/** Fixed moon direction (a waning moon, mid-month: high in the south-east). */
const MOON_DIR = new Vector3(Math.sin(150 * DEG) * Math.cos(50 * DEG), Math.sin(50 * DEG), -Math.cos(150 * DEG) * Math.cos(50 * DEG)).normalize();

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition);
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uRealSun;
uniform vec3 uSunColor;
uniform vec3 uSkyZenith;
uniform vec3 uSkyHorizon;
uniform vec3 uMoonDir;
uniform float uNight;
uniform float uCloud;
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

  // Sun disc and glow (hidden by the clouds).
  float sd = max(dot(dir, uRealSun), 0.0);
  float sunVis = (1.0 - uNight) * (1.0 - 0.95 * uCloud);
  col += uSunColor * (pow(sd, 10.0) * 0.22 + pow(sd, 300.0) * 0.8) * sunVis;
  col += uSunColor * smoothstep(0.99955, 0.99975, sd) * 8.0 * sunVis;

  // Stars and the moon at night.
  if (uNight > 0.01 && up > 0.0) {
    vec2 sp = dir.xz / (up + 0.25) * 140.0;
    vec2 cell = floor(sp);
    float star = step(0.9965, h21(cell)) * smoothstep(0.35, 0.0, length(fract(sp) - 0.5));
    float tw = 0.7 + 0.3 * sin(uTime * 2.0 + h21(cell + 3.1) * 30.0);
    col += vec3(0.85, 0.9, 1.0) * star * tw * uNight * (1.0 - uCloud) * smoothstep(0.0, 0.25, up) * 1.4;
    float md = dot(dir, uMoonDir);
    col += vec3(0.85, 0.88, 0.95) * smoothstep(0.99935, 0.9996, md) * uNight * (1.0 - 0.97 * uCloud) * 1.6;
    col += vec3(0.25, 0.3, 0.42) * pow(max(md, 0.0), 40.0) * uNight * 0.3;
  }

  // Sparse high cloud; a low, moving overcast with the rain.
  if (up > 0.0) {
    vec2 p = dir.xz / (up + 0.1);
    vec2 drift = uWind * uTime * 0.01 + vec2(uTime * 0.002, 0.0);
    float n = fbm(p * 0.9 + drift);
    float wisps = smoothstep(0.62, 0.85, n) * (1.0 - uCloud);
    vec3 lit = mix(vec3(1.0), uSunColor, 0.4) * (0.7 + 0.5 * pow(sd, 4.0)) * (1.0 - uNight * 0.9);
    col = mix(col, lit, wisps * 0.35 * smoothstep(0.0, 0.2, up));
    float m = fbm(p * 0.35 + drift * 3.0 + uTime * 0.006);
    float cover = smoothstep(0.75 - uCloud * 0.6, 0.95 - uCloud * 0.45, m) * uCloud;
    vec3 base = uSkyHorizon * mix(0.62, 0.95, smoothstep(0.4, 0.9, fbm(p * 1.3 - drift)));
    col = mix(col, base, cover * smoothstep(0.0, 0.18, up));
  }

  col = mix(col, uSkyHorizon, uHaze * (1.0 - smoothstep(0.0, 0.3, abs(up))));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export class Atmosphere implements SceneModule {
  readonly object = new Group();
  readonly sun = new DirectionalLight(0xffffff, 3);
  /** Renderer.toneMappingExposure to apply this frame. */
  exposure = 1;

  private readonly scene: Scene;
  private readonly u: SharedUniforms;
  private readonly hemi = new HemisphereLight(0xffffff, 0x8f6c4a, 1);
  private readonly fog = new FogExp2(0xcdd6d8, 0.0005);
  private readonly sky: Mesh;
  private readonly skyMat: ShaderMaterial;
  private readonly realSun = new Vector3();
  private readonly lightDir = new Vector3();
  private readonly tmpColor = new Color();
  private readonly tmpColor2 = new Color();
  private readonly tmpColor3 = new Color();
  private readonly tmpColor4 = new Color();
  private readonly sunCol = new Color();
  private readonly moonCol = new Color();
  private readonly fogCol = new Color();
  private shadowExtent = 110;

  constructor(opts: AtmosphereOptions) {
    this.scene = opts.scene;
    this.u = opts.uniforms;
    this.object.name = 'atmosphere';

    this.sun.castShadow = opts.quality.shadows;
    if (opts.quality.shadows) {
      const s = this.sun.shadow;
      s.mapSize.set(opts.quality.shadowMapSize, opts.quality.shadowMapSize);
      this.shadowExtent = opts.quality.shadowMapSize >= 2048 ? 120 : 95;
      s.camera.left = -this.shadowExtent;
      s.camera.right = this.shadowExtent;
      s.camera.top = this.shadowExtent;
      s.camera.bottom = -this.shadowExtent;
      s.camera.near = 10;
      s.camera.far = 900;
      s.camera.updateProjectionMatrix();
    }
    this.object.add(this.sun, this.sun.target, this.hemi);

    this.skyMat = new ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: {
        uSunDir: this.u.uSunDir,
        uSunColor: this.u.uSunColor,
        uSkyZenith: this.u.uSkyZenith,
        uSkyHorizon: this.u.uSkyHorizon,
        uTime: this.u.uTime,
        uWind: this.u.uWind,
        uRealSun: { value: this.realSun },
        uMoonDir: { value: MOON_DIR },
        uNight: { value: 0 },
        uCloud: { value: 0 },
        uHaze: { value: 0 },
      },
      side: BackSide,
      depthWrite: false,
    });
    this.sky = new Mesh(new SphereGeometry(8000, 32, 16), this.skyMat);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.object.add(this.sky);
    this.scene.fog = this.fog;
  }

  update(ctx: FrameContext): void {
    const env = ctx.env;
    const U = this.u;
    const el = env.sunElevation;
    const az = env.sunAzimuth * DEG;
    const ce = Math.cos(el * DEG);
    this.realSun.set(Math.sin(az) * ce, Math.sin(el * DEG), -Math.cos(az) * ce).normalize();

    const day = smoothstep(-6, 12, el);
    const night = 1 - smoothstep(-9, -2, el);
    const dusk = smoothstep(25, 2, el) * smoothstep(-8, 2, el);
    const cloud = clamp01(env.cloud);

    // Sky colours.
    const cz = this.tmpColor3.copy(SKY.cloudZenith).lerp(SKY.cloudNightZenith, night);
    const ch = this.tmpColor4.copy(SKY.cloudHorizon).lerp(SKY.cloudNightHorizon, night);
    const zen = this.tmpColor.copy(SKY.clearZenith).lerp(SKY.duskZenith, dusk).lerp(SKY.nightZenith, night).lerp(cz, cloud * 0.85);
    const hor = this.tmpColor2.copy(SKY.clearHorizon).lerp(SKY.duskHorizon, dusk * (1 - cloud * 0.7)).lerp(SKY.nightHorizon, night).lerp(ch, cloud * 0.8);
    U.uSkyZenith.value.copy(zen);
    U.uSkyHorizon.value.copy(hor);
    this.skyMat.uniforms.uNight.value = night;
    this.skyMat.uniforms.uCloud.value = cloud;
    this.skyMat.uniforms.uHaze.value = clamp01(env.haze + env.dust * 0.8 + env.rain * 0.4);

    // Direct light: the sun by day, the moon by night; softened under the clouds.
    const sunK = smoothstep(-3, 8, el);
    this.lightDir.copy(MOON_DIR).lerp(this.realSun, sunK).normalize();
    if (this.lightDir.y < 0.05) this.lightDir.y = 0.05;
    this.lightDir.normalize();
    U.uSunDir.value.copy(this.lightDir);
    const sunCol = this.sunCol.copy(SKY.sunNoon).lerp(SKY.sunLow, smoothstep(30, 3, el));
    sunCol.multiplyScalar(sunK * (1 - 0.75 * cloud));
    sunCol.add(this.moonCol.copy(SKY.moon).multiplyScalar((1 - sunK) * 0.32 * (1 - 0.8 * cloud)));
    U.uSunColor.value.copy(sunCol);
    this.sun.color.copy(sunCol);
    this.sun.intensity = 3.1;
    this.hemi.color.copy(hor).lerp(zen, 0.4);
    this.hemi.groundColor.copy(SKY.groundBounce).multiplyScalar(0.4 + 0.6 * day);
    this.hemi.intensity = (0.15 + 0.88 * day) * (1 - 0.25 * cloud) + cloud * day * 0.25;

    const daylight = clamp01(day * (1 - 0.45 * cloud));
    U.uDaylight.value = daylight;
    U.uNight.value = night;

    // Camera-following shadow frustum, snapped to texels to avoid shimmering.
    const cam = ctx.camera.position;
    const tex = (this.shadowExtent * 2) / Math.max(256, this.sun.shadow.mapSize.x);
    const tx = Math.round(cam.x / tex) * tex;
    const tz = Math.round(cam.z / tex) * tex;
    this.sun.target.position.set(tx, cam.y - 5, tz);
    this.sun.position.set(tx, cam.y - 5, tz).addScaledVector(this.lightDir, 450);
    this.sun.target.updateMatrixWorld();
    fitShadowOffset(this.sun.shadow);

    // Fog.
    const fogCol = this.fogCol.copy(hor).multiplyScalar(0.85 + 0.15 * day);
    U.uFogColor.value.copy(fogCol);
    this.fog.color.copy(fogCol);
    const density = 0.00016 + env.haze * 0.0006 + env.dust * 0.0009 + env.rain * 0.0022 + cloud * 0.0003;
    this.fog.density = damp(this.fog.density, density, 3, ctx.dt > 0 ? ctx.dt : 1);

    // Wind: a light breeze, fresher under the rain clouds.
    const t = ctx.time;
    const strength = (0.22 + 0.12 * Math.sin(t * 0.13)) * (1 + 1.2 * cloud);
    U.uWind.value.set(Math.cos(0.5) * strength, Math.sin(0.5) * strength);

    // Exposure: eyes adapt at night so the moonlit valley still reads.
    this.exposure = 1 + night * 1.15 + cloud * 0.2;

    this.sky.position.copy(cam);
  }

  /** Exposed for audio: the wind's current strength. */
  windStrength(): number {
    return this.u.uWind.value.length();
  }

  setQuality(_q: QualityProfile): void {
    // Shadow map size is fixed at creation; changing it needs a reload.
  }

  dispose(): void {
    this.sky.geometry.dispose();
    this.skyMat.dispose();
    this.sun.dispose();
    this.hemi.dispose();
    if (this.scene.fog === this.fog) this.scene.fog = null;
    this.object.clear();
  }
}
